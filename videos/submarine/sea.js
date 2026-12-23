// Nuclear submarine video: the boat itself and the sea around it (adds views to window.Nuc). Example boat: Virginia class, 1 unit = 1 m.
// x runs along the boat with the bow at +57, y points away from the camera, z is up. Every view is a pure function of t, window.EV and o.
(function (root) {
const N = root.Nuc, { kit, camera, rotCam, ST, PAL, mix, range, clamp, f, deg, fillFor, norm, cross, add, scl, sub, dot, cone, lerp, lam } = root.Plane.lib;
const { faceText, ringAt } = root.Start, { sm, h1, hv, mod, lerp3, sc, paint, EV } = N.lib, Q = root.NucShop, { shop2, reg } = Q, shop = C => root.People.dress(shop2(C)), TAU = 2 * Math.PI;
const DARK = mix(PAL.ground, '#000000', 0.35), nof = s => s.replace('fill="none"', ''), d0 = (v, d) => v === undefined ? d : v;
const G = k => mix(PAL.ground, PAL.line, k), GD = k => mix(PAL.ground, PAL.dim, k), GL = k => mix(PAL.ground, PAL.lit, k), DEEP = '#0b1f47', FX = root.FXL;

const R = 5.2, PROF = [[-57, 0.8], [-53, 1.8], [-49, 2.8], [-44, 3.9], [-37, 4.8], [-30, R], [42, R], [47, 4.85], [51, 4.1], [54, 3], [56.2, 1.7], [57.3, 0.4]];
const rAt = (P, x) => { for (let i = 0; i + 1 < P.length; i++) if (x <= P[i + 1][0]) return lerp(P[i][1], P[i + 1][1], clamp((x - P[i][0]) / (P[i + 1][0] - P[i][0]))); return P[P.length - 1][1]; };
const cutAt = (P, xs) => P.concat(xs.filter(x => x > P[0][0] && x < P[P.length - 1][0]).map(x => [x, rAt(P, x)])).sort((a, b) => a[0] - b[0]);

// the shell of a body turned about the x axis. front: the near outside; back: the far inside seen through the window w = [x0, x1]
function shell(X, prof, side, w, { col = G(0.3), inner = null, n = 26, tint, k = 0, op } = {}) { const { K, C } = X; let s = ''; const P = w ? cutAt(prof, w) : prof;
  for (let i = 0; i + 1 < P.length; i++) { const [x0, r0] = P[i], [x1, r1] = P[i + 1], xm = (x0 + x1) / 2, inw = w && xm > w[0] && xm < w[1], sl = (r0 - r1) / (x1 - x0 || 1);
    for (let j = 0; j < n; j++) { const a = TAU * j / n, b = TAU * (j + 1) / n, m = (a + b) / 2, nn = norm([sl, Math.cos(m), Math.sin(m)]), vis = dot(nn, C.d) > 0, near = Math.cos(m) < 0;
      if (side === 'front' ? !vis || (inw && near) : !(inw && !near && dot(nn, C.d) < 0)) continue;
      const q = (x, r, u) => [x, r * Math.cos(u), r * Math.sin(u)]; let c = side === 'front' ? mix(DARK, col, 0.25 + 0.75 * lam(nn)) : inner || G(0.1 + 0.16 * lam(scl(nn, -1))); if (tint) c = mix(c, tint, k);
      s += X.strip([q(x0, r0, a), q(x1, r1, a), q(x1, r1, b), q(x0, r0, b)], c); } }
  return s; }
// outline of the body on screen: the two silhouette lines
const rim = (X, prof, col, w, op = 1) => { const { K, C } = X, u = norm([0, C.u[1], C.u[2]]); return [-1, 1].map(e => K.line(prof.map(([x, r]) => [x, e * u[1] * r, e * u[2] * r]), sc(col, w, op))).join(''); };
const halfDisc = (x, r, n = 18) => range(-Math.PI / 2, Math.PI / 2, n).map(a => [x, r * Math.cos(a), r * Math.sin(a)]);
const deckY = (r, z) => Math.sqrt(Math.max(0, r * r - z * z));
const box = (X, x0, x1, y0, y1, z0, z1, col, sw = 1) => X.cbox(x0, x1, y0, y1, z0, z1, col, sw);

// the rooms inside, seen through the cut (y >= 0)
function rooms(X, t, o) { const { K, S } = X; let s = ''; const pw = d0(o.pow, 0.8), run = d0(o.spd, 0.4), hot = o.lit;
  const deck = (x0, x1, z, c = G(0.36)) => K.poly([[x0, 0, z], [x1, 0, z], [x1, deckY(4.9, z), z], [x0, deckY(4.9, z), z]], c, ST('mid', 1)) + K.poly([[x0, 0, z - 0.16], [x1, 0, z - 0.16], [x1, 0, z], [x0, 0, z]], G(0.75), ST('hi', 0.8));
  const bulk = (x, c = G(0.27)) => K.poly(halfDisc(x, 4.95), c, ST('hi', 1.4)), man = (x, z, c, w, arm) => X.man([x, 0.9, z], 1.75, { walk: w, col: c, arm }), pace = (x, z, c, a) => X.pacer(t, [x, 0.9, z], 1.75, a, { col: c }), cols = [PAL.lit, PAL.dim, PAL.line];
  const scr = (x, z, i) => K.poly([[x, 1.6, z], [x + 1, 1.6, z], [x + 1, 1.6, z + 0.75], [x, 1.6, z + 0.75]], '#0f2450', ST('hi', 1)) + K.line(range(0, 1, 7).map(u => [x + 0.08 + 0.84 * u, 1.58, z + 0.38 + 0.24 * Math.sin(u * 9 + t * 4 + i)]), sc(i % 2 ? PAL.lit : PAL.dim, 1.6));
  // engine room: shaft, gear, two turbines, condenser, generators, pipes
  s += bulk(-41); s += deck(-41, -13, -2.6);
  s += S.tube([-41, 2.2, -0.6], [-52, 0.4, 0], 0.32, 'hi', false, { n: 10 }); for (let i = 0; i < 4; i++) { const x = -42 - i * 2.4, a = 5 * RUN(o, 'spd', t, 0.4); s += K.line([[x, 0.4, 0.4 * Math.sin(a)], [x - 0.6, 0.4, 0.4 * Math.sin(a + 0.6)]], sc(PAL.line, 1.4)); }
  s += S.tube([-38, 1.6, -0.4], [-36.4, 1.6, -0.4], 2.5, 'hi', hot === 'engine') + range(0, 9, 9).map(k => { const a = 5 * RUN(o, 'spd', t, 0.4) + k / 10 * TAU; return K.line([[-38.02, 1.6 + 0.6 * Math.cos(a), -0.4 + 0.6 * Math.sin(a)], [-38.02, 1.6 + 2.3 * Math.cos(a), -0.4 + 2.3 * Math.sin(a)]], sc(PAL.line, 1.3, 0.8)); }).join('');
  for (const [x, z] of [[-34, 0.2], [-27, 0.2]]) { s += S.tube([x, 1.7, z], [x + 4.6, 1.7, z], 1.35, 'hi', hot === 'engine') + S.tube([x + 1, 1.7, z], [x + 1.4, 1.7, z], 1.55, 'hi') + S.tube([x + 3.2, 1.7, z], [x + 3.6, 1.7, z], 1.55, 'hi'); for (let k = 0; k < 6; k++) { const a = 9 * RUN(o, 'spd', t, 0.4) + k / 6 * TAU; s += K.line([[x - 0.02, 1.7, z], [x - 0.02, 1.7 + 1.2 * Math.cos(a), z + 1.2 * Math.sin(a)]], sc(PAL.lit, 1.6)); } }
  s += box(X, -34, -22, 0.4, 2.8, -4.3, -2.7, GD(0.35)); s += S.tube([-20.5, 1.6, 0.2], [-15.5, 1.6, 0.2], 1.2, 'mid') + range(0, 5, 5).map(k => K.line([[-20 + k * 0.85, 0.42, 0.5], [-20 + k * 0.85, 0.42, -0.2]], sc(PAL.lit, 1.4))).join('');
  const SP = [[-6.2, 0.9, 3.6], [-14, 0.9, 3.6], [-31, 0.9, 3.4], [-31, 1.2, 1.6]]; s += X.pipe(SP, 0.26, G(0.5)) + X.steam(SP, t, 7, 14, 0.8, 0.9 * Math.min(1, pw * 2)) + X.pipe([[-24.4, 0.9, 3.5], [-24.4, 1.2, 1.6]], 0.2, G(0.5));
  s += pace(-17.4, -2.6, PAL.dim, 1.6) + man(-23.6, -2.6, PAL.lit, undefined, true);
  // reactor room behind thick shield walls, with the tunnel above
  const shield = hot === 'shield' ? PAL.lit : G(0.55); s += K.poly(halfDisc(-13, 4.95), G(0.33), ST('hi', 1.2)); const rx = -8.4;
  s += X.glow([rx, 1.4, -1.4], 5.4 + 0.3 * Math.sin(t * 4), 0.95 * pw);
  s += X.turned([rx, 1.6, -4.2], [[0, 0], [1.2, 0.3], [1.35, 1], [1.35, 4], [1.1, 4.7], [0, 5]], 'hi', { solid: mix(G(0.5), PAL.lit, clamp(pw)), rings: [3] }) + [-0.6, 0, 0.6].map(d => X.stroke([[rx + d, 0.4, 0.6], [rx + d, 0.4, 2]], 0.14, PAL.line)).join('');
  s += X.turned([-5.2, 1.6, -3.8], [[0.8, 0], [0.8, 3.4], [1.15, 4.2], [1.15, 5.6], [0.5, 6.4], [0, 6.5]], 'hi', { rings: [1, 3], n: 20 }) + X.pipe([[rx + 1.2, 0.6, -1], [-6, 0.6, -1]], 0.3, mix(G(0.3), PAL.lit, 0.7 * pw));
  s += K.poly([[-13, 0, 2.7], [-3, 0, 2.7], [-3, deckY(4.9, 2.7), 2.7], [-13, deckY(4.9, 2.7), 2.7]], G(0.4), ST('hi', 1.2)); for (const x of [-13, -3.4]) s += K.poly([[x, 0, -4.9], [x + 0.55, 0, -4.9], [x + 0.55, 0, 2.7], [x, 0, 2.7]], shield, ST('hi', 1.3)); s += K.poly([[-13, 0, 2.4], [-2.85, 0, 2.4], [-2.85, 0, 2.75], [-13, 0, 2.75]], shield, ST('hi', 1.1)); const wx = -12 + mod(t * 0.9, 8.5); s += man(wx, 2.8, PAL.line, X.stride(t * 0.9, 1.75));
  // forward compartment: three decks
  s += K.poly(halfDisc(38, 4.95), G(0.24), ST('hi', 1.4)); s += deck(-2.8, 38, 1.7) + deck(-2.8, 38, -1) + deck(-2.8, 38, -3.6);
  for (const x of [8, 16, 30]) s += K.poly([[x, 0.5, 1.7], [x, deckY(4.8, 1.7), 1.7], [x, deckY(4.8, 4), 4], [x, 0.5, 4.6]], G(0.22), ST('mid', 1)); for (const x of [4, 14, 24]) s += K.poly([[x, 0.6, -1], [x, 4.7, -1], [x, 4.4, 1.6], [x, 0.6, 1.6]], G(0.22), ST('mid', 1));
  // upper deck: radio, control room with screens; middle: mess and bunks; lower: stores and torpedoes
  for (let i = 0; i < 9; i++) s += scr(17 + i * 1.35, 2.7, i); s += box(X, 17, 29.4, 1.4, 2.2, 1.7, 2.5, G(0.45)); for (const [x, i] of [[18, 0], [21, 1], [24, 2], [27.6, 0]]) s += man(x, 1.7, cols[i], undefined, i % 2); for (let i = 0; i < 4; i++) s += scr(9.2 + i * 1.5, 2.6, i + 4);
  s += pace(11.4, 1.7, PAL.dim, 1.4) + pace(33, 1.7, PAL.line, 1.8); for (let i = 0; i < 3; i++) s += box(X, 0.4 + i * 2.4, 2 + i * 2.4, 1.6, 2.8, 1.7, 3 + 0.5 * (i % 2), G(0.42));
  for (const x of [5, 8, 11]) for (const z of [-0.8, 0, 0.8]) s += box(X, x, x + 2.1, 1.2, 2.2, z, z + 0.24, GD(0.6)) + X.ball([x + 0.3, 1.2, z + 0.42], 0.2, 'bN') + X.stroke([[x + 0.55, 1.2, z + 0.36], [x + 1.95, 1.2, z + 0.36]], 0.3, GL(0.75)); for (const x of [15.6, 18.6, 21.4]) s += box(X, x, x + 1.8, 1, 2.2, -0.35, -0.2, G(0.65)) + man(x - 0.2, -1, cols[Math.round(x) % 3]); for (let i = 0; i < 6; i++) s += box(X, 25 + i * 2, 26.5 + i * 2, 1.6, 2.6, -1, 0.5 + 0.4 * h1(i), G(0.4)); s += pace(28, -1, PAL.lit, 3);
  for (let i = 0; i < 9; i++) s += box(X, -1.6 + i * 1.6, -0.3 + i * 1.6, 1.2, 2.2, -3.6, -2.6 + 0.5 * h1(i * 3), GD(0.4)); for (const [y, z] of [[2.4, -1.9], [2.4, -2.9], [1.2, -1.9], [1.2, -2.9]]) s += S.tube([16, y, z], [30, y, z], 0.4, 'hi', hot === 'torp') + cone(K, X.C, [30, y, z], [30.6, y, z], 0.4, 0.15, 'hi'); s += pace(14.6, -3.6, PAL.line, 1.3);
  for (const z of [-1.9, -2.9]) s += S.tube([31.6, 1.4, z], [44, 1.4, z], 0.55, 'hi', hot === 'torp');
  return s; }

// the whole boat at the origin of kit X. o: cut 0..1, tank 0..1 water, mast, spd, fin (deg), lit: a part to light up, old: open propeller
function boat(X, t, o = {}) { const { K, S, C } = X, cut = sm(d0(o.cut, 0)), spd = d0(o.spd, 0.4), hot = o.lit, w = cut > 0.005 ? [lerp(50.5, -51, cut), 50.6] : null, tile = o.tile ? 1 : 0; let s = '';
  const base = o.col || G(0.34), fa = (o.fin || 0) * deg;
  // far fin, lower fin
  const fin = (d, e) => { const a = [-49.6, 0], ch = 2.6, r0 = 2.2, r1 = 5.9, q = (r, u) => { const v = u * ch * Math.sin(d === 'y' ? fa : 0); return d === 'y' ? [a[0] + u * ch * Math.cos(fa), e * r, v] : [a[0] + u * ch, v, e * r]; }; return K.poly([q(r0, 0.6), q(r1, 0.45), q(r1, -0.55), q(r0, -0.8)], hot === 'fins' ? PAL.lit : G(d === 'y' ? 0.52 : 0.42), ST('hi', 1.3)); };
  s += fin('y', 1) + fin('z', -1); const bp = (e) => { const c = [40, e * 5, 0.6], bpk = d0(o.bp, 1), q = (u, v) => [c[0] + u * Math.cos(fa), c[1] + e * v * bpk, c[2] + u * Math.sin(-fa)]; return K.poly([q(1.1, 0), q(0.8, 3), q(-0.7, 3), q(-1.2, 0)], hot === 'planes' || hot === 'fins' ? PAL.lit : G(0.55), ST('hi', 1.3)); }; if (d0(o.bp, 1) > 0.03) s += bp(1);
  if (w) { s += shell(X, PROF, 'back', w, {});
    // ballast tanks: the strong inner tube goes on through them
    const xin = x => x > w[0]; const wat = d0(o.tank, 1);
    for (const [x0, x1, r1] of [[38.2, 50, 3.4], [-50, -41, 2.1]]) { if (!xin((x0 + x1) / 2)) continue; const n = 14, top = x => rAt(PROF, x) - 0.12, L = range(x0, x1, n), rr = x => x0 > 0 ? lerp(4.4, r1, sm((x - x0) / 9)) : lerp(4.2, r1, sm((x1 - x) / 8));
      const hotk = hot === 'tank'; s += K.poly(L.map(x => [x, 0, top(x)]).concat(L.slice().reverse().map(x => [x, 0, -top(x)])), hotk ? mix(DEEP, PAL.lit, 0.25) : DEEP, ST('mid', 1));
      const zl = lerp(-5.2, 5.2, wat), wz = x => clamp(zl + 0.12 * Math.sin(x * 1.7 + t * 4) * (wat > 0.02 && wat < 0.98 ? 1 : 0), -top(x), top(x)); if (wat > 0.01) s += K.poly(L.map(x => [x, 0, wz(x)]).concat(L.slice().reverse().map(x => [x, 0, -top(x)])), GD(0.72), nof(sc(PAL.line, 1.4, 0.7)));
      if (x0 > 0) { s += K.poly(L.map(x => [x, 0, rr(x)]).concat(L.slice().reverse().map(x => [x, 0, -rr(x)])), G(0.3), ST('hi', 1.5)); for (let i = 0; i < 5; i++) s += X.stroke([[39.4 + i * 1.25, 0, -3.2], [39.4 + i * 1.25, 0, 4.7]], 0.92, hot === 'vls' ? PAL.lit : G(0.55)) + X.stroke([[39.4 + i * 1.25, 0, -3], [39.4 + i * 1.25, 0, 4.5]], 0.5, GD(0.35)); } else s += S.tube([-41, 0.2, 0], [-50, 0.2, 0], 0.5, 'hi');
      for (let i = 0; i < 4; i++) { const x = lerp(x0 + 1.2, x1 - 1.2, i / 3); s += K.poly([[x - 0.4, 0, -top(x) - 0.2], [x + 0.4, 0, -top(x) - 0.2], [x + 0.4, 0, -top(x) + 0.25], [x - 0.4, 0, -top(x) + 0.25]], DEEP, ST('lit', 1.6)); } }
    if (cut > 0.97) s += rooms(X, t, o); else { s += `<g opacity="${f(sm((cut - 0.35) / 0.6))}">${rooms(X, t, o)}</g>`; } }
  // sonar dome in the bow when cut
  if (w) { const q = range(-Math.PI / 2, Math.PI / 2, 6); for (const a of q) for (let j = 0; j < 7; j++) s += X.ball([51.4 + 3.1 * Math.cos(a) * Math.cos((j - 3) * 0.3), 1 + 0.2 * j, 2.5 * Math.sin(a)], 0.24, hot === 'sonar' ? 'bP' : 'bE'); }
  s += shell(X, PROF, 'front', w, { col: base, tint: PAL.lit, k: hot === 'skin' || (hot === 'hull' && !w) ? 0.5 + 0.1 * Math.sin(t * 4) : 0 }) + rim(X, w ? PROF.filter(p => p[0] <= w[0]).concat([[w[0], rAt(PROF, w[0])]]) : PROF, PAL.line, 1.6);
  if (hot === 'tank' && !w) for (const [x0, x1] of [[38.2, 51], [-50, -41]]) { const L = range(x0, x1, 14); s += K.poly(L.map(x => [x, 0, rAt(PROF, x)]).concat(L.slice().reverse().map(x => [x, 0, -rAt(PROF, x)])), PAL.lit, `fill-opacity="${f(0.5 + 0.12 * Math.sin(t * 4))}"`); }
  if (w) { const E = cutAt(PROF, w).filter(p => p[0] >= w[0] && p[0] <= w[1]); const hc = hot === 'hull' ? PAL.lit : PAL.line; for (const e of [-1, 1]) s += X.stroke(E.map(([x, r]) => [x, 0, e * r]), hot === 'hull' ? 0.5 : 0.34, hc); }
  // seams of the tiles, hatches and vents on the back
  const cr = (x, a0, a1) => K.line(range(a0, a1, 10).map(a => { const r = rAt(PROF, x) + 0.02; return [x, r * Math.cos(a), r * Math.sin(a)]; }), sc(PAL.line, 0.9, 0.3)); for (let x = -42; x < 52; x += tile ? 2 : 6) if (!w || x < w[0]) s += cr(x, Math.PI * 0.55, Math.PI * 1.45); if (tile) for (let j = 1; j < 9; j++) { const a = Math.PI * (0.5 + j / 9); s += K.line(PROF.filter(p => p[0] >= -44 && p[0] <= 52).map(([x, r]) => [x, (r + 0.02) * Math.cos(a), (r + 0.02) * Math.sin(a)]), sc(PAL.line, 0.9, 0.3)); }
  if (!w || w[0] > 30) for (const x of [-20, 6, 34]) s += K.poly(ringAt([x, -0.6, 5.16], [0, 0, 1], 0.5, 20), DARK, ST('hi', 1)); if (!w) for (let i = 0; i < 6; i++) for (const y of [-0.8, 0.8]) s += K.poly(ringAt([39.2 + i * 1.15, y, 5.12], [0, 0, 1], 0.45, 16), hot === 'vls' ? PAL.lit : DARK, ST('hi', 0.8));
  if (!w) for (const x of [-24, 0, 26]) s += K.poly([[x, -5.1, 0.6], [x + 5, -5.1, 0.6], [x + 5, -4.9, -1.8], [x, -4.9, -1.8]], hot === 'sonar' ? PAL.lit : G(0.2), ST('mid', 1));
  // the sail and masts
  const m = d0(o.mast, 0) * 5.5; for (const [x, r, k, h] of [[20.3, 0.22, 1, 0.9], [22, 0.3, 1.05, 1.4], [23.8, 0.18, 0.75, 0.5]]) if (m > 0.05) { s += S.tube([x, 0, 9.4], [x, 0, 10.2 + m * k], r, 'hi') + box(X, x - r * 1.5, x + r * 1.7, -r * 1.4, r * 1.4, 10.2 + m * k, 10.2 + m * k + h, h === 1.4 ? PAL.lit : G(0.7)); }
  const af = [[18, 0], [19.2, -0.55], [21.5, -0.85], [24.6, -0.9], [26.4, -0.6], [27.2, 0], [26.4, 0.6], [24.6, 0.9], [21.5, 0.85], [19.2, 0.55]]; s += S.ext(af, ([u, v], q) => [u, v, q], w ? 5.1 : 4.6, 10.2, 'hi', hot === 'sail') + K.poly(af.map(p => [p[0], p[1], 10.2]), G(0.5), ST('hi', 1.4)); if (w) s += K.line([[20.4, -0.7, 5.3], [20.4, -0.7, 9.9]], sc(PAL.line, 1, 0.4));
  // upper and near fins, near bow plane, pump jet
  if (o.fx !== undefined) { const r = x => rAt(PROF, x); if (!w) s += FX.shine(X, r, -50, 53, 0.9) + FX.caustics(X, r, -50, 52, t, 0.55 * o.fx); else if (w[0] > -50) s += FX.shine(X, r, -54, w[0], 0.8); }
  if (spd > 0.05 && o.fx !== undefined) s += FX.vortex(X, [-59, 0, 0], 0.5 * t + RUN(o, 'spd', t, 0.4), Math.min(1, 0.35 + spd));
  s += fin('z', 1) + jet(X, t, spd, o) + fin('y', -1); if (d0(o.bp, 1) > 0.03) s += bp(-1);
  return s; }
// the pump jet (or, with o.old, an open propeller) at the stern
function jet(X, t, spd, o) { const { K, S } = X, hot = o.lit === 'prop'; let s = ''; const a0 = 7 * RUN(o, 'spd', t, 0.4);
  if (o.old) { for (let k = 0; k < 7; k++) { const a = a0 + k / 7 * TAU, q = (r, d, x) => [x, r * Math.cos(a + d), r * Math.sin(a + d)]; s += K.poly([q(0.7, 0, -57.4), q(1.8, 0.25, -57.8), q(3.1, 0.8, -58.6), q(2.7, 1.05, -58.8), q(1.6, 0.75, -58), q(0.7, 0.5, -57.6)], hot ? PAL.lit : G(0.62), ST('hi', 1.1)); } return s + cone(K, X.C, [-57, 0, 0], [-59.4, 0, 0], 0.8, 0.1, 'hi'); }
  s += X.ring([-58.6, 0, 0], [1, 0, 0], 2.35, PAL.line, 2.4, 1); for (let k = 0; k < 9; k++) { const a = a0 + k / 9 * TAU; s += K.poly([[-58.2, 0.6 * Math.cos(a), 0.6 * Math.sin(a)], [-58, 2.2 * Math.cos(a), 2.2 * Math.sin(a)], [-58.7, 2.2 * Math.cos(a + 0.4), 2.2 * Math.sin(a + 0.4)], [-58.7, 0.6 * Math.cos(a + 0.5), 0.6 * Math.sin(a + 0.5)]], hot ? PAL.lit : G(0.7), ST('hi', 0.9)); }
  return s + shell(X, [[-58.8, 2.35], [-57, 2.7], [-54.6, 2.55]], 'front', null, { col: hot ? PAL.lit : G(0.5) }) + X.ring([-54.6, 0, 0], [1, 0, 0], 2.55, PAL.line, 1.6, 0.6) + rim(X, [[-58.8, 2.35], [-57, 2.7], [-54.6, 2.55]], PAL.line, 1.8); }
// a posed boat: pit (nose up, degrees), rol, at p, size k
function posed(C, t, o, p = [0, 0, 0], k = 1) { let Q = rotCam(C, [0, 1, 0], -(o.pit || 0) * deg, [0, 0, 0]); if (o.yaw) Q = rotCam(Q, [0, 0, 1], o.yaw * deg, [0, 0, 0]); if (o.rol) Q = rotCam(Q, [1, 0, 0], o.rol * deg, [0, 0, 0]); const w = C.P(p); return `<g transform="translate(${f(w[0])} ${f(w[1])})${k !== 1 ? ` scale(${k})` : ''}"${o.op !== undefined && o.op < 1 ? ` opacity="${f(o.op)}"` : ''}>${boat(shop(Q), t, o)}</g>`; }

// the sea: water in layers that get darker with depth, below the surface at height zs; the far surface, and the near one
const DPT = d => mix(mix(PAL.ground, PAL.dim, 0.2 * Math.exp(-d / 26)), DEEP, clamp(1 - Math.exp(-Math.max(0, d) / 230)) * 0.8);
function sea(X, zs, t, { y0 = -16, y1 = 90, W = 420, lo = -150, wave = 0.5, side = 'back', v = 0, ph = v * t, ray = 1, edge = () => 1.5 } = {}) { const { K } = X, wz = (x, y) => zs + wave * (Math.sin(x * 0.11 + t * 1.3 + y * 0.07) + 0.5 * Math.sin(x * 0.23 - t * 1.7 + y * 0.13)); let s = ''; const xs = range(-W, W, 150);
  if (side === 'back') { if (zs > 260) return K.poly([[-W, y0, lo - 60], [W, y0, lo - 60], [W, y0, 260], [-W, y0, 260]], DPT(zs), 'stroke="none"');
    const n = 26, h = (zs - lo) / n; for (let i = 0; i < n; i++) { const a = zs - i * h; const u = i ? 0.3 : 0.3 + 1.6 * wave; s += K.poly([[-W, y0, a + u], [W, y0, a + u], [W, y0, a - h], [-W, y0, a - h]], DPT(i * h), 'stroke="none"'); } s += FX.rays(X, zs - 1, t, { y: y0, W: Math.min(W, 260), op: ray * 0.95 * Math.exp(-Math.max(0, zs) / 110) });
    s += K.poly(xs.map(x => [x, y0, wz(x, y0)]).concat([[W, y1, zs], [-W, y1, zs]]), GD(0.3), 'stroke="none"'); for (let j = 0; j < 17; j++) { const y = lerp(y0, y1, Math.pow(j / 16, 1.3)); s += K.line(xs.map(x => [x, y, wz(x - ph, y)]), sc(PAL.dim, 1.6, 0.55 - 0.018 * j)); } return s + FX.glitter(X, zs, t, { y0, y1, W: Math.min(W, 220), v, ph }); }
  return zs > 260 ? '' : K.poly(xs.map(x => [x, y0, wz(x, y0)]).concat((edge.fine ? range(-W, W, 480) : xs).slice().reverse().map(x => [x, edge(x), wz(x, edge(x))])), GD(0.45), 'fill-opacity="0.5" stroke="none"') + K.line(xs.map(x => [x, y0, wz(x, y0)]), sc(PAL.line, 2.6, 0.9)) + K.line(xs.map(x => [x, y0 * 0.45, wz(x - ph, y0 * 0.45)]), sc(PAL.line, 1.6, 0.6)); }
// specks streaming past, seen under water
const specks = (X, t, v, zs, { n = 70, W = 95, H = 60, op = 0.45, ph = v * t } = {}) => { let s = ''; for (let i = 0; i < n; i++) { const p = [mod(h1(i * 3) * 2 * W - ph * (0.7 + 0.5 * h1(i)), 2 * W) - W, 26 * h1(i * 7) - 6, (h1(i * 5) - 0.5) * 2 * H]; if (p[2] < zs - 2) s += X.seg(p, add(p, [0.6 + v * 0.13, 0, 0]), PAL.dim, 1.8, op); } return s; };
const jets = (X, p, dir, t, k, { n = 14, L = 9, sp = 3, r = 0.7, g = 'puff' } = {}) => { if (k < 0.02) return ''; let s = ''; for (let i = 0; i < n; i++) { const u = mod(t * 1.5 + i / n + h1(i) * 0.1, 1), q = add(p, add(scl(dir, L * u), scl(hv(i), sp * u * 0.5))); s += X.glow(q, r * (0.6 + 1.8 * u), k * 0.9 * (1 - u), g); } return s; };
const bubbles = (X, p, t, k, { n = 24, H = 18, sp = 2, r = 0.3, v = 0.5 } = {}) => { if (k < 0.02) return ''; let s = ''; for (let i = 0; i < n; i++) { const u = mod(t * v * (0.8 + 0.5 * h1(i)) + h1(i * 3), 1); s += X.ball(add(p, [(h1(i * 5) - 0.5) * sp * (1 + u) + 0.3 * Math.sin(t * 5 + i), (h1(i * 7) - 0.5) * sp, H * u]), r * (0.4 + 0.9 * h1(i * 9)), 'bW', k * Math.min(1, (1 - u) * 3)); } return s; };

// ==== ZB the boat in the sea. dep: metres under the surface (0 = on top), pit, tank, vent, blow, spd, cut, mast ===================
const CB = camera(-26, 14), XB = shop(CB);
const boatView = (name, CB, XB) => reg(name, CB, (t, o = {}) => { const X = XB, { K } = X, dep = o.dep || 0, zs = 2.4 + dep, spd = d0(o.spd, 0.4), jump = o.jump || 0; let s = sea(X, zs, t, { v: spd * 12, ph: 12 * RUN(o, 'spd', t, 0.4) }) + specks(X, t, spd * 22, zs, { W: 130, H: 70, ph: 22 * RUN(o, 'spd', t, 0.4) });
  if (o.hill) s += hill(X, t, o);
  if (o.floor) { const z = -34, m = RUN(o, 'spd', t, 0.4) * 12; s += K.poly([[-300, -30, z], [300, -30, z], [300, 120, z], [-300, 120, z]], mix(DARK, '#8d8a72', 0.4), 'stroke="none"'); for (let i = 0; i < 60; i++) { const x = mod(h1(i) * 500 - m, 500) - 250, y = -24 + 130 * h1(i * 3), q = 2 + 7 * h1(i * 7); s += K.poly([[x - q, y, z], [x - q * 0.3, y, z + q * 0.6], [x + q * 0.5, y, z + q * 0.45], [x + q, y, z]], mix(DARK, '#8d8a72', 0.55), ST('mid', 0.8)); } s += K.poly([[-300, -30, z], [300, -30, z], [300, -30, z - 90], [-300, -30, z - 90]], mix(DARK, '#8d8a72', 0.25), ST('mid', 1.4)); }
  if (o.ray) for (let i = 0; i < 40; i++) { const x = -90 + 180 * h1(i), u = mod(t * 0.9 + h1(i * 3), 1), z = lerp(zs + 46, zs - 9, u), op = z > zs ? 1 : 1 - (zs - z) / 9; s += X.stroke([[x, -4, z], [x + 1.2, -4, z + 6]], 0.5, PAL.lit, o.ray * op * Math.min(1, u * 6)) + (u > 0.84 ? X.glow([x, -4, zs - 6 * h1(i)], 3, o.ray * (1 - u) * 6) : ''); }
  if (o.ship) s += ship(X, [o.sx === undefined ? 24 : o.sx, 44, zs], t, 1);
  if (o.tow) { const L = range(0, 1, 60).map(u => [-57 - 230 * u * o.tow, 0, 4.5 * Math.exp(-u * 40) - 5 * sm(u * 3) + 1.2 * Math.sin(u * 14 - t * 1.6) * u]); s += X.stroke(L, 0.5, PAL.line); for (let i = 26; i < 60; i += 2) s += X.ball(L[i], 1.1, (Math.floor(t * 6) + i) % 6 < 2 ? 'bP' : 'bE'); }
  if (o.wire) { const L = range(0, 1, 50).map(u => [22 - 210 * u * o.wire, 0, lerp(10, zs - 1.2, sm(u * 2.2)) + 0.4 * Math.sin(u * 20 - t * 2)]); s += X.stroke(L, 0.4, PAL.lit); for (let k = 0; k < 7; k++) { const u = mod(t * 0.45 + k / 7, 1); s += K.line(range(-180, 160, 60).map(x => [x, 0, zs + 42 - 58 * u + 0.8 * Math.sin(x * 0.05)]), sc(PAL.lit, 3, 0.8 * (1 - u) * Math.min(1, u * 5))); } }
  const bob = dep < 0.5 ? 0.5 * Math.sin(t * 0.9) : 0.4 * Math.sin(t * 0.6), p = [0, 0, bob + jump]; let b = Object.assign({}, o, { spd });
  // wake behind the pump jet
  if (spd > 0.05) for (let i = 0; i < 26; i++) { const u = mod(0.35 * t + 0.7 * RUN(o, 'spd', t, 0.4) + h1(i), 1), a = i * 2.4 - t * 4; s += X.glow(add(p, [-59 - 44 * u * (0.5 + 0.5 * spd), 2.2 * Math.cos(a + u * 4) * (1 + u), 2.2 * Math.sin(a + u * 4) * (1 + u)]), 0.7 + 1.6 * u, 0.4 * (1 - u) * Math.min(1, spd * 1.5), 'puff'); }
  { const w = CB.P(p), lt = Math.exp(-dep / 60) * (dep < 3 ? 0.6 : 1); if (dep > 1.5) s += FX.snow(X, t, spd * 16, zs, { ph: 16 * RUN(o, 'spd', t, 0.4) }) + `<ellipse cx="${f(w[0])}" cy="${f(w[1])}" rx="78" ry="26" fill="url(#coolG)" opacity="${f((0.2 + 0.16 * lt) * d0(o.op, 1))}" transform="rotate(${f(-8 - (o.pit || 0))} ${f(w[0])} ${f(w[1])})"/>`; b.fx = lt; }
  s += posed(CB, t, b, p);
  for (const x of [-46, 42, 46]) { const up = [0, 0, 1], A = add(p, [x, -0.4, rAt(PROF, x) + 0.2]), B = add(p, [x, -0.4, -rAt(PROF, x) - 0.2]); s += jets(X, A, up, t + x, o.vent || 0, { L: dep > 3 ? 14 : 11, sp: 4, r: 0.8 }) + (dep > 2 ? bubbles(X, A, t, o.vent || 0, { n: 26, H: Math.min(40, dep), sp: 3 }) : '') + jets(X, B, [0, 0, -1], t + x, o.blow || 0, { L: 7, sp: 6, r: 0.9 }) + bubbles(X, B, t, o.blow || 0, { n: 40, H: Math.min(34, dep + 10), sp: 9, r: 0.45, v: 0.8 });
    if (o.inflow) for (let i = 0; i < 5; i++) { const u = mod(t * 1.1 + i / 5, 1); s += X.seg(add(B, [(i - 2) * 1.1, 0, -9 + 8 * u]), add(B, [(i - 2) * 1.1, 0, -6.6 + 8 * u]), '#cfe8f1', 5, o.inflow * Math.min(1, u * 5, (1 - u) * 5)); } }
  if (dep < 9) { const rx = x => x > -57 && x < 57 ? rAt(PROF, x) : 0, eg = x => { const r = rx(x), z = zs - bob; return z < r && jump < 1 ? -Math.sqrt(r * r - z * z) : 1.5; }; eg.fine = 1; s += sea(X, zs, t, { side: 'front', v: spd * 12, ph: 12 * RUN(o, 'spd', t, 0.4), edge: eg }); { const W0 = x => eg(x), wet = x => { const r = rx(x), z = zs - bob; return r > 0.3 && Math.abs(z) < r; }; for (let i = 0; i < 90; i++) { const x = mod(h1(i * 3) * 130 - RUN(o, 'spd', t, 0.4) * 14, 130) - 70, near = x > -57 && x < 57; if (near && !wet(x)) continue; if (!near && (x > 0 || dep > 1 || spd < 0.1)) continue; const y = (near ? W0(x) : (h1(i * 5) - 0.5) * 9) - 0.3 - 2.2 * h1(i * 7), l = 1.2 + 3.2 * h1(i * 9), a = 0.35 + 0.45 * Math.sin(t * 2 + i * 1.7); if (a > 0.05) s += K.line([[x, y, zs + 0.5], [x + l, y - 0.25, zs + 0.5]], sc(FX.WHT, 2.6, a * Math.min(1, 0.35 + spd))); } }
    if (dep < 1 && jump < 1 && spd > 0.1) s += FX.spray(X, [55, -2, zs], t, Math.min(1, spd * 1.4), { w: 4, h: 5, v: 16, n: 34 }); if (o.vent && dep < 8) for (const x of [-46, 42, 46]) s += FX.spray(X, [x, -1, zs], t + x, o.vent * 0.9, { w: 3.4, h: 9 - dep * 0.7, n: 30 });
    if (spd > 0.1 && dep < 1) for (let i = 0; i < 30; i++) { const u = mod(t * 0.6 + h1(i), 1); s += X.glow([56 - 80 * u, -5 - 9 * u, zs + 0.6 * Math.sin(i + t * 4)], 1 + 2 * u, 0.5 * (1 - u), 'puff'); } }
  if (jump > 1) { s += FX.spray(X, [28, -4, zs], t, clamp(jump / 5), { w: 40, h: 26, n: 150 }); } if (jump > 1) for (let i = 0; i < 70; i++) { const u = mod(t * 0.9 + h1(i), 1), a = i * 2.4; s += X.glow([10 + 46 * Math.cos(a) * h1(i * 3), 12 * Math.sin(a), zs + (14 * h1(i * 7) * 4 * u * (1 - u))], 1.4 + 2.6 * u, 0.75 * (1 - u) * clamp(jump / 6), 'puff'); }
  if (o.ping) s += pings(X, [56, 0, 0], t, o.ping);
  return s; });
boatView('ZB', CB, XB);
{ const C = camera(-64, 15); boatView('ZBF', C, shop(C)); } // from ahead of the bow, narrow enough for the tall crop
const pings = (X, c, t, k, L = 90, col = PAL.lit) => { let s = ''; for (let i = 0; i < 3; i++) { const u = mod(t * 0.45 + i / 3, 1); s += X.K.line(range(-0.55, 0.55, 26).map(a => add(c, [L * u * Math.cos(a), 0, L * u * Math.sin(a)])), sc(col, 5 * (1 - u) + 1.5, k * (1 - u) * Math.min(1, u * 8))); } return s; };
// a grey ship on the surface at p, length about 60 * k
function ship(X, p, t, k = 1, { col = G(0.5), br = 0 } = {}) { const { K, S } = X, b = 0.5 * Math.sin(t * 0.8), q = (x, y, z) => add(p, [x * k, y * k, z * k + b]); let s = '';
  s += K.poly([q(-30, -5, -1), q(26, -5, -1), q(36, 0, 6), q(28, -5.4, 5), q(-30, -5.4, 5)], col, ST('hi', 1.4)) + K.poly([q(-30, -5.4, 5), q(28, -5.4, 5), q(36, 0, 6), q(28, 5, 5), q(-30, 5, 5)], G(0.62), ST('hi', 1.2)); const bx = (x0, x1, y, z0, z1, c) => X.cbox(p[0] + x0 * k, p[0] + x1 * k, p[1] - y * k, p[1] + y * k, p[2] + z0 * k + b, p[2] + z1 * k + b, c); s += bx(-14, 6, 3.4, 5, 10, G(0.55)) + bx(-4, 5, 2.6, 10, 14, G(0.66)) + bx(-11, -8, 1.4, 10, 14.5, GL(0.6)) + X.stroke([q(1, 0, 14), q(1, 0, 24)], 0.5 * k, PAL.line) + X.stroke([q(-3, 0, 20), q(5, 0, 20)], 0.3 * k, PAL.line); for (let i = 0; i < 6; i++) s += X.ball(q(-3 + i * 1.3, -2.7, 12.4), 0.32 * k, 'bP'); s += bx(16, 20, 1.6, 5.4, 7.4, G(0.7)) + X.stroke([q(20, -0.4, 6.8), q(25, -0.4, 7.8)], 0.5 * k, PAL.line); return s; }
// the underwater mountain; o.gap: metres between the bow and the rock
function hill(X, t, o) { const { K } = X, x0 = 58 + d0(o.gap, 60); let s = ''; const H = (x, y) => -78 + 112 / (1 + Math.exp(-(x - x0 - 4 + 0.3 * Math.abs(y - 6)) / 7)) - 0.35 * Math.max(0, x - x0 - 40) + 5 * Math.sin(x * 0.21) * Math.sin(y * 0.3) + 3 * Math.sin(x * 0.5 + y);
  const L = []; for (let i = -4; i < 17; i++) for (let j = 0; j < 6; j++) { const x = x0 - 45 + i * 9, y = -8 + j * 9, q = [[x, y], [x + 9, y], [x + 9, y + 9], [x, y + 9]].map(([a, b]) => [a, b, H(a, b)]), nn = norm(cross(sub(q[1], q[0]), sub(q[3], q[0]))); L.push({ d: X.C.D([x, y, 0]), s: K.poly(q, mix(DARK, '#8d8a72', 0.25 + 0.5 * lam(nn)), ST('lo', 0.8)) }); }
  s += paint(L); s += K.poly(range(x0 - 66, x0 + 114, 40).map(x => [x, -8, H(x, -8)]).concat([[x0 + 114, -8, -140], [x0 - 66, -8, -140]]), mix(DARK, '#8d8a72', 0.3), ST('mid', 1.4)); return s; }

root.Sub = { shop, reg, R, PROF, rAt, shell, rim, boat, posed, jet, sea, specks, jets, bubbles, pings, ship, hill, DPT, halfDisc, deckY, DARK, DEEP, G, GD, GL, d0, nof, box, CB, XB };
for (const k in Q.views) if (!N['view' + k]) { N['view' + k] = Q.views[k]; N['K' + k] = { P: Q.cams[k].P }; }
})(window);
