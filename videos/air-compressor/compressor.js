// Garage air compressor, cut in half down the middle (the y = 0 plane), blueprint style. Millimetres, z up.
// Browser (window.Compressor) or Node. One view, C: everything is drawn in the cut plane, with back-half solids for depth;
// the story's close-ups are cameras on the same drawing.
//  - pump on top of the tank: direct-drive motor behind the crankcase, crank, rod, piston (48 mm bore, 32 mm stroke,
//    like a 6-gallon pancake's 1.875 x 1.25 in), valve plate with an intake reed under it and a discharge reed over it,
//    head split into intake and discharge chambers, felt filter.
//  - discharge tube down the right side to the check valve on the tank; pressure switch with its unloader beside it.
//  - left manifold: safety valve, tank gauge, regulator, outlet gauge, coupler and hose. Drain cock under the tank.
// The reeds open when the gas says so: the intake once the air left in the cylinder has re-expanded below 1 bar, the
// discharge once the squeeze beats the tank pressure, so as the tank fills the discharge opens later in the stroke.
(function (root) {
const Pl = root.Plane || require('../plane-brakes/plane.js');
const Pr = root.Press || require('../hydraulic-press/press.js');
const Ev = root.Everyday || require('../everyday-hydraulics/everyday.js');
const { kit, camera, ST, PAL, mix, range, lerp, clamp, f, deg } = Pl.lib;
const { solids } = Pr, { plane } = Ev;
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const HI = PAL.lit, LO = mix(PAL.ground, PAL.dim, 0.34), INNER = mix(PAL.ground, PAL.dim, 0.06), GAS = mix(PAL.ground, PAL.dim, 0.16);
const LITS = `stroke="${PAL.ground}" stroke-width="1.3" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
const MV = k => mix(PAL.ground, PAL.line, 0.16 + 0.22 * k);
const STEEL = mix(PAL.ground, PAL.line, 0.42);
const XZ = (x, z, y = 0) => [x, y, z];
const hash = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const CAM = camera(-26, 13), K = kit(CAM);
const TK = { R: 170, r: 166, z0: 160, z1: 700, hd: 60 };                       // tank: radius, inner radius, straight part, head height
const PU = { x: 60, cz: 870, r: 16, L: 80, deck: 980 };                      // pump: crank centre, throw, rod, valve plate
const VMAX = PU.deck - (PU.cz - PU.r + PU.L + 13) + 1.5, VMIN = 2.5;         // swept + clearance, as mm of bore

// the pump at crank angle th (degrees, 0 = top dead centre) against a tank at psi
function pumpState(thDeg, psi) {
  const th = ((thDeg % 360) + 360) % 360, a = th * deg, pt = 1 + psi / 14.7;
  const zp = PU.cz + PU.r * Math.cos(a) + Math.sqrt(PU.L * PU.L - Math.pow(PU.r * Math.sin(a), 2)), top = zp + 13, V = PU.deck - top + 1.5;
  let p, inL = 0, outL = 0;
  if (th < 180) { p = Math.max(1, pt * VMIN / V); inL = clamp((1 - pt * VMIN / V) * 5) * clamp((186 - th) / 22); }
  else { p = Math.min(pt, VMAX / V); outL = clamp((VMAX / V / pt - 1) * 7) * clamp((362 - th) / 9); }
  return { th, a, zp, top, V, p, inL, outL, pin: [PU.x + PU.r * Math.sin(a), PU.cz + PU.r * Math.cos(a)] };
}

// scattered air molecules in a region, density by pressure; they drift a little with t
function dots(Q, inside, box, n, t, seed, col = PAL.dim, r = 1.5) { let s = '';
  for (let i = 0, k = 0; k < n && i < n * 6; i++) { const j = seed * 1000 + i;
    const u = lerp(box[0], box[1], (hash(j) + 0.012 * Math.sin(t * 2.1 + j)) % 1), v = lerp(box[2], box[3], (hash(j + 0.5) + 0.012 * Math.cos(t * 1.7 + j * 1.3)) % 1);
    if (!inside(u, v)) continue; k++; s += Q.dotAt(u, v, r, col); }
  return s; }

// a dial gauge face-on (in a plane just in front of the cut); 0..200 psi over 270 degrees
function dial(Q, cx, cz, R, psi, lit, label) {
  let s = Q.poly(Q.circ(cx, cz, R + 4, 40), STEEL, ST('hi', 1.4)) + Q.poly(Q.circ(cx, cz, R, 40), PAL.ground, ST('hi', 1));
  for (let v = 0; v <= 200; v += 10) { const a = (225 - 270 * v / 200) * deg, r1 = v % 50 ? R * 0.84 : R * 0.74;
    s += Q.line([[cx + R * 0.94 * Math.cos(a), cz + R * 0.94 * Math.sin(a)], [cx + r1 * Math.cos(a), cz + r1 * Math.sin(a)]], v === 150 || v === 120 ? HI : PAL.line, v % 50 ? 0.8 : 1.4); }
  const a = (225 - 270 * clamp(psi / 200) ) * deg;
  s += Q.line([[cx - R * 0.15 * Math.cos(a), cz - R * 0.15 * Math.sin(a)], [cx + R * 0.8 * Math.cos(a), cz + R * 0.8 * Math.sin(a)]], lit ? HI : PAL.line, 2.6) + Q.dotAt(cx, cz, 2.6, PAL.line);
  return s; }

// small parts drawn in a plane: a hex nut or fitting seen side on (flats along u or v), a screw head
const hexR = (Q, u0, u1, v0, v1, dir = 'u', lit = false) => { const F = lit ? HI : STEEL, st = lit ? LITS : ST('hi', 1);
  let s = Q.poly(Q.rect(u0, u1, v0, v1), F, st);
  if (dir === 'u') for (const k of [0.27, 0.73]) s += Q.line([[lerp(u0, u1, k), v0], [lerp(u0, u1, k), v1]], PAL.ground, 0.9);
  else for (const k of [0.27, 0.73]) s += Q.line([[u0, lerp(v0, v1, k)], [u1, lerp(v0, v1, k)]], PAL.ground, 0.9);
  return s; };
const screw = (Q, u, v, r = 2.2) => Q.dotAt(u, v, r + 1.4, STEEL, ST('hi', 0.9)) + Q.dotAt(u, v, 0.9, PAL.ground);
const polyl = (K, a, col, w, extra = '') => `<polyline points="${a.map(p => { const q = K.P(p); return f(q[0]) + ',' + f(q[1]); }).join(' ')}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
// a ring on a round part, only the arc that faces the camera (CAM.d points at the viewer)
function ringArc(K, at, r, col, w) { let s = '', run = [];
  for (const a of range(0, 2 * Math.PI, 72)) { const [p, n] = at(a, r); if (n[0] * CAM.d[0] + n[1] * CAM.d[1] + n[2] * CAM.d[2] > 0) run.push(p); else { if (run.length > 1) s += polyl(K, run, col, w); run = []; } }
  if (run.length > 1) s += polyl(K, run, col, w); return s; }

function viewC(t, o = {}) {
  const S = solids(K, CAM), Q = plane(K, XZ), QF = plane(K, (x, z) => [x, -14, z]), lit = k => !!(o.lit && o.lit[k]);
  const psi = clamp(o.psi === undefined ? 90 : o.psi, 0, 200), pt = 1 + psi / 14.7, run = clamp(o.run === undefined ? 1 : o.run);
  const ps = pumpState(o.th || 0, psi), flowing = run > 0.5;
  // the outlet chamber goes solid accent while air is pushed out, only when the pump is drawn slow enough to see each stroke
  const disc = flowing && (o.spd === undefined || o.spd < 1.2) && ps.outL > 0.05;
  const sw = clamp(o.sw || 0), unload = clamp(o.unload || 0), pop = clamp(o.pop || 0), use = clamp(o.use || 0);
  const water = clamp(o.water || 0), drain = clamp(o.drain || 0), heat = clamp(o.heat || 0), reg = o.reg === undefined ? 90 : o.reg;
  let s = '';
  // ---- back half solids: legs, tank body, bracket, motor behind the crankcase, crankcase and head backs
  for (const x of [-110, 110]) s += S.tube([x, 60, 130], [x * 1.25, 100, 0], 9, 'mid', false) + S.box(x * 1.25 - 22, x * 1.25 + 22, 80, 120, -8, 4, 'lo', false);
  s += S.half([0, 0, TK.z0], [0, 0, TK.z1], TK.R, 'mid', { cap: false });
  s += S.box(-20, 140, 0, 150, 745, 815, 'lo', false);
  s += S.tube([PU.x, 30, PU.cz], [PU.x, 210, PU.cz], 88, 'mid', lit('motor')) + S.tube([PU.x, 210, PU.cz], [PU.x, 230, PU.cz], 70, 'lo', false);
  // motor: ribbed frame, a nameplate where it faces us, through-bolts on the end bell, the terminal box on top
  { const mAt = y => (a, r) => [[PU.x + r * Math.cos(a), y, PU.cz + r * Math.sin(a)], [Math.cos(a), 0, Math.sin(a)]];
    for (let y = 46; y <= 196; y += 10) s += ringArc(K, mAt(y), 88.6, mix(PAL.ground, PAL.line, 0.38), 1);
    const np = (a, y) => K.P([PU.x + 89 * Math.cos(a), y, PU.cz + 89 * Math.sin(a)]), A0 = 132 * deg, A1 = 160 * deg;
    const cs = [np(A0, 96), np(A0, 176), np(A1, 176), np(A1, 96)];
    s += `<polygon points="${cs.map(q => f(q[0]) + ',' + f(q[1])).join(' ')}" fill="${mix(PAL.ground, PAL.line, 0.2)}" ${ST('hi', 1)}/>`;
    for (const k of [0.3, 0.5, 0.7]) { const a = lerp(A0, A1, k), q0 = np(a, 106), q1 = np(a, 166); s += `<line x1="${f(q0[0])}" y1="${f(q0[1])}" x2="${f(q1[0])}" y2="${f(q1[1])}" ${ST('mid', 0.9)}/>`; }
    for (const [a, y] of [[A0 + 3 * deg, 100], [A0 + 3 * deg, 172], [A1 - 3 * deg, 100], [A1 - 3 * deg, 172]]) { const q = np(a, y); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="1.6" fill="${PAL.line}"/>`; }
    for (const a of [45, 135, 225, 315]) { const q = K.P([PU.x + 80 * Math.cos(a * deg), 30, PU.cz + 80 * Math.sin(a * deg)]); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3.4" fill="${STEEL}" ${ST('hi', 1)}/>`; }
    s += polyl(K, range(0, 2 * Math.PI, 60).map(a => [PU.x + 70 * Math.cos(a), 30, PU.cz + 70 * Math.sin(a)]), mix(PAL.ground, PAL.line, 0.38), 1);
    s += S.box(34, 86, 96, 150, 952, 984, 'mid', false) + S.box(52, 68, 112, 134, 984, 992, 'lo', false); }
  // pump mounting plate on the tank saddle
  s += S.box(-26, 146, -4, 150, 738, 746, 'mid', false);
  s += S.box(8, 112, 0, 30, 815, 925, 'mid', false) + S.box(24, 96, 0, 40, 980, 1032, 'mid', false) + S.box(28, 92, 0, 34, 925, 980, 'lo', false);
  // the head's cooling fins behind the cut, and the pressure switch cover
  for (let k = 0; k < 5; k++) { const x = 38 + k * 10; s += S.box(x, x + 3, 0, 40, 1032, 1042, 'mid', false); }
  s += S.box(232, 338, 0, 58, 500, 650, 'mid', false);
  // ---- the tank, cut: air at pressure (more molecules as it fills), water in the bottom, the wall
  const prof = (r, h) => range(Math.PI, 2 * Math.PI, 24).map(a => [r * Math.cos(a), TK.z0 + h * Math.sin(a)]).concat(range(0, Math.PI, 24).map(a => [r * Math.cos(a), TK.z1 + h * Math.sin(a)]));
  const inner = prof(TK.r, TK.hd - 4), outer = prof(TK.R, TK.hd);
  const inTank = (u, v) => { const zz = v < TK.z0 ? (v - TK.z0) / (TK.hd - 4) : v > TK.z1 ? (v - TK.z1) / (TK.hd - 4) : 0; return u * u / (TK.r * TK.r) + zz * zz < 0.96; };
  s += Q.poly(inner, GAS, '');
  { const seam = mix(PAL.ground, PAL.dim, 0.3), zm = (TK.z0 + TK.z1) / 2;
    for (const z of [TK.z0, TK.z1]) s += polyl(K, range(0, Math.PI, 40).map(a => [TK.r * Math.cos(a), TK.r * Math.sin(a), z]), seam, 1.4);
    s += polyl(K, range(TK.z0, TK.z1, 2).map(z => [TK.r * Math.cos(118 * deg), TK.r * Math.sin(118 * deg), z]), seam, 1.4); }
  s += dots(Q, inTank, [-TK.r, TK.r, TK.z0 - TK.hd, TK.z1 + TK.hd], Math.round(30 + 24 * (pt - 1)), t, 1);
  // water: the bottom head is an ellipse; fill it up to zw
  const zw = TK.z0 - TK.hd + 4 + 52 * water;
  if (water > 0.02) { const h = TK.hd - 4, sn = Math.max(-0.999, (zw - TK.z0) / h), a0 = Math.PI - Math.asin(sn), a1 = 2 * Math.PI + Math.asin(sn);
    s += Q.poly(range(a0, a1, 30).map(a => [TK.r * Math.cos(a), TK.z0 + h * Math.sin(a)]), lit('water') ? HI : LO, ''); }
  s += K.cut(outer.map(p => XZ(...p)).concat(inner.slice().reverse().map(p => XZ(...p))), 'hi', 1.5);
  // welded half-couplings where the fittings go into the tank
  for (const [u0, u1, v0, v1] of [[168, 182, 605, 625], [168, 182, 530, 550], [-182, -168, 439, 461]]) s += Q.cutR(u0, u1, v0, v1);
  // feet: rubber pads and their bolts; the pump plate's bolts
  for (const x of [-110, 110]) { s += S.box(x * 1.25 - 24, x * 1.25 + 24, 78, 122, -14, -8, 'deep', false); }
  for (const x of [-16, 136]) s += Q.poly(Q.rect(x - 7, x + 7, 746, 754), STEEL, ST('hi', 1)) + Q.line([[x, 738], [x, 760]], STEEL, 2.4);
  // drain cock under the tank
  s += hexR(Q, -9, 9, TK.z0 - TK.hd - 14, TK.z0 - TK.hd - 4) + Q.cutR(-6, 6, TK.z0 - TK.hd - 26, TK.z0 - TK.hd - 14) + Q.cutR(-10, 10, TK.z0 - TK.hd - 4, TK.z0 - TK.hd + 2) + Q.poly(Q.rect(-2, 2, TK.z0 - TK.hd - 26, TK.z0 - TK.hd), drain > 0.1 ? HI : INNER, '');
  { const a = drain * 80 * deg, hx = 30 * Math.cos(a), hz = 30 * Math.sin(a); s += Q.line([[0, TK.z0 - TK.hd - 16], [hx, TK.z0 - TK.hd - 16 - hz]], lit('drain') ? HI : STEEL, 5) + Q.dotAt(0, TK.z0 - TK.hd - 16, 3, PAL.ground, ST('hi', 1)); }
  if (drain > 0.2 && water > 0.02) for (let k = 0; k < 4; k++) { const ph = (t * 1.6 + k / 4) % 1; s += Q.dotAt(0, TK.z0 - TK.hd - 30 - 70 * ph * ph, 3.2, HI); }
  // water condensing on the wall as the air cools
  if (water > 0.05 && o.condense) for (let k = 0; k < 10; k++) { const z = lerp(TK.z0 + 40, TK.z1 - 40, hash(k + 40)), ph = (t * 0.5 + hash(k + 60)) % 1, side = k % 2 ? 1 : -1;
    s += Q.dotAt(side * (TK.r - 5), z - 160 * ph * ph, 2.6, PAL.dim); }
  // ---- pump section: crankcase, crank, rod, piston, cylinder with fins, valve plate, reeds, head, filter
  s += Q.poly(Q.rect(14, 106, 821, 919), INNER, '');
  // main bearing behind the crank web: races and balls, turning at the cage speed
  s += Q.poly(Q.circ(PU.x, PU.cz, 36, 40), MV(0.6), ST('hi', 1.2)) + Q.poly(Q.circ(PU.x, PU.cz, 25, 40), INNER, ST('hi', 1));
  for (let k = 0; k < 10; k++) { const a = k * 36 * deg + ps.a * 0.4; s += Q.ball(PU.x + 30.5 * Math.cos(a), PU.cz + 30.5 * Math.sin(a), 3.6, false); }
  { const cw = Q.circ(PU.x, PU.cz, 24, 30).map(([u, v]) => { const dx = u - PU.x, dz = v - PU.cz, along = dx * Math.sin(ps.a) + dz * Math.cos(ps.a); return along > 6 ? [PU.x + (dx) * 0.55, PU.cz + dz * 0.55] : [u, v]; });
    s += Q.poly(cw, lit('crank') ? HI : MV(1), lit('crank') ? LITS : ST('hi', 1.3)); }
  s += Q.dotAt(PU.x + 14 * Math.sin(ps.a + Math.PI), PU.cz + 14 * Math.cos(ps.a + Math.PI), 2.4, PAL.ground, ST('hi', 1)) + Q.dotAt(PU.x, PU.cz, 6, STEEL, ST('hi', 1.2)) + Q.dotAt(PU.x, PU.cz, 2, PAL.ground);
  // connecting rod: big end round the crank pin (split, with its cap bolts), tapered I-beam, small end round the wrist pin
  { const [px, pz] = ps.pin, dx = PU.x - px, dz = ps.zp - pz, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, nx = -uz, nz = ux, rl = lit('rod');
    const F = rl ? HI : STEEL, st = rl ? LITS : ST('hi', 1.2);
    const body = [[px + nx * 8, pz + nz * 8], [PU.x + nx * 5, ps.zp + nz * 5], [PU.x - nx * 5, ps.zp - nz * 5], [px - nx * 8, pz - nz * 8]];
    s += Q.poly(body, F, st) + Q.poly(Q.circ(px, pz, 11, 30), F, st) + Q.poly(Q.circ(PU.x, ps.zp, 7.5, 24), F, st);
    s += Q.line([[px + ux * 14, pz + uz * 14], [PU.x - ux * 10, ps.zp - uz * 10]], rl ? PAL.ground : mix(PAL.ground, PAL.line, 0.25), 2);
    s += Q.line([[px + nx * 12, pz + nz * 12], [px - nx * 12, pz - nz * 12]], PAL.ground, 1.1);
    for (const sd of [-8.5, 8.5]) s += Q.dotAt(px + nx * sd, pz + nz * sd, 1.8, rl ? PAL.ground : PAL.line);
    s += Q.dotAt(px, pz, 5.5, PAL.ground, ST('hi', 1.3)) + Q.dotAt(px, pz, 2.2, STEEL); }
  // cylinder: the air in it, denser as it is squeezed, solid accent while it is being pushed out
  s += Q.poly(Q.rect(36, 84, ps.top, PU.deck), disc ? HI : GAS, '');
  if (!(disc)) s += dots(Q, () => true, [37, 83, ps.top + 0.6, PU.deck - 0.6], Math.round(ps.p * ps.V * 1.3), t, 2, PAL.dim, 1);
  // piston: crown, two ring grooves with their rings, a skirt cut away round the wrist pin and its clips
  { const pl = lit('piston'), F = pl ? HI : MV(1.2), st = pl ? LITS : ST('hi', 1.3), z0 = ps.top;
    s += Q.poly([[37.5, z0], [82.5, z0], [82.5, z0 - 26], [74, z0 - 26], [70, z0 - 20], [50, z0 - 20], [46, z0 - 26], [37.5, z0 - 26]], F, st);
    for (const g of [3.5, 7.5]) s += Q.poly(Q.rect(37.5, 41, z0 - g - 1.6, z0 - g), PAL.ground, '') + Q.poly(Q.rect(79, 82.5, z0 - g - 1.6, z0 - g), PAL.ground, '') +
      Q.poly(Q.rect(36.4, 40, z0 - g - 1.3, z0 - g - 0.3), STEEL, '') + Q.poly(Q.rect(80, 83.6, z0 - g - 1.3, z0 - g - 0.3), STEEL, '');
    s += Q.poly(Q.rect(41, 79, ps.zp - 3.2, ps.zp + 3.2), pl ? mix(HI, PAL.ground, 0.25) : STEEL, ST('hi', 0.9)) + Q.line([[43, ps.zp - 4], [43, ps.zp + 4]], PAL.line, 1.2) + Q.line([[77, ps.zp - 4], [77, ps.zp + 4]], PAL.line, 1.2); }
  s += Q.cutR(8, 14, 815, 925) + Q.cutR(106, 112, 815, 925) + Q.cutR(8, 112, 815, 821) + Q.cutR(14, 30, 919, 925) + Q.cutR(90, 106, 919, 925);
  // cylinder: an iron liner in a finned aluminium barrel with a base flange, bolted down through the crankcase top
  s += Q.cutR(30, 36, 925, PU.deck) + Q.cutR(84, 90, 925, PU.deck) + Q.poly(Q.rect(35, 36.4, 925, PU.deck), mix(PAL.ground, PAL.line, 0.5), '') + Q.poly(Q.rect(83.6, 85, 925, PU.deck), mix(PAL.ground, PAL.line, 0.5), '');
  s += Q.cutR(16, 30, 925, 931) + Q.cutR(90, 104, 925, 931);
  for (let k = 0; k < 5; k++) { const z = 936 + k * 8.4; s += Q.cutR(17, 30, z, z + 3.6) + Q.cutR(90, 103, z, z + 3.6); }
  for (const x of [22, 98]) s += hexR(Q, x - 5, x + 5, 931, 936) + Q.line([[x, 919], [x, 925]], STEEL, 2.4);
  s += Q.line([[30, 925], [90, 925]], PAL.dim, 1);
  // valve plate with its two ports
  s += Q.cutR(22, 40, PU.deck, PU.deck + 6) + Q.cutR(46, 74, PU.deck, PU.deck + 6) + Q.cutR(80, 98, PU.deck, PU.deck + 6);
  s += Q.poly(Q.rect(40, 46, PU.deck, PU.deck + 6), ps.inL > 0.05 && flowing ? PAL.dim : INNER, '') + Q.poly(Q.rect(74, 80, PU.deck, PU.deck + 6), disc ? HI : INNER, '');
  // head: intake chamber (left, outside air), discharge chamber (right, tank air)
  s += Q.poly(Q.rect(30, 58, PU.deck + 6, 1026), GAS, '') + dots(Q, () => true, [31, 57, PU.deck + 7, 1025], 14, t, 3, PAL.dim, 1);
  s += Q.poly(Q.rect(62, 90, PU.deck + 6, 1026), disc ? HI : LO, '');
  if (!(disc)) s += dots(Q, () => true, [63, 89, PU.deck + 7, 1025], Math.round(4 * pt), t, 4, PAL.dim, 1);
  // gaskets either side of the valve plate; the head bolts' heads on top
  s += Q.line([[22, PU.deck], [98, PU.deck]], PAL.dim, 1.2) + Q.line([[22, PU.deck + 6], [98, PU.deck + 6]], PAL.dim, 1.2);
  for (const x of [27, 93]) s += hexR(Q, x - 6, x + 6, 1033.4, 1040) + Q.poly(Q.rect(x - 7, x + 7, 1032, 1033.4), STEEL, ST('hi', 0.8));
  s += Q.cutR(24, 30, PU.deck + 6, 998) + Q.cutR(24, 30, 1012, 1032) + Q.cutR(90, 96, PU.deck + 6, 998) + Q.cutR(90, 96, 1012, 1032) + Q.cutR(24, 96, 1026, 1032) + Q.cutR(58, 62, PU.deck + 6, 1026);
  // intake reed: clamped at its left end under the plate, its tip bends down into the cylinder
  const reed = (x0, x1, z, dir, lift, maxd, on) => { const N = 14, top = [], bot = [];
    for (let i = 0; i <= N; i++) { const x = lerp(x0, x1, i / N), d = dir * maxd * lift * Math.pow(i / N, 2); top.push([x, z + d + 0.6]); bot.push([x, z + d - 0.6]); }
    return Q.poly(top.concat(bot.reverse()), on ? HI : PAL.line, on ? LITS : ST('hi', 0.8)); };
  s += reed(32, 52, PU.deck - 0.7, -1, ps.inL * run, 7, lit('intake'));
  // discharge reed: clamped at its right end on top of the plate, its tip lifts up to the curved stop
  s += reed(92, 68, PU.deck + 6.7, 1, ps.outL * run, 6, lit('discharge'));
  s += Q.line(range(0, 1, 10).map(u => [lerp(92, 66, u), PU.deck + 9 + 6.5 * u * u]), STEEL, 2.2);
  s += screw(Q, 32, PU.deck - 2, 1.2) + screw(Q, 92, PU.deck + 8.4, 1.2);
  // filter on the intake side
  s += Q.poly(Q.rect(-22, 24, 992, 1018), INNER, '') + Q.cut([[-24, 990], [24, 990], [24, 998], [-16, 998], [-16, 1012], [24, 1012], [24, 1020], [-24, 1020]]);
  for (let k = 0; k < 18; k++) s += Q.dotAt(lerp(-14, 20, hash(k + 90)), lerp(1000, 1010, hash(k + 95)), 1.2, PAL.dim);
  s += Q.poly([[-30, 1000], [-24, 1002], [-24, 1008], [-30, 1010], [-34, 1016], [-37, 1014], [-33, 1005], [-37, 996], [-34, 994]], STEEL, ST('hi', 1)) + Q.line([[-24, 1005], [-20, 1005]], STEEL, 2);
  for (let k = 0; k < 4; k++) s += Q.line([[-12 + k * 9, 990], [-12 + k * 9, 986]], PAL.line, 1.2);
  if (flowing && ps.inL > 0.1) s += Q.flow([[-40, 1005], [-6, 1005], [44, 1005], [43, PU.deck - 4]], PAL.line, t, 2.4, 1, 50);
  // ---- discharge tube down to the check valve; it runs hot
  const tube = [[96, 1005], [200, 1005], [200, 672]], tubeHot = flowing && ps.outL > 0.05;
  s += Q.chan(tube, 6, lit('tube') ? HI : LO);
  if (flowing) s += Q.flow([[66, 1015], ...tube], lit('tube') ? PAL.ground : PAL.line, t, 2.2, 1, 90);
  s += hexR(Q, 96, 108, 998, 1012, 'u') + hexR(Q, 193, 207, 672, 684, 'v') + hexR(Q, 193, 207, 684, 690, 'v');
  s += Q.poly(Q.rect(146, 194, 806, 812), STEEL, ST('hi', 1)) + Q.line(Q.circ(200, 809, 8, 16, Math.PI * 0.5, Math.PI * 1.5), STEEL, 2.4) + screw(Q, 152, 809, 1.6) + Q.line([[146, 812], [146, 746]], STEEL, 3);
  if (heat > 0.02) for (let k = 0; k < 5; k++) { const z0 = 740 + k * 50, ph = (t * 0.7 + k * 0.37) % 1;
    s += Q.line(range(0, 1, 8).map(u => [214 + 3 * Math.sin(u * 7 + t * 3 + k), z0 + 18 * u + 26 * ph]), PAL.dim, 1.6, `opacity="${f(heat * Math.sin(Math.PI * ph))}"`); }
  // ---- check valve: poppet over a seat, pushed open by the pump, shut by the tank and its spring
  const pop2 = flowing ? 5 * ps.outL : 0;
  s += Q.poly(Q.rect(188, 212, 606, 666), LO, '') + Q.poly(Q.rect(188, 212, 646, 666), LO, '');
  s += Q.poly(Q.rect(190, 210, 632 - pop2, 640 - pop2), lit('check') ? HI : MV(1.2), lit('check') ? LITS : ST('hi', 1.2));
  s += Q.springV(200, 610, 632 - pop2, 6, 4, 2.2, false);
  s += Q.cut([[182, 600], [218, 600], [218, 672], [206, 672], [206, 666], [212, 666], [212, 606], [188, 606], [188, 610], [182, 610]]) + Q.cut([[182, 622], [188, 622], [188, 643], [194, 643], [194, 646], [188, 646], [188, 666], [194, 666], [194, 672], [182, 672]]);
  s += Q.cutR(206, 212, 643, 646) + hexR(Q, 212, 222, 650, 662, 'u') + hexR(Q, 180, 188, 609, 621, 'u');
  s += Q.chan([[188, 615], [168, 615]], 5, LO);
  if (flowing) s += Q.flow([[200, 660], [200, 620], [176, 615], [140, 600]], PAL.line, t, 2.2, 1, 70);
  // ---- pressure switch (cut): tank pressure lifts a diaphragm against a spring; past the cut-out it snaps the contacts
  // open and the lever opens the unloader, which vents the pump side of the check valve
  s += Q.chan([[170, 540], [250, 540], [250, 526]], 5, LO);
  s += Q.poly(Q.rect(236, 334, 506, 640), INNER, '') + Q.poly(Q.rect(242, 300, 512, 526), LO, '');
  const dia = 526 + 3 * clamp(psi / 150), lev = -7 * sw;           // diaphragm height, lever tip lift (lever pivots at the right)
  s += Q.line(range(0, 1, 10).map(u => [lerp(242, 300, u), dia + 2 * Math.sin(Math.PI * u) * clamp(psi / 150)]), lit('diaphragm') ? HI : PAL.line, 2.2);
  const lz = x => 588 + lev * (318 - x) / 70;                        // lever line
  s += Q.line([[271, dia + 1], [271, lz(271) - 3]], STEEL, 4);
  s += Q.poly([[248, lz(248) - 3], [318, lz(318) - 3], [318, lz(318) + 3], [248, lz(248) + 3]], lit('switch') ? HI : MV(1.1), lit('switch') ? LITS : ST('hi', 1.2)) + Q.dotAt(318, 588, 3, PAL.ground, ST('hi', 1.2));
  s += Q.springV(285, lz(285) + 3, 628, 9, 6, 2.4, lit('spring')) + Q.poly(Q.rect(276, 294, 628, 634), STEEL, ST('hi', 1));
  // contacts: the moving one on the lever's left end, the fixed one under the terminal
  const cz = lz(250) - 3; s += Q.poly(Q.rect(246, 256, cz - 4, cz), run > 0.5 ? HI : STEEL, ST('hi', 1)) + Q.poly(Q.rect(246, 256, 574, 578), run > 0.5 ? HI : STEEL, ST('hi', 1));
  s += Q.line([[251, 578], [251, 638]], STEEL, 2.4);
  // unloader: a pin on the lever opens a small poppet when the switch trips; the trapped air vents out the side
  const ul = clamp(sw) * 4;
  s += Q.poly(Q.rect(304, 322, 606, 630), unload > 0.05 ? HI : LO, '') + Q.poly(Q.rect(308, 318, 600 + ul, 606 + ul), lit('unloader') ? HI : MV(1.2), lit('unloader') ? LITS : ST('hi', 1));
  s += Q.line([[313, lz(313) + 3], [313, 600 + ul]], STEEL, 2);
  s += Q.cut([[236, 500], [340, 500], [340, 646], [236, 646], [236, 640], [334, 640], [334, 630], [322, 630], [322, 606], [304, 606], [304, 630], [334, 630], [334, 506], [304, 506], [300, 506], [300, 512], [242, 512], [242, 526], [236, 526]]);
  s += Q.cutR(236, 242, 526, 640);
  // range adjusting screw through the top with its lock nut; on/off lever with its knob; the two terminal screws; the fitting below
  s += Q.line([[285, 634], [285, 656]], STEEL, 2.6) + hexR(Q, 279, 291, 646, 651) + hexR(Q, 281, 289, 651, 656);
  s += Q.line([[328, 646], [328, 662], [346, 676]], STEEL, 4) + Q.dotAt(328, 646, 3, STEEL, ST('hi', 1)) + Q.poly(Q.circ(349, 678, 6, 18), MV(1.3), ST('hi', 1.1));
  for (const x of [262, 298]) s += screw(Q, x, 636, 2);
  s += hexR(Q, 240, 260, 490, 500, 'u');
  // the unloader line from the check valve, and the vent
  s += Q.chan([[212, 656], [313, 656], [313, 630]], 3, unload > 0.05 ? HI : LO);
  if (unload > 0.05) for (let k = 0; k < 6; k++) { const ph = (t * 2.2 + k / 6) % 1; s += Q.dotAt(340 + 70 * ph, 618 + 8 * Math.sin(k * 2 + t * 5) * ph, 2.4 + 3 * ph, PAL.line, `opacity="${f(unload * (1 - ph))}"`); }
  // power: the cord from the switch up to the motor
  { const cord = [[251, 646], [251, 690], [236, 700], [236, 860], [152, 860]], col = lit('power') ? HI : run > 0.5 ? PAL.dim : STEEL;
    s += Q.line(cord, col, 2.6) + Q.poly(Q.rect(132, 152, 850, 870), STEEL, ST('hi', 1)) + Q.dotAt(152, 860, 2.4, col); }
  // ---- left manifold: tee, safety valve, tank gauge, regulator, outlet gauge, coupler, hose
  s += Q.chan([[-168, 450], [-224, 450]], 7, LO) + Q.poly(Q.rect(-266, -224, 430, 470), LO, '') + Q.cut([[-272, 424], [-218, 424], [-218, 444], [-224, 444], [-224, 430], [-266, 430], [-266, 470], [-224, 470], [-224, 456], [-218, 456], [-218, 476], [-272, 476]]);
  // safety valve: a spring-loaded poppet; it lifts when the tank goes past its setting
  const pv = 5 * pop;
  s += Q.poly(Q.rect(-256, -234, 476, 520), INNER, '') + Q.poly(Q.rect(-252, -238, 480 + pv, 486 + pv), lit('safety') ? HI : MV(1.2), lit('safety') ? LITS : ST('hi', 1));
  s += Q.springV(-245, 486 + pv, 516, 5, 5, 2, lit('safety')) + Q.cut([[-258, 476], [-232, 476], [-232, 520], [-258, 520], [-258, 516], [-236, 516], [-236, 480], [-254, 480], [-254, 516], [-258, 516]]);
  s += Q.line([[-245, 486 + pv], [-245, 536 + pv]], STEEL, 2.4) + Q.line(Q.circ(-245, 546 + pv, 10, 20), STEEL, 2.4);
  if (pop > 0.05) for (let k = 0; k < 8; k++) { const ph = (t * 2.4 + k / 8) % 1, sd = k % 2 ? 1 : -1; s += Q.dotAt(-245 + sd * (10 + 60 * ph), 500 + 10 * ph, 2.4 + 4 * ph, PAL.line, `opacity="${f(pop * (1 - ph))}"`); }
  s += hexR(Q, -224, -214, 442, 458, 'u') + hexR(Q, -258, -232, 476, 482, 'v');
  // regulator under the tee: a diaphragm and spring set by the knob
  s += Q.poly(Q.rect(-262, -228, 372, 424), use > 0.05 ? LO : INNER, '') + Q.cut([[-266, 368], [-224, 368], [-224, 424], [-228, 424], [-228, 372], [-262, 372], [-262, 424], [-266, 424]]);
  s += Q.springV(-245, 340, 372, 8, 4, 2.2, lit('regulator')) + Q.poly(Q.rect(-262, -228, 318, 340), lit('regulator') ? HI : STEEL, lit('regulator') ? LITS : ST('hi', 1.3));
  for (let k = 0; k < 7; k++) s += Q.line([[-260 + k * 5, 320], [-260 + k * 5, 338]], PAL.ground, 1);
  // coupler and hose
  s += Q.chan([[-266, 390], [-300, 390], [-300, 300], [-318, 300]], 4, use > 0.05 ? LO : INNER) + hexR(Q, -276, -266, 383, 397, 'u') + hexR(Q, -310, -300, 294, 306, 'u');
  // quick coupler: body, spring-loaded sleeve with grip rings, the plug in it
  s += Q.poly(Q.rect(-340, -310, 289, 311), STEEL, ST('hi', 1.2)); for (const x of [-334, -330, -326, -322]) s += Q.line([[x, 289], [x, 311]], PAL.ground, 0.9);
  s += hexR(Q, -352, -340, 294, 306, 'u') + Q.poly(Q.rect(-366, -352, 296, 304), MV(1.1), ST('hi', 1)) + Q.poly(Q.rect(-376, -366, 293, 307), STEEL, ST('hi', 1));
  { const hose = [[-376, 300], [-392, 300], [-420, 240], [-440, 120], [-430, 0]]; s += Q.line(hose, PAL.dim, 9) + Q.line(hose, PAL.ground, 4); }
  if (use > 0.05) s += Q.flow([[-224, 450], [-245, 440], [-245, 400], [-266, 390], [-300, 390], [-300, 300], [-376, 300], [-392, 300], [-420, 240], [-440, 120], [-430, 0]], PAL.line, t, 2.2, use, 70);
  // ---- front: the two gauge faces
  s += QF.chan([[-266, 460], [-300, 460]], 4, STEEL) + hexR(QF, -292, -282, 453, 467, 'u') + dial(QF, -344, 468, 40, psi, lit('gauge'));
  s += QF.chan([[-262, 400], [-296, 400]], 3, STEEL) + dial(QF, -330, 384, 28, Math.min(psi, reg * use + (1 - use) * reg), false);
  return s;
}

const api = { viewC, K, CAM, pumpState, TK, PU, VMAX, VMIN };
if (typeof module !== 'undefined') module.exports = api; else root.Compressor = api;
})(typeof window !== 'undefined' ? window : globalThis);
