// Changing brake fluid, blueprint style. Millimetres, z up. Browser (window.Fluid) or Node.
// Reuses the car brakes drawings (Brakes: A the car x-rayed with both circuits, C a caliper cut through) and the brake
// pads drawings (Pads: R the reservoir with MIN / MAX, D the driver's view with the pedal), and adds:
//  A  + the bleed order: a numbered badge over each wheel, farthest from the master cylinder first.
//  C  + water in the fluid behind the piston, steam bubbles when it boils, and a thermometer beside the caliper.
//  R  + old (dark) or new fluid, the cap off, a syringe sucking the old fluid out, a bottle topping up, water from the
//       air finding its way in, and a tester pen dipped in the fluid.
//  B  new: the bleed screw on the back of a caliper, a ring spanner on its hex, a clear tube from its nozzle down into
//     a catch bottle; old fluid and air bubbles run down the tube when the screw is open, then clean fluid.
(function (root) {
const Pl = root.Plane || require('../plane-brakes/plane.js');
const Pr = root.Press || require('../hydraulic-press/press.js');
const Ev = root.Everyday || require('../everyday-hydraulics/everyday.js');
const Br = root.Brakes || require('../car-brakes/brakes.js');
const Pd = root.Pads || require('../brake-pads/pads.js');
const { kit, camera, ST, PAL, mix, range, lerp, clamp, f, deg } = Pl.lib;
const { solids, section } = Pr, { plane } = Ev;
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const LITS = `stroke="${PAL.ground}" stroke-width="1.3" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
const pt = p => f(p[0]) + ',' + f(p[1]);
// fluid colours: new is pale and clear, old is dark and murky
const NEWF = mix(PAL.ground, PAL.line, 0.62), OLDF = mix(mix(PAL.ground, '#000000', 0.45), PAL.lit, 0.3);
const fluidCol = old => mix(NEWF, OLDF, clamp(old));
const txt = (q, size, s, { fill = PAL.line, anchor = 'middle', w = 700, op = 1 } = {}) =>
  `<text x="${f(q[0])}" y="${f(q[1])}" font-family="Barlow Condensed" font-weight="${w}" font-size="${f(size)}" text-anchor="${anchor}" fill="${fill}" fill-opacity="${f(op)}">${s}</text>`;
// points along a polyline by arc length
function along(P, u) { const L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(d); tot += d; }
  let r = clamp(u) * tot; for (let i = 0; i < L.length; i++) { if (r <= L[i] || i === L.length - 1) { const k = L[i] ? r / L[i] : 0; return [lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k)]; } r -= L[i]; }
  return P[P.length - 1]; }
const plen = P => { let tot = 0; for (let i = 1; i < P.length; i++) tot += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return tot; };

// ==== A: the car with the bleed order ===============================================================================
const ORDER = ['rr', 'rl', 'fr', 'fl'];
function viewA(t, o = {}) {
  const K = Br.KA; let s = Br.viewA(t, o);
  const nums = clamp(o.nums || 0); if (nums < 0.01) return s;
  ORDER.forEach((k, i) => { const [wx, wy] = Br.WH[k], q = K.P([wx, wy, 1000]), cur = o.cur === i + 1, done = (o.done || 0) > i;
    const r = cur ? 190 : 150, fill = cur ? PAL.lit : done ? mix(PAL.ground, PAL.dim, 0.35) : PAL.ground, col = cur ? PAL.ground : done ? PAL.ground : PAL.line;
    const base = K.P([wx, wy, -126]);
    s += `<g opacity="${f(nums)}"><line x1="${f(base[0])}" y1="${f(base[1])}" x2="${f(q[0])}" y2="${f(q[1] + r)}" stroke="${cur ? PAL.lit : PAL.line}" stroke-width="2.5" stroke-dasharray="${cur ? '' : '6 6'}" vector-effect="non-scaling-stroke"/>` +
      `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${r}" fill="${fill}" stroke="${cur ? PAL.ground : PAL.line}" stroke-width="3" vector-effect="non-scaling-stroke"/>` + txt([q[0], q[1] + r * 0.42], r * 1.2, String(i + 1), { fill: col, w: 800 }) + `</g>`; });
  // the master cylinder: a ring round it when it is asked for
  if (o.mcRing) { const q = Br.KA.P([Br.MCA.x, 680, Br.MCA.z + 60]); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="260" fill="none" stroke="${PAL.lit}" stroke-width="6" vector-effect="non-scaling-stroke" opacity="${f(clamp(o.mcRing))}"/>`; }
  return s;
}
const AP = { fl: [...Br.WH.fl, 1000], fr: [...Br.WH.fr, 1000], rl: [...Br.WH.rl, 1000], rr: [...Br.WH.rr, 1000], mc: [Br.MCA.x, 680, Br.MCA.z + 60] };

// ==== C: the caliper cut, with water and steam in the fluid, and a thermometer ======================================
// fluid behind the piston in viewC: x from pf + 44 to 92 (clamped pads: pf = 29), z 84..144
function viewC(t, o = {}) {
  const K = Br.KC, Q = section(K, Br.CAM_C); let s = Br.viewC(t, o);
  const cl = clamp(o.clamp || 0), g = 3.5 * (1 - cl), pf = 14 + g + 15, x0 = pf + 44, x1 = 92, z0 = 84, z1 = 144;
  const water = clamp(o.water || 0), boil = clamp(o.boil || 0);
  // water: small pale specks drifting in the fluid
  if (water > 0.01) for (let k = 0; k < 18; k++) { const u = (k * 0.618 + 0.05 * Math.sin(t * 0.7 + k)) % 1, v = (k * 0.382 + 0.04 * Math.cos(t * 0.9 + k * 2)) % 1;
    const q = K.P(Q.P2(lerp(x0 + 2, x1 - 2, u), lerp(z0 + 3, z1 - 3, v))); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(1.6 + (k % 3) * 0.5)}" fill="${PAL.dim}" fill-opacity="${f(0.9 * water)}"/>`; }
  // steam bubbles: grow, rise and gather at the top of the bore and up toward the bleed screw
  if (boil > 0.01) { for (let k = 0; k < 14; k++) { const ph = (t * 0.6 + k * 0.137) % 1, u = (k * 0.618) % 1, x = lerp(x0 + 3, x1 - 3, u), z = lerp(z0 + 4, z1 - 3, ph), r = (1.5 + 3.5 * ph) * boil;
      const q = K.P(Q.P2(x, z)); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(r)}" fill="${PAL.ground}" stroke="${PAL.line}" stroke-width="1.4" opacity="${f(Math.min(1, 3 * (1 - ph)) * boil)}"/>`; }
    // a steam pocket at the top of the bore
    s += Q.poly(Q.rect(x0, x1, z1 - 12 * boil, z1), mix(PAL.ground, PAL.line, 0.15), `stroke="${PAL.line}" stroke-width="1.4" vector-effect="non-scaling-stroke" opacity="${f(boil)}"`); }
  // thermometer standing beside the caliper: 0..260 C over z 0..260
  const th = clamp(o.therm || 0);
  if (th > 0.01) { const X = 175, Z0 = -40, H = 300, temp = o.temp || 20, zt = Z0 + H * clamp(temp / 260), TL = !!(o.lit && o.lit.therm);
    let q = Q.poly(Q.rect(X - 7, X + 7, Z0, Z0 + H + 8), mix(PAL.ground, PAL.dim, 0.1), ST('hi', 1.4));
    { const c = K.P(Q.P2(X, Z0 - 10)); q += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="15" fill="${PAL.lit}" ${LITS}/>`; }
    q += Q.poly(Q.rect(X - 3.5, X + 3.5, Z0 - 6, zt), PAL.lit, '');
    for (let c = 0; c <= 250; c += 50) { const z = Z0 + H * c / 260; q += `<polyline points="${Q.pts([[X + 7, z], [X + 16, z]])}" fill="none" stroke="${PAL.line}" stroke-width="1.6"/>`; }
    for (const [c, lab, key] of [[155, '155', 'wet'], [230, '230', 'dry']]) { const z = Z0 + H * c / 260, on = o.marks && o.marks[key], col = on ? PAL.lit : PAL.dim;
      q += `<polyline points="${Q.pts([[X - 7, z], [X + 30, z]])}" fill="none" stroke="${col}" stroke-width="${on ? 4 : 2}"/>`;
      const p = K.P(Q.P2(X + 34, z)); q += txt([p[0], p[1] + 8], 24, lab + '°', { fill: col, anchor: 'start', w: 800 }); }
    s += `<g opacity="${f(th)}">${q}</g>`; }
  return s;
}
const CP = { fluid: [80, 0, 120], bleed: [88, 16, 200], therm: [175, 0, 150], piston: [50, 0, 114] };

// ==== R: the reservoir with old / new fluid, syringe, top-up bottle, water, tester ===================================
// tank x -55..55, y -140..60, z 32..132; cap at (0, -60) on top, r 34. Fluid top at zf.
function viewR(t, o = {}) {
  const K = Pd.KR, C = Pd.CAM_R, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const lvl = o.level === undefined ? 0.35 : clamp(o.level), zf = lerp(32 + 18, 132 - 12, lvl);
  const o2 = Object.assign({}, o, { fluidCol: fluidCol(o.old || 0) });
  let s = Pd.viewR(t, o2);
  // water from the air: drops drift down through the cap's vent into the fluid
  const damp = clamp(o.damp || 0);
  if (damp > 0.01) for (let k = 0; k < 8; k++) { const ph = (t * 0.35 + k / 8) % 1, a = k * 2.4, r = 70 * (1 - ph);
    const p = K.P([r * Math.cos(a), -60 + r * Math.sin(a) * 0.6, lerp(260, zf - 10, ph)]);
    s += `<path d="M${f(p[0])} ${f(p[1] - 9)}q6 8 0 12q-6 -4 0 -12z" fill="${PAL.dim}" fill-opacity="${f(damp * Math.min(1, 4 * ph) * Math.min(1, 4 * (1 - ph)))}"/>`; }
  // a spill: drops run from the filler neck down the front of the tank
  const spill = clamp(o.spill || 0);
  if (spill > 0.01) for (let k = 0; k < 3; k++) { const ph = (t * 0.5 + k / 3) % 1, p = K.P([-20 + 18 * k, -141, lerp(140, 20, ph)]);
    s += `<path d="M${f(p[0])} ${f(p[1] - 10)}q7 10 0 14q-7 -4 0 -14z" fill="${PAL.lit}" fill-opacity="${f(spill * Math.min(1, 5 * (1 - ph)))}"/>`; }
  // syringe: barrel above the open filler, nozzle down into the fluid, filling as the plunger rises
  const sy = clamp(o.syringe || 0);
  if (sy > 0.01) { const SL = lit('syringe'), fill = clamp(o.sFill || 0), zb = 170, zt = 330, pl = lerp(zb + 20, zt - 6, fill);
    let q = S.tube([0, -60, zb], [0, -60, Math.min(zf - 6, 120)], 5, 'mid', SL);
    q += S.tube([0, -60, zb], [0, -60, zt], 26, 'lo', SL).replace(/fill="[^"]*"/g, `fill="${mix(PAL.ground, PAL.dim, 0.15)}" fill-opacity="0.75"`);
    if (fill > 0.01) q += S.tube([0, -60, zb + 1], [0, -60, pl], 23, 'mid', false).replace(/fill="[^"]*"/g, `fill="${fluidCol(o.sOld === undefined ? 1 : o.sOld)}"`);
    q += S.tube([0, -60, pl], [0, -60, pl + 8], 25, 'hi', SL) + S.tube([0, -60, pl + 8], [0, -60, zt + 70 + (pl - zb) * 0.0], 5, 'hi', SL) + S.tube([0, -60, zt + 70], [0, -60, zt + 78], 30, 'hi', SL);
    q += S.tube([0, -60, zt], [0, -60, zt + 6], 40, 'mid', SL);
    for (let k = 1; k <= 5; k++) { const z = lerp(zb + 20, zt - 10, k / 6); q += K.line([[-26 * 0.7, -60 - 26 * 0.71, z], [-26 * 0.7 + 10, -60 - 26 * 0.71, z]], ST('hi', 1.2)); }
    s += `<g opacity="${f(sy)}">${q}</g>`; }
  // top-up bottle: tipped over the filler, a stream into the tank
  const pour = clamp(o.pour || 0);
  if (pour > 0.01) { const BL = lit('bottle'), a = (60 * sm(pour)) * deg, c = [-150, -60, 300], ax = [Math.sin(a), 0, -Math.cos(a)];
    const P = d => [c[0] + ax[0] * d, c[1], c[2] + ax[2] * d];
    let q = S.tube(P(-120), P(40), 48, 'mid', BL) + S.tube(P(40), P(70), 30, 'mid', BL) + S.tube(P(70), P(90), 14, 'hi', BL);
    q += faceTextOn(K, P(-40), 'DOT 4');
    const sp = P(90), tip = [0, -60, zf];
    if (pour > 0.5) { const op = sm((pour - 0.5) * 2); q += `<polyline points="${[sp, [sp[0] + 30, sp[1], sp[2] - 30], [0, -60, sp[2] - 90], tip].map(p => pt(K.P(p))).join(' ')}" fill="none" stroke="${NEWF}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="${f(op)}"/>`; }
    s += `<g opacity="${f(Math.min(1, pour * 3))}">${q}</g>`; }
  // tester pen: dipped in the fluid, three lights on its body; o.test 0..1 lights them in turn
  const ts = clamp(o.tester || 0);
  if (ts > 0.01) { const TL = lit('tester'), x = 18, y = -40, zb = Math.min(zf - 8, 110), zt = 360;
    let q = S.tube([x, y, zb], [x, y, 180], 4, 'hi', false) + S.tube([x, y, 180], [x, y, zt], 16, 'mid', TL) + S.tube([x, y, zt], [x, y, zt + 20], 12, 'lo', TL);
    const lv = clamp(o.test || 0);
    for (let k = 0; k < 3; k++) { const z = 230 + k * 40, on = lv > (k + 0.5) / 3, p = K.P([x - 11, y - 12, z]);
      q += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="7" fill="${on ? (k === 2 ? PAL.lit : PAL.line) : PAL.ground}" stroke="${PAL.line}" stroke-width="1.5"/>`;
      q += txt([p[0] - 14, p[1] + 6], 15, ['1%', '2%', '3%'][k], { fill: on ? PAL.line : PAL.dim, anchor: 'end' }); }
    s += `<g opacity="${f(ts)}">${q}</g>`; }
  return s;
}
function faceTextOn(K, p, s) { const q = K.P(p); return txt([q[0], q[1] + 6], 16, s, { fill: PAL.ground, w: 800 }); }
const RP = Object.assign({}, Pd.RP, { syringe: [0, -60, 250], bottle: [-150, -60, 300], tester: [18, -40, 300], fluid: [0, -140, 70], filler: [0, -60, 140] });

// ==== B: the bleed screw, spanner, tube and catch bottle =============================================================
// The back of the caliper: a block x -90..90, y -70..70, z -40..110, the hose banjo on its side, the bleed screw on top
// at (30, 0): hex z 110..124, nozzle z 124..150. The tube climbs, loops over and runs down into a bottle on the floor.
const CAM_B = camera(-34, 22), KB = kit(CAM_B);
const NIP = [30, 0, 150], BOT = { c: [330, 40], r: 70, z0: -330, z1: -110 };
// a smooth run through the control points (Catmull-Rom), so the soft tube bends instead of kinking
const TUBE = (() => { const C = [NIP, [30, 0, 200], [80, 4, 270], [170, 16, 285], [270, 32, 210], [318, 39, 60], [329, 40, -120], [330, 40, -300]], P = [];
  for (let i = 0; i < C.length - 1; i++) { const p0 = C[Math.max(0, i - 1)], p1 = C[i], p2 = C[i + 1], p3 = C[Math.min(C.length - 1, i + 2)];
    for (let k = 0; k < 10; k++) { const u = k / 10, u2 = u * u, u3 = u2 * u; P.push([0, 1, 2].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u3))); } }
  P.push(C[C.length - 1]); return P; })();
function viewB(t, o = {}) {
  const K = KB, C = CAM_B, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const open = clamp(o.open || 0), old = clamp(o.old === undefined ? 1 : o.old), bub = clamp(o.bubbles || 0), fill = clamp(o.bottle || 0);
  let s = '';
  // floor
  { const QF = plane(K, (u, v) => [u, v, -330]); s += QF.poly(QF.rect(-170, 460, -150, 200), mix(PAL.ground, PAL.dim, 0.06), ST('lo', 1));
    for (let u = -130; u <= 430; u += 80) s += QF.line([[u, -140], [u, 190]], PAL.dim, 0.6, 'stroke-opacity="0.25"'); }
  // the caliper housing and the bore's round back; bracket ear; slider bolt head
  const HL = lit('caliper');
  s += S.box(-90, 90, -70, 70, -40, 110, 'mid', HL);
  s += S.tube([-90, 0, 30], [-110, 0, 30], 52, 'mid', HL);
  s += S.box(-90, -20, -70, -90, -40, 40, 'lo', false) + S.tube([-60, -90, 0], [-60, -104, 0], 14, 'hi', lit('bolts'), { n: 6 });
  // brake hose into the banjo on the side
  s += S.tube([90, -20, 50], [112, -20, 50], 22, 'hi', false, { n: 6 }) + S.tube([112, -20, 50], [124, -20, 50], 14, 'hi', false);
  s += S.tube([-20, 70, 50], [-20, 92, 50], 18, 'hi', false) + S.tube([-20, 92, 50], [-20, 150, 70], 10, 'lo', lit('hose')) + S.tube([-20, 150, 70], [-40, 260, 160], 10, 'lo', lit('hose'));
  // bleed screw boss, then the spanner ring sits on the hex; turn = how far it is undone (0 shut, 1 a quarter turn)
  const turn = clamp(o.turn || 0), SP = lit('spanner'), ang = (35 - 90 * sm(turn)) * deg, SC = lit('screw');
  s += S.tube([NIP[0], 0, 104], [NIP[0], 0, 110], 22, 'mid', HL);
  const sp = clamp(o.spanner || 0);
  const hexLift = 3 * sm(turn);
  s += S.tube([NIP[0], 0, 110], [NIP[0], 0, 118 + hexLift], 13, 'hi', SC, { n: 6 });
  if (sp > 0.01) { const zr = 112, u = [Math.cos(ang), Math.sin(ang), 0], v = [-Math.sin(ang), Math.cos(ang), 0], c = [NIP[0], 0, zr];
    const at = (a, b, z) => [c[0] + u[0] * a + v[0] * b, c[1] + u[1] * a + v[1] * b, z];
    const prof = [[18, -10], [190, -9], [196, -6], [196, 6], [190, 9], [18, 10]];
    let q = S.ext(prof, ([a, b], z) => at(a, b, z), zr + 6, zr, 'hi', SP);
    q += S.tube(at(0, 0, zr), at(0, 0, zr + 6), 22, 'hi', SP, { n: 12 });
    // the hole in the ring: the hex shows through
    q += S.tube([NIP[0], 0, zr + 5], [NIP[0], 0, zr + 7], 13, 'lo', false, { n: 6 });
    s += `<g opacity="${f(sp)}">${q}</g>`; }
  s += S.tube([NIP[0], 0, 118 + hexLift], [NIP[0], 0, 124 + hexLift], 9, 'hi', SC) + S.tube([NIP[0], 0, 124 + hexLift], [NIP[0], 0, 150 + hexLift], 6, 'hi', SC);
  // a quarter-turn arrow round the screw
  if (o.arrow) { const op = clamp(o.arrow), sg = o.arrowDir || 1, R = 46, z = 140, A = range(0, 1, 18).map(k => { const a = (sg > 0 ? 40 - 90 * k : -50 + 90 * k) * deg; return K.P([NIP[0] + R * Math.cos(a), R * Math.sin(a), z]); });
    const e = A[A.length - 1], d = [e[0] - A[A.length - 3][0], e[1] - A[A.length - 3][1]], n = Math.hypot(d[0], d[1]) || 1;
    s += `<g opacity="${f(op)}"><polyline points="${A.map(pt).join(' ')}" fill="none" stroke="${PAL.lit}" stroke-width="6" stroke-linecap="round"/><polygon points="${pt([e[0] + d[0] / n * 16, e[1] + d[1] / n * 16])} ${pt([e[0] - d[1] / n * 10, e[1] + d[0] / n * 10])} ${pt([e[0] + d[1] / n * 10, e[1] - d[0] / n * 10])}" fill="${PAL.lit}"/></g>`; }
  // the catch bottle: back wall, its fluid, then the tube, then the front of the glass
  const tb = clamp(o.tube || 0), BL = lit('bottle'), fz = lerp(BOT.z0 + 30, BOT.z1 - 30, fill);
  const glass = mix(PAL.ground, PAL.dim, 0.12);
  if (tb > 0.01) { let q = S.tube([BOT.c[0], BOT.c[1], BOT.z0], [BOT.c[0], BOT.c[1], BOT.z1], BOT.r, 'lo', BL).replace(/fill="[^"]*"/g, `fill="${glass}" fill-opacity="0.55"`);
    q += S.tube([BOT.c[0], BOT.c[1], BOT.z0 + 1], [BOT.c[0], BOT.c[1], fz], BOT.r - 3, 'mid', false).replace(/fill="[^"]*"/g, `fill="${fluidCol(o.botOld === undefined ? 1 : o.botOld)}" fill-opacity="0.9"`);
    q += S.tube([BOT.c[0], BOT.c[1], BOT.z1], [BOT.c[0], BOT.c[1], BOT.z1 + 30], 34, 'lo', BL);
    s += `<g opacity="${f(tb)}">${q}</g>`; }
  // the clear tube: outline, the empty inside, then fluid slugs and bubbles flowing when the screw is open
  if (tb > 0.01) { const P2 = TUBE.map(p => K.P(p)), L = plen(P2), len = clamp(o.reach === undefined ? 1 : o.reach), TL = lit('tube');
    const ptsS = P2.map(pt).join(' ');
    let q = `<polyline points="${ptsS}" fill="none" stroke="${TL ? PAL.lit : PAL.line}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<polyline points="${ptsS}" fill="none" stroke="${mix(PAL.ground, PAL.dim, 0.14)}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`;
    // fluid in the tube: fills from the nozzle as far as reach; colour from old
    if (o.inTube > 0.01) { const fl = clamp(o.inTube), cut = []; for (let k = 0; k <= 60; k++) cut.push(along(P2, fl * k / 60));
      q += `<polyline points="${cut.map(pt).join(' ')}" fill="none" stroke="${fluidCol(old)}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>`;
      // movement: dashes running down the tube while the screw is open
      if (open > 0.01) q += `<polyline points="${cut.map(pt).join(' ')}" fill="none" stroke="${mix(fluidCol(old), PAL.line, 0.35)}" stroke-width="5" stroke-dasharray="14 26" stroke-dashoffset="${f(-t * 160 * open)}" stroke-linecap="round" opacity="${f(open)}"/>`;
      // air bubbles carried down
      if (bub > 0.01) for (let k = 0; k < 7; k++) { const u = ((t * 0.32 * Math.max(open, 0.15) + k / 7) % 1) * fl, p = along(P2, u);
        s; q += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(4 + (k % 3))}" fill="${mix(PAL.ground, PAL.dim, 0.2)}" stroke="${PAL.line}" stroke-width="1.6" opacity="${f(bub)}"/>`; } }
    s += `<g opacity="${f(tb)}">${q}</g>`;
    // rings where the tube grips the nozzle
    s += S.tube([NIP[0], 0, 136 + 3 * sm(turn)], [NIP[0], 0, 152 + 3 * sm(turn)], 11, 'mid', false).replace(/<polygon/, `<polygon opacity="${f(tb)}"`);
    // bubbles rising out of the end of the tube in the bottle
    if (bub > 0.01 && open > 0.01) for (let k = 0; k < 5; k++) { const ph = (t * 0.9 + k / 5) % 1, z = lerp(-290, fz - 6, ph), p = K.P([BOT.c[0] + 12 * Math.sin(k * 2 + t * 3), BOT.c[1], z]);
      if (z < fz - 4) s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(3 + 2 * ph)}" fill="none" stroke="${PAL.line}" stroke-width="1.5" opacity="${f(bub * open)}"/>`; }
    // the front of the glass
    s += `<g opacity="${f(tb * 0.5)}">` + K.line([[BOT.c[0] - BOT.r, BOT.c[1], BOT.z0], [BOT.c[0] - BOT.r, BOT.c[1], BOT.z1]], ST('hi', 1.2)) + `</g>`; }
  // a drip on the bleed screw when it is open without a tube
  if (o.drip) { const ph = (t * 1.2) % 1, p = K.P([NIP[0] + 8, 0, 150 - 120 * ph]); s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="5" fill="${fluidCol(old)}" opacity="${f(1 - ph)}"/>`; }
  return s;
}
const BP = { screw: [NIP[0], 0, 116], nozzle: [NIP[0], 0, 145], spanner: [NIP[0] + 150 * Math.cos(-55 * deg), 150 * Math.sin(-55 * deg), 118], spanner0: [NIP[0] + 150 * Math.cos(35 * deg), 150 * Math.sin(35 * deg), 118],
  tube: [220, 25, 250], bottle: [BOT.c[0], BOT.c[1], -200], hose: [-30, 200, 110], caliper: [-40, -70, 40] };

const api = { viewA, viewC, viewR, viewB, viewD: Pd.viewD, KA: Br.KA, KC: Br.KC, KR: Pd.KR, KD: Pd.KD, KB, AP, CP, RP, BP, DP: Pd.DP, ORDER, fluidCol };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Fluid = api;
})(typeof window !== 'undefined' ? window : globalThis);
