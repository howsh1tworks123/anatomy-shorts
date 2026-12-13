// Close-up cutaways for the long Boeing 737-800 video, drawn with plane.js's kit (window.Plane.lib). Millimetres.
// View K: a fuselage barrel cut open: skin, stringers, frames, floor and floor beams, seats, bins, windows, cargo hold.
// View L: the tail cone from the right: fin and rudder with its actuators, stabiliser and its trim jackscrew, elevators,
//         control cables, aft pressure bulkhead, APU with its inlet, bleed duct and generator, cabin outflow valve.
// View M: a tandem hydraulic actuator (rudder PCU) cut in half: two chambers (systems A and B), pistons on one rod,
//         servo valve spool, input crank from the cables.
// Lit parts are drawn in solid accent (no see-through tints).
(function (root) {
const Pl = root.Plane || require('../plane-brakes/plane.js');
const { kit, camera, rotV, fillFor, ST, PAL, mix, range, lam, norm, cross, dot, sub, add, scl, lerp, clamp, f, deg, shell, cone } = Pl.lib;
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);

// solid helpers bound to a camera: lit parts are solid accent, shaded only a little by facing
function solids(K, C) {
  const shade = (tone, n, lit) => lit ? mix(PAL.lit, PAL.ground, 0.3 * (1 - lam(n))) : fillFor(tone, lam(n));
  const stk = (tone, lit, sw = 1.1, op = 1) => lit ? `stroke="${PAL.ground}" stroke-width="${sw}" vector-effect="non-scaling-stroke" stroke-linejoin="round"` : ST(tone, sw, op);
  const nrm = q => norm(cross(sub(q[1], q[0]), sub(q[2], q[0])));
  const quad = (q, tone, lit, { sw = 1.1, op = 1, both = true } = {}) => { let n = nrm(q); if (dot(n, C.d) < 0) { if (!both) return ''; n = n.map(c => -c); }
    return K.poly(q, shade(tone, n, lit), stk(tone, lit, sw) + (op < 1 ? ` fill-opacity="${f(op)}"` : '')); };
  // extrude a 2D profile [u, v] along w: M([u, v], w) -> world. Only faces toward the camera, far ones first.
  const ext = (prof, M, w0, w1, tone, lit, { sw = 1.1, op = 1 } = {}) => {
    const n = prof.length, cu = prof.reduce((s, p) => s + p[0], 0) / n, cv = prof.reduce((s, p) => s + p[1], 0) / n, wm = (w0 + w1) / 2, mid = M([cu, cv], wm), faces = [];
    for (let i = 0; i < n; i++) { const a = prof[i], b = prof[(i + 1) % n], q = [M(a, w0), M(b, w0), M(b, w1), M(a, w1)];
      let nn = nrm(q); const c = M([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], wm); if (dot(nn, sub(c, mid)) < 0) nn = nn.map(x => -x);
      if (dot(nn, C.d) > 1e-6) faces.push({ q, n: nn, d: C.D(c) }); }
    for (const w of [w0, w1]) { const q = prof.map(p => M(p, w)), nn = norm(sub(M([cu, cv], w), M([cu, cv], w === w0 ? w1 : w0)));
      if (dot(nn, C.d) > 1e-6) faces.push({ q, n: nn, d: C.D(M([cu, cv], w)) }); }
    faces.sort((a, b) => a.d - b.d);
    return faces.map(fc => K.poly(fc.q, shade(tone, fc.n, lit), stk(tone, lit, sw) + (op < 1 ? ` fill-opacity="${f(op)}"` : ''))).join(''); };
  const box = (x0, x1, y0, y1, z0, z1, tone, lit, o) => ext([[y0, z0], [y1, z0], [y1, z1], [y0, z1]], ([u, v], w) => [w, u, v], x0, x1, tone, lit, o);
  const tube = (c0, c1, r, tone, lit, o = {}) => cone(K, C, c0, c1, r, r, tone, Object.assign({ n: 24, solid: lit ? PAL.lit : undefined }, o));
  // an arrow in 3D, head drawn on screen
  const arrow = (a, b, col, w = 3, head = 14) => { const A = K.P(a), B = K.P(b), d = norm([B[0] - A[0], B[1] - A[1], 0]), nx = -d[1], ny = d[0];
    return `<line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0] - d[0] * head * 0.6)}" y2="${f(B[1] - d[1] * head * 0.6)}" stroke="${col}" stroke-width="${w}" vector-effect="non-scaling-stroke" stroke-linecap="round"/>` +
      `<polygon points="${f(B[0])},${f(B[1])} ${f(B[0] - d[0] * head + nx * head * 0.5)},${f(B[1] - d[1] * head + ny * head * 0.5)} ${f(B[0] - d[0] * head - nx * head * 0.5)},${f(B[1] - d[1] * head - ny * head * 0.5)}" fill="${col}"/>`; };
  // a dashed line that runs along a path (flow), offset by time
  const flow = (pts, col, t, w = 3, op = 1) => `<polyline points="${pts.map(p => { const q = K.P(p); return f(q[0]) + ',' + f(q[1]); }).join(' ')}" fill="none" stroke="${col}" stroke-opacity="${f(op)}" stroke-width="${w}" stroke-dasharray="10 14" stroke-dashoffset="${f(-t * 60)}" vector-effect="non-scaling-stroke" stroke-linecap="round"/>`;
  return { shade, stk, quad, ext, box, tube, arrow, flow };
}
const dotsLine = (K, pts, col, gap = 9, w = 3, op = 0.8) => `<polyline points="${pts.map(p => { const q = K.P(p); return f(q[0]) + ',' + f(q[1]); }).join(' ')}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${w}" stroke-dasharray="0 ${gap}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;

// ==== view K: a barrel of the fuselage, cut open on the left ==========================================================
// Local frame: x aft along the barrel (0 = the cut face at the front), y to the right, z up from the fuselage axis.
// 3.76 m wide tube, frames every 254 mm (10 in), stringers about every 6 degrees, cabin floor 450 mm below the axis,
// six-abreast seats at 32 in pitch, windows every other frame bay. o.lit: skin, stringers, frames, floor, beams, seats,
// bins, window, cargo, riser. o.pressure 0..1 arrows push out all round; o.air 0..1 conditioned air rises from the risers.
const CAM_K = camera(-52, 20), KK = kit(CAM_K);
const BAR = { R: 1880, ZF: -450, ZH: -1430, LEN: 3048, FP: 254 };
function viewK(t, o = {}) {
  const K = KK, C = CAM_K, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const { R, ZF, ZH, LEN, FP } = BAR, Q0 = -112 * deg, Q1 = 68 * deg, QF = Math.asin(ZF / R), YF = Math.sqrt(R * R - ZF * ZF), YH = Math.sqrt(R * R - ZH * ZH);
  const on = (x, q, r = R) => [x, r * Math.cos(q), r * Math.sin(q)];
  const arc = (x, a, b, r = R, n = 40) => range(a, b, n).map(q => on(x, q, r));
  let s = '';
  // 1. skin from inside, stringers, windows, rivet rows
  for (let i = 0; i < 40; i++) { const a = lerp(Q0, Q1, i / 40), b = lerp(Q0, Q1, (i + 1) / 40), m = (a + b) / 2;
    const nIn = [0, -Math.cos(m), -Math.sin(m)], vis = dot(nIn, C.d) > 0, n = vis ? nIn : nIn.map(c => -c);
    const col = lit('skin') ? S.shade('lo', n, true) : mix(PAL.ground, PAL.dim, vis ? 0.09 + 0.16 * lam(n) : 0.2);
    s += K.poly([on(0, a), on(LEN, a), on(LEN, b), on(0, b)], col, `stroke="${col}" stroke-width="0.6" vector-effect="non-scaling-stroke"`); }
  for (let q = Q0 + 3 * deg; q < Q1; q += 6 * deg) s += K.line([on(0, q, R - 22), on(LEN, q, R - 22)], lit('stringers') ? `stroke="${PAL.lit}" stroke-width="3.2" vector-effect="non-scaling-stroke"` : ST('mid', 1.3, 0.7));
  for (let i = 1; i <= 12; i++) s += dotsLine(K, arc(i * FP - 10, Q0 + 2 * deg, Q1 - 2 * deg, R - 6, 60), lit('skin') ? PAL.ground : PAL.line, 7, 2.6, 0.55);
  // windows: rounded openings in the right wall, every other bay
  for (let i = 0; i < 12; i += 2) { const xc = i * FP + FP / 2, ww = 115, z0 = 40, z1 = 380, rr = 70, P = [];
    for (const [cx, cz, a0] of [[xc + ww - rr, z1 - rr, 0], [xc - ww + rr, z1 - rr, 90], [xc - ww + rr, z0 + rr, 180], [xc + ww - rr, z0 + rr, 270]])
      for (let k = 0; k <= 6; k++) { const a = (a0 + k * 15) * deg, x = cx + rr * Math.cos(a), z = cz + rr * Math.sin(a); P.push([x, Math.sqrt(R * R - z * z) - 30, z]); }
    s += K.poly(P, mix(PAL.ground, PAL.dim, 0.22), lit('window') ? `stroke="${PAL.lit}" stroke-width="3.2" vector-effect="non-scaling-stroke"` : ST('hi', 1.4)); }
  s += K.line(arc(LEN, Q0, Q1), ST('mid', 1.3));
  // 2. under the floor: hold floor, frames, floor beams, stanchions, bags, all far to near
  const lower = [], upper = [], putL = (svg, p) => lower.push({ svg, d: C.D(p) }), putU = (svg, p) => upper.push({ svg, d: C.D(p) });
  const holdQ = Math.asin(ZH / R);
  s += K.poly([[0, -YH, ZH], [LEN, -YH, ZH], [LEN, YH, ZH], [0, YH, ZH]], lit('cargo') ? S.shade('mid', [0, 0, 1], false) : fillFor('mid', 0.55), ST('mid', 1.1));
  for (let x = 254; x < LEN; x += 508) s += K.line([[x, -YH, ZH], [x, YH, ZH]], ST('lo', 0.9, 0.6));
  for (const y of [-700, 0, 700]) s += K.line([[0, y, ZH], [LEN, y, ZH]], ST('lo', 0.9, 0.6));
  const frameWeb = (x, a, b, cutFace) => { const P = arc(x, a, b, R, 30).concat(arc(x, b, a, R - 105, 30));
    if (cutFace) return K.cut(P, 'hi', 1.8);
    return K.poly(P, lit('frames') ? PAL.lit : fillFor('mid', 0.75), lit('frames') ? `stroke="${PAL.ground}" stroke-width="1.2" vector-effect="non-scaling-stroke"` : ST('hi', 1.2)) +
      K.line(arc(x + 30, a, b, R - 105, 30), lit('frames') ? `stroke="${PAL.lit}" stroke-width="2.4" vector-effect="non-scaling-stroke"` : ST('mid', 1, 0.7)); };
  for (let i = 1; i <= 12; i++) { const x = i * FP;
    putL(frameWeb(x, Q0, QF), [x, 1400, -1200]);
    const beam = [[x, -YF, ZF - 25], [x, YF, ZF - 25], [x, YF - 60, ZF - 190], [x, -YF + 60, ZF - 190]];
    putL(K.poly(beam, lit('beams') ? PAL.lit : fillFor('hi', 0.7), lit('beams') ? `stroke="${PAL.ground}" stroke-width="1.2" vector-effect="non-scaling-stroke"` : ST('hi', 1.2)) +
      K.line([[x + 45, -YF + 40, ZF - 190], [x + 45, YF - 40, ZF - 190]], lit('beams') ? `stroke="${PAL.lit}" stroke-width="2.6" vector-effect="non-scaling-stroke"` : ST('mid', 1.1, 0.8)), [x, 0, ZF - 100]);
    for (const sy of [-1, 1]) putL(S.tube([x + 10, sy * 1150, ZF - 190], [x + 10, sy * YH * 0.98, ZH], 22, 'mid', lit('beams')), [x, sy * 1150, -900]); }
  // bags in the hold
  const bag = (x, y, z, w, d, h, k) => putL(S.box(x, x + d, y, y + w, z, z + h, k % 3 ? 'mid' : 'hi', lit('cargo')) +
    K.line([[x + d * 0.5, y + w * 0.3, z + h], [x + d * 0.5, y + w * 0.7, z + h]], ST(lit('cargo') ? 'lo' : 'hi', 2)), [x + d / 2, y + w / 2, z + h / 2]);
  [[300, -820, 0, 520, 380, 300], [300, -250, 0, 560, 360, 330], [320, 360, 0, 480, 400, 280], [900, -780, 0, 500, 420, 320], [880, -200, 0, 600, 360, 260], [900, 420, 0, 520, 380, 340],
    [1500, -760, 0, 540, 380, 300], [1480, -180, 0, 500, 420, 300], [1520, 380, 0, 560, 360, 310], [300, -600, 300, 480, 360, 250], [900, 0, 260, 520, 380, 260], [1500, -500, 300, 500, 380, 240]]
    .forEach(([x, y, z, w, d, h], k) => bag(x, y, ZH + z, w, d, h, k));
  lower.sort((a, b) => a.d - b.d); s += lower.map(i => i.svg).join('');
  // 3. the floor: panels, seat tracks, edge along the cut
  const flc = lit('floor') ? PAL.lit : fillFor('mid', 0.72);
  s += K.poly([[0, -YF, ZF], [LEN, -YF, ZF], [LEN, YF, ZF], [0, YF, ZF]], flc, lit('floor') ? `stroke="${PAL.ground}" stroke-width="1.4" vector-effect="non-scaling-stroke"` : ST('hi', 1.3));
  s += K.poly([[0, -YF, ZF], [LEN, -YF, ZF], [LEN, -YF, ZF - 25], [0, -YF, ZF - 25]], lit('floor') ? mix(PAL.lit, PAL.ground, 0.3) : fillFor('hi', 0.5), ST(lit('floor') ? 'lo' : 'hi', 1));
  for (const y of [-1480, -1000, -720, -260, 260, 720, 1000, 1480]) s += K.line([[0, y, ZF + 2], [LEN, y, ZF + 2]], lit('floor') ? `stroke="${PAL.ground}" stroke-width="2.2" vector-effect="non-scaling-stroke"` : ST('lo', 1.6, 0.9));
  for (const x of [1016, 2032]) s += K.line([[x, -YF, ZF + 2], [x, YF, ZF + 2]], ST(lit('floor') ? 'lo' : 'lo', 1, 0.7));
  // 4. above the floor: frames, bins, risers, seats
  for (let i = 1; i <= 12; i++) { const x = i * FP; putU(frameWeb(x, QF, Q1), [x, 1700, 400]); }
  // conditioned air risers in the right sidewall, grilles near the floor
  for (let i = 1; i < 12; i += 2) { const x = i * FP + 60, yw = q => [x, (R - 120) * Math.cos(q), (R - 120) * Math.sin(q)];
    putU(K.poly([yw(QF + 2 * deg), yw(-2 * deg), [x + 120, ...yw(-2 * deg).slice(1)], [x + 120, ...yw(QF + 2 * deg).slice(1)]], lit('riser') ? PAL.lit : fillFor('hi', 0.6), lit('riser') ? `stroke="${PAL.ground}" stroke-width="1.2" vector-effect="non-scaling-stroke"` : ST('hi', 1.1)) +
      [0.25, 0.5, 0.75].map(u => K.line([[x + 15, ...yw(lerp(QF + 2 * deg, -2 * deg, u)).slice(1)], [x + 105, ...yw(lerp(QF + 2 * deg, -2 * deg, u)).slice(1)]], ST(lit('riser') ? 'lo' : 'lo', 1))).join(''), [x, 1500, -300]); }
  // overhead bins on the right, three doors, with the passenger service strip under them
  const binP = [[930, 980], [930, 1290], [1110, 1420], [1290, 1350], [1510, 1080], [1560, 980]];
  for (let b = 0; b < 3; b++) { const x0 = b * 1016 + 8, x1 = (b + 1) * 1016 - 8;
    putU(S.ext(binP, ([u, v], w) => [w, u, v], x0, x1, 'hi', lit('bins'), { sw: 1.3 }) + K.line([[x0 + 30, 930, 1120], [x1 - 30, 930, 1120]], ST(lit('bins') ? 'lo' : 'mid', 1.4)) +
      K.poly([[x0, 930, 980], [x1, 930, 980], [x1, 1500, 960], [x0, 1500, 960]], fillFor('mid', 0.4), ST('mid', 1)) +
      [0.2, 0.35, 0.5, 0.65, 0.8].map(u => { const q = K.P([lerp(x0, x1, u), 1050, 975]); return `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3" fill="${PAL.line}" fill-opacity="0.8"/>`; }).join(''), [lerp(x0, x1, 0.5), 1200, 1200]); }
  // seats: rows at 32 in pitch facing forward (-x), three each side of the aisle
  const seatP = [[0, 0], [0, 90], [-400, 90], [-440, 380], [-480, 700], [-570, 715], [-540, 380], [-505, 60], [-485, -380], [-430, -380], [-410, 0]].map(([u, v]) => [-u, v]);
  for (let r = 0; r < 4; r++) { const xr = 230 + r * 787;
    for (const yc of [-1450, -975, -500, 500, 975, 1450]) { const y0 = yc - 215, y1 = yc + 215;
      const prof = seatP.map(([u, v]) => [xr + u - 520, ZF + 380 + v]).map(([x, z]) => [x, z]);
      const sv = S.ext(prof, ([x, z], y) => [x, y, z], y0, y1, 'hi', lit('seats'), { sw: 1.1 }) +
        K.line([[xr - 25, y0 + 40, ZF + 1010], [xr - 25, y1 - 40, ZF + 1010]], ST(lit('seats') ? 'lo' : 'mid', 1.2)) +
        K.line([[xr - 470 + 520 - 520, y0, ZF + 470], [xr - 470 + 520 - 520, y0, ZF + 600]], ST('mid', 1));
      putU(sv, [xr - 300, yc, ZF + 600]);
      for (const ya of [y0, y1]) putU(S.box(xr - 420, xr - 40, ya - 22, ya + 22, ZF + 560, ZF + 620, 'mid', lit('seats')), [xr - 230, ya, ZF + 590]); } }
  upper.sort((a, b) => a.d - b.d); s += upper.map(i => i.svg).join('');
  // 5. the cut face at the front: frame, skin and floor in section
  s += frameWeb(0, Q0, Q1, true) + K.cut([[0, -YF, ZF], [0, YF, ZF], [0, YF, ZF - 25], [0, -YF, ZF - 25]], 'hi', 1.5) +
    K.cut([[0, -YF, ZF - 25], [0, YF, ZF - 25], [0, YF - 60, ZF - 190], [0, -YF + 60, ZF - 190]], 'hi', 1.5);
  for (let q = Q0 + 3 * deg; q < Q1; q += 6 * deg) { const a = on(0, q, R - 8), b = on(0, q, R - 45); s += K.line([a, b], ST('hi', 3)); }
  s += K.line(arc(0, Q0, Q1, R + 12, 60), ST('hi', 2.4));
  // 6. air and pressure
  if (o.air > 0.01) for (let i = 1; i < 12; i += 2) { const x = i * FP + 120;
    s += S.flow([[x, (R - 160) * Math.cos(QF + 6 * deg), (R - 160) * Math.sin(QF + 6 * deg)], [x, 1500, 0], [x, 1350, 600], [x, 900, 900], [x, 400, 900]], PAL.lit, t + i * 0.3, 3, clamp(o.air)); }
  if (o.pressure > 0.01) { const p = clamp(o.pressure), pul = 0.85 + 0.15 * Math.sin(t * 4);
    for (let k = 0; k < 13; k++) { const q = lerp(Q0 + 6 * deg, Q1 - 4 * deg, k / 12), r0 = R + 60, r1 = r0 + (300 + 90 * pul) * p;
      s += S.arrow([-30, r0 * Math.cos(q), r0 * Math.sin(q)], [-30, r1 * Math.cos(q), r1 * Math.sin(q)], PAL.lit, 4, 18); } }
  return s;
}

// ==== view L: the tail cone from the right, skin see-through ===========================================================
// Local frame: x aft from the aft pressure bulkhead (x = 0), y to the right, z up from the cabin axis.
// o.rud (deg) rudder, o.elev (deg) elevators, o.trim (deg, + = stabiliser leading edge down: nose-up trim) and o.trimSpin,
// o.apu 0..1 inlet door open and exhaust, o.bleed 0..1 air in the bleed duct, o.gen 0..1 power in the cable, o.ofv 0..1
// outflow valve open, o.cab 0..1 cable runs moving. o.lit: fin, rudder, stab, elev, pcuR, pcuS, pcuE, jack, cables, apu,
// gen, bleed, inlet, ofv, bulkhead.
const CAM_L = camera(128, 20), KL = kit(CAM_L);
const TC = [[-1700, 0, 1880], [0, 0, 1880], [1000, 70, 1760], [2000, 170, 1550], [3000, 300, 1270], [4000, 450, 960], [5000, 600, 650], [5800, 720, 410], [6350, 790, 250]];
const tcAt = x => { for (let i = 1; i < TC.length; i++) if (x <= TC[i][0]) { const [a, za, ra] = TC[i - 1], [b, zb, rb] = TC[i], u = (x - a) / (b - a); return { z: lerp(za, zb, u), r: lerp(ra, rb, u) }; } return { z: TC[TC.length - 1][1], r: TC[TC.length - 1][2] }; };
const FIN = { le0: [1500, 0, 1830], te0: [6100, 0, 1060], le1: [5050, 0, 7700], te1: [6350, 0, 7700] };
const STAB = { piv: [4250, 0, 760], le0: [2700, 600, 800], te0: [5150, 600, 720], le1: [6260, 7150, 1560], te1: [7300, 7150, 1500] };
function viewL(t, o = {}) {
  const K = KL, C = CAM_L, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const LIT = (w = 3) => `stroke="${PAL.lit}" stroke-width="${w}" fill="none" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"`;
  let s = '';
  const V = k => !(o.hide && o.hide[k]), XR = o.xray ? 1 - clamp(o.xray) : 1;
  const sh = shell(K, C, TC.map(([x, z, r]) => ({ c: [x, 0, z], r })), { op: 0.28, tone: 'mid', frames: 1, xRings: true, sw: 1.6 });
  s += sh.fill + sh.frames;
  // extra frames and stringers on the far wall, faint, to read as structure
  for (let x = -1500; x < 5800; x += 500) { const { z, r } = tcAt(x); s += K.line(range(0.55 * Math.PI, 1.45 * Math.PI, 30).map(q => [x, r * Math.cos(q), z + r * Math.sin(q)]), ST('deep', 0.9, 0.5)); }
  const m_bulk = s.length;
  // aft pressure bulkhead: a dome bulging aft, with gores and rings
  { const dome = (u, q) => { const a = u * 1.05, r = 1850 * Math.sin(a) / Math.sin(1.05), x = 1850 / Math.sin(1.05) * (Math.cos(a) - Math.cos(1.05)); return [x, r * Math.cos(q), r * Math.sin(q)]; };
    const out = range(0, 2 * Math.PI, 60).map(q => dome(1, q));
    s += K.poly(out, lit('bulkhead') ? PAL.lit : fillFor('mid', 0.5), (lit('bulkhead') ? `stroke="${PAL.ground}" stroke-width="1.4" vector-effect="non-scaling-stroke"` : ST('hi', 1.4)) + (lit('bulkhead') ? '' : ' fill-opacity="0.75"'));
    for (let k = 0; k < 16; k++) { const q = k / 16 * 2 * Math.PI; s += K.line(range(0, 1, 12).map(u => dome(u, q)), ST(lit('bulkhead') ? 'lo' : 'mid', 1, 0.8)); }
    for (const u of [0.35, 0.65]) s += K.line(range(0, 2 * Math.PI, 40).map(q => dome(u, q)), ST(lit('bulkhead') ? 'lo' : 'mid', 1, 0.8)); }
  if (!V('bulk')) s = s.slice(0, m_bulk);
  const m_cables = s.length;
  // control cables: pairs along the floor of the aft body, up to the quadrants, then to the actuators
  const cab = [[[-1700, -250, -1350], [2100, -250, -1150], [2400, -250, -200]], [[-1700, -150, -1350], [2100, -150, -1150], [2400, -150, -200]],
    [[-1700, 250, -1350], [3300, 250, -900], [3900, 150, 250]], [[-1700, 150, -1350], [3300, 150, -900], [3900, 60, 250]]];
  for (const c of cab) s += K.line(c, lit('cables') ? LIT(2.6) : ST('hi', 1.2, 0.9));
  if (o.cab > 0.01) for (const c of cab) s += S.flow(c, PAL.line, t, 2, clamp(o.cab));
  for (const [x, z] of [[2400, -200], [3900, 250]]) s += cone(K, C, [x, -330, z], [x, 330, z], 160, 160, 'mid', { n: 32, solid: lit('cables') ? PAL.lit : undefined }) +
    K.line([[x, 340, z], add([x, 340, z], [160 * Math.cos(t * 2 * (o.cab || 0)), 0, 160 * Math.sin(t * 2 * (o.cab || 0))])], ST('hi', 1.6));
  if (!V('cables')) s = s.slice(0, m_cables);
  // trim jackscrew, gearbox, two motors and the cable drum, at the stabiliser's front spar
  const th = (o.trim || 0) * deg, rotS = p => { const q = rotV(sub(p, STAB.piv), [0, 1, 0], th); return add(q, STAB.piv); };
  const nut = rotS([2750, 0, 800]), J = lit('jack');
  const m_jack = s.length;
  s += S.box(2580, 2900, -230, 230, -900, -640, 'hi', J) + S.tube([2740, -230, -770], [2740, -520, -770], 110, 'mid', J) + S.tube([2740, 230, -770], [2740, 520, -770], 110, 'mid', J);
  s += S.tube([2740, 520, -770], [2740, 560, -770], 70, 'hi', J);
  s += S.tube([2740, 0, -640], [2740, 0, 1150], 46, 'hi', J);
  { const cl = K.coil([2740, 0, -620], [2740, 0, 1130], 52, 30, J ? 'lo' : 'hi'); s += cl.back + cl.front; }
  s += S.box(nut[0] - 110, nut[0] + 110, -130, 130, nut[2] - 70, nut[2] + 70, 'hi', J);
  { const dc = [2560, 0, -770], a = (o.trimSpin || 0); s += cone(K, C, [2580, 0, -770], [2540, 0, -770], 190, 190, 'mid', { n: 32, solid: J ? PAL.lit : undefined }) +
    K.line([dc, add(dc, [0, 185 * Math.cos(a), 185 * Math.sin(a)])], `stroke="${J ? PAL.ground : PAL.line}" stroke-width="3" vector-effect="non-scaling-stroke"`); }
  if (!V('jack')) s = s.slice(0, m_jack);
  // elevator actuators (one each side) behind the stabiliser centre section
  const eTh = (o.elev || 0) * deg;
  // APU: generator and gearbox at the front, compressor, combustor and turbine, exhaust out of the tail cone tip
  const m_apu = s.length;
  const A = lit('apu'), ap = (x, r, x1, r1, k, tone = 'mid') => cone(K, C, [x, 0, 560], [x1, 0, tcAt(x1).z * 0 + 560], r, r1, tone, { n: 36, solid: k ? PAL.lit : undefined });
  s += cone(K, C, [4600, 0, tcAt(4600).z], [4630, 0, tcAt(4630).z], tcAt(4600).r - 20, tcAt(4630).r - 20, 'lo', { n: 48, op: 0.55 });   // firewall
  s += ap(5700, 300, 6380, 170, A, 'mid') + ap(5320, 330, 5700, 300, A, 'hi') + ap(5020, 380, 5320, 360, A, 'hi') + ap(4720, 240, 5020, 250, lit('gen') || A, 'hi');
  for (const x of [5100, 5180, 5260]) s += K.line(range(-0.4 * Math.PI, 0.6 * Math.PI, 16).map(q => [x, 372 * Math.cos(q), 560 + 372 * Math.sin(q)]), ST(A ? 'lo' : 'mid', 1));
  // APU inlet duct up to the door on the right side; the door swings open when it runs
  { const dz = tcAt(5050), door0 = [4880, dz.r * Math.cos(0.55), dz.z + dz.r * Math.sin(0.55)], door1 = [5250, tcAt(5250).r * Math.cos(0.55), tcAt(5250).z + tcAt(5250).r * Math.sin(0.55)];
    s += cone(K, C, [5150, 120, 880], [5060, door0[1] * 0.85, door0[2] * 0.95], 120, 140, 'mid', { n: 24, solid: lit('inlet') ? PAL.lit : undefined });
    const op = clamp(o.apu === undefined ? 0 : o.apu) * 35 * deg, hn = [0, Math.cos(0.55 + Math.PI / 2), Math.sin(0.55 + Math.PI / 2)], out = [0, Math.cos(0.55), Math.sin(0.55)];
    const w = 170, tip = add(add(door0, scl(hn, w)), scl(out, 0)), back = add(door1, [0, 0, 0]);
    const d0 = add(door1, scl(out, 360 * Math.sin(op))), d1 = add(add(door1, scl(hn, w)), scl(out, 360 * Math.sin(op)));
    s += S.quad([door0, add(door0, scl(hn, w)), d1, d0], 'hi', lit('inlet')); void tip; void back;
    if (o.apu > 0.3) s += S.flow([add(d0, scl(out, 300)), door0, [5150, 120, 900], [5100, 0, 700]], PAL.line, t, 2.5, 0.8); }
  if (o.apu > 0.3) { const k = clamp((o.apu - 0.3) / 0.7); for (let j = 0; j < 5; j++) { const u = ((t * 1.2 + j / 5) % 1); s += `<g opacity="${f(k * (1 - u))}">` + S.arrow([6400 + u * 600, 0, 800 + u * 40], [6400 + u * 600 + 260, 0, 800 + u * 50], PAL.dim, 2.4, 10) + `</g>`; } }
  if (!V('apu')) s = s.slice(0, m_apu);
  // bleed air duct from the APU compressor forward through the bulkhead, and the generator's power cable
  const m_bleed = s.length;
  const bleed = [[5060, 200, 860], [4450, 380, 900], [3000, 640, 1050], [300, 900, 1150], [-1700, 900, 1150]];
  for (let i = 0; i < bleed.length - 1; i++) s += cone(K, C, bleed[i], bleed[i + 1], 70, 70, 'mid', { n: 20, solid: lit('bleed') ? PAL.lit : undefined });
  if (o.bleed > 0.01) s += S.flow(bleed, lit('bleed') ? PAL.ground : PAL.lit, t, 3, clamp(o.bleed));
  if (!V('bleed')) s = s.slice(0, m_bleed);
  const m_gen = s.length;
  const gen = [[4720, -150, 420], [4300, -500, 200], [2000, -700, -400], [-1700, -700, -600]];
  s += K.line(gen, lit('gen') ? LIT(3) : ST('hi', 1.4));
  if (o.gen > 0.01) s += S.flow(gen, lit('gen') ? PAL.ground : PAL.lit, t * 1.6, 2.6, clamp(o.gen));
  if (!V('gen')) s = s.slice(0, m_gen);
  // horizontal tail: far (left) half first
  const half = sg => { const P = k => { const p = STAB[k]; return [p[0], sg * p[1], p[2]]; };
    const hingeAt = u => { const le = lerp3(P('le0'), P('le1'), u), te = lerp3(P('te0'), P('te1'), u); return lerp3(le, te, 0.72); };
    const teAt = u => lerp3(P('te0'), P('te1'), u), leAt = u => lerp3(P('le0'), P('le1'), u);
    const stab = [leAt(0), leAt(1), hingeAt(1), hingeAt(0.04)].map(rotS), stabB = stab.map(p => add(p, [0, 0, -110]));
    const h0 = rotS(hingeAt(0.04)), h1 = rotS(hingeAt(0.95)), ax = norm(sub(h1, h0)), rotE = p => add(rotV(sub(p, h0), ax, -sg * eTh), h0);
    const el = [hingeAt(0.04), hingeAt(0.95), teAt(0.95), teAt(0.04)].map(rotS).map(rotE);
    let g = S.quad(stabB, 'mid', false, { op: 0.6 * XR + 0.001 }) + S.quad(stab, 'mid', lit('stab'), { op: lit('stab') ? 1 : 0.55 * XR + 0.001, sw: 1.4 });
    // spars and ribs inside the stabiliser
    if (!lit('stab')) { g += K.line([rotS(lerp3(leAt(0), teAt(0), 0.15)), rotS(lerp3(leAt(1), teAt(1), 0.15))], ST('mid', 1, 0.7)) + K.line([rotS(lerp3(leAt(0), teAt(0), 0.68)), rotS(lerp3(leAt(1), teAt(1), 0.68))], ST('mid', 1, 0.7));
      for (let u = 0.12; u < 1; u += 0.11) g += K.line([rotS(lerp3(leAt(u), teAt(u), 0.15)), rotS(lerp3(leAt(u), teAt(u), 0.68))], ST('lo', 0.8, 0.6)); }
    g += S.quad(el, 'hi', lit('elev'), { sw: 1.4, op: lit('elev') ? 1 : 0.8 * XR + 0.001 });
    // the elevator actuator: body on the stabiliser's rear spar, rod to a horn on the elevator
    const pb0 = rotS([3900, sg * 520, 760]), pb1 = rotS([4300, sg * 520, 760]), horn = rotE(rotS(add(hingeAt(0.04), [140, 0, -160]))), rod = lerp3(pb1, horn, 1);
    g += S.tube(pb0, pb1, 70, 'hi', lit('pcuE')) + S.tube(pb1, rod, 26, 'hi', lit('pcuE')) + K.line([rod, rotE(rotS(hingeAt(0.04)))], ST('hi', 2));
    return g; };
  const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const m_stab = s.length;
  s += half(-1);
  // stabiliser centre section box through the body
  s += S.box(2700, 4300, -600, 600, 690, 800, 'mid', lit('stab'), { op: 0.7 * XR + 0.001 }).replace(/(<polygon)/g, '$1');
  if (!V('stab')) s = s.slice(0, m_stab);
  const m_fin = s.length;
  // fin: far skin, spars, ribs, rudder actuators, rudder, near skin
  const hinge0 = lerp3(FIN.le0, FIN.te0, 0.7), hinge1 = lerp3(FIN.le1, FIN.te1, 0.7), fax = norm(sub(hinge1, hinge0)), rT = (o.rud || 0) * deg;
  const rotR = p => add(rotV(sub(p, hinge0), fax, rT), hinge0);
  const finAt = (v, u, sideY) => { const le = lerp3(FIN.le0, FIN.le1, v), te = lerp3(FIN.te0, FIN.te1, v), p = lerp3(le, te, u), th2 = lerp(170, 70, v) * Math.sin(Math.PI * Math.min(1, u / 0.72 * 0.9 + 0.05)); return [p[0], sideY * th2, p[2]]; };
  const finFace = sideY => { const P = []; for (let k = 0; k <= 12; k++) P.push(finAt(k / 12, 0, sideY)); for (let k = 12; k >= 0; k--) P.push(finAt(k / 12, 0.7, sideY)); return P; };
  s += K.poly(finFace(-1), fillFor('mid', 0.4), `fill-opacity="0.5" ${ST('lo', 1)}`);
  s += K.line([lerp3(FIN.le0, FIN.te0, 0.12), lerp3(FIN.le1, FIN.te1, 0.12)], ST('mid', 1.2, 0.8)) + K.line([hinge0, hinge1].map(p => add(p, [-60, 0, 0])), ST('mid', 1.4, 0.9));
  for (let v = 0.08; v < 1; v += 0.075) s += K.line([lerp3(lerp3(FIN.le0, FIN.le1, v), lerp3(FIN.te0, FIN.te1, v), 0.12), lerp3(lerp3(FIN.le0, FIN.le1, v), lerp3(FIN.te0, FIN.te1, v), 0.69)], ST('lo', 0.8, 0.6));
  // rudder actuators: main (systems A and B) low down, standby above it
  for (const [v, key, r] of [[0.1, 'pcuR', 80], [0.2, 'pcuS', 62]]) { const hp = lerp3(hinge0, hinge1, v), b0 = add(hp, [-760, 0, 0]), b1 = add(hp, [-330, 0, 0]), horn = rotR(add(hp, [180, 120, 0]));
    s += S.tube(b0, b1, r, 'hi', lit(key)) + S.tube(b1, horn, r * 0.34, 'hi', lit(key)) + S.tube(add(b0, [-40, 0, 0]), b0, r * 0.5, 'mid', lit(key));
    s += K.line([add(b0, [100, 0, -r]), add(b0, [100, 0, -900 - v * 2000]), [b0[0] + 100, 0, 900]].slice(0, 2), lit(key) ? LIT(2.4) : ST('mid', 1.1)); }
  // rudder
  const rud = []; for (let k = 0; k <= 12; k++) rud.push(finAt(k / 12, 0.7, 0)); for (let k = 12; k >= 0; k--) rud.push(finAt(k / 12, 1, 0));
  const rudN = rud.map(p => rotR(add(p, [0, 30, 0]))), rudF = rud.map(p => rotR(add(p, [0, -30, 0])));
  s += K.poly(rudF, lit('rudder') ? mix(PAL.lit, PAL.ground, 0.3) : fillFor('hi', 0.4), lit('rudder') ? `stroke="${PAL.ground}" stroke-width="1.2" vector-effect="non-scaling-stroke"` : ST('hi', 1.2));
  s += K.poly(rudN, lit('rudder') ? PAL.lit : fillFor('hi', 0.75), (lit('rudder') ? `stroke="${PAL.ground}" stroke-width="1.4" vector-effect="non-scaling-stroke"` : ST('hi', 1.4)) + (lit('rudder') ? '' : ' fill-opacity="0.85"'));
  s += K.poly(finFace(1), lit('fin') ? PAL.lit : fillFor('mid', 0.7), (lit('fin') ? `stroke="${PAL.ground}" stroke-width="1.4" vector-effect="non-scaling-stroke"` : ST('hi', 1.5)) + (lit('fin') ? '' : ` fill-opacity="${f(0.32 * XR)}"`));
  if (!V('fin')) s = s.slice(0, m_fin);
  // near (right) half of the horizontal tail
  const m_stab2 = s.length;
  s += half(1);
  if (!V('stab')) s = s.slice(0, m_stab2);
  s += sh.outline;
  const m_ofv = s.length;
  // cabin outflow valve on the lower right side, just ahead of the bulkhead: two doors that open into the airflow
  { const q = -0.62, R0 = 1880, base = [-950, R0 * Math.cos(q), R0 * Math.sin(q)], tq = [0, -Math.sin(q), Math.cos(q)], out = [0, Math.cos(q), Math.sin(q)], ex = [1, 0, 0];
    const P = (u, v) => add(base, add(scl(ex, u), scl(tq, v))), F = lit('ofv');
    s += S.quad([P(-260, -190), P(260, -190), P(260, 190), P(-260, 190)], 'lo', false, { sw: 1.6 });
    const a = clamp(o.ofv === undefined ? 0.15 : o.ofv) * 40 * deg;
    const door = (u0, u1, hingeU) => { const h = [hingeU, 0], d = (u) => add(P(hingeU, 0), add(scl(ex, (u - hingeU) * Math.cos(a)), scl(out, Math.abs(u - hingeU) * Math.sin(a))));
      return S.quad([add(d(u0), scl(tq, -180)), add(d(u1), scl(tq, -180)), add(d(u1), scl(tq, 180)), add(d(u0), scl(tq, 180))], 'hi', F, { sw: 1.4 }); };
    s += door(-250, 0, -250) + door(0, 250, 250);
    if ((o.ofv || 0) > 0.05) for (let j = 0; j < 3; j++) s += S.flow([P(0, -120 + j * 120), add(P(300, -120 + j * 120), scl(out, 250)), add(P(900, -120 + j * 120), scl(out, 380))], PAL.dim, t + j * 0.2, 2.4, clamp(o.ofv)); }
  if (!V('ofv')) s = s.slice(0, m_ofv);
  return s;
}

// ==== view M: a tandem hydraulic actuator cut in half ================================================================
// Local frame: x along the actuator (rod comes out at +x), y toward the back (cut plane y = 0, near half removed), z up.
// o.cmd -1..1 where the pilot puts the surface; o.cmdV its rate (sets which side of each piston is under pressure).
// o.lit: sysA, sysB, spool, input, piston, rod.
const CAM_M = camera(-16, 16), KM = kit(CAM_M);
function viewM(t, o = {}) {
  const K = KM, C = CAM_M, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const cmd = clamp(o.cmd || 0, -1, 1), v = o.cmdV || 0, dir = Math.abs(v) < 0.02 ? 0 : Math.sign(v);
  const X = 95 * cmd, spool = clamp(v * 5, -14, 14);
  const P2 = (x, z) => [x, 0, z], poly2 = (pts, fill, st) => K.poly(pts.map(([x, z]) => P2(x, z)), fill, st);
  const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const cutR = (x0, x1, z0, z1, tone = 'hi') => K.cut(rect(x0, x1, z0, z1).map(([x, z]) => P2(x, z)), tone, 1.6);
  const HI = mix(PAL.ground, PAL.lit, 1), LO = mix(PAL.ground, PAL.dim, 0.3);
  const LITS = `stroke="${PAL.ground}" stroke-width="1.4" vector-effect="non-scaling-stroke"`;
  let s = '';
  // the back half of the barrel and valve block, seen through the cut
  s += cone(K, C, [-40, 0, 0], [740, 0, 0], 78, 78, 'mid', { n: 48, op: 1 });
  s += S.box(200, 500, -0.01, 90, 80, 240, 'mid', false);
  // fluid in the four chambers (between rod and wall), pressure on the side that pushes the way the rod must go
  const pA = 175 + X, pB = 535 + X, rr = 24, rw = 56;
  const side = (lo) => dir === 0 ? 0.5 : (dir > 0) === lo ? 1 : 0;
  const fl = (x0, x1, k, sys) => { const on = k > 0.6, col = on ? (lit(sys) || true ? HI : HI) : LO; return poly2(rect(x0, x1, rr, rw), col, '') + poly2(rect(x0, x1, -rw, -rr), col, ''); };
  s += fl(14, pA - 22, side(true), 'sysA') + fl(pA + 22, 345, side(false), 'sysA') + fl(375, pB - 22, side(true), 'sysB') + fl(pB + 22, 706, side(false), 'sysB');
  // barrel walls, end caps and the middle bulkhead in section
  s += cutR(-40, 720, rw, 78) + cutR(-40, 720, -78, -rw) + cutR(-40, 14, -rw, -rr - 4) + cutR(-40, 14, rr + 4, rw) + cutR(345, 375, rr + 4, rw) + cutR(345, 375, -rw, -rr - 4) + cutR(706, 740, rr + 4, rw) + cutR(706, 740, -rw, -rr - 4);
  // seals
  for (const x of [6, 360, 722]) for (const sz of [1, -1]) { const q = K.P(P2(x, sz * (rr + 6))); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="${PAL.ground}" ${ST('hi', 1.4)}/>`; }
  // mounting eye at the back end
  s += cutR(-140, -40, -40, 40) + K.poly(range(0, 2 * Math.PI, 30).map(a => P2(-140 + 40 * Math.cos(a), 40 * Math.sin(a))), PAL.ground, ST('hi', 1.6));
  // the rod and its two pistons
  const RL = lit('rod') || lit('piston');
  s += poly2(rect(14, 840 + X, -rr, rr), RL ? PAL.lit : fillFor('hi', 0.8), RL ? LITS : ST('hi', 1.4));
  for (let x = 40; x < 830 + X; x += 60) s += K.line([P2(x, rr - 6), P2(x + 20, rr - 6)], ST(RL ? 'lo' : 'mid', 1, 0.5));
  for (const px of [pA, pB]) s += poly2(rect(px - 22, px + 22, -rw + 1, rw - 1), lit('piston') ? PAL.lit : fillFor('hi', 0.9), lit('piston') ? LITS : ST('hi', 1.5)) +
    K.line([P2(px - 6, -rw + 1), P2(px - 6, rw - 1)], ST(lit('piston') ? 'lo' : 'mid', 1)) + K.line([P2(px + 6, -rw + 1), P2(px + 6, rw - 1)], ST(lit('piston') ? 'lo' : 'mid', 1));
  // rod end eye and the surface horn it pushes
  { const e = [840 + X, 0]; s += K.poly(range(0, 2 * Math.PI, 30).map(a => P2(e[0] + 44 * Math.cos(a), 44 * Math.sin(a))), RL ? PAL.lit : fillFor('hi', 0.8), RL ? LITS : ST('hi', 1.4)) + K.poly(range(0, 2 * Math.PI, 20).map(a => P2(e[0] + 16 * Math.cos(a), 16 * Math.sin(a))), PAL.ground, ST('hi', 1.2));
    const piv = [900, -260], ang = Math.atan2(0 - piv[1], e[0] - piv[0]), L2 = Math.hypot(e[0] - piv[0], 0 - piv[1]);
    s += poly2([[piv[0] - 30, piv[1]], [e[0] - 20, 0], [e[0] + 20, 0], [piv[0] + 30, piv[1]]], fillFor('mid', 0.7), ST('mid', 1.3)) + K.poly(range(0, 2 * Math.PI, 20).map(a => P2(piv[0] + 30 * Math.cos(a), piv[1] + 30 * Math.sin(a))), fillFor('hi', 0.6), ST('hi', 1.3));
    void L2; void ang; }
  // servo valve block on top, cut: spool bore with the spool and its lands, ports down to the chambers
  s += cutR(200, 500, 80, 104) + cutR(200, 500, 216, 240) + cutR(200, 224, 104, 216) + cutR(476, 500, 104, 216);
  s += poly2(rect(224, 476, 104, 216), mix(PAL.ground, PAL.dim, 0.12), '');
  // supply and return galleries in the block
  const sp = 350 + spool, SPL = lit('spool');
  const pres = dir !== 0;
  s += poly2(rect(224, 476, 150, 170), pres ? HI : LO, '');
  s += poly2(rect(sp - 120, sp + 120, 150, 170), SPL ? PAL.lit : fillFor('hi', 0.85), SPL ? LITS : ST('hi', 1.3));
  for (const l of [-110, -40, 40, 110]) s += poly2(rect(sp + l - 14, sp + l + 14, 140, 180), SPL ? PAL.lit : fillFor('hi', 0.95), SPL ? LITS : ST('hi', 1.4));
  s += poly2(rect(sp + 120, 520, 156, 164), SPL ? PAL.lit : fillFor('hi', 0.8), SPL ? LITS : ST('hi', 1.2));
  // passages from the valve to each end of each chamber (drawn as lines in the cut plane, coloured by pressure)
  const pas = (pts, k) => K.line(pts.map(([x, z]) => P2(x, z)), k > 0.6 ? `stroke="${PAL.lit}" stroke-width="7" fill="none" vector-effect="non-scaling-stroke" stroke-linejoin="round"` : `stroke="${LO}" stroke-width="7" fill="none" vector-effect="non-scaling-stroke" stroke-linejoin="round"` ) + K.line(pts.map(([x, z]) => P2(x, z)), ST('hi', 1, 0.6));
  s += pas([[240, 120], [240, 92], [30, 92], [30, 70]], side(true)) + pas([[330, 120], [330, 92], [330, 70]], side(false)) + pas([[400, 120], [400, 92], [390, 70]], side(true)) + pas([[460, 120], [460, 92], [690, 92], [690, 70]], side(false));
  // two pressure lines (systems A and B) into the top of the block
  for (const [x, key, lab] of [[280, 'sysA', 'A'], [420, 'sysB', 'B']]) { const on = lit(key);
    s += S.tube([x, 30, 240], [x, 30, 420], 18, 'hi', on) + S.tube([x, 30, 420], [x - 140, 30, 520], 18, 'hi', on); void lab; }
  if (dir !== 0) for (const x of [280, 420]) s += S.flow([[x - 140, 0, 520], [x, 0, 420], [x, 0, 250]], PAL.ground, t, 2.4, 0.9);
  // input crank: pivot on the block, arm down to the spool end, arm up to the cable quadrant
  { const pv = [560, 300], a = -spool / 120, L1 = 140, L2 = 230, tipD = [pv[0] + L1 * Math.sin(a), pv[1] - L1 * Math.cos(a)], tipU = [pv[0] - L2 * Math.sin(a), pv[1] + L2 * Math.cos(a)], IN = lit('input');
    s += K.line([P2(520, 160), P2(tipD[0], tipD[1])], IN ? `stroke="${PAL.lit}" stroke-width="5" vector-effect="non-scaling-stroke" stroke-linecap="round"` : ST('hi', 2.4));
    s += K.line([P2(tipD[0], tipD[1]), P2(tipU[0], tipU[1])], IN ? `stroke="${PAL.lit}" stroke-width="9" vector-effect="non-scaling-stroke" stroke-linecap="round"` : `stroke="${PAL.line}" stroke-width="7" vector-effect="non-scaling-stroke" stroke-linecap="round"`);
    const q = K.P(P2(pv[0], pv[1])); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="7" fill="${PAL.ground}" ${ST('hi', 2)}/>`;
    s += K.line([P2(tipU[0], tipU[1]), P2(tipU[0] - 260, tipU[1] + 40), P2(tipU[0] - 420, tipU[1] + 40)], IN ? `stroke="${PAL.lit}" stroke-width="3" fill="none" vector-effect="non-scaling-stroke"` : ST('hi', 1.6));
    s += K.line([P2(tipU[0], tipU[1]), P2(tipU[0] + 200, tipU[1] + 40), P2(tipU[0] + 320, tipU[1] + 40)], IN ? `stroke="${PAL.lit}" stroke-width="3" fill="none" vector-effect="non-scaling-stroke"` : ST('hi', 1.6));
    for (const px of [tipU[0] - 420, tipU[0] + 320]) { const c = [px + (px < tipU[0] ? -36 : 36), tipU[1] + 40 + 36], P = range(0, 2 * Math.PI, 24).map(a2 => P2(c[0] + 36 * Math.cos(a2), c[1] + 36 * Math.sin(a2)));
      s += K.poly(P, fillFor('mid', 0.6), ST('hi', 1.4)) + K.poly(range(0, 2 * Math.PI, 12).map(a2 => P2(c[0] + 8 * Math.cos(a2), c[1] + 8 * Math.sin(a2))), PAL.ground, ST('hi', 1.2)); } }
  return s;
}

const api = { viewK, viewL, viewM, KK, KL, KM, CAM_K, CAM_L, CAM_M, BAR, FIN, STAB, tcAt };
if (typeof module !== 'undefined') module.exports = api; else root.Parts = api;
})(typeof window !== 'undefined' ? window : globalThis);
