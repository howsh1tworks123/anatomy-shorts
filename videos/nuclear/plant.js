// Nuclear power plant, the machines: moving cutaways for the long video (adds views to window.Nuc). Loaded after nuclear.js.
// Every view is a pure function of the time t, the event times in window.EV and the eased state o.
// Units differ per view and are given above each one; example plant: Olkiluoto 3 (EPR).
(function (root) {
const N = root.Nuc, { kit, camera, ST, PAL, mix, range, clamp, f, deg, fillFor, norm, cross, add, scl, sub, dot, cone, lerp } = root.Plane.lib;
const { faceText, ringAt, spline } = root.Start, { tools, sm, h1, hv, mod, lerp3, sc, paint, EV } = N.lib, TAU = 2 * Math.PI;
const DARK = mix(PAL.ground, '#000000', 0.35), STEEL = mix(PAL.ground, PAL.line, 0.2), COLD = mix(PAL.ground, PAL.dim, 0.55), HOT = mix(PAL.lit, PAL.ground, 0.15), LV = norm([-0.45, -0.55, 0.8]);
const lam = n => Math.max(0, dot(n, LV)), nof = s => s.replace('fill="none"', '');
const since = k => root.T_ - EV(k);
// ease helpers on events: 0 before the word, 1 after d seconds
const on = (t, k, d = 0.8) => sm((t - EV(k)) / d);

// tools for turned bodies, cut in half at y = c.y, and pipes. All profiles are [[r, z], ...] from the bottom up.
function shop(C) {
  const X = tools(C), { K, S } = X, r = C.r;
  const strip = (q, col) => K.poly(q, col, `stroke="${col}" stroke-width="0.7" vector-effect="non-scaling-stroke"`);
  // the far inside of a cut body
  X.inside = (c, prof, tone = 'mid', { n = 20, tint, k = 0 } = {}) => { let s = ''; for (let i = 0; i + 1 < prof.length; i++) { const [r0, z0] = prof[i], [r1, z1] = prof[i + 1]; if (r0 < 1e-3 && r1 < 1e-3) continue; for (let j = 0; j < n; j++) { const a = Math.PI * j / n, b = Math.PI * (j + 1) / n, m = (a + b) / 2, nn = norm([-Math.cos(m) * (z1 - z0 || 1e-6), -Math.sin(m) * (z1 - z0 || 1e-6), r1 - r0]); if (dot(nn, C.d) <= -0.02) continue;
      let col = fillFor(tone, lam(nn)); if (tint) col = mix(col, tint, k); s += strip([[r0 * Math.cos(a), r0 * Math.sin(a), z0], [r0 * Math.cos(b), r0 * Math.sin(b), z0], [r1 * Math.cos(b), r1 * Math.sin(b), z1], [r1 * Math.cos(a), r1 * Math.sin(a), z1]].map(p => add(c, p)), col); } } return s; };
  // the outside of a whole body
  X.turned = (c, prof, tone = 'mid', { n = 40, solid, rings = null, op = 1, sw = 1.4 } = {}) => { let s = ''; for (let i = 0; i + 1 < prof.length; i++) { const [r0, z0] = prof[i], [r1, z1] = prof[i + 1]; for (let j = 0; j < n; j++) { const a = TAU * j / n, b = TAU * (j + 1) / n, m = (a + b) / 2, dz = z1 - z0, nn = norm([Math.cos(m) * dz, Math.sin(m) * dz, (r0 - r1) || 1e-6]); if (dot(nn, C.d) <= 0) continue;
      const base = solid ? mix(solid, PAL.ground, 0.38 * (1 - lam(nn))) : fillFor(tone, lam(nn)); s += strip([[r0 * Math.cos(a), r0 * Math.sin(a), z0], [r0 * Math.cos(b), r0 * Math.sin(b), z0], [r1 * Math.cos(b), r1 * Math.sin(b), z1], [r1 * Math.cos(a), r1 * Math.sin(a), z1]].map(p => add(c, p)), base); } }
    for (const e of [-1, 1]) s += K.line(prof.map(([q, z]) => add(c, add(scl(r, e * q), [0, 0, z]))), ST(tone, sw)); (rings || [0, prof.length - 1]).forEach(i => { const [q, z] = prof[i]; if (q > 1e-3) s += arc(c, q, z, tone, sw, i === prof.length - 1 && C.d[2] > 0); }); return op < 1 ? `<g opacity="${f(op)}">${s}</g>` : s; };
  const vis = Math.atan2(C.d[1], C.d[0]); const arc = (c, q, z, tone, sw, all) => K.line(range(all ? 0 : vis - Math.PI / 2, all ? TAU : vis + Math.PI / 2, 40).map(a => add(c, [q * Math.cos(a), q * Math.sin(a), z])), ST(tone, sw)); X.arc = arc;
  // the cut wall between an outer and an inner profile, both sides
  X.wall = (c, out, inn, { sides = [-1, 1], tone = 'hi' } = {}) => sides.map(e => K.cut(out.map(([q, z]) => add(c, [e * q, 0, z])).concat(inn.slice().reverse().map(([q, z]) => add(c, [e * q, 0, z]))), tone, 1.6)).join('');
  // water in a cut body: the cut plane between z0 and z1, and the surface behind it
  X.water = (c, prof, z0, z1, col = PAL.dim, op = 0.3, { top = true, wave = 0, t = 0 } = {}) => { const at = z => { for (let i = 0; i + 1 < prof.length; i++) { const [a, b] = [prof[i], prof[i + 1]]; if (z >= Math.min(a[1], b[1]) - 1e-6 && z <= Math.max(a[1], b[1]) + 1e-6 && b[1] !== a[1]) return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); } return prof[prof.length - 1][0]; };
    if (z1 <= z0 + 0.01) return ''; const zs = [z0].concat(prof.map(p => p[1]).filter(z => z > z0 && z < z1), [z1]).sort((a, b) => a - b), R = zs.map(z => [at(z), z]), q = R.map(([u, z]) => add(c, [u, 0, z])).concat(R.slice().reverse().map(([u, z]) => add(c, [-u, 0, z]))), rt = at(z1);
    let s = K.poly(q, col, `fill-opacity="${f(op)}"`); if (top) s += K.poly(range(0, Math.PI, 30).map(a => add(c, [rt * Math.cos(a), rt * Math.sin(a), z1 + wave * Math.sin(a * 9 + t * 7)])), col, `fill-opacity="${f(Math.min(1, op * 1.6))}" ${nof(sc(PAL.line, 1.6, 0.7))}`) + K.line([add(c, [-rt, 0, z1]), add(c, [rt, 0, z1])], sc(PAL.line, 1.6, 0.8)); return s; };
  // a pipe of radius q along a path (world units, so it scales with the zoom), and things running through it
  const pl = P => P.map(p => { const w = C.P(p); return f(w[0]) + ',' + f(w[1]); }).join(' ');
  const stroke = (P, w, col, op = 1, extra = '') => `<polyline points="${pl(P)}" fill="none" stroke="${col}" stroke-opacity="${f(op)}" stroke-width="${f(w)}" stroke-linejoin="round" ${extra.includes('linecap') ? '' : 'stroke-linecap="butt"'} ${extra}/>`; X.stroke = stroke;
  X.pipe = (P, q, col = STEEL, { edge = PAL.line, open = false, op = 1 } = {}) => stroke(P, 2 * q + 0.22 * Math.sqrt(q), edge, op) + stroke(P, 2 * q, col, op) + stroke(P.map(p => add(p, scl(C.u, q * 0.45))), q * 0.5, '#ffffff', open ? 0.05 : 0.13 * op);
  const lens = P => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(...sub(P[i], P[i - 1]))); return L; };
  X.along = P => { const L = lens(P), T = L[L.length - 1]; const g = u => { const d = clamp(u) * T; let i = 1; while (i < P.length - 1 && L[i] < d) i++; const w = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); return { p: lerp3(P[i - 1], P[i], clamp(w)), dir: norm(sub(P[i], P[i - 1])) }; }; g.len = T; return g; };
  // streaks running through a pipe, evenly spaced
  X.flow = (P, q, t, v, col, { gap = 7, len = 3, op = 0.9, n = 2 } = {}) => { let s = ''; for (let k = 0; k < n; k++) { const o = scl(C.u, q * (n > 1 ? (k / (n - 1) - 0.5) : 0)); s += stroke(P.map(p => add(p, o)), q * 0.34, col, op, `stroke-dasharray="${f(len)} ${f(gap - len)}" stroke-dashoffset="${f(-(t * v + k * gap * 0.43))}"`); } return s; };
  X.steam = (P, t, v, n, r0, op = 0.6) => { const A = X.along(P); let s = ''; for (let i = 0; i < n; i++) { const u = mod(t * v / A.len + i / n, 1), { p } = A(u); s += X.glow(add(p, scl(hv(i), r0 * 0.3)), r0 * (0.8 + 0.4 * h1(i)), op * Math.min(1, u * 8, (1 - u) * 8), 'puff'); } return s; };
  X.arrow = (a, b, col = PAL.lit, w = 6, hd = 22, op = 1) => op < 0.01 ? '' : `<g opacity="${f(op)}">${S.arrow(a, b, col, w, hd * (X.px || 0.1))}</g>`;
  X.txt = (p, size, s, opt) => faceText(K, (u, v) => [p[0] + u, p[1], p[2] + v], 0, 0, size, s, opt);
  X.strip = strip; return X; }
// round the corners of a profile (corner cutting); i0..i1 limits it to a stretch
const rnd = (P, i0 = 0, i1 = P.length - 1, k = 3) => { let Q = P.slice(i0, i1 + 1); for (let n = 0; n < k; n++) { const R = [Q[0]]; for (let i = 0; i + 1 < Q.length; i++) { const a = Q[i], b = Q[i + 1]; if (i > 0) R.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]); if (i + 2 < Q.length) R.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } R.push(Q[Q.length - 1]); Q = R; } return P.slice(0, i0).concat(Q, P.slice(i1 + 1)); };
const views = {}, cams = {}; const reg = (k, C, fn) => { views[k] = fn; cams[k] = C; };
const bend = (P, n = 8) => spline(P, n);
// ---- parts used by several views ----
// a fuel bundle as a tall box with grids; z0..z1, side w
const bundle = (X, x, y, w, z0, z1, { col = mix(PAL.ground, PAL.line, 0.2), glow = 0, grids = 6, rods = 4 } = {}) => { const { K, C } = X, h = w / 2, fc = [[[x - h, y - h], [x + h, y - h], norm([0, -1, 0])], [[x - h, y + h], [x - h, y - h], [-1, 0, 0]]]; let s = '';
  for (const [a, b, n] of fc) { const c = mix(mix(col, PAL.ground, 0.4 * (1 - lam(n))), PAL.lit, Math.min(1, glow * 1.35)); s += K.poly([[...a, z0], [...b, z0], [...b, z1], [...a, z1]], c, ST('mid', 1)); for (let i = 1; i < rods; i++) { const u = i / rods, p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; s += K.line([[...p, z0], [...p, z1]], sc(PAL.line, 1, 0.45)); } for (let i = 0; i <= grids; i++) { const z = z0 + (z1 - z0) * i / grids, d = (z1 - z0) * 0.011; s += K.poly([[...a, z - d], [...b, z - d], [...b, z + d], [...a, z + d]], mix(PAL.ground, PAL.line, 0.42), ST('mid', 0.8)); } }
  s += K.poly([[x - h, y - h, z1], [x + h, y - h, z1], [x + h, y + h, z1], [x - h, y + h, z1]], mix(PAL.ground, PAL.line, 0.4), ST('hi', 1)); return s; };

// ==== RV the reactor vessel, cut in half (1 unit = 10 cm) ===============================================================
// o.core 0..1 fuel lowered in, o.pow heat, o.rod 0 in .. 1 out, o.fl water moving, o.lid 0 on .. 1 lifted, o.lvl water level 0..1, o.melt
const RVo = rnd([[0, -8], [15, -7], [27, 2], [27, 24], [27, 72], [31, 78], [31, 92], [34, 92], [34, 98]], 0, 3), RVi = rnd([[0, -5.4], [13.5, -4.6], [24.5, 4], [24.5, 24], [24.5, 98]], 0, 3);
const HDo = rnd([[34, 98], [34, 104], [29, 104.6], [25, 116], [12, 122], [0, 122]], 2, 5), HDi = rnd([[24.5, 98], [24.5, 101], [24, 111], [12, 118.6], [0, 118.6]], 1, 4);
const CRV = camera(-24, 13), XRV = shop(CRV);
// a speed setting added up over time by the renderer (o.$), or the plain t * setting
const RUN$ = (o, k, d) => o.$ && o.$[k] !== undefined ? o.$[k] : d;
reg('RV', CRV, (t, o = {}) => { const X = XRV, { K, S } = X, O = [0, 0, 0], pw = o.pow === undefined ? 0.8 : o.pow, fl = o.fl === undefined ? 1 : o.fl, rod = o.rod === undefined ? 0.9 : o.rod, lid = o.lid || 0, core = o.core === undefined ? 1 : o.core, lvl = o.lvl === undefined ? 1 : o.lvl, melt = o.melt || 0; let s = '';
  s += X.inside(O, RVi, 'mid') + X.wall(O, RVo, RVi);
  // core barrel, bottom plate, top plate
  const B = 20.5, z0 = 15, z1 = 57, zu = 90; s += X.inside(O, [[B, 9], [B, zu]], 'lo');
  // nozzles: cold in on the left, hot out on the right
  for (const [e, col] of [[-1, COLD], [1, HOT]]) { s += X.pipe([[e * 24, 0, 85], [e * 62, 0, 85]], 6.4, mix(PAL.ground, col, 0.75)) + X.flow([[e * (e < 0 ? 62 : 22), 0, 85], [e * (e < 0 ? 24 : 62), 0, 85]], 6, RUN$(o, 'fl', t * fl), 26, e < 0 ? '#e2f4fa' : '#ffd9ae', { gap: 13, len: 6, n: 3 }) + X.ring([e * 62, 0, 85], [1, 0, 0], 6.4, PAL.line, 2.6, 1); }
  for (const x of [-9, 9]) s += X.ring([x, 23, 85], [0, 1, 0], 5.6, PAL.line, 2, 0.8) + K.poly(ringAt([x, 22.9, 85], [0, 1, 0], 5.6, 30), mix(PAL.ground, x < 0 ? COLD : HOT, 0.6), ST('mid', 1));
  // the fuel, back rows first
  const L = [], w = 4.2; for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const x = (i - 4) * w, y = j * w + 1.4; if (Math.hypot(x, y) > 19.2) continue; const k = clamp(core * 46 - (i + (4 - j) * 9) * 1) , dz = (1 - sm(k)) * 70; if (k <= 0) continue; const g = pw * (0.5 + 0.12 * Math.sin(t * 5 + i * 2 + j)) * (1 - 0.35 * Math.hypot(x, y) / 19);
    const M = melt * clamp(1.5 - Math.hypot(x, y) / 16); L.push({ d: CRV.D([x, y, 0]), s: bundle(X, x, y, w * 0.94, z0 + dz, lerp(z1, 30, sm(M * 1.4)) + dz, { glow: Math.max(g, M), grids: 8, rods: 5 }) }); }
  if (pw > 0.02) s += X.glow([0, 6, 36], 48, 0.6 * pw); s += paint(L); if (pw > 0.02) s += X.glow([0, 0, 36], 40, 0.25 * pw * (0.9 + 0.1 * Math.sin(t * 6)));
  if (melt > 0.02) { s += X.glow([0, 0, 24], 30 * melt, 0.8 * melt) + K.poly([[-15 * melt, 0, 15], [-9, 0, 15 + 11 * melt], [3, 0, 15 + 15 * melt + Math.sin(t * 2)], [12 * melt, 0, 15 + 8 * melt], [16 * melt, 0, 15]], mix(PAL.lit, '#fff3d6', 0.3 + 0.2 * Math.sin(t * 4)), sc(PAL.lit, 2).replace('fill="none"', '')); for (let i = 0; i < 9; i++) { const u = mod(t * 0.35 + h1(i), 1); s += X.ball([(h1(i * 3) - 0.5) * 24, 0, 15 - 17 * u * u], 1.1, 'bP', melt * (1 - u)); } }
  s += X.wall(O, [[21.6, 9], [21.6, zu]], [[B, 9], [B, zu]], { tone: 'mid' }) + K.cut([[-B, 0, 12], [B, 0, 12], [B, 0, 14], [-B, 0, 14]], 'mid') + K.cut([[-B, 0, 60], [B, 0, 60], [B, 0, 61.4], [-B, 0, 61.4]], 'mid');
  // the steel reflector round the core
  for (const e of [-1, 1]) s += K.cut([[e * 18.9, 0, 14], [e * B, 0, 14], [e * B, 0, 59], [e * 18.9, 0, 59]], 'mid');
  // control rods, their guide tubes and the drives on the lid
  for (let i = 0; i < 5; i++) { const x = (i - 2) * 8.4, up = 41 * rod, zz = z0 + 1 + up + lid * 60; for (const d of [-1.2, 0, 1.2]) s += X.stroke([[x + d, 0, zz], [x + d, 0, zz + 42]], 0.55, '#0e2145') + X.stroke([[x + d - 0.3, 0, zz], [x + d - 0.3, 0, zz + 42]], 0.12, PAL.line, 0.9) + X.stroke([[x + d + 0.3, 0, zz], [x + d + 0.3, 0, zz + 42]], 0.12, PAL.line, 0.9); s += S.box(x - 2, x + 2, -0.8, 0.8, zz + 42, zz + 43.6, 'hi') + X.stroke([[x, 0, zz + 43.6], [x, 0, 150 + lid * 60]], 0.8, PAL.line, 0.8); }
  // water: cold down the gap, up through the core, hot out
  const zl = lerp(4, 97.5, lvl); s += X.water(O, RVi, -4.6, zl, PAL.dim, 0.17, { top: lvl < 0.995, wave: 0.4, t });
  if (fl > 0.02) { for (const e of [-1, 1]) for (let i = 0; i < 16; i++) { const u = mod(t * 0.42 * 1 + i / 16, 1), P = X.along(e < 0 ? DNL : DNR), q = P(u); s += X.glow(q.p, 1.9, 0.8 * fl, 'puff') + X.seg(add(q.p, scl(q.dir, -3.4)), q.p, '#e2f4fa', 3, 0.8 * fl); }
    for (let i = 0; i < 46; i++) { const u = mod(t * (0.5 + 0.1 * h1(i)) + h1(i * 3), 1), x = (h1(i * 7) - 0.5) * 38, z = lerp(6, 80, u), k = clamp((z - 15) / 42), c = mix('#cfe8f1', PAL.lit, k), xx = z > 66 ? x + (24 - x) * sm((z - 66) / 16) : x; s += X.seg([xx, 0, z], [xx, 0, z + 4], c, 3, 0.85 * fl * Math.min(1, u * 9, (1 - u) * 9)); } }
  // steam when it boils dry
  if (lvl < 0.97) for (let i = 0; i < 30; i++) { const u = mod(t * 0.5 + h1(i), 1); s += X.glow([(h1(i * 5) - 0.5) * 40, 0, zl + u * (100 - zl)], 4 + 4 * u, 0.4 * (1 - u), 'puff'); }
  // the lid with bolts and rod drives
  const H = [0, 0, lid * 60]; s += X.inside(H, HDi.slice().reverse().map(p => p).reverse(), 'mid') + X.wall(H, HDo, HDi);
  for (const e of [-1, 1]) { s += S.box(e * 29.2 - 1, e * 29.2 + 1, -1, 1, 93 + lid * 60, 109 + lid * 60, 'hi') + S.box(e * 29.2 - 1.8, e * 29.2 + 1.8, -1.8, 1.8, 104.4 + lid * 60, 107 + lid * 60, 'hi'); }
  for (let i = 0; i < 5; i++) { const x = (i - 2) * 8.4, zt = [112, 116, 119, 116, 112][i] + lid * 60; s += S.tube([x, 0, zt], [x, 0, 150 + lid * 60], 1.9, 'mid') + S.tube([x, 0, 136 + lid * 60], [x, 0, 147 + lid * 60], 2.7, 'hi', o.mag > 0.02) + (o.mag > 0.02 ? X.glow([x, -1, 141 + lid * 60], 9, 0.6 * o.mag) : ''); }
  return s; });
const DNL = bend([[-30, 0, 85], [-24, 0, 83], [-22.9, 0, 74], [-22.9, 0, 18], [-19, 0, 6], [-8, 0, 0], [-3, 0, 6], [-4, 0, 14]]), DNR = DNL.map(p => [-p[0], p[1], p[2]]).slice(9);

// ==== SG the steam generator, cut (1 unit = 10 cm): 24 m tall, 5,980 U-tubes ============================================
const CSG = camera(-26, 12), XSG = shop(CSG);
const SGo = rnd(rnd([[0, -16], [12, -16], [19.4, -7], [19.4, 6], [19.4, 118], [26, 134], [26, 186], [26, 206], [14, 214], [5, 216], [5, 224]], 5, 9), 0, 3), SGi = rnd(rnd([[0, -14.4], [11, -14.4], [17.8, -6], [17.8, 6], [17.8, 119], [24.4, 135], [24.4, 186], [24.4, 205], [13, 212.4], [3.6, 214.4], [3.6, 224]], 5, 9), 0, 3);
reg('SG', CSG, (t, o = {}) => { const X = XSG, { K, S } = X, O = [0, 0, 0], bo = o.boil === undefined ? 1 : o.boil, fl = 1; let s = '';
  s += X.inside(O, SGi, 'mid') + X.wall(O, SGo, SGi);
  // hot in, cold out at the bottom, with the divider
  s += K.poly([[-1, 0, -13.6], [-16.4, 0, -5.6], [-17.8, 0, 0], [-1, 0, 0]], mix(PAL.ground, PAL.lit, 0.7)) + K.poly([[1, 0, -13.6], [16.4, 0, -5.6], [17.8, 0, 0], [1, 0, 0]], mix(PAL.ground, PAL.dim, 0.5)) + K.cut([[-0.9, 0, -14.4], [0.9, 0, -14.4], [0.9, 0, 0], [-0.9, 0, 0]], 'mid');
  for (const [e, c, c2] of [[-1, HOT, '#ffd9ae'], [1, COLD, '#e2f4fa']]) { const P = [[e * 13, 0, -9], [e * 25, 0, -18], [e * 34, 0, -26]]; s += X.pipe(P, 3.9, mix(PAL.ground, c, 0.8)) + X.flow(e < 0 ? P.slice().reverse() : P, 3.6, t, 26, c2, { gap: 9, len: 4, n: 3 }); }
  // the tubes, back to front, hot side orange, turning blue on the way
  for (let j = 3; j >= 0; j--) for (let i = 9; i >= 1; i--) { const y = j * 4, r = i * 1.66 + 0.4; if (Math.hypot(r, y) > 16.6) continue; const top = 92 + r * 0.6, P = [[-r, y, 0], [-r, y, top]].concat(range(Math.PI, 0, 14).map(a => [r * Math.cos(a), y, top + r * Math.sin(a)]), [[r, y, top], [r, y, 0]]), dk = 0.45 * j / 3;
    const nseg = [[0, 2, 0.95], [1, P.length - 1, 0.62], [P.length - 2, P.length, 0.25]]; for (const [a, b, k] of nseg) s += X.stroke(P.slice(a, b), 0.86, mix(mix(PAL.ground, mix(PAL.dim, PAL.lit, k), 0.85), PAL.ground, dk)); s += X.stroke(P, 0.2, '#ffffff', 0.18 * (1 - dk)); if (j === 0) s += X.stroke(P, 0.42, i % 2 ? '#fff3d6' : '#ffd9ae', 0.95, `stroke-dasharray="3 7" stroke-dashoffset="${f(-t * 26 - i * 3.1)}"`); }
  for (const z of [22, 44, 66, 88]) s += K.cut([[-17.4, 0, z], [17.4, 0, z], [17.4, 0, z + 1], [-17.4, 0, z + 1]], 'mid', 1);
  s += K.cut([[-17.8, 0, -1.6], [17.8, 0, -1.6], [17.8, 0, 2.6], [-17.8, 0, 2.6]]);
  // the outside water, boiling harder toward the top
  const zw = 146; s += X.water(O, SGi, 2.6, zw, PAL.dim, 0.2, { wave: 0.8 * bo, t });
  for (let i = 0; i < 150; i++) { const sp = 0.32 + 0.25 * h1(i), u = mod(t * sp + h1(i * 3), 1), z = 14 + u * (zw - 14), R = z < 118 ? 16.6 : 21, x = (h1(i * 7) * 2 - 1) * R + 0.7 * Math.sin(t * 5 + i); s += X.ball([x, 0, z], 0.35 + 1.5 * u * (0.4 + h1(i * 9)), 'bW', bo * (0.35 + 0.5 * u)); }
  // separators: swirling steam throws the drops out
  for (let i = 0; i < 5; i++) { const x = (i - 2) * 9.2; s += S.box(x - 3, x + 3, 0.2, 5, 150, 170, 'lo') + K.poly([[x - 3, 0, 150], [x + 3, 0, 150], [x + 3, 0, 170], [x - 3, 0, 170]], PAL.dim, `fill-opacity="0.1" ${ST('mid', 1.2)}`);
    for (let k = 0; k < 9; k++) { const u = mod(t * 0.9 + k / 9, 1), a = u * 14 + i; s += X.glow([x + 2.1 * Math.cos(a), 0, 148 + u * 24], 1.9, 0.55, 'puff'); if (k < 4) { const v = mod(t * 1.3 + k / 4 + i * 0.2, 1), e = k % 2 ? 1 : -1; s += X.ball([x + e * (3 + 1.4 * v), 0, 168 - 22 * v * v], 0.5, 'bW', 1 - v); } } }
  // the zigzag dryer
  for (let i = 0; i < 11; i++) { const x = -20 + i * 4; s += K.line([0, 1, 2, 3, 4].map(k => [x + (k % 2 ? 1.5 : 0), 0, 180 + k * 3.4]), sc(PAL.line, 3, 0.9)); }
  for (let i = 0; i < 40; i++) { const u = mod(t * 0.55 + h1(i), 1), x0 = (h1(i * 5) * 2 - 1) * 19, z = 172 + u * 52, x = z > 196 ? x0 * (1 - sm((z - 196) / 16)) : x0; s += X.glow([x, 0, z], 3.2, 0.5 * bo * Math.min(1, u * 6, (1 - u) * 6), 'puff'); }
  const P = bend([[0, 0, 221], [0, 0, 232], [6, 0, 239], [22, 0, 241], [60, 0, 241]]); s += X.pipe(P, 4.4, mix(PAL.ground, PAL.line, 0.28)) + X.steam(P, t, 40, 14, 4.4, 0.7 * bo);
  // feed water in at the shoulder
  s += X.pipe([[58, 0, 124], [24, 0, 124]], 2.4, mix(PAL.ground, COLD, 0.9)) + X.flow([[58, 0, 124], [22, 0, 124]], 2.2, t, 22, '#e2f4fa', { gap: 7, len: 3 });
  return s; });

// ==== PZ the pressuriser, cut (1 unit = 10 cm): 14.4 m tall =============================================================
const CPZ = camera(-26, 13), XPZ = shop(CPZ);
const PZo = rnd([[0, -12], [11, -12], [16, -4], [16, 14], [16, 106], [16, 124], [11, 133], [0, 133]]), PZi = rnd([[0, -10.4], [10, -10.4], [14.4, -3], [14.4, 14], [14.4, 106], [14.4, 123], [10, 131.4], [0, 131.4]]);
// o.lvl water level, o.heat, o.spray, o.valve 0..1, o.pr pressure needle
reg('PZ', CPZ, (t, o = {}) => { const X = XPZ, { K, S } = X, O = [0, 0, 0], ht = o.heat || 0, sp = o.spray || 0, vv = o.valve || 0, zw = 12 + 100 * (o.lvl === undefined ? 0.5 : o.lvl) + 0.5 * Math.sin(t * 1.7); let s = '';
  s += X.inside(O, PZi, 'mid') + X.wall(O, PZo, PZi);
  // steam cushion
  for (let i = 0; i < 26; i++) { const a = t * 0.4 + i * 2.4, u = h1(i); s += X.glow([12 * Math.sin(a * (0.7 + u)) * 0.9, 0, zw + 6 + (118 - zw) * h1(i * 7) + 2 * Math.sin(a)], 7, 0.22, 'puff'); }
  // heaters
  for (let i = 0; i < 7; i++) { const x = (i - 3) * 3.6; s += X.glow([x, 0, 14], 9, 0.75 * ht) + X.stroke([[x, 0, -16], [x, 0, 24]], 1.3, PAL.line) + X.stroke([[x, 0, -16], [x, 0, 24]], 0.8, mix(mix(PAL.ground, PAL.line, 0.3), PAL.lit, ht)) + S.box(x - 1, x + 1, -1, 1, -19, -15, 'hi'); }
  s += X.water(O, PZi, -10.4, zw, mix(PAL.dim, PAL.lit, 0.25 * ht), 0.3, { wave: 0.5 + ht, t });
  for (let i = 0; i < 70; i++) { const u = mod(t * (0.35 + 0.3 * h1(i)) + h1(i * 3), 1), x = (h1(i * 7) * 2 - 1) * 12; s += X.ball([x + 0.6 * Math.sin(t * 6 + i), 0, 16 + u * (zw - 16)], 0.4 + 1.3 * u * h1(i * 5), 'bW', (0.15 + 0.85 * ht) * (i % 3 ? 1 : 0.6)); }
  // shower: from the cold pipe through the lid
  const SP = bend([[44, 0, -20], [44, 0, 120], [40, 0, 138], [26, 0, 143], [6, 0, 142], [0, 0, 136], [0, 0, 122]]); s += X.pipe(SP, 1.5, mix(PAL.ground, COLD, 0.9)) + (sp > 0.02 ? X.flow(SP, 1.4, t, 34, '#e2f4fa', { gap: 6, len: 3, op: sp, n: 1 }) : '') + S.box(-3, 3, -1.6, 1.6, 119, 122, 'hi');
  if (sp > 0.02) for (let i = 0; i < 80; i++) { const u = mod(t * 1.1 + h1(i), 1), a = (h1(i * 3) * 2 - 1) * 1.2, x = 13 * Math.sin(a) * Math.sqrt(u), z = 118 - (118 - zw) * u * (0.4 + 0.6 * u); s += X.seg([x, 0, z], [x + 0.4 * a, 0, z - 3], '#cfe8f1', 3, 0.9 * sp); }
  // safety valve on top, its discharge pipe and the jet
  const VP = bend([[-6, 0, 128], [-6, 0, 142], [-10, 0, 148], [-20, 0, 149], [-34, 0, 148], [-42, 0, 140], [-43, 0, 96]]); s += X.pipe(VP, 1.7, mix(PAL.ground, PAL.line, 0.26)) + S.box(-27, -17, -3.4, 3.4, 145, 153, 'hi', vv > 0.5) + S.tube([-22, 0, 153], [-22, 0, 159 + 3 * vv], 1.1, 'hi') + S.tube([-22, 0, 159 + 3 * vv], [-22, 0, 161 + 3 * vv], 4.4, 'hi'); if (vv > 0.02) { s += X.steam(VP, t, 70, 26, 3.2, 0.85 * vv); for (let i = 0; i < 26; i++) { const u = mod(t * 1.5 + i / 26, 1); s += X.glow([-43 + (h1(i) - 0.5) * 26 * u, 0, 95 - 42 * u], 3 + 9 * u, 0.6 * vv * (1 - u), 'puff'); } }
  // surge line from the loop below
  const SL = bend([[0, 0, -11], [0, 0, -24], [-6, 0, -31], [-20, 0, -33], [-60, 0, -33]]); s += X.pipe(SL, 2.4, mix(PAL.ground, HOT, 0.75)); const dir = Math.sin(t * 0.9); s += X.flow(SL, 2.2, 6 * Math.sin(t * 0.9), 3, '#ffd9ae', { gap: 7, len: 3 });
  // pressure gauge
  const G = [36, -4, 62], pr = clamp((o.pr === undefined ? 0.6 : o.pr) + 0.01 * Math.sin(t * 11)), A = v => (215 - 250 * v) * deg, gp = (a, r) => [G[0] + r * Math.cos(a), G[1], G[2] + r * Math.sin(a)]; s += X.pipe([[15, 0, 62], [24, -2, 62]], 0.8) + S.tube([G[0], 0, G[2]], [G[0], -3.9, G[2]], 13, 'hi', false, { n: 48 }) + K.poly(range(0, TAU, 48).map(a => gp(a, 11.6)), DARK, ST('lo')) + K.line(range(A(0.5), A(0.7), 12).map(a => gp(a, 9.8)), sc(PAL.dim, 7)) + K.line(range(A(0.85), A(1), 12).map(a => gp(a, 9.8)), sc(PAL.lit, 7));
  for (let i = 0; i <= 10; i++) s += K.line([gp(A(i / 10), 10.6), gp(A(i / 10), i % 5 ? 9.2 : 8)], sc(PAL.line, 2)); s += X.txt([G[0], G[1] - 0.1, G[2] - 7], 3.6, 'BAR', { fill: PAL.line }) + K.line([gp(A(pr), -2), gp(A(pr), 8.6)], sc(PAL.lit, 6)) + X.ball(G, 1.3, 'bP');
  return s; });

// ==== PP the reactor coolant pump, cut (1 unit = 10 cm) =================================================================
const CPP = camera(-28, 14), XPP = shop(CPP);
reg('PP', CPP, (t, o = {}) => { const X = XPP, { K, S } = X, O = [0, 0, 0], v = o.spd === undefined ? 1 : o.spd, a0 = (o.ang === undefined ? t * 9 : o.ang); let s = '';
  // casing (a fat bowl), suction from below, out to the right
  const Co = [[8, -30], [8, -14], [13, -10], [19, -4], [20.5, 4], [17, 12], [12, 15]], Ci = [[6, -30], [6, -13], [11, -8.4], [16.8, -3], [18, 4], [15, 10.4], [12, 12.6]]; s += X.inside(O, Ci, 'mid') + X.pipe([[14, 5, 3], [52, 5, 3]], 6.2, mix(PAL.ground, COLD, 0.8)) + X.flow([[16, 5, 3], [52, 5, 3]], 5.6, RUN$(o, 'spd', t * v), 34, '#e2f4fa', { gap: 11, len: 5, n: 3 }) + X.ring([52, 5, 3], [1, 0, 0], 6.2, PAL.line, 2.4, 1);
  const IN = bend([[-52, 0, -44], [-18, 0, -44], [-4, 0, -42], [0, 0, -34], [0, 0, -26]]); s += X.pipe(IN, 6, mix(PAL.ground, COLD, 0.8)) + X.flow(IN, 5.6, RUN$(o, 'spd', t * v), 34, '#e2f4fa', { gap: 11, len: 5, n: 3 });
  for (let i = 0; i < 34; i++) { const u = mod(RUN$(o, 'spd', t * v) * 0.9 + h1(i), 1), a = h1(i * 3) * Math.PI, sp = a + u * 3; const r = u < 0.5 ? 5 * h1(i * 5) : lerp(5 * h1(i * 5), 16, (u - 0.5) * 2), z = u < 0.5 ? -28 + 40 * u * 1 : lerp(-8, 5, (u - 0.5) * 2); s += X.glow([r * Math.cos(sp), Math.abs(r * Math.sin(sp)) * 0.6, z], 2.2, 0.55, 'puff'); }
  // impeller: twisted blades on a hub
  const Q = []; for (let i = 0; i < 7; i++) { const a = a0 + i / 7 * TAU, P = (r, d, z) => [r * Math.cos(a + d), r * Math.sin(a + d), z]; Q.push({ d: CPP.D(P(9, 0.2, 0)), s: K.poly([P(4, 0, 6), P(9, 0.12, 5), P(14.5, 0.3, 3), P(14.2, 0.66, -3), P(8, 0.5, -7), P(4, 0.4, -7)], mix(PAL.ground, PAL.line, 0.3 + 0.4 * Math.max(0, Math.sin(a - 2))), ST('hi', 1.4)) }); } Q.push({ d: 0, s: S.tube([0, 0, -7], [0, 0, 8], 4.4, 'hi') }); s += paint(Q);
  s += X.wall(O, Co, Ci) + K.cut([[-12, 0, 12.6], [-3, 0, 12.6], [-3, 0, 26], [-9, 0, 26], [-9, 0, 17], [-20, 0, 17], [-20, 0, 13]]) + K.cut([[12, 0, 12.6], [3, 0, 12.6], [3, 0, 26], [9, 0, 26], [9, 0, 17], [20, 0, 17], [20, 0, 13]]);
  // seal water between shaft and housing
  for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const u = mod(t * 0.7 + i / 6, 1); s += X.seg([e * 2.6, 0, 26 - u * 13], [e * 2.6, 0, 24.4 - u * 13], '#e2f4fa', 4, (o.seal || 0) * 0.95); } if (o.seal > 0.02) s += X.pipe([[34, 0, 22], [9, 0, 22]], 1, mix(PAL.ground, COLD, 0.9)) + X.flow([[34, 0, 22], [3, 0, 22]], 0.9, t, 14, '#e2f4fa', { gap: 5, len: 2, n: 1, op: o.seal });
  s += S.tube([0, 0, 8], [0, 0, 44], 2.1, 'hi'); for (let i = 0; i < 3; i++) { const a = a0 + i / 3 * TAU; if (Math.sin(a) < 0.2) s += X.seg([2.1 * Math.cos(a), 2.1 * Math.sin(a), 9], [2.1 * Math.cos(a), 2.1 * Math.sin(a), 43], PAL.line, 2, 0.8); }
  // motor stand, coupling, motor (cut: rotor and windings), flywheel
  for (const x of [-17, 17]) s += S.box(x - 1.6, x + 1.6, 5, 8, 17, 52, 'mid'); s += S.tube([0, 0, 38], [0, 0, 44], 4.6, 'hi'); const Mo = [[21, 52], [21, 104]], Mi = [[18, 54], [18, 104]]; s += X.inside(O, Mi, 'mid');
  s += S.half([0, 0, 58], [0, 0, 92], 16.6, 'lo', { cap: true }); for (let i = 0; i < 13; i++) { const a = Math.PI * (i + 0.5) / 13, p = [15.4 * Math.cos(a), 15.4 * Math.sin(a)]; s += S.tube([...p, 56], [...p, 95], 1.1, 'lit', Math.sin(t * 12 - i * 1.4) > 0.3); }
  s += X.turned(O, [[9.5, 58], [9.5, 92]], 'hi', { n: 48 }); for (let i = 0; i < 12; i++) { const a = a0 + i / 12 * TAU; if (dot([Math.cos(a), Math.sin(a), 0], CPP.d) > 0.1) s += X.seg([9.6 * Math.cos(a), 9.6 * Math.sin(a), 60], [9.6 * Math.cos(a), 9.6 * Math.sin(a), 90], PAL.line, 2.4, 0.8); }
  s += X.wall(O, Mo, Mi) + S.tube([0, 0, 92], [0, 0, 108], 2.4, 'hi');
  const fw = o.fly || 0; s += X.turned([0, 0, 108], [[17, 0], [17, 7], [3, 7.1]], 'hi', { solid: fw > 0.02 ? mix(mix(PAL.ground, PAL.line, 0.3), PAL.lit, fw) : undefined, rings: [0, 1] }); for (let i = 0; i < 6; i++) { const a = a0 + i / 6 * TAU; s += X.ball([11 * Math.cos(a), 11 * Math.sin(a), 115.2], 1.5, 'bC'); } if (fw > 0.02) s += X.ring([0, 0, 112], [0, 0, 1], 20 + 2 * Math.sin(t * 4), PAL.lit, 3, fw * 0.8);
  return s; });

// ==== PL the whole plant, cut open (1 unit = 0.5 m) =====================================================================
// o.l1 o.l2 o.l3: light up loop 1 (reactor water), 2 (steam), 3 (sea); o.pow; o.out electricity leaving
const CPL = camera(-22, 15), XPL = shop(CPL);
const domeP = (r, zc, h, n = 14) => range(0, Math.PI / 2, n).map(a => [r * Math.cos(a), zc + h * Math.sin(a)]);
const CTo = [[56, -6]].concat(domeP(56, 72, 46)), CTi = [[52.6, 2]].concat(domeP(52.6, 72, 43)), INo = [[48.6, 2]].concat(domeP(48.6, 70, 38)), INi = [[46.4, 2]].concat(domeP(46.4, 70, 36));
const turbine = (X, cx, z, a, sc0 = 1, y = 0) => { const { K, S, C } = X; let s = ''; const cone2 = (x0, r0, x1, r1) => { s += cone(K, C, [cx + x0 * sc0, y, z], [cx + x1 * sc0, y, z], r0 * sc0, r1 * sc0, 'mid', { n: 30 }); };
  const T = [[-52, 7, -38, 5], [-26, 7, -14, 15], [-14, 15, -2, 7], [2, 7, 14, 15], [14, 15, 26, 7], [30, 7, 42, 15], [42, 15, 54, 7]]; const D = C.d[0]; const Q = []; const st = (x, r) => { const p = [cx + x * sc0, y, z]; let g = S.tube(p, add(p, [0.8 * sc0, 0, 0]), r * sc0, 'hi', false, { n: 32 }); for (let k = 0; k < 18; k++) { const b = a + k / 18 * TAU, q = [p[0] - 0.05, y + r * sc0 * Math.cos(b) * 0.98, z + r * sc0 * Math.sin(b) * 0.98]; g += K.line([[p[0] - 0.05, y + 0.38 * r * sc0 * Math.cos(b), z + 0.38 * r * sc0 * Math.sin(b)], q], sc(PAL.line, 1.4, 0.8)); } Q.push({ d: D * x, s: g }); };
  for (let x = -51; x <= -39; x += 2.4) st(x, 5.4 + (x + 51) * 0.1); for (const c of [-14, 14, 42]) for (const e of [-1, 1]) for (let i = 0; i < 5; i++) st(c + e * (2 + i * 2.2), 5.4 + i * 2.2);
  s += S.tube([cx - 58 * sc0, y, z], [cx + 86 * sc0, y, z], 2 * sc0, 'hi') + Q.sort((p, q) => p.d - q.d).map(q => q.s).join(''); return s; };
reg('PL', CPL, (t, o = {}) => { const X = XPL, { K, S } = X, O = [0, 0, 0], l1 = o.l1 || 0, l2 = o.l2 || 0, l3 = o.l3 || 0, pw = o.pow === undefined ? 0.8 : o.pow, run = o.run === undefined ? 1 : o.run, ot = o.out === undefined ? 1 : o.out; let s = '';
  // ground in section, sea at the right end
  s += K.poly([[-74, 60, 0], [226, 60, 0], [226, 0, 0], [-74, 0, 0]], mix(PAL.ground, PAL.dim, 0.1), ST('lo')) + K.poly([[226, 60, -3], [300, 60, -3], [300, 0, -3], [226, 0, -3]], mix(PAL.ground, PAL.dim, 0.35), ST('lo'));
  for (let i = 0; i < 9; i++) { const y = 6 + i * 6, x = 230 + 4 * Math.sin(t * 0.8 + i); s += K.line(range(x, 298, 16).map((q, k) => [q, y, -3 + 0.5 * Math.sin(k * 1.4 + t * 2 + i)]), sc(PAL.line, 1.6, 0.5)); }
  s += K.cut([[-74, 0, 0], [-56, 0, 0], [-56, 0, -14], [210, 0, -14], [210, 0, 0], [226, 0, 0], [226, 0, -30], [-74, 0, -30]], 'lo') + K.poly([[226, 0, -3], [300, 0, -3], [300, 0, -30], [226, 0, -30]], mix(PAL.ground, PAL.dim, 0.3), ST('lo'));
  // containment: two shells
  s += X.inside(O, CTi, 'lo') + X.wall(O, CTo, CTi) + X.inside(O, INi, 'mid') + X.wall(O, INo, INi) + K.cut([[-56, 0, -14], [56, 0, -14], [56, 0, 2], [-56, 0, 2]]);
  // crane under the roof
  s += S.box(-44, 44, 12, 15, 76, 79, 'mid') + S.box(-6 + 8 * Math.sin(t * 0.3), 6 + 8 * Math.sin(t * 0.3), 11, 16, 79, 82, 'hi') + K.line([[8 * Math.sin(t * 0.3), 13, 76], [8 * Math.sin(t * 0.3), 13, 66]], sc(PAL.line, 2)) ;
  // concrete round the machines
  s += K.cut([[-10, 0, 2], [-8, 0, 2], [-8, 0, 32], [-12, 0, 32], [-12, 0, 26], [-10, 0, 26]], 'mid') + K.cut([[10, 0, 2], [8, 0, 2], [8, 0, 32], [12, 0, 32], [12, 0, 26], [10, 0, 26]], 'mid');
  // two loops: generator, pump, pipes on each side
  const hot = mix(mix(PAL.ground, HOT, 0.8), PAL.lit, l1), cold = mix(mix(PAL.ground, COLD, 0.8), '#cfe8f1', l1 * 0.5);
  for (const e of [-1, 1]) { const x = e * 32, SGp = [[0, 14], [3.9, 16], [3.9, 40], [5.4, 43], [5.4, 57], [3.4, 60], [1.2, 61.5]].map(p => p.slice()); const HL = [[e * 5.4, 0, 25], [e * 20, 0, 25], [e * 28, 0, 20], [e * 30, 0, 16]], CL = [[e * 34, 0, 16], [e * 36, 0, 11], [e * 43, 4, 10], [e * 43, 4, 20]], CL2 = [[e * 41, 4, 22], [e * 24, 5, 23], [e * 5.4, 4, 24]];
    s += X.pipe(CL2, 1.2, cold) + X.flow(CL2, 1.1, t, 12 * run, '#e2f4fa', { gap: 4, len: 2, op: 0.5 + 0.5 * l1 });
    s += S.tube([e * 43, 4, 19], [e * 43, 4, 25], 2.6, 'hi') + S.tube([e * 43, 4, 25], [e * 43, 4, 38], 2, 'mid', l1 > 0.5 && false) + S.tube([e * 43, 4, 38], [e * 43, 4, 39.6], 2.7, 'hi');
    s += X.pipe(CL, 1.2, cold) + X.flow(CL, 1.1, t, 12 * run, '#e2f4fa', { gap: 4, len: 2, op: 0.5 + 0.5 * l1 }) + X.pipe(HL, 1.2, hot) + X.flow(HL, 1.1, t, 12 * run, '#ffd9ae', { gap: 4, len: 2, op: 0.5 + 0.5 * l1 });
    // the generator, seen into
    s += X.turned([x, 0, 0], SGp, 'mid', { rings: [2, 4] }) + K.poly([[x - 3, -4, 17], [x + 3, -4, 17], [x + 3, -4, 40], [x - 3, -4, 40]], DARK, ST('lo', 1)); for (let i = 1; i < 5; i++) { const P = [[x - i * 0.62, -4.1, 17], [x - i * 0.62, -4.1, 35 + i * 0.6]].concat(range(Math.PI, 0, 8).map(a => [x + i * 0.62 * Math.cos(a), -4.1, 35 + i * 0.6 + i * 0.62 * Math.sin(a)]), [[x + i * 0.62, -4.1, 17]]); s += X.stroke(P, 0.34, mix(PAL.lit, PAL.dim, 0.25 + 0.1 * i)); }
    for (let i = 0; i < 12; i++) { const u = mod(t * 0.6 + h1(i + e), 1); s += X.ball([x + (h1(i * 3) - 0.5) * 6, -4.2, 20 + u * 22], 0.2 + 0.35 * u, 'bW', 0.9 * run); } }
  // the pressuriser
  s += X.pipe([[14, 3, 25], [18, 6, 28], [18, 6, 34]], 0.7, hot) + X.turned([18, 6, 0], rnd([[0, 34], [2.6, 34], [2.9, 38], [2.9, 58], [2.6, 62], [0, 62]]), 'hi', { rings: [] });
  // the reactor
  s += X.glow([0, 0, 16], 20 + Math.sin(t * 3), 0.75 * pw) + X.wall(O, rnd([[0, 3.4], [4, 3.6], [6, 8], [6, 14], [6, 30]], 0, 3), rnd([[0, 4.2], [3.4, 4.4], [5.2, 8], [5.2, 14], [5.2, 30]], 0, 3)) + K.poly([[-5.2, 0, 8], [5.2, 0, 8], [5.2, 0, 29.6], [-5.2, 0, 29.6]], PAL.dim, 'fill-opacity="0.25"');
  for (let i = 0; i < 6; i++) { const x = -3.7 + i * 1.48; s += K.poly([[x - 0.66, 0, 9], [x + 0.66, 0, 9], [x + 0.66, 0, 20], [x - 0.66, 0, 20]], mix(PAL.lit, '#fff3d6', 0.35 * pw * (0.6 + 0.4 * Math.sin(t * 5 + i * 2))), ST('hi', 1)); } for (let i = 0; i < 12; i++) { const u = mod(t * 0.9 * run + h1(i), 1); s += X.seg([-4 + 8 * h1(i * 3), 0, 9 + u * 17], [-4 + 8 * h1(i * 3), 0, 10.6 + u * 17], '#fff3d6', 2.4, Math.sin(u * Math.PI)); }
  s += X.wall(O, rnd([[6.6, 30], [6.6, 31.6], [5.6, 34], [0, 36]], 1, 3), rnd([[5.2, 30], [5.2, 31], [4.4, 33.2], [0, 35]], 1, 3)); for (let i = 0; i < 5; i++) s += S.tube([(i - 2) * 1.8, 0, 35.4 - Math.abs(i - 2) * 0.5], [(i - 2) * 1.8, 0, 43], 0.42, 'hi');
  // steam lines out to the turbine hall
  const stc = mix(mix(PAL.ground, PAL.line, 0.3), '#ffffff', 0.55 * l2), LP = bend([[-32, 0, 61], [-32, 0, 66], [-26, 1, 68], [20, 2, 68], [40, 2, 68], [58, 2, 66], [70, 2, 60], [78, 2, 50], [86, 2, 47]]), RP = bend([[32, 0, 61], [32, 0, 64], [38, 0, 65.4], [56, 0, 63], [70, 0, 56], [80, 0, 46], [90, 0, 44]]); for (const P of [LP, RP]) s += X.pipe(P, 1, stc) + X.steam(P, t * run, 26, 24, 1.5, 0.55 + 0.4 * l2);
  // turbine hall
  s += K.poly([[72, 40, 0], [206, 40, 0], [206, 40, 74], [72, 40, 74]], mix(PAL.ground, PAL.dim, 0.13), ST('lo')) + K.poly([[206, 0, 0], [206, 40, 0], [206, 40, 74], [206, 0, 74]], mix(PAL.ground, PAL.dim, 0.18), ST('lo')) + range(84, 196, 8).map(x => K.line([[x, 40, 2], [x, 40, 74]], ST('lo', 1.4))).join('') + K.poly([[70, 0, 74], [208, 0, 74], [208, 42, 74], [70, 42, 74]], mix(PAL.ground, PAL.dim, 0.22), ST('mid')) + K.cut([[70, 0, 72], [208, 0, 72], [208, 0, 75.4], [70, 0, 75.4]], 'mid') + K.cut([[70, 0, 0], [72.6, 0, 0], [72.6, 0, 72], [70, 0, 72]], 'mid') + K.cut([[205.4, 0, 0], [208, 0, 0], [208, 0, 72], [205.4, 0, 72]], 'mid');
  s += S.box(74, 204, 2, 6, 64, 67, 'mid') + S.box(150 + 20 * Math.sin(t * 0.2), 160 + 20 * Math.sin(t * 0.2), 1, 8, 67, 70, 'hi');
  // condenser under the turbine, sea pipes through it
  const sea = mix(mix(PAL.ground, COLD, 0.9), '#cfe8f1', l3 * 0.6), SI = [[262, 0, -20], [214, 0, -20], [204, 0, -9], [178, 0, -9], [170, 0, 6], [96, 0, 6]], SO = [[96, 0, 12], [172, 0, 12], [184, 0, -3], [212, 0, -7], [262, 0, -11]];
  s += K.poly([[94, 0, -2], [178, 0, -2], [178, 0, 26], [94, 0, 26]], DARK, ST('mid')) + X.pipe(SI, 2, sea) + X.flow(SI, 1.8, t, 16 * run, '#e2f4fa', { gap: 6, len: 3, op: 0.5 + 0.5 * l3 }) + X.pipe(SO, 2, mix(sea, PAL.lit, 0.3)) + X.flow(SO, 1.8, t, 16 * run, '#ffd9ae', { gap: 6, len: 3, op: 0.5 + 0.5 * l3 });
  for (let i = 0; i < 44; i++) { const u = mod(t * 0.7 * run + h1(i), 1), x = 97 + 78 * h1(i * 3); s += u < 0.55 ? X.glow([x, 0, 34 - 38 * u], 2.2, 0.55, 'puff') : X.ball([x, 0, 13 - 26 * (u - 0.55)], 0.5, 'bW', 0.9); } s += X.water(O, [[0, 0]], 0, 0) + K.poly([[94, 0, -2], [178, 0, -2], [178, 0, 1], [94, 0, 1]], PAL.dim, 'fill-opacity="0.5"');
  // feed water back to the steam generators
  const FW = [[94, 0, -1], [84, 0, -4], [66, 0, -4], [64, 2, 20], [60, 2, 50], [46, 2, 52], [37, 0, 50]]; s += X.pipe(FW, 0.9, mix(mix(PAL.ground, COLD, 0.9), '#ffffff', 0.3 * l2)) + X.flow(FW, 0.8, t, 14 * run, '#e2f4fa', { gap: 4, len: 2, op: 0.5 + 0.5 * l2, n: 1 }) + S.box(80, 88, -2.6, 2.6, -8, -1, 'hi');
  // deck, turbine and generator
  s += K.cut([[84, 0, 30], [200, 0, 30], [200, 0, 33], [84, 0, 33]], 'mid'); for (const x of [90, 184, 198]) s += K.cut([[x - 1.6, 0, 0], [x + 1.6, 0, 0], [x + 1.6, 0, 30], [x - 1.6, 0, 30]], 'mid');
  s += turbine(X, 124, 44, t * 5 * run, 0.72) + S.tube([170, 0, 44], [190, 0, 44], 8, 'hi', false, { n: 36 }) + range(173, 188, 5).map(x => X.ring([x, 0, 44], [1, 0, 0], 8.05, PAL.line, 1.4, 0.6)).join('') + S.box(170, 190, -4, 4, 33, 37, 'mid') + S.tube([190, 0, 44], [195, 0, 44], 3.4, 'hi');
  // power out: transformer, pylons, pulses in the wires
  s += S.box(212, 222, 4, 12, 0, 12, 'hi') + [214, 217, 220].map(x => S.tube([x, 8, 12], [x, 8, 19], 0.8, 'mid')).join(''); const py = x => { let g = ''; for (const e of [-1, 1]) g += K.line([[x + e * 5, 46, 0], [x, 46, 58]], sc(PAL.line, 2.2)); for (const z of [34, 44, 54]) g += K.line([[x - 11 + (z - 34) * 0.2, 46, z], [x + 11 - (z - 34) * 0.2, 46, z]], sc(PAL.line, 2.2)); for (let k = 0; k < 6; k++) g += K.line([[x - 5 * (1 - k / 6), 46, k * 9.6], [x + 5 * (1 - (k + 1) / 6), 46, (k + 1) * 9.6]], sc(PAL.line, 1.2)); return g; };
  s += py(240) + py(290); const WR = [[190, 0, 48], [205, 6, 52], [217, 8, 19]].map(p => p); s += K.line(WR, sc(PAL.lit, 3)); const wire = (z, k) => range(0, 1, 14).map(u => [lerp(217, 240, u), lerp(8, 46, u), lerp(19, z, u) - 5 * Math.sin(u * Math.PI)]).concat(range(0, 1, 14).map(u => [lerp(240, 290, u), 46, z - 7 * Math.sin(u * Math.PI)])); for (const z of [34, 44, 54]) { const P = wire(z); s += K.line(P, sc(PAL.line, 1.6, 0.9)); const A = X.along(P); for (let i = 0; i < 4; i++) { const u = mod(t * 0.55 + i / 4 + z, 1); s += X.glow(A(u).p, 3.4, 0.95 * ot * run); } }
  return s; });

// ==== TU the turbine shaft, casings cut open (1 unit = 0.25 m): one high-pressure, three low-pressure, generator =========
const CTU = camera(-34, 18), XTU = shop(CTU);
// o.ang turning angle, o.lit3 the last blades light up, o.gen generator lit
const HPx = -122, LPx = [-66, 0, 66], GNx = 124;
const wheel = (X, x, r0, r1, a, n, col, th = 1.6, op = 1) => { const { K, C } = X; let s = ''; const e = C.d[0] < 0 ? -1 : 1, P = (r, b, dx) => [x + dx, r * Math.cos(b), r * Math.sin(b)]; s += cone(K, C, [x - th * 0.6, 0, 0], [x + th * 0.6, 0, 0], r0, r0, 'hi', { n: 36 }); const B = []; for (let i = 0; i < n; i++) { const b = a + i / n * TAU; B.push({ d: Math.cos(b) * C.d[1] + Math.sin(b) * C.d[2], s: K.poly([P(r0, b - 0.06, -th * 0.5), P(r1, b - 0.07 * r0 / r1, -th * 0.55), P(r1, b + 0.11 * r0 / r1 + 0.02, th * 0.55), P(r0, b + 0.12, th * 0.5)], mix(col, PAL.ground, 0.55 - 0.45 * (0.5 + 0.5 * Math.sin(b + 0.9))), ST('hi', 1)) }); } return s.replace(/^/, '') + paint(B); };
reg('TU', CTU, (t, o = {}) => { const X = XTU, { K, S } = X, a = o.slow ? t * 0.35 : o.ang === undefined ? t * 4 : o.ang, last = o.last || 0, gl = o.gen || 0, stm = o.steam === undefined ? 1 : o.steam; let s = '';
  // deck
  s += S.box(-150, 172, -34, 34, -46, -40, 'lo') + range(-140, 160, 20).map(x => K.line([[x, -34, -40], [x, 34, -40]], ST('lo', 1))).join('');
  // casing back halves
  const back = (x0, x1, r0, r1, n = 14) => { let g = ''; for (let i = 0; i < n; i++) { const b0 = -0.12 + (Math.PI + 0.24) * i / n, b1 = -0.12 + (Math.PI + 0.24) * (i + 1) / n, m = (b0 + b1) / 2, nn = norm([-(r1 - r0) / (x1 - x0), -Math.sin(m), -Math.cos(m)]); if (dot(nn, CTU.d) <= 0) continue; const P = (x, r, b) => [x, r * Math.sin(b), r * Math.cos(b)]; g += X.strip([P(x0, r0, b0), P(x1, r1, b0), P(x1, r1, b1), P(x0, r0, b1)], fillFor('mid', lam(nn))); } return g; };
  const casing = (x0, x1, r0, r1, th = 2) => back(x0, x1, r0, r1); const cutw = (x0, x1, r0, r1, th = 2) => [1, -1].map(e => K.cut([[x0, 0, e * r0], [x1, 0, e * r1], [x1, 0, e * (r1 + th)], [x0, 0, e * (r0 + th)]], 'mid')).join('');
  s += casing(HPx - 20, HPx + 18, 13, 18) ; LPx.forEach(x => { s += casing(x - 27, x, 32, 15) + casing(x, x + 27, 15, 32); });
  // steam on its way: arcs through each stage
  const Q = [], put = (x, r0, r1, n, col, dir = 1) => Q.push({ d: x * CTU.d[0], s: wheel(X, x, r0, r1, a * dir, n, col) }), fix = (x, r0, r1, n) => Q.push({ d: x * CTU.d[0], s: wheel(X, x, r0, r1, 0.3, n, mix(PAL.ground, PAL.dim, 0.6), 1.2) });
  for (let i = 0; i < 7; i++) put(HPx - 15 + i * 5, 7.4, 10.6 + i * 0.9, 34, mix(PAL.ground, PAL.line, 0.75)); LPx.forEach(x => { for (const e of [-1, 1]) for (let i = 0; i < 5; i++) { const L = i === 4; put(x + e * (4.4 + i * 5), 8, 13 + i * 4.1 + (L ? 0.6 : 0), 30 - i, L ? mix(mix(PAL.ground, PAL.line, 0.8), PAL.lit, last) : mix(PAL.ground, PAL.line, 0.75)); } });
  const shaft = (x0, x1, r, tone = 'hi') => Q.push({ d: (x0 + x1) / 2 * CTU.d[0], s: S.tube([x0, 0, 0], [x1, 0, 0], r, tone) }); shaft(-148, HPx - 18, 4.6); shaft(HPx + 18, -94, 4.6); shaft(-38, -28, 5.4); shaft(28, 38, 5.4); shaft(94, 100, 5.4); shaft(148, 166, 4);
  s += paint(Q);
  // bearings
  for (const x of [-144, -98, -33, 33, 97, 152]) s += S.box(x - 2.4, x + 2.4, -7, 7, -40, -6, 'mid') + S.tube([x - 2.4, 0, 0], [x + 2.4, 0, 0], 7.4, 'mid');
  s += cutw(HPx - 20, HPx + 18, 13, 18) + K.cut([[HPx - 22, 0, 6], [HPx - 20, 0, 6], [HPx - 20, 0, 15], [HPx - 22, 0, 15]], 'mid'); LPx.forEach(x => { s += cutw(x - 27, x, 32, 15) + cutw(x, x + 27, 15, 32); });
  // steam streaks: in at the front of the high-pressure part, in at the middle of the others and out both ways
  const run = (x0, x1, r0, r1, k) => { let g = ''; for (let i = 0; i < 22; i++) { const u = mod(t * 0.8 + h1(i + k), 1), b = h1(i * 3 + k) * TAU + u * 1.6, x = lerp(x0, x1, u), r = lerp(r0, r1, u) * (0.75 + 0.22 * h1(i * 7)); if (Math.cos(b) > 0.35) continue; g += X.glow([x, r * Math.cos(b), r * Math.sin(b)], 2 + 2.6 * u, stm * 0.6 * Math.sin(u * Math.PI), 'puff'); } return g; };
  s += run(HPx - 18, HPx + 17, 10, 16, 1); LPx.forEach((x, i) => { s += run(x, x - 26, 13, 31, 5 + i) + run(x, x + 26, 13, 31, 9 + i); const P = [[x, 0, 58], [x, 0, 15]]; s += X.pipe(P, 5, mix(PAL.ground, PAL.line, 0.28), { op: 0.95 }) + X.steam(P, t, 40, 9, 5, 0.75 * stm); });
  { const P = bend([[-160, 0, 48], [-146, 0, 48], [-139, 0, 42], [-138, 0, 30], [-138, 0, 14]]); s += X.pipe(P, 4.4, mix(PAL.ground, PAL.line, 0.28)) + X.steam(P, t, 60, 12, 4.4, 0.9 * stm); const R = bend([[HPx + 14, 0, 19], [HPx + 14, 0, 46], [HPx + 22, 0, 56], [HPx + 40, 0, 58], [66, 0, 58]]); s += X.pipe(R, 4, mix(PAL.ground, PAL.line, 0.24)) + X.steam(R, t, 46, 26, 4, 0.6 * stm); }
  // generator
  s += S.tube([GNx - 24, 0, 0], [GNx + 24, 0, 0], 24, 'hi', false, { n: 48 }) + X.glow([GNx, -24, 0], 40, 0.6 * gl) + range(GNx - 18, GNx + 18, 5).map(x => X.ring([x, 0, 0], [1, 0, 0], 24.1, mix(PAL.line, PAL.lit, gl), 2, 0.7)).join('') + S.box(GNx - 24, GNx + 24, -20, 20, -40, -20, 'mid');
  return s; });

// ==== BL one stage up close: fixed vanes, moving blades, steam bending through (unrolled, moving left to right in x) =====
const CBL = camera(-30, 28), XBL = shop(CBL);
reg('BL', CBL, (t, o = {}) => { const X = XBL, { K, S } = X, v = o.spd === undefined ? 1 : o.spd; let s = '', L = []; const pitch = 14, rows = [[0, 0, 1], [26, 1, 1.12], [52, 0, 1.3], [78, 1, 1.5]];
  s += S.box(-12, 100, -90, 90, -8, -2, 'lo');
  // a blade section in the x-y plane, extruded up; y is the direction of motion
  const prof = e => [[-8, 0], [-5, 3.4 * e], [0, 5.6 * e], [5, 4 * e], [9, -2 * e], [4.4, 1.6 * e], [0, 2.4 * e], [-4, 0.6 * e]];
  rows.forEach(([x, mv, h], k) => { const off = mv ? mod(-t * 26 * v, pitch) : 0, col = mv ? 'hi' : 'lo'; L.push({ d: CBL.D([x, 0, -30]), s: S.box(x - 9, x + 9, -90, 90, -2, 0, mv ? 'hi' : 'mid', mv && o.lit2 > 0.5) });
    for (let j = -6; j <= 6; j++) { const y = j * pitch + off; if (Math.abs(y) > 88) continue; const P = prof(mv ? 1 : -1).map(([a, b]) => [x + a, y + b]); L.push({ d: CBL.D([x, y, 0]) + (mv ? 0.2 : 0), s: S.ext(P, (p, w) => [p[0], p[1], w], 0, 34 * h, mv ? 'hi' : 'lo') + (mv ? K.poly(P.map(p => [...p, 34 * h]), mix(PAL.ground, PAL.lit, 0.75), ST('hi', 1.2)) : K.poly(P.map(p => [...p, 34 * h]), mix(PAL.ground, PAL.dim, 0.5), ST('mid', 1.2))) }); } });
  // steam: straight in, bent by the fixed row, pushed back by the moving one
  const path = y => bend([[-34, y, 0], [-14, y, 0], [0, y + 3, 0], [13, y + 16, 0], [26, y + 21, 0], [39, y + 13, 0], [52, y + 12, 0], [65, y + 26, 0], [78, y + 31, 0], [94, y + 22, 0], [116, y + 21, 0]], 6);
  for (let j = -6; j <= 4; j++) { const P = path(j * pitch + 5), A = X.along(P); for (let i = 0; i < 9; i++) { const u = mod(t * 0.42 + i / 9 + h1(j + 9) * 0.1, 1), q = A(u), z = (8 + 20 * h1(j * 3 + i)) * (1 + 0.4 * u); q.p[2] = z; L.push({ d: CBL.D([q.p[0], q.p[1], 0]) + 1, s: X.glow(q.p, 3.6 + 2 * u, 0.6 * Math.min(1, u * 6, (1 - u) * 6), 'puff') + X.seg(add(q.p, scl(q.dir, -7)), q.p, '#ffffff', 3, 0.75 * Math.min(1, u * 6, (1 - u) * 6)) }); } }
  s += paint(L); for (const [x, mv, h] of rows) if (mv) { s += X.arrow([x, 50, 34 * h + 9], [x, 20, 34 * h + 9], PAL.lit, 8, 34, o.push === undefined ? 1 : o.push); }
  return s; });

// ==== GE the generator, cut across (1 unit = 5 cm): four poles turning, bars lighting up as each pole passes =============
const CGE = camera(-28, 14), XGE = shop(CGE);
reg('GE', CGE, (t, o = {}) => { const X = XGE, { K, S } = X, a = o.ang === undefined ? -t * 1.6 : o.ang, R = 46, r = 25, D = 40, P = (q, b, y = 0) => [q * Math.cos(b), y, q * Math.sin(b)]; let s = '';
  s += S.box(-44, 44, 4, D, -58, -44, 'mid') + S.tube([0, D, 0], [0, 0, 0], R, 'hi', false, { n: 64 }) + K.poly(range(0, TAU, 90).map(b => P(R, b)), mix(PAL.ground, PAL.line, 0.2), ST('hi')) + K.poly(range(0, TAU, 90).map(b => P(R - 3, b, -0.05)), 'none', ST('mid', 1.2)) + K.poly(range(0, TAU, 90).map(b => P(r + 1.6, b, -0.05)), DARK, ST('hi'));
  // hydrogen drifting in the gap
  for (let i = 0; i < 40; i++) { const b = i / 40 * TAU + t * 0.7 + h1(i), q = r + 0.8 + 0.5 * Math.sin(i); s += X.ball(P(q, b, -0.1), 0.42, 'bW', o.h2 || 0); }
  // 24 slots, two bars each; field strength from the pole that is passing
  for (let i = 0; i < 24; i++) { const b = (i + 0.5) / 24 * TAU, k = Math.cos(2 * (b - a)), c = k > 0 ? PAL.lit : '#a7d4e4'; for (const q of [r + 3.4, r + 9.4]) { const w = 1.9, u = P(1, b), n = P(1, b + Math.PI / 2), c0 = scl(u, q), M = (dx, dz) => add(add([0, -0.15, 0], add(c0, scl(u, dx))), scl(n, dz)); s += K.poly([M(0, -w), M(5, -w), M(5, w), M(0, w)], mix(mix(PAL.ground, PAL.line, 0.35), c, Math.abs(k) ** 1.5), ST('hi', 1.4)); if (Math.abs(k) > 0.6) s += X.glow(add(c0, [0, -0.2, 0]), 7, 0.55 * (Math.abs(k) - 0.6) / 0.4, k > 0 ? 'arcG' : 'puff'); }
    if (Math.abs(k) > 0.5) { const e = k > 0 ? -1 : 1, q = P(r + 9, b, 0), l = 9 * (Math.abs(k) - 0.4); s += X.arrow(add(q, [0, e > 0 ? -1 - l : -1, 0]), add(q, [0, e > 0 ? -1 : -1 - l, 0]), k > 0 ? PAL.lit : '#cfe8f1', 5, 20, o.cur === undefined ? 1 : o.cur); } }
  // rotor with four poles
  s += S.tube([0, 1, 0], [0, -4, 0], r - 1, 'mid', false, { n: 60 }); for (let i = 0; i < 4; i++) { const b = a + i * Math.PI / 2, nN = i % 2 === 0, w = 0.5; s += K.poly(range(b - w, b + w, 12).map(q => P(r - 1, q, -4.05)).concat(range(b + w * 0.8, b - w * 0.8, 6).map(q => P(9, q, -4.05))), nN ? mix(PAL.ground, PAL.lit, 0.8) : mix(PAL.ground, PAL.dim, 0.75), ST('hi', 1.6)); const c = P(17.5, b, -4.2); s += faceText(K, (u, v) => [c[0] + u, c[1], c[2] + v], 0, -2.8, 8.4, nN ? 'N' : 'S', { fill: '#132c5c' }); for (const e of [-1, 1]) for (let k = 0; k < 3; k++) { const q = P(20 - k * 4, b + e * (w + 0.12 + k * 0.05), -4.2); s += X.ball(q, 1.4, 'bP'); } }
  s += S.tube([0, -4, 0], [0, -12, 0], 7, 'hi'); for (let i = 0; i < 6; i++) { const b = a + i / 6 * TAU; s += X.ball(P(5, b, -12.1), 0.8, 'bC'); }
  // field lines reaching from the poles into the bars
  for (let i = 0; i < 4; i++) { const b = a + i * Math.PI / 2; for (const d of [-0.3, -0.1, 0.1, 0.3]) s += K.line([P(r - 1, b + d, -0.3), P(r + 16, b + d * 1.15, -0.3)], sc(i % 2 ? '#cfe8f1' : PAL.lit, 2.4, 0.5 + 0.3 * Math.sin(t * 9 + d * 9))); }
  // the current it makes, drawn as it happens
  const G = o.wave || 0; if (G > 0.02) { const x0 = 62, W = 70, z0 = 8; s += `<g opacity="${f(G)}">` + K.poly([[x0 - 4, -10, -22], [x0 + W + 4, -10, -22], [x0 + W + 4, -10, 38], [x0 - 4, -10, 38]], DARK, ST('mid')) + K.line([[x0, -10, z0], [x0 + W, -10, z0]], ST('mid', 1.4)); s += K.line(range(0, 1, 90).map(u => [x0 + W * u, -10.1, z0 + 22 * Math.cos(2 * (a + (1 - u) * 5))]), sc(PAL.lit, 5)) + X.ball([x0 + W, -10.2, z0 + 22 * Math.cos(2 * a)], 2, 'bN') + '</g>'; }
  return s; });

// ==== CO the condenser (1 unit = 10 cm): steam in from above, sea water inside the pipes ================================
const CCO = camera(-30, 20), XCO = shop(CCO);
reg('CO', CCO, (t, o = {}) => { const X = XCO, { K, S } = X, L = [], bo = o.boil === undefined ? 1 : o.boil; let s = '', W = 62, H = 74, D = 34;
  s += K.poly([[-W, D, 0], [W, D, 0], [W, D, H], [-W, D, H]], mix(PAL.ground, PAL.dim, 0.12), ST('lo')) + K.poly([[W, -D, 0], [W, D, 0], [W, D, H], [W, -D, H]], mix(PAL.ground, PAL.dim, 0.2), ST('lo')) + K.poly([[-W, -D, 0], [W, -D, 0], [W, D, 0], [-W, D, 0]], DARK, ST('lo'));
  // turbine exhaust hood above, blades turning
  for (let i = 0; i < 5; i++) s += X.arc([0, 0, H + 40], 30, 0, 'lo', 1);
  // pipes run left to right
  const lag = 9; for (let j = 4; j >= 0; j--) for (let i = 0; i < 6; i++) { const y = (j - 2) * 12 - 2, z = 14 + i * lag, dk = 0.4 * j / 4, P = [[-W, y, z], [W, y, z]]; let g = X.pipe(P, 2.5, mix(mix(PAL.ground, COLD, 0.95), PAL.ground, dk)); g += X.stroke(P, 1.1, mix('#e2f4fa', PAL.ground, dk), 0.95, `stroke-dasharray="6 11" stroke-dashoffset="${f(-(t * 40 + i * 5 + j * 3))}"`);
      for (let k = 0; k < 7; k++) { const x = -W + 8 + 18 * k + 7 * h1(i * 7 + j * 3 + k), T = 1.1 + 0.6 * h1(k + i), u = mod(t / T + h1(i + j * 5 + k * 9), 1); g += u < 0.6 ? X.ball([x, y - 1.5, z - 2.4 - 0.7 * u], 0.5 + 1 * u, 'bW') : X.ball([x, y - 1.5, z - 3 - (u - 0.6) ** 2 * 160], 1.25, 'bW', 1 - (u - 0.6) * 2); } L.push({ d: -y * 10 + z * 0.1, s: g }); }
  s += L.sort((a, b) => a.d - b.d).map(q => q.s).join('');
  for (let i = 0; i < 90; i++) { const u = mod(t * (0.6 + 0.3 * h1(i)) + h1(i * 3), 1), x = (h1(i * 5) * 2 - 1) * W * 0.95, z = H + 34 - u * (H + 6) * (0.5 + 0.5 * h1(i * 11)); s += X.glow([x, -8 - 20 * h1(i * 9), z], 7 * (1 - 0.6 * u), 0.55 * bo * Math.sin(Math.min(1, u * 1.6) * Math.PI), 'puff'); }
  // hotwell
  s += K.poly([[-W, -D, 0], [W, -D, 0], [W, -D, 8 + 0.3 * Math.sin(t * 2)], [-W, -D, 8 + 0.3 * Math.sin(t * 2.3)]], PAL.dim, 'fill-opacity="0.45"') + K.poly([[-W, -D, 8], [W, -D, 8], [W, D, 8], [-W, D, 8]], PAL.dim, `fill-opacity="0.3" ${nof(sc(PAL.line, 1.5, 0.7))}`);
  // end walls and headers: cold in at the left, warm out at the right
  s += K.cut([[-W - 3, -D, 0], [-W, -D, 0], [-W, -D, H], [-W - 3, -D, H]], 'mid') + K.cut([[W, -D, 0], [W + 3, -D, 0], [W + 3, -D, H], [W, -D, H]], 'mid') + K.cut([[-W - 3, -D, -3], [W + 3, -D, -3], [W + 3, -D, 0], [-W - 3, -D, 0]], 'mid') + S.box(-W - 18, -W - 3, -D + 4, D - 4, 8, H - 6, 'mid') + S.box(W + 3, W + 18, -D + 4, D - 4, 8, H - 6, 'mid');
  const A = [[-W - 60, 0, 22], [-W - 18, 0, 22]], B = [[W + 18, 0, 54], [W + 60, 0, 54]]; s += X.pipe(A, 9, mix(PAL.ground, COLD, 0.9)) + X.flow(A, 8, t, 40, '#e2f4fa', { gap: 14, len: 7, n: 3 }) + X.pipe(B, 9, mix(mix(PAL.ground, COLD, 0.8), PAL.lit, 0.4)) + X.flow(B, 8, t, 40, '#ffd9ae', { gap: 14, len: 7, n: 3 });
  const DR = bend([[20, -D, -1], [20, -D, -12], [30, -D, -18], [W + 60, -D, -18]]); s += X.pipe(DR, 2.6, mix(PAL.ground, COLD, 0.9)) + X.flow(DR, 2.4, t, 26, '#e2f4fa', { gap: 8, len: 4 });
  return s; });

// ==== CT cooling tower, cut (1 unit = 1 m) ==============================================================================
const CCT = camera(-26, 13), XCT = shop(CCT);
const towR = z => 33 * Math.sqrt(1 + ((z - 118) / 92) ** 2);
reg('CT', CCT, (t, o = {}) => { const X = XCT, { K, S } = X, O = [0, 0, 0], ct = o.cut === undefined ? 1 : o.cut, P = range(12, 160, 22).map(z => [towR(z), z]), Pi = P.map(([r, z]) => [r - 1.2, z]); let s = '';
  s += K.poly(range(0, TAU, 60).map(a => [66 * Math.cos(a), 66 * Math.sin(a), 0]), mix(PAL.ground, PAL.dim, 0.2), ST('mid')) + K.poly(range(0, TAU, 60).map(a => [56 * Math.cos(a), 56 * Math.sin(a), 0.5]), mix(PAL.ground, PAL.dim, 0.42), ST('mid'));
  const legs = back => range(0, TAU, 36).slice(0, 36).map(a => { const b = a + TAU / 72; if ((Math.sin(a) > 0) !== back) return ''; return [a - 0.07, a + 0.07].map(q => K.line([[53 * Math.cos(a), 53 * Math.sin(a), 0.5], [towR(12) * Math.cos(q + 0.0), towR(12) * Math.sin(q), 12]], sc(PAL.line, 2.6))).join(''); }).join('');
  s += legs(true) + X.inside(O, Pi, 'mid', { n: 26 });
  // honeycomb and spray
  const gr = []; for (let k = 0; k < 3; k++) { const z = 15 + k * 3; s += K.poly(range(0, Math.PI, 30).map(a => [49 * Math.cos(a), 49 * Math.sin(a), z]), mix(PAL.ground, PAL.line, 0.16 + 0.04 * k), ST('mid', 1)); } for (let i = -11; i <= 11; i++) s += K.line([0, 1, 2, 3].map(k => [i * 4.3 + (k % 2 ? 1.6 : 0), 0, 14 + k * 3]), sc(PAL.line, 2, 0.9));
  s += X.pipe([[-90, 0, 27], [47, 0, 27]], 1.6, mix(mix(PAL.ground, COLD, 0.8), PAL.lit, 0.45)) + X.flow([[-90, 0, 27], [47, 0, 27]], 1.5, t, 30, '#ffd9ae', { gap: 8, len: 4 });
  for (let i = 0; i < 160; i++) { const u = mod(t * (0.9 + 0.3 * h1(i)) + h1(i * 3), 1), x = (h1(i * 5) * 2 - 1) * 46, z = 26 - 25 * u * (0.4 + 0.6 * u); s += X.seg([x, 0, z], [x, 0, z - 1.6], mix(PAL.lit, '#cfe8f1', clamp(u * 1.6)), 2.6, 0.9); }
  // air: in under the edge, up the chimney
  for (let i = 0; i < 26; i++) { const e = i % 2 ? 1 : -1, u = mod(t * 0.28 + h1(i), 1), Q = X.along(e > 0 ? AIRR : AIRL), q = Q(u); q.p[1] = 0; s += X.seg(add(q.p, scl(q.dir, -9)), q.p, '#cfe8f1', 4, 0.85 * Math.sin(u * Math.PI)); }
  for (let i = 0; i < 60; i++) { const u = mod(t * 0.2 + h1(i), 1), z = 22 + u * 136, x = (h1(i * 5) * 2 - 1) * (towR(z) - 6); s += X.glow([x, 6 * h1(i), z], 6 + 3 * u, 0.3 * Math.min(1, u * 5), 'puff'); }
  s += X.wall(O, P, Pi) + legs(false);
  if (ct < 0.98) s += `<g opacity="${f(1 - ct)}">` + X.turned(O, P, 'hi', { n: 60, solid: mix(PAL.ground, PAL.line, 0.34), rings: [0, P.length - 1] }) + '</g>';
  // the cloud
  for (let i = 0; i < 46; i++) { const u = mod(t * 0.09 + h1(i), 1), x = (h1(i * 5) * 2 - 1) * (30 + 26 * u) + 60 * u * u; s += X.glow([x, 0, 156 + u * 84], 16 + 26 * u, 0.5 * Math.min(1, u * 7) * (1 - u), 'puff'); }
  return s; });
const AIRL = bend([[-105, 0, 5], [-62, 0, 5], [-44, 0, 8], [-34, 0, 24], [-26, 0, 60], [-20, 0, 118], [-22, 0, 165]]), AIRR = AIRL.map(p => [-p[0], 0, p[2]]);

root.NucShop = { shop, rnd, reg, bundle, bend, on, since, pellet: null, EV, DARK, STEEL, COLD, HOT, nof, lam, views, cams };
for (const k in views) { N['view' + k] = views[k]; N['K' + k] = { P: cams[k].P }; }
})(window);
