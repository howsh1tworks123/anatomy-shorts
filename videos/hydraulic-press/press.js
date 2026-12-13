// A 20-ton hand-pumped hydraulic shop press, blueprint style, drawn with plane.js's kit (Plane.lib). Millimetres.
// Runs in the browser (window.Press) or Node. Lit parts are solid accent; oil under pressure is solid accent too.
// View A: the whole press: H-frame, bed on pins, bolster, a steel pipe, the ram hanging from the top beam with its gauge,
//         the hose and the two-speed hand pump on the floor.
// View B: the hand pump cut in half: stepped piston (thin high-pressure plunger under a fat low-pressure head),
//         four check balls, unloading valve, relief valve, release needle valve, tank, handle, link and fulcrum.
// View C: the ram cut in half: barrel, cap and port, hollow plunger with its seal, centre rod, return spring, saddle.
// View D: the pressure gauge opened up: Bourdon tube, socket, link, sector, pinion, hairspring, needle, dial.
// View E: the idea: a thin cylinder and a cylinder 26 times bigger in area, joined by oil.
// Shared state o: ph 0..1 plunger height (handle), phV its rate per second, p 0..1 pressure (1 = 10,000 psi),
// ram 0..1 how far the ram has come down (it meets the pipe at RAM_HIT and flattens it after), lp 1 while the fat piston
// still feeds, unload / relief / release 0..1 how open those valves are, lit: {...}.
(function (root) {
const Pl = root.Plane || require('../plane-brakes/plane.js');
const { kit, camera, fillFor, ST, PAL, mix, range, lam, norm, cross, dot, sub, add, scl, lerp, clamp, f, deg, cone, hull } = Pl.lib;
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const HI = PAL.lit, LO = mix(PAL.ground, PAL.dim, 0.34), INNER = mix(PAL.ground, PAL.dim, 0.06);
const LITS = `stroke="${PAL.ground}" stroke-width="1.3" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;

function solids(K, C) {
  const shade = (tone, n, lit) => lit ? mix(PAL.lit, PAL.ground, 0.3 * (1 - lam(n))) : fillFor(tone, lam(n));
  const stk = (tone, lit, sw = 1.1, op = 1) => lit ? LITS : ST(tone, sw, op);
  const nrm = q => norm(cross(sub(q[1], q[0]), sub(q[2], q[0])));
  const quad = (q, tone, lit, { sw = 1.1 } = {}) => { let n = nrm(q); if (dot(n, C.d) < 0) n = n.map(c => -c); return K.poly(q, shade(tone, n, lit), stk(tone, lit, sw)); };
  const ext = (prof, M, w0, w1, tone, lit, { sw = 1.1, smooth = false } = {}) => {
    const n = prof.length, cu = prof.reduce((s, p) => s + p[0], 0) / n, cv = prof.reduce((s, p) => s + p[1], 0) / n, wm = (w0 + w1) / 2, mid = M([cu, cv], wm), faces = [];
    for (let i = 0; i < n; i++) { const a = prof[i], b = prof[(i + 1) % n], q = [M(a, w0), M(b, w0), M(b, w1), M(a, w1)];
      let nn = nrm(q); const c = M([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], wm); if (dot(nn, sub(c, mid)) < 0) nn = nn.map(x => -x);
      if (dot(nn, C.d) > 1e-6) faces.push({ q, n: nn, d: C.D(c) }); }
    for (const w of [w0, w1]) { const q = prof.map(p => M(p, w)), nn = norm(sub(M([cu, cv], w), M([cu, cv], w === w0 ? w1 : w0)));
      if (dot(nn, C.d) > 1e-6) faces.push({ q, n: nn, d: C.D(M([cu, cv], w)) }); }
    faces.sort((a, b) => a.d - b.d);
    if (smooth) { // facets without edges, then one outline round the silhouette
      const sil = hull(faces.flatMap(fc => fc.q.map(p => C.P(p))));
      return faces.map(fc => { const c = shade(tone, fc.n, lit); return K.poly(fc.q, c, `stroke="${c}" stroke-width="0.6" vector-effect="non-scaling-stroke"`); }).join('') +
        `<polygon points="${sil.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="none" ${stk(tone, lit, 1.4)}/>`; }
    return faces.map(fc => K.poly(fc.q, shade(tone, fc.n, lit), stk(tone, lit, sw))).join(''); };
  const box = (x0, x1, y0, y1, z0, z1, tone, lit, o) => ext([[y0, z0], [y1, z0], [y1, z1], [y0, z1]], ([u, v], w) => [w, u, v], x0, x1, tone, lit, o);
  const tube = (c0, c1, r, tone, lit, o = {}) => cone(K, C, c0, c1, r, r, tone, Object.assign({ n: 28, solid: lit ? PAL.lit : undefined }, o));
  const arrow = (a, b, col, w = 3, head = 14) => { const A = K.P(a), B = K.P(b), d = norm([B[0] - A[0], B[1] - A[1], 0]), nx = -d[1], ny = d[0];
    return `<line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0] - d[0] * head * 0.6)}" y2="${f(B[1] - d[1] * head * 0.6)}" stroke="${col}" stroke-width="${w}" vector-effect="non-scaling-stroke" stroke-linecap="round"/>` +
      `<polygon points="${f(B[0])},${f(B[1])} ${f(B[0] - d[0] * head + nx * head * 0.5)},${f(B[1] - d[1] * head + ny * head * 0.5)} ${f(B[0] - d[0] * head - nx * head * 0.5)},${f(B[1] - d[1] * head - ny * head * 0.5)}" fill="${col}"/>`; };
  const flow = (pts, col, t, w = 3, op = 1, speed = 60) => `<polyline points="${pts.map(p => { const q = K.P(p); return f(q[0]) + ',' + f(q[1]); }).join(' ')}" fill="none" stroke="${col}" stroke-opacity="${f(op)}" stroke-width="${w}" stroke-dasharray="9 13" stroke-dashoffset="${f(-t * speed)}" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>`;
  // the back half (y >= 0) of a round body along any axis: its silhouette, shaded by the side toward the light
  const half = (c0, c1, r, tone, { n = 48, lit = false, cap = true } = {}) => {
    const ax = norm(sub(c1, c0)), t1 = norm(Math.abs(ax[2]) < 0.9 ? cross(ax, [0, 0, 1]) : cross(ax, [1, 0, 0])), t2 = cross(ax, t1);
    const ring = c => range(0, 2 * Math.PI, n).map(a => add(c, add(scl(t1, r * Math.cos(a)), scl(t2, r * Math.sin(a))))).filter(p => p[1] - c[1] >= -1e-6);
    const R0 = ring(c0), R1 = ring(c1), h = hull(R0.concat(R1).map(p => C.P(p)));
    const sideN = norm(sub(C.d, ax.map(c => c * dot(C.d, ax))));
    let s = `<polygon points="${h.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="${lit ? PAL.lit : fillFor(tone, 0.35 + 0.65 * lam(sideN))}" ${lit ? LITS : ST(tone, 1.2)}/>`;
    if (cap) { const front = dot(ax, C.d) < 0, cr = front ? R0 : R1, cn = front ? ax.map(c => -c) : ax; if (Math.abs(dot(ax, C.d)) > 0.05) s += K.poly(cr, lit ? PAL.lit : fillFor(tone, lam(cn)), lit ? LITS : ST(tone, 1.2)); }
    return s; };
  return { shade, stk, quad, ext, box, tube, arrow, flow, half };
}

// helpers for a drawing cut in the plane y = 0 (x across, z up); X maps the layout x to world x (a mirror in view B)
function section(K, C, X = x => x) {
  const P2 = (x, z, y = 0) => [X(x), y, z];
  const pts = a => a.map(([x, z]) => { const q = K.P(P2(x, z)); return f(q[0]) + ',' + f(q[1]); }).join(' ');
  const poly = (a, fill, st = '') => `<polygon points="${pts(a)}" fill="${fill}" ${st}/>`;
  const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const cut = a => K.cut(a.map(([x, z]) => P2(x, z)), 'hi', 1.5);
  const cutR = (x0, x1, z0, z1) => cut(rect(x0, x1, z0, z1));
  // a drilled passage of radius r along a polyline: outlined, filled with oil (or air)
  const chan = (a, r, fill) => `<polyline points="${pts(a)}" fill="none" stroke="${PAL.line}" stroke-width="${f(2 * r + 1.6)}" stroke-linejoin="miter" stroke-linecap="butt"/>` +
    `<polyline points="${pts(a)}" fill="none" stroke="${fill}" stroke-width="${f(2 * r)}" stroke-linejoin="miter" stroke-linecap="square"/>`;
  // the far wall of a round bore seen through the cut: dark, a little lighter in the middle
  const bore = (x0, x1, z0, z1, oil) => { let s = ''; const N = 7;
    for (let i = 0; i < N; i++) { const u0 = lerp(x0, x1, i / N), u1 = lerp(x0, x1, (i + 1) / N), k = Math.sin(Math.PI * (i + 0.5) / N);
      const col = oil ? mix(oil, PAL.ground, 0.22 * (1 - k)) : mix(PAL.ground, PAL.dim, 0.04 + 0.12 * k);
      s += poly(rect(u0, u1, z0, z1), col, `stroke="${col}" stroke-width="0.5" vector-effect="non-scaling-stroke"`); }
    return s + poly(rect(x0, x1, z0, z1), 'none', ST('mid', 1.1, 0.8)); };
  // a round moving part seen whole: banded like a cylinder
  const round = (x0, x1, z0, z1, lit, tone = 'hi') => { let s = ''; const N = 7;
    for (let i = 0; i < N; i++) { const u0 = lerp(x0, x1, i / N), u1 = lerp(x0, x1, (i + 1) / N), k = Math.sin(Math.PI * (i + 0.5) / N) * (i < N / 2 ? 1 : 0.8);
      const col = lit ? mix(PAL.lit, PAL.ground, 0.28 * (1 - k)) : mix(PAL.ground, PAL.line, (tone === 'hi' ? 0.14 : 0.08) + 0.26 * k);
      s += poly(rect(u0, u1, z0, z1), col, `stroke="${col}" stroke-width="0.5" vector-effect="non-scaling-stroke"`); }
    return s + poly(rect(x0, x1, z0, z1), 'none', lit ? LITS : ST(tone, 1.4)); };
  const ball = (x, z, r, lit) => { const q = K.P(P2(x, z)), b = lit ? PAL.lit : mix(PAL.ground, PAL.line, 0.42), hl = lit ? mix(PAL.lit, '#ffffff', 0.45) : mix(PAL.ground, PAL.line, 0.55);
    return `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(r)}" fill="${b}" ${lit ? LITS : ST('hi', 1.4)}/><circle cx="${f(q[0] - r * 0.33)}" cy="${f(q[1] - r * 0.33)}" r="${f(r * 0.32)}" fill="${hl}"/>`; };
  // a coil spring in section: the wire cut through on both sides, plus the far-side turns
  const spring = (x, z0, z1, r, turns, wire, lit) => { let s = ''; const n = Math.max(2, Math.round(turns)), dz = (z1 - z0) / n;
    const col = lit ? PAL.lit : mix(PAL.ground, PAL.line, 0.55);
    for (let i = 0; i < n; i++) { const za = z0 + i * dz, zb = za + dz / 2;
      s += `<polyline points="${pts([[x - r, za + wire / 2], [x + r, zb + wire / 2]])}" fill="none" stroke="${lit ? mix(PAL.lit, PAL.ground, 0.35) : mix(PAL.ground, PAL.line, 0.35)}" stroke-width="${f(wire * 0.8)}" stroke-linecap="round"/>`; }
    for (let i = 0; i <= n; i++) { const za = z0 + i * dz + wire / 2, zb = z0 + (i + 0.5) * dz + wire / 2;
      for (const [xx, zz] of [[x - r, za], [x + r, zb]]) { if (zz > z1 + 0.01) continue; const q = K.P(P2(xx, zz)); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(wire / 2)}" fill="${col}" ${lit ? LITS : ST('hi', 1.1)}/>`; } }
    return s; };
  const text = (x, z, str, size, { anchor = 'middle', fill = PAL.line, w = 600 } = {}) => { const q = K.P(P2(x, z)); return `<text x="${f(q[0])}" y="${f(q[1])}" font-size="${f(size)}" text-anchor="${anchor}" font-weight="${w}" fill="${fill}" font-family="Barlow Condensed">${str}</text>`; };
  return { P2, pts, poly, rect, cut, cutR, chan, bore, round, ball, spring, text };
}

// ==== the pump mechanism, shared by views A and B ====================================================================
// Layout (before the mirror): body x 0..170, z 80..205 on a tank along x (axis z = 40, r = 40). Stepped bore at x = 60.
const PUMP = { F: [95, 285], arm: 30, link: 40, grip: 480 };
function pumpState(o) {
  const ph = clamp(o.ph || 0), hb = 141 + 25 * ph, zp = hb + 92;      // fat head bottom, top pin of the piston rod
  let th = 0; for (let k = 0; k < 4; k++) { const px = PUMP.F[0] - PUMP.arm * Math.cos(th), dx = px - 60; th = Math.asin(clamp((zp + Math.sqrt(PUMP.link ** 2 - dx * dx) - PUMP.F[1]) / PUMP.arm, -1, 1)); }
  const pin = [PUMP.F[0] - PUMP.arm * Math.cos(th), PUMP.F[1] + PUMP.arm * Math.sin(th)];
  return { ph, hb, zp, th, pin };
}

// ==== view B: the hand pump cut in half ==============================================================================
const CAM_B = camera(-22, 16), KB = kit(CAM_B);
function viewB(t, o = {}) {
  const K = KB, C = CAM_B, S = solids(K, C), X = x => 170 - x, Q = section(K, C, X), lit = k => !!(o.lit && o.lit[k]);
  const W = (x, y, z) => [X(x), y, z];
  const st = pumpState(o), v = o.phV || 0, up = v > 0.05, down = v < -0.05, sp = Math.min(1, Math.abs(v) * 1.6);
  const p = clamp(o.p || 0), lp = o.lp === undefined ? 1 : o.lp, unload = clamp(o.unload || 0), relief = clamp(o.relief || 0), release = clamp(o.release || 0);
  const gal = p > 0.01 ? HI : LO, hpCh = down ? HI : LO, lpCh = down && lp > 0.5 && unload < 0.5 ? HI : LO;
  let s = '';
  // feet, then the tank: back half outside, the inside seen through the cut, oil, the cut wall
  for (const x of [-20, 200]) s += S.box(X(x + 18), X(x - 18), -2, 60, -14, 4, 'lo', false);
  s += S.half(W(-40, 0, 40), W(230, 0, 40), 40, 'mid');
  s += Q.bore(-36, 226, 4, 76) ;
  s += Q.poly(Q.rect(-36, 226, 4, 46), LO, '') + S.quad([W(-36, 0, 46), W(226, 0, 46), W(226, 38.5, 46), W(-36, 38.5, 46)], 'lo', false, { sw: 0.8 }).replace(/fill="[^"]+"/, `fill="${mix(LO, PAL.line, 0.18)}"`);
  for (let x = -20; x < 220; x += 26) s += Q.poly([[x, 46], [x + 9, 46], [x + 9, 45.2], [x, 45.2]], mix(LO, PAL.line, 0.35), '');
  s += Q.cutR(-40, 230, 0, 4) + Q.cutR(-40, 230, 76, 80) + Q.cutR(-40, -36, 0, 80) + Q.cutR(226, 230, 0, 80);
  // filler cap with its breather
  s += S.tube(W(205, 0, 80), W(205, 0, 94), 13, 'mid', lit('tank')) + S.tube(W(205, 0, 94), W(205, 0, 100), 9, 'hi', lit('tank'));
  // the pump body: a block behind the cut, then its cut face
  s += S.box(X(170), X(0), 0, 62, 80, 205, 'mid', false);
  s += Q.cutR(0, 170, 80, 205);
  // big bore and small bore, the chambers in them
  const hb = st.hb, hpTop = hb - 39;
  s += Q.bore(46, 74, hb + 25, 195) + Q.poly(Q.rect(46, 74, 135, hb), lpCh, '') + Q.poly(Q.rect(54.5, 65.5, 98, hpTop), hpCh, '');
  s += Q.poly(Q.rect(46, 74, 135, hb), 'none', ST('mid', 1, 0.8)) + Q.poly(Q.rect(54.5, 65.5, 98, 135), 'none', ST('mid', 1, 0.8));
  // passages. inlets from the tank (always low pressure)
  s += Q.chan([[60, 80], [60, 98]], 2.5, LO) + Q.poly(Q.rect(55, 65, 84, 96), LO, ST('mid', 0.9, 0.8));                 // HP inlet and its ball pocket
  s += Q.chan([[20, 80], [20, 138], [46, 138]], 2.5, lpCh === HI ? HI : LO) + Q.poly(Q.rect(15, 25, 100, 112), lpCh === HI ? HI : LO, ST('mid', 0.9, 0.8));
  s += Q.chan([[20, 138], [20, 158]], 2.5, lpCh === HI || unload > 0.05 ? (lpCh === HI ? HI : LO) : LO);
  // unloading valve: seat, ball, spring pocket, plug, exhaust down the side to the tank
  s += Q.poly(Q.rect(14, 26, 158, 195), INNER, ST('mid', 0.9, 0.8)) + Q.chan([[20, 176], [6, 176], [6, 80]], 2.5, unload > 0.05 ? LO : INNER);
  // outlets: HP from the bottom of the small bore, LP from the side of the big bore, both into the gallery
  s += Q.chan([[65, 100], [95, 100], [95, 104]], 2.5, hpCh) + Q.poly(Q.rect(89.5, 100.5, 104, 120), down ? HI : gal, ST('mid', 0.9, 0.8)) + Q.chan([[95, 120], [95, 122], [135, 122]], 2.5, gal);
  s += Q.chan([[74, 138], [110, 138], [110, 142]], 2.5, lpCh) + Q.poly(Q.rect(104.5, 115.5, 142, 156), lpCh === HI ? HI : gal, ST('mid', 0.9, 0.8)) + Q.chan([[110, 156], [110, 158], [135, 158]], 2.5, gal);
  s += Q.chan([[135, 95], [135, 170], [175, 170]], 3, gal);
  // relief valve under the gallery: ball pushed up on its seat by a spring that sits in a pocket open to the tank
  s += Q.poly(Q.rect(129, 141, 80, 95), relief > 0.05 ? LO : INNER, ST('mid', 0.9, 0.8));
  // release valve: passage to the needle seat, exhaust down to the tank
  s += Q.chan([[135, 106], [146, 106]], 2.5, gal) + Q.chan([[150, 103], [150, 80]], 2.5, release > 0.05 ? LO : INNER) + Q.poly(Q.rect(146, 170, 101, 111), release > 0.05 ? LO : INNER, ST('mid', 0.9, 0.8));
  // check balls: each lifts off its seat while oil flows through it, and drops back when the flow stops or turns
  const liftIn = up ? sp : 0, liftOut = down ? sp : 0;
  const seat = (x, z) => Q.poly([[x - 5, z], [x - 2.5, z - 2], [x + 2.5, z - 2], [x + 5, z]], mix(PAL.ground, PAL.line, 0.5), '');
  s += seat(60, 88) + Q.ball(60, 88 + 3.2 + 5 * liftIn, 4, lit('ballIn'));
  s += seat(20, 104) + Q.ball(20, 104 + 3.2 + 4 * (up && lp > 0.5 ? sp : 0), 4, lit('ballLp'));
  s += seat(95, 108) + Q.ball(95, 108 + 3.2 + 5 * liftOut, 4, lit('ballOut'));
  s += seat(110, 146) + Q.ball(110, 146 + 3.2 + 4 * (down && lp > 0.5 && unload < 0.5 ? sp : 0), 4, lit('ballLp'));
  // unloading ball and spring (opens once the fat piston's oil passes about 200 psi)
  { const zb = 161.2 + 6 * unload; s += seat(20, 158) + Q.spring(20, zb + 4, 193, 4.5, 6, 1.6, lit('unload')) + Q.ball(20, zb, 4, lit('unload')) + Q.cutR(14, 26, 193, 199); }
  // relief: spring below, ball pressed up against the seat at the foot of the gallery
  { const zb = 92 - 5 * relief; s += Q.spring(135, 81, zb - 4, 4.5, 4, 1.6, lit('relief')) + Q.ball(135, zb, 4, lit('relief')) + Q.poly([[130, 95], [132.5, 97], [137.5, 97], [140, 95]], mix(PAL.ground, PAL.line, 0.5), ''); }
  // release needle: threaded stem from the knob, conical tip in the seat
  { const nx = 147 + 9 * release, RL = lit('release');
    s += Q.poly([[nx, 106], [nx + 5, 109.5], [180, 109.5], [180, 102.5], [nx + 5, 102.5]], RL ? PAL.lit : fillFor('hi', 0.8), RL ? LITS : ST('hi', 1.3));
    for (let x = nx + 12; x < 168; x += 3) s += Q.poly([[x, 102.5], [x + 1.4, 109.5]], 'none', ST(RL ? 'lo' : 'mid', 0.8, 0.7));
    s += S.tube(W(180, 0, 106), W(196 + 9 * release, 0, 106), 12, 'hi', RL) ;
    for (let k = 0; k < 6; k++) s += K.line([W(184 + k * 2.3 + 9 * release, -12, 106), W(184 + k * 2.3 + 9 * release, -12, 106)], '');
  }
  // the stepped piston: fat head, thin plunger under it, rod up through the gland
  { const L = lit('piston'), LH = lit('plunger');
    s += Q.round(54.5, 65.5, hpTop, hb + 2, LH || L) + Q.round(46.4, 73.6, hb, hb + 25, lit('lpPiston') || L);
    for (const z of [hb + 6, hb + 17]) s += Q.poly(Q.rect(46.4, 48.6, z, z + 3), PAL.ground, '') + Q.poly(Q.rect(71.4, 73.6, z, z + 3), PAL.ground, '');
    s += Q.poly(Q.rect(55, 56.4, hpTop + 8, hpTop + 11), PAL.ground, '') + Q.poly(Q.rect(63.6, 65, hpTop + 8, hpTop + 11), PAL.ground, '');
    s += Q.round(54, 66, hb + 25, st.zp, L); }
  // gland nut with the rod seal, cut
  s += Q.cutR(42, 54, 195, 210) + Q.cutR(66, 78, 195, 210) + Q.poly(Q.rect(52, 54, 199, 204), PAL.ground, '') + Q.poly(Q.rect(66, 68, 199, 204), PAL.ground, '');
  // hose fitting on the port
  s += S.tube(W(170, 0, 170), W(178, 0, 170), 9, 'hi', false) + S.tube(W(178, 0, 170), W(196, 0, 170), 11, 'mid', lit('hose')) + S.tube(W(196, 0, 170), W(260, 0, 170), 8, 'mid', lit('hose') || p > 0.01);
  // fulcrum post (far cheek), link, handle, near cheek bolt
  { const F = PUMP.F, pin = st.pin, th = st.th, HL = lit('handle');
    s += S.box(X(103), X(87), 8, 14, 205, 296, 'mid', false);
    s += S.tube(W(60, 0, st.zp), W(pin[0], 0, pin[1]), 4.5, 'hi', HL || lit('link'));
    const dir = [-Math.cos(th), Math.sin(th)], g = L => [F[0] + dir[0] * L, F[1] + dir[1] * L];
    const a = g(-14), b = g(PUMP.grip - 110), c = g(PUMP.grip);
    s += S.tube(W(a[0], 0, a[1]), W(b[0], 0, b[1]), 7.5, 'hi', HL) + S.tube(W(b[0], 0, b[1]), W(c[0], 0, c[1]), 11, 'lo', HL);
    for (let k = 1; k < 10; k++) { const m = g(PUMP.grip - 110 + k * 11); s += K.line([W(m[0] - 11 * dir[1], -10, m[1] + 11 * dir[0]), W(m[0] + 11 * dir[1], -10, m[1] - 11 * dir[0])], HL ? `stroke="${PAL.ground}" stroke-width="1" vector-effect="non-scaling-stroke"` : ST('lo', 1, 0.6)); }
    for (const q of [[60, st.zp], pin, F]) { const qq = K.P(W(q[0], -9, q[1])); s += `<circle cx="${f(qq[0])}" cy="${f(qq[1])}" r="3.4" fill="${PAL.ground}" ${ST('hi', 1.4)}/>`; } }
  // the oil moving: in from the tank while lifting, out to the gallery and hose while pushing, home through open valves
  const fw = 2.6;
  if (up) { s += S.flow([W(60, -1, 60), W(60, -1, 98)], PAL.line, t, fw, 0.9) ; if (lp > 0.5) s += S.flow([W(20, -1, 60), W(20, -1, 138), W(46, -1, 138)], PAL.line, t, fw, 0.9); }
  if (down) { s += S.flow([W(65, -1, 100), W(95, -1, 100), W(95, -1, 122), W(135, -1, 122), W(135, -1, 170), W(250, -1, 170)], PAL.ground, t, fw, 1);
    if (lp > 0.5 && unload < 0.5) s += S.flow([W(74, -1, 138), W(110, -1, 138), W(110, -1, 158), W(135, -1, 158)], PAL.ground, t, fw, 1);
    if (unload > 0.5) s += S.flow([W(20, -1, 138), W(20, -1, 176), W(6, -1, 176), W(6, -1, 84)], PAL.line, t, fw, 0.9); }
  if (relief > 0.3) s += S.flow([W(135, -1, 120), W(135, -1, 84), W(135, -1, 50)], PAL.ground, t, fw, 1);
  if (release > 0.3) s += S.flow([W(135, -1, 140), W(135, -1, 106), W(150, -1, 106), W(150, -1, 60)], PAL.line, t, fw, 0.9) + S.flow([W(250, -1, 170), W(135, -1, 170), W(135, -1, 140)], PAL.line, t, fw, 0.9);
  return s;
}

// the pump as a solid for view A, at an origin, same layout and mirror
function pumpSolid(K, C, S, O, o) {
  const st = pumpState(o), X = x => O[0] + 170 - x, W = (x, y, z) => [X(x), O[1] + y, O[2] + z], lit = k => !!(o.lit && o.lit[k]);
  let s = '';
  for (const x of [-20, 200]) s += S.box(X(x + 18), X(x - 18), O[1] - 60, O[1] + 60, O[2] - 14, O[2] + 4, 'lo', false);
  s += S.tube(W(230, 0, 40), W(-40, 0, 40), 40, 'mid', lit('pump'));
  s += S.tube(W(205, 0, 80), W(205, 0, 100), 11, 'hi', false);
  s += S.box(X(170), X(0), O[1] - 62, O[1] + 62, O[2] + 80, O[2] + 205, 'mid', lit('pump'));
  s += S.tube(W(60, 0, 205), W(60, 0, 212), 18, 'hi', false) + S.tube(W(60, 0, 212), W(60, 0, st.zp), 6, 'hi', false);
  s += S.tube(W(180, 0, 106), W(200, 0, 106), 12, 'hi', lit('release'));
  s += S.box(X(103), X(87), O[1] + 8, O[1] + 14, O[2] + 205, O[2] + 296, 'mid', false);
  s += S.tube(W(60, 0, st.zp), W(st.pin[0], 0, st.pin[1]), 4.5, 'hi', false);
  const dir = [-Math.cos(st.th), Math.sin(st.th)], g = L => [PUMP.F[0] + dir[0] * L, PUMP.F[1] + dir[1] * L], a = g(-14), b = g(PUMP.grip - 110), c = g(PUMP.grip);
  s += S.tube(W(a[0], 0, a[1]), W(b[0], 0, b[1]), 7.5, 'hi', lit('handle')) + S.tube(W(b[0], 0, b[1]), W(c[0], 0, c[1]), 11, 'lo', lit('handle'));
  s += S.box(X(103), X(87), O[1] - 14, O[1] - 8, O[2] + 205, O[2] + 296, 'mid', false);
  return { s, port: W(178, 0, 170), grip: W(c[0], 0, c[1]) };
}

// ==== view A: the whole press ========================================================================================
// x across, y back, z up. Uprights at x = +-330, top beam 1400..1500, bed 700..800 on pins, bolster 800..830,
// pipe 80 mm across lying along y; ram saddle comes down from 1060.
const CAM_A = camera(-30, 15), KA = kit(CAM_A);
const RAM_HIT = (1060 - 910) / 206;
const pipeH = ram => clamp(1060 - 206 * ram - 830, 24, 80);
function viewA(t, o = {}) {
  const K = KA, C = CAM_A, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const ram = clamp(o.ram || 0, 0, 1.25), zb = 1060 - 206 * ram, h = o.crush !== undefined ? 80 - 56 * o.crush : pipeH(ram), sq = (80 - h) / 56, p = clamp(o.p || 0);
  let s = '';
  // floor shadow
  s += K.poly([[-520, -330, 0], [1120, -330, 0], [1120, 330, 0], [-520, 330, 0]], mix(PAL.ground, PAL.dim, 0.05), `stroke="none"`);
  // the hose: from the pump port over the floor and up the back of the right upright to the ram's port
  const pump = pumpSolid(K, C, S, [520, -260, 14], o);
  const hoseP = (() => { const a = pump.port, b = [470, 30, 40], c = [470, 30, 1300], d = [60, 0, 1560]; const out = [];
    const seg = (p0, p1, p2, n) => { for (let i = 0; i <= n; i++) { const u = i / n; out.push([0, 1, 2].map(k => (1 - u) * (1 - u) * p0[k] + 2 * u * (1 - u) * p1[k] + u * u * p2[k])); } };
    seg(a, [a[0] - 10, a[1], 30], [500, -120, 30], 10); seg([500, -120, 30], b, [470, 30, 400], 10); seg([470, 30, 400], c, [300, 20, 1600], 14); seg([300, 20, 1600], [150, 0, 1640], d, 8); return out; })();
  const hoseSvg = () => `<polyline points="${K.pts(hoseP)}" fill="none" stroke="${PAL.line}" stroke-width="11" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<polyline points="${K.pts(hoseP)}" fill="none" stroke="${p > 0.01 || lit('hose') ? PAL.lit : fillFor('lo', 0.6)}" stroke-width="7" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>`;
  // feet
  for (const x of [-330, 330]) s += S.box(x - 70, x + 70, -300, 300, 0, 18, 'lo', false) + S.box(x - 70, x + 70, -300, -282, 18, 70, 'lo', false);
  // back channels of the uprights, then the bed pins, bed and bolster
  const upright = (x, y0, y1) => { let u = S.box(x - 50, x + 50, y0, y1, 18, 1500, 'mid', lit('frame'));
    for (let z = 420; z <= 1180; z += 76) { const q = K.P([x, y0 - 0.5, z]); u += `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="11" ry="12" fill="${PAL.ground}" ${ST('mid', 1)}/>`; }
    for (const z of [40, 1480]) for (const dx of [-30, 30]) { const q = K.P([x + dx, y0 - 0.5, z]); u += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3" fill="${PAL.line}"/>`; }
    return u; };
  s += upright(-330, 40, 80) + upright(330, 40, 80);
  for (const x of [-330, 330]) s += S.tube([x, -120, 686], [x, 120, 686], 15, 'hi', lit('pins'));
  s += S.box(-300, 300, 20, 70, 700, 800, 'mid', lit('bed')) + S.box(-300, 300, -70, -20, 700, 800, 'mid', lit('bed'));
  for (let x = -260; x <= 260; x += 104) { const q = K.P([x, -70.5, 760]); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="2.6" fill="${PAL.line}"/>`; }
  s += S.box(-170, 170, -100, 100, 800, 830, 'hi', lit('bolster'));
  // the pipe: an ellipse ring extruded along y; it flattens and spreads under the saddle
  { const a = 40 * (1 + 0.62 * sq), b = h / 2, zc = 830 + b, thk = 5, PL = lit('pipe');
    const prof = range(0, 2 * Math.PI, 40).slice(0, 40).map(q => { const sb = Math.sin(q); return [a * Math.cos(q), zc + b * sb * (1 - 0.18 * sq * (1 - Math.abs(sb)))]; });
    s += S.ext(prof, ([u, v], w) => [u, w, v], -160, 160, 'hi', PL, { smooth: true });
    const front = prof.map(([u, v]) => [u, -160, v]), inner = prof.map(([u, v]) => [u * (a - thk) / a, -160, zc + (v - zc) * Math.max(0.05, (b - thk) / b)]);
    s += K.poly(inner, PAL.ground, ST(PL ? 'lit' : 'hi', 1.2)); void front; }
  // uprights' front channels
  s += upright(-330, -80, -40) + upright(330, -80, -40);
  // top beam: back and front channels, the ram between them, then the front channel
  s += S.box(-380, 380, 30, 80, 1400, 1500, 'mid', lit('frame'));
  // ram: barrel from 1150 up through the beam, collar on top, plunger and saddle under it
  const RL = lit('ram');
  s += S.tube([0, 0, 1150 - 0], [0, 0, 1080], 30, 'hi', RL) ; // gland ring
  s += S.tube([0, 0, Math.max(zb + 22, 900)], [0, 0, 1150], 28.5, 'hi', RL) + S.tube([0, 0, zb], [0, 0, zb + 22], 34, 'hi', RL);
  s += S.tube([0, 0, 1080], [0, 0, 1560], 37.5, 'mid', RL, { ribs: 0 });
  s += hoseSvg();
  s += S.box(-380, 380, -80, -30, 1400, 1500, 'mid', lit('frame'));
  for (const x of [-360, -300, 300, 360]) for (const z of [1425, 1475]) { const q = K.P([x, -80.5, z]); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3" fill="${PAL.line}"/>`; }
  s += S.tube([0, 0, 1560], [0, 0, 1585], 45, 'hi', RL);
  // the hose arrives at a fitting on the cap; the gauge stands on a tee beside it
  s += S.tube([60, 0, 1585], [60, 0, 1600], 10, 'hi', false);
  { const G = lit('gauge'), gc = [-40, -10, 1700];
    s += S.tube([-40, 0, 1585], [-40, 0, 1640], 8, 'hi', false);
    s += S.tube([gc[0], 20, gc[2]], [gc[0], -14, gc[2]], 60, 'mid', G);
    const face = range(0, 2 * Math.PI, 48).map(q => [gc[0] + 52 * Math.cos(q), -14.5, gc[2] + 52 * Math.sin(q)]);
    s += K.poly(face, G ? mix(PAL.lit, '#ffffff', 0.25) : mix(PAL.ground, PAL.line, 0.18), G ? LITS : ST('hi', 1.2));
    for (let i = 0; i <= 10; i++) { const q = (225 - 27 * i) * deg; s += K.line([[gc[0] + 44 * Math.cos(q), -15, gc[2] + 44 * Math.sin(q)], [gc[0] + 50 * Math.cos(q), -15, gc[2] + 50 * Math.sin(q)]], G ? LITS : ST('hi', 1.4)); }
    const nq = (225 - 270 * p) * deg; s += K.line([[gc[0] - 10 * Math.cos(nq), -16, gc[2] - 10 * Math.sin(nq)], [gc[0] + 44 * Math.cos(nq), -16, gc[2] + 44 * Math.sin(nq)]], `stroke="${G ? PAL.ground : PAL.lit}" stroke-width="3.4" vector-effect="non-scaling-stroke" stroke-linecap="round"`); }
  s += pump.s;
  return s;
}

// ==== view C: the ram cut in half ====================================================================================
// Barrel bore 57 mm (r 28.5), wall to r 37.5, z 0..330, clamped in the top beam; cap 330..370 with the port. Plunger
// r 28.5, 300 long, hollow r 12 for 260 of it, top at zt = 320 - 150*ram. A centre rod hangs from the cap to a washer at
// z 62; the spring sits between the washer and a lip at the plunger's top, so it squeezes as the ram comes down and
// pushes it home when the oil is let go.
const CAM_C = camera(-20, 14), KC = kit(CAM_C);
const RAMC = { zt: ram => 320 - 206 * ram, bed: 320 - 150 - 300 - 20 - 80 };
function viewC(t, o = {}) {
  const K = KC, C = CAM_C, S = solids(K, C), Q = section(K, C), lit = k => !!(o.lit && o.lit[k]);
  const ram = clamp(o.ram || 0, 0, 1.25), zt = RAMC.zt(ram), zp = zt - 300, zs = zp - 20, p = clamp(o.p || 0), oil = p > 0.01 ? HI : LO;
  const ZB = RAMC.bed, PLL = lit('plunger'), MV = k => mix(PAL.ground, PAL.line, 0.16 + 0.22 * k), mv = PLL ? PAL.lit : MV(0.7), mst = PLL ? LITS : ST('hi', 1.5);
  let s = '';
  // bed channels and bolster under the pipe
  s += S.box(-260, 260, 20, 70, ZB - 130, ZB - 30, 'mid', false) + S.box(-170, 170, 0, 100, ZB - 30, ZB, 'hi', lit('bolster'));
  { const h = o.crush !== undefined ? 80 - 56 * o.crush : clamp(zs - ZB, 24, 80), sq = (80 - h) / 56, a = 40 * (1 + 0.62 * sq), b = h / 2, zc = ZB + b, PL = lit('pipe');
    const prof = range(0, 2 * Math.PI, 40).slice(0, 40).map(q => { const sb = Math.sin(q); return [a * Math.cos(q), zc + b * sb * (1 - 0.18 * sq * (1 - Math.abs(sb)))]; });
    s += S.ext(prof, ([u, v], w) => [u, w, v], 0, 150, 'hi', PL, { smooth: true });
    s += Q.poly(prof, PL ? PAL.lit : MV(0.6), PL ? LITS : ST('hi', 1.5)) + Q.poly(prof.map(([u, v]) => [u * (a - 5) / a, zc + (v - zc) * Math.max(0.05, (b - 5) / b)]), PAL.ground, ST('hi', 1.1)); }
  // top beam: the back channel behind the cylinder
  s += S.box(-260, 260, 30, 80, 230, 330, 'mid', lit('frame'));
  // back half of the barrel outside, and of the cap
  s += S.half([0, 0, 0], [0, 0, 330], 37.5, 'mid', { cap: false }) + S.half([0, 0, 330], [0, 0, 380], 46, 'hi');
  // the oil above the plunger: the far wall of the bore, flooded
  s += Q.bore(-28.5, 28.5, zt, 330, oil);
  // the plunger: back half of its outside below the barrel, the hollow's far wall, its cut walls and lip
  s += S.half([0, 0, zp], [0, 0, 20], 28.5, 'hi', { lit: PLL, cap: false });
  s += Q.bore(-12, 12, zp + 40, zt - 8);
  s += Q.poly(Q.rect(-28.5, -12, zp + 40, zt), mv, mst) + Q.poly(Q.rect(12, 28.5, zp + 40, zt), mv, mst) + Q.poly(Q.rect(-28.5, 28.5, zp, zp + 40), mv, mst);
  s += Q.poly(Q.rect(-12, -5, zt - 8, zt), mv, mst) + Q.poly(Q.rect(5, 12, zt - 8, zt), mv, mst);
  // seal near the plunger's top (a U-cup over a backup ring), and a wear band lower down
  for (const sx of [-1, 1]) { const SL = lit('seal'), xa = sx > 0 ? 22.5 : -28.5, xb = sx > 0 ? 28.5 : -22.5, xm = sx * 25.5;
    s += Q.poly(Q.rect(xa, xb, zt - 22, zt - 10), PAL.ground, '');
    s += Q.poly([[xa, zt - 18], [xb, zt - 18], [xb, zt - 10.5], [xm + 2, zt - 10.5], [xm, zt - 14.5], [xm - 2, zt - 10.5], [xa, zt - 10.5]], SL ? PAL.lit : MV(1.4), SL ? LITS : ST('hi', 1.2));
    s += Q.poly(Q.rect(xa, xb, zt - 21.5, zt - 18), SL ? PAL.lit : MV(0.3), SL ? LITS : ST('mid', 1));
    s += Q.poly(Q.rect(sx > 0 ? 26 : -28.5, sx > 0 ? 28.5 : -26, zt - 60, zt - 42), MV(0.2), ST('mid', 1)); }
  // centre rod, washer, and the spring between the washer and the lip
  s += Q.round(-4, 4, 68, 330, lit('rod'));
  s += Q.round(-11, 11, 62, 68, lit('spring'));
  s += Q.spring(0, 68, zt - 8, 8.2, 12, 2.8, lit('spring'));
  // barrel walls, the gland at the bottom with its wiper, the cap with its port: all cut
  s += Q.cutR(-37.5, -28.5, 20, 330) + Q.cutR(28.5, 37.5, 20, 330) + Q.cutR(-44, -28.5, 0, 20) + Q.cutR(28.5, 44, 0, 20);
  for (const sx of [-1, 1]) s += Q.poly([[sx * 28.5, 2], [sx * 33, 2], [sx * 33, 8], [sx * 28.5, 5]], MV(1.2), ST('hi', 1));
  s += Q.cutR(-46, 17, 330, 370) + Q.cutR(23, 46, 330, 370) + Q.cutR(-46, -37.5, 314, 330) + Q.cutR(37.5, 46, 314, 330);
  s += Q.chan([[20, 332], [20, 380]], 3, oil);
  // the front channel of the top beam, cut, with the cylinder's clamp collar
  s += Q.cutR(-260, -46, 230, 240) + Q.cutR(46, 260, 230, 240) + Q.cutR(-260, -250, 240, 330) + Q.cutR(250, 260, 240, 330) + Q.cutR(-260, -46, 320, 330) + Q.cutR(46, 260, 320, 330);
  s += Q.poly(Q.rect(-250, -46, 240, 320), mix(PAL.ground, PAL.dim, 0.05), ST('deep', 0.8)) + Q.poly(Q.rect(46, 250, 240, 320), mix(PAL.ground, PAL.dim, 0.05), ST('deep', 0.8));
  for (const x of [-200, -120, 120, 200]) s += S.tube([x, -12, 240], [x, -12, 320], 6, 'mid', false);
  s += S.tube([20, 0, 380], [20, 0, 398], 9, 'hi', false) + S.tube([20, 0, 398], [20, 0, 470], 7, 'mid', lit('hose') || p > 0.01);
  // the saddle on the end of the plunger (whole), with its grip grooves
  s += S.tube([0, 0, zs], [0, 0, zp], 34, 'hi', lit('saddle'));
  for (let k = -2; k <= 2; k++) s += K.line([[k * 11, -Math.sqrt(34 * 34 - 121 * k * k), zs + 0.5], [k * 11, Math.sqrt(34 * 34 - 121 * k * k), zs + 0.5]], ST('mid', 1, 0.5));
  // oil pushing down on the whole top of the plunger; oil going home when the valve is open
  if (p > 0.01) for (let x = -22; x <= 22; x += 11) s += S.arrow([x, -1, zt + 34], [x, -1, zt + 6], PAL.ground, 2.6, 11);
  if (o.home) s += S.flow([[20, -1, zt + 12], [20, -1, 460]], PAL.line, t, 2.6, 0.9);
  return s;
}

// ==== view D: the pressure gauge with its dial cut away ==============================================================
// Face in the x-z plane looking toward -y, centre at the origin, case r 63, Bourdon tube a C of radius 42.
const CAM_D = camera(-16, 12), KD = kit(CAM_D);
function viewD(t, o = {}) {
  const K = KD, C = CAM_D, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]), p = clamp(o.p || 0), oil = p > 0.01 ? HI : LO;
  const Y = y => y, at = (x, z, y = 0) => [x, Y(y), z];
  let s = '';
  // stem and hex below the case
  s += S.tube([-21, 12, -63], [-21, 12, -120], 7, 'hi', false) + S.ext(range(0, 2 * Math.PI, 6).slice(0, 6).map(q => [-21 + 11 * Math.cos(q), 20 + 11 * Math.sin(q)]), ([u, v], w) => [u, v - 8, w], -98, -80, 'hi', false);
  // case: outside band, then the inside seen through the open front
  s += cone(K, C, [0, 24, 0], [0, -1, 0], 63, 63, 'mid', { n: 64, capTone: 'deep' });
  s += K.poly(range(0, 2 * Math.PI, 64).map(q => [60 * Math.cos(q), 22, 60 * Math.sin(q)]), INNER, ST('deep', 1));
  // movement plate behind the sector and pinion
  s += S.box(-8, 30, 18, 21, -40, 10, 'lo', false);
  for (const [x, z] of [[-4, 6], [26, 6], [-4, -36], [26, -36]]) { const q = K.P(at(x, z, 17.8)); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="1.6" fill="${PAL.line}"/>`; }
  // the Bourdon tube: a flattened tube bent into a C, soldered into the socket at one end, sealed at the tip
  const R0 = 36, A0 = 236 * deg, SW0 = 270 * deg, sweep = SW0 * (1 - 0.06 * p), R = R0 * SW0 / sweep;
  const S0 = [R0 * Math.cos(A0), R0 * Math.sin(A0)], cc = [S0[0] - R * Math.cos(A0), S0[1] - R * Math.sin(A0)];
  const tubeP = range(0, 1, 60).map(u => { const a = A0 - sweep * u; return [cc[0] + R * Math.cos(a), cc[1] + R * Math.sin(a)]; });
  const tip = tubeP[tubeP.length - 1], TL = lit('tube');
  const tp = tubeP.map(([x, z]) => at(x, z, 13));
  s += `<polyline points="${K.pts(tp)}" fill="none" stroke="${PAL.line}" stroke-width="10.5" stroke-linecap="butt" stroke-linejoin="round"/>`;
  s += `<polyline points="${K.pts(tp)}" fill="none" stroke="${TL ? PAL.lit : mix(PAL.ground, PAL.line, 0.3)}" stroke-width="8.5" stroke-linecap="butt" stroke-linejoin="round"/>`;
  s += `<polyline points="${K.pts(tp)}" fill="none" stroke="${oil}" stroke-width="3" stroke-linecap="butt" stroke-linejoin="round"/>`;
  // socket block that the tube and stem screw into
  s += S.box(-31, -11, 6, 20, -63, -34, 'hi', lit('socket'));
  s += K.line([at(-21, -63, 7.9), at(-21, -40, 7.9)], `stroke="${oil}" stroke-width="3" vector-effect="non-scaling-stroke"`);
  // tip block, link to the sector's tail
  s += S.box(tip[0] - 4, tip[0] + 4, 12, 24, tip[1] - 6, tip[1] + 3, 'hi', TL);
  const Ps = [6, -24], sig = -0.5 * p, tail = [Ps[0] + 19 * Math.cos(sig + 0.05), Ps[1] + 19 * Math.sin(sig + 0.05)];
  s += K.line([at(tip[0], tip[1] - 2, 10), at(tail[0], tail[1], 10)], lit('link') ? `stroke="${PAL.lit}" stroke-width="4" vector-effect="non-scaling-stroke"` : ST('hi', 2.4));
  // the sector: a toothed arc around its pivot, meshing with the pinion at the centre
  { const SL = lit('sector'), base = Math.atan2(-Ps[1], -Ps[0]) + sig * 1, rT = Math.hypot(...Ps) - 4.5;
    const arc = range(-0.45, 0.45, 24).map(a => [Ps[0] + rT * Math.cos(base + a), Ps[1] + rT * Math.sin(base + a)]);
    const body = [[Ps[0] + 4 * Math.cos(base + Math.PI / 2), Ps[1] + 4 * Math.sin(base + Math.PI / 2)]].concat(arc).concat([[Ps[0] + 4 * Math.cos(base - Math.PI / 2), Ps[1] + 4 * Math.sin(base - Math.PI / 2)], tail]);
    s += K.poly(body.map(([x, z]) => at(x, z, 10)), SL ? PAL.lit : fillFor('hi', 0.75), SL ? LITS : ST('hi', 1.3));
    for (let a = -0.42; a <= 0.43; a += 0.07) { const q0 = [Ps[0] + (rT - 0.2) * Math.cos(base + a), Ps[1] + (rT - 0.2) * Math.sin(base + a)], q1 = [Ps[0] + (rT + 2) * Math.cos(base + a), Ps[1] + (rT + 2) * Math.sin(base + a)];
      s += K.line([at(q0[0], q0[1], 9.8), at(q1[0], q1[1], 9.8)], SL ? `stroke="${PAL.lit}" stroke-width="2" vector-effect="non-scaling-stroke"` : ST('hi', 1.6)); }
    const pv = K.P(at(Ps[0], Ps[1], 9)); s += `<circle cx="${f(pv[0])}" cy="${f(pv[1])}" r="2.6" fill="${PAL.ground}" ${ST('hi', 1.3)}/>`; }
  // hairspring behind the pinion (keeps the gears pressed one way, so the needle doesn't rattle)
  { const sp = range(0, 1, 90).map(u => { const a = u * 3.2 * 2 * Math.PI, r = 2 + 9 * u; return at(r * Math.cos(a), r * Math.sin(a), 12); });
    s += K.line(sp, lit('hair') ? `stroke="${PAL.lit}" stroke-width="1.6" vector-effect="non-scaling-stroke"` : ST('mid', 1, 0.9)); }
  // pinion
  { const PL = lit('pinion'), rot = 270 * deg * p * 1; let g = [];
    for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * Math.PI + rot, r = i % 2 ? 3.2 : 4.6; g.push(at(r * Math.cos(a), r * Math.sin(a), 8)); }
    s += K.poly(g, PL ? PAL.lit : fillFor('hi', 0.9), PL ? LITS : ST('hi', 1.2)); }
  // dial: only its rim ring is left, with the scale 0..10 (x1000 psi) over 270 degrees
  { const ring = (r0, r1) => range(0, 2 * Math.PI, 64).map(q => at(r0 * Math.cos(q), r0 * Math.sin(q), 2)).concat(range(2 * Math.PI, 0, 64).map(q => at(r1 * Math.cos(q), r1 * Math.sin(q), 2)));
    s += K.poly(ring(57, 48), mix(PAL.ground, PAL.line, 0.13), `fill-rule="evenodd" ${ST('hi', 1.1)}`);
    for (let i = 0; i <= 50; i++) { const q = (225 - 270 * i / 50) * deg, r1 = i % 5 ? 52 : 49; s += K.line([at(56 * Math.cos(q), 56 * Math.sin(q), 1.8), at(r1 * Math.cos(q), r1 * Math.sin(q), 1.8)], ST(i % 5 ? 'mid' : 'hi', i % 5 ? 1 : 1.8)); }
    const pd = K.P(at(0, 0, 0)), ux = sub(K.P(at(1, 0, 0)), pd), uz = sub(K.P(at(0, 1, 0)), pd);
    for (let i = 0; i <= 10; i += 2) { const q = (225 - 27 * i) * deg, c = K.P(at(41 * Math.cos(q), 41 * Math.sin(q) - 3.5, 1.8)); void ux; void uz;
      s += `<text x="${f(c[0])}" y="${f(c[1])}" font-size="8" text-anchor="middle" font-weight="800" fill="${PAL.line}" font-family="Barlow Condensed">${i}</text>`; } }
  // needle with its counterweight, on the pinion's arbor
  { const NL = lit('needle'), q = (225 - 270 * p) * deg, c = Math.cos(q), sn = Math.sin(q), nx = -sn, nz = c;
    const needle = [at(-12 * c + 3 * nx, -12 * sn + 3 * nz, -2), at(44 * c, 44 * sn, -2), at(-12 * c - 3 * nx, -12 * sn - 3 * nz, -2)];
    s += K.poly(needle, NL ? PAL.lit : PAL.line, NL ? LITS : ST('hi', 1));
    const cp = K.P(at(0, 0, -2.5)); s += `<circle cx="${f(cp[0])}" cy="${f(cp[1])}" r="4" fill="${PAL.ground}" ${ST('hi', 1.6)}/>`; }
  // bezel ring at the front
  s += K.line(range(0, 2 * Math.PI, 80).map(q => at(63 * Math.cos(q), 63 * Math.sin(q), -1.5)), ST('hi', 2.2));
  return s;
}

// ==== view E: the idea — a thin cylinder and a fat one, joined by oil ===============================================
// Thin bore r 12 at x = 0, fat bore r 62 at x = 260 (26.7 times the area). Both cut in half. o.push 0..1 moves the thin
// piston 80 mm down and the fat one 3 mm up; o.press shows the pressure arrows on every inside surface.
const CAM_E = camera(-20, 17), KE = kit(CAM_E);
function viewE(t, o = {}) {
  const K = KE, C = CAM_E, S = solids(K, C), Q = section(K, C), lit = k => !!(o.lit && o.lit[k]);
  const push = clamp(o.push || 0), zs = 200 - 80 * push, zb = 150 + 80 * push / 26.7, p = clamp(o.p || 0), oil = p > 0.01 ? HI : LO;
  let s = '';
  s += S.half([0, 0, -30], [0, 0, 230], 20, 'mid', { cap: false }) + S.half([260, 0, -30], [260, 0, 230], 72, 'mid', { cap: false });
  s += S.box(-20, 332, 0, 40, -60, -30, 'mid', false);
  // oil: in the U, up both bores to the pistons
  s += Q.poly([[-12, zs], [12, zs], [12, -12], [198, -12], [198, zb], [322, zb], [322, -42], [-12, -42]], oil, '');
  s += Q.bore(-12, 12, zs + 30, 230) + Q.bore(198, 322, zb + 40, 230);
  // walls, cut
  s += Q.cut([[-20, -50], [-12, -50], [-12, 230], [-20, 230]]) + Q.cut([[12, -4], [12, 230], [20, 230], [20, -4], [190, -4], [190, 230], [198, 230], [198, -12], [12, -12]]);
  s += Q.cut([[322, -50], [332, -50], [332, 230], [322, 230]]) + Q.cut([[-20, -50], [332, -50], [332, -42], [-20, -42]]);
  // pistons
  s += Q.round(-11.6, 11.6, zs, zs + 30, lit('small')) + Q.round(198.4, 321.6, zb, zb + 40, lit('big'));
  s += Q.round(-4, 4, zs + 30, zs + 110, lit('small'));
  s += Q.round(255, 265, zb + 40, zb + 140, lit('big'));
  // pressure: the same push on every inside surface
  if (o.press) { const a = clamp(o.press), L = 13, col = PAL.ground;
    const arr = (x, z, nx, nz) => S.arrow([x - nx * (L + 1), -1, z - nz * (L + 1)], [x - nx * (L + 1) + nx * L * a, -1, z - nz * (L + 1) + nz * L * a], col, 2.2, 7);
    for (let z = 8; z < zs - 8; z += 22) s += arr(-12, z, -1, 0) + arr(12, z, 1, 0);
    for (let x = 30; x < 190; x += 24) s += arr(x, -12, 0, 1) + arr(x, -42, 0, -1);
    for (let z = -20; z < zb - 8; z += 24) s += arr(322, z, 1, 0) + (z > -6 ? arr(198, z, -1, 0) : '');
    for (let x = 210; x <= 312; x += 13) s += arr(x, zb, 0, 1);
    s += arr(0, zs, 0, 1); }
  // the forces: a small push down on the thin piston, a big push up from the fat one
  if (o.forces) { const a = clamp(o.forces);
    s += S.arrow([0, -1, zs + 170], [0, -1, zs + 118], PAL.line, 3, 14);
    for (let x = 215; x <= 305; x += 15) s += S.arrow([x, -1, zb + 150], [x, -1, zb + 150 + 70 * a], PAL.lit, 4, 16); }
  return s;
}

const api = { solids, section, viewA, viewB, viewC, viewD, viewE, KA, KB, KC, KD, KE, CAM_A, CAM_B, CAM_C, CAM_D, CAM_E, RAM_HIT, RAMC, pipeH, pumpState, PUMP };
if (typeof module !== 'undefined') module.exports = api; else root.Press = api;
})(typeof window !== 'undefined' ? window : this);
