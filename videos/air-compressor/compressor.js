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

function viewC(t, o = {}) {
  const S = solids(K, CAM), Q = plane(K, XZ), QF = plane(K, (x, z) => [x, -14, z]), lit = k => !!(o.lit && o.lit[k]);
  const psi = clamp(o.psi === undefined ? 90 : o.psi, 0, 200), pt = 1 + psi / 14.7, run = clamp(o.run === undefined ? 1 : o.run);
  const ps = pumpState(o.th || 0, psi), flowing = run > 0.5;
  const sw = clamp(o.sw || 0), unload = clamp(o.unload || 0), pop = clamp(o.pop || 0), use = clamp(o.use || 0);
  const water = clamp(o.water || 0), drain = clamp(o.drain || 0), heat = clamp(o.heat || 0), reg = o.reg === undefined ? 90 : o.reg;
  let s = '';
  // ---- back half solids: legs, tank body, bracket, motor behind the crankcase, crankcase and head backs
  for (const x of [-110, 110]) s += S.tube([x, 60, 130], [x * 1.25, 100, 0], 9, 'mid', false) + S.box(x * 1.25 - 22, x * 1.25 + 22, 80, 120, -8, 4, 'lo', false);
  s += S.half([0, 0, TK.z0], [0, 0, TK.z1], TK.R, 'mid', { cap: false });
  s += S.box(-20, 140, 0, 150, 745, 815, 'lo', false);
  s += S.tube([PU.x, 30, PU.cz], [PU.x, 210, PU.cz], 88, 'mid', lit('motor')) + S.tube([PU.x, 210, PU.cz], [PU.x, 230, PU.cz], 70, 'lo', false);
  s += S.box(8, 112, 0, 30, 815, 925, 'mid', false) + S.box(24, 96, 0, 40, 980, 1032, 'mid', false) + S.box(28, 92, 0, 34, 925, 980, 'lo', false);
  // ---- the tank, cut: air at pressure (more molecules as it fills), water in the bottom, the wall
  const prof = (r, h) => range(Math.PI, 2 * Math.PI, 24).map(a => [r * Math.cos(a), TK.z0 + h * Math.sin(a)]).concat(range(0, Math.PI, 24).map(a => [r * Math.cos(a), TK.z1 + h * Math.sin(a)]));
  const inner = prof(TK.r, TK.hd - 4), outer = prof(TK.R, TK.hd);
  const inTank = (u, v) => { const zz = v < TK.z0 ? (v - TK.z0) / (TK.hd - 4) : v > TK.z1 ? (v - TK.z1) / (TK.hd - 4) : 0; return u * u / (TK.r * TK.r) + zz * zz < 0.96; };
  s += Q.poly(inner, GAS, '') + dots(Q, inTank, [-TK.r, TK.r, TK.z0 - TK.hd, TK.z1 + TK.hd], Math.round(30 + 24 * (pt - 1)), t, 1);
  // water: the bottom head is an ellipse; fill it up to zw
  const zw = TK.z0 - TK.hd + 4 + 52 * water;
  if (water > 0.02) { const h = TK.hd - 4, sn = Math.max(-0.999, (zw - TK.z0) / h), a0 = Math.PI - Math.asin(sn), a1 = 2 * Math.PI + Math.asin(sn);
    s += Q.poly(range(a0, a1, 30).map(a => [TK.r * Math.cos(a), TK.z0 + h * Math.sin(a)]), lit('water') ? HI : LO, ''); }
  s += K.cut(outer.map(p => XZ(...p)).concat(inner.slice().reverse().map(p => XZ(...p))), 'hi', 1.5);
  // drain cock under the tank
  s += Q.cutR(-6, 6, TK.z0 - TK.hd - 26, TK.z0 - TK.hd) + Q.poly(Q.rect(-2, 2, TK.z0 - TK.hd - 26, TK.z0 - TK.hd), drain > 0.1 ? HI : INNER, '');
  { const a = drain * 80 * deg, hx = 30 * Math.cos(a), hz = 30 * Math.sin(a); s += Q.line([[0, TK.z0 - TK.hd - 16], [hx, TK.z0 - TK.hd - 16 - hz]], lit('drain') ? HI : STEEL, 5) + Q.dotAt(0, TK.z0 - TK.hd - 16, 3, PAL.ground, ST('hi', 1)); }
  if (drain > 0.2 && water > 0.02) for (let k = 0; k < 4; k++) { const ph = (t * 1.6 + k / 4) % 1; s += Q.dotAt(0, TK.z0 - TK.hd - 30 - 70 * ph * ph, 3.2, HI); }
  // water condensing on the wall as the air cools
  if (water > 0.05 && o.condense) for (let k = 0; k < 10; k++) { const z = lerp(TK.z0 + 40, TK.z1 - 40, hash(k + 40)), ph = (t * 0.5 + hash(k + 60)) % 1, side = k % 2 ? 1 : -1;
    s += Q.dotAt(side * (TK.r - 5), z - 160 * ph * ph, 2.6, PAL.dim); }
  // ---- pump section: crankcase, crank, rod, piston, cylinder with fins, valve plate, reeds, head, filter
  s += Q.poly(Q.rect(14, 106, 821, 925), INNER, '');
  { const cw = Q.circ(PU.x, PU.cz, 24, 30).map(([u, v]) => { const dx = u - PU.x, dz = v - PU.cz, along = dx * Math.sin(ps.a) + dz * Math.cos(ps.a); return along > 6 ? [PU.x + (dx) * 0.55, PU.cz + dz * 0.55] : [u, v]; });
    s += Q.poly(cw, lit('crank') ? HI : MV(1), lit('crank') ? LITS : ST('hi', 1.3)); }
  s += Q.line([ps.pin, [PU.x, ps.zp]], lit('rod') ? HI : STEEL, 9) + Q.dotAt(...ps.pin, 5.5, PAL.ground, ST('hi', 1.3)) + Q.dotAt(PU.x, PU.cz, 4, PAL.line);
  // cylinder: the air in it, denser as it is squeezed, solid accent while it is being pushed out
  s += Q.poly(Q.rect(36, 84, ps.top, PU.deck), ps.outL > 0.05 && flowing ? HI : GAS, '');
  if (!(ps.outL > 0.05 && flowing)) s += dots(Q, () => true, [37, 83, ps.top + 0.6, PU.deck - 0.6], Math.round(ps.p * ps.V * 1.3), t, 2, PAL.dim, 1);
  s += Q.poly(Q.rect(36.5, 83.5, ps.top - 24, ps.top), lit('piston') ? HI : MV(1.2), lit('piston') ? LITS : ST('hi', 1.3));
  s += Q.line([[36.5, ps.top - 5], [83.5, ps.top - 5]], PAL.ground, 1.2) + Q.line([[36.5, ps.top - 9], [83.5, ps.top - 9]], PAL.ground, 1.2) + Q.dotAt(PU.x, ps.zp, 4, PAL.ground, ST('hi', 1.2));
  s += Q.cutR(8, 14, 815, 925) + Q.cutR(106, 112, 815, 925) + Q.cutR(8, 112, 815, 821);
  s += Q.cutR(28, 36, 921, PU.deck) + Q.cutR(84, 92, 921, PU.deck);
  for (let k = 0; k < 6; k++) { const z = 928 + k * 9; s += Q.cutR(16, 28, z, z + 4) + Q.cutR(92, 104, z, z + 4); }
  // valve plate with its two ports
  s += Q.cutR(22, 40, PU.deck, PU.deck + 6) + Q.cutR(46, 74, PU.deck, PU.deck + 6) + Q.cutR(80, 98, PU.deck, PU.deck + 6);
  s += Q.poly(Q.rect(40, 46, PU.deck, PU.deck + 6), ps.inL > 0.05 && flowing ? PAL.dim : INNER, '') + Q.poly(Q.rect(74, 80, PU.deck, PU.deck + 6), ps.outL > 0.05 && flowing ? HI : INNER, '');
  // head: intake chamber (left, outside air), discharge chamber (right, tank air)
  s += Q.poly(Q.rect(30, 58, PU.deck + 6, 1026), GAS, '') + dots(Q, () => true, [31, 57, PU.deck + 7, 1025], 14, t, 3, PAL.dim, 1);
  s += Q.poly(Q.rect(62, 90, PU.deck + 6, 1026), ps.outL > 0.05 && flowing ? HI : LO, '');
  if (!(ps.outL > 0.05 && flowing)) s += dots(Q, () => true, [63, 89, PU.deck + 7, 1025], Math.round(4 * pt), t, 4, PAL.dim, 1);
  s += Q.cutR(24, 30, PU.deck + 6, 998) + Q.cutR(24, 30, 1012, 1032) + Q.cutR(90, 96, PU.deck + 6, 998) + Q.cutR(90, 96, 1012, 1032) + Q.cutR(24, 96, 1026, 1032) + Q.cutR(58, 62, PU.deck + 6, 1026);
  // intake reed: clamped at its left end under the plate, its tip bends down into the cylinder
  const reed = (x0, x1, z, dir, lift, maxd, on) => { const N = 14, top = [], bot = [];
    for (let i = 0; i <= N; i++) { const x = lerp(x0, x1, i / N), d = dir * maxd * lift * Math.pow(i / N, 2); top.push([x, z + d + 0.6]); bot.push([x, z + d - 0.6]); }
    return Q.poly(top.concat(bot.reverse()), on ? HI : PAL.line, on ? LITS : ST('hi', 0.8)); };
  s += reed(32, 52, PU.deck - 0.7, -1, ps.inL * run, 7, lit('intake'));
  // discharge reed: clamped at its right end on top of the plate, its tip lifts up to the curved stop
  s += reed(92, 68, PU.deck + 6.7, 1, ps.outL * run, 6, lit('discharge'));
  s += Q.line(range(0, 1, 10).map(u => [lerp(92, 66, u), PU.deck + 9 + 6.5 * u * u]), STEEL, 2.2);
  s += Q.dotAt(32, PU.deck - 1.4, 1.6, PAL.line) + Q.dotAt(92, PU.deck + 7.4, 1.6, PAL.line);
  // filter on the intake side
  s += Q.poly(Q.rect(-22, 24, 992, 1018), INNER, '') + Q.cut([[-24, 990], [24, 990], [24, 998], [-16, 998], [-16, 1012], [24, 1012], [24, 1020], [-24, 1020]]);
  for (let k = 0; k < 18; k++) s += Q.dotAt(lerp(-14, 20, hash(k + 90)), lerp(1000, 1010, hash(k + 95)), 1.2, PAL.dim);
  if (flowing && ps.inL > 0.1) s += Q.flow([[-40, 1005], [-6, 1005], [44, 1005], [43, PU.deck - 4]], PAL.line, t, 2.4, 1, 50);
  // ---- discharge tube down to the check valve; it runs hot
  const tube = [[96, 1005], [200, 1005], [200, 672]], tubeHot = flowing && ps.outL > 0.05;
  s += Q.chan(tube, 6, tubeHot || lit('tube') ? HI : LO);
  if (flowing) s += Q.flow([[66, 1015], ...tube], tubeHot ? PAL.ground : PAL.line, t, 2.2, 1, 90);
  if (heat > 0.02) for (let k = 0; k < 5; k++) { const z0 = 740 + k * 50, ph = (t * 0.7 + k * 0.37) % 1;
    s += Q.line(range(0, 1, 8).map(u => [214 + 3 * Math.sin(u * 7 + t * 3 + k), z0 + 18 * u + 26 * ph]), PAL.dim, 1.6, `opacity="${f(heat * Math.sin(Math.PI * ph))}"`); }
  // ---- check valve: poppet over a seat, pushed open by the pump, shut by the tank and its spring
  const pop2 = ps.outL > 0.05 && flowing ? 5 : 0;
  s += Q.poly(Q.rect(188, 212, 606, 666), LO, '') + Q.poly(Q.rect(188, 212, 646, 666), tubeHot ? HI : LO, '');
  s += Q.poly(Q.rect(190, 210, 632 - pop2, 640 - pop2), lit('check') ? HI : MV(1.2), lit('check') ? LITS : ST('hi', 1.2));
  s += Q.springV(200, 610, 632 - pop2, 6, 4, 2.2, false);
  s += Q.cut([[182, 600], [218, 600], [218, 672], [206, 672], [206, 666], [212, 666], [212, 606], [188, 606], [188, 610], [182, 610]]) + Q.cut([[182, 622], [188, 622], [188, 643], [194, 643], [194, 646], [188, 646], [188, 666], [194, 666], [194, 672], [182, 672]]);
  s += Q.cutR(206, 212, 643, 646);
  s += Q.chan([[188, 615], [168, 615]], 5, LO);
  if (tubeHot) s += Q.flow([[200, 660], [200, 620], [176, 615], [140, 600]], PAL.ground, t, 2.2, 1, 70);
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
  // the unloader line from the check valve, and the vent
  s += Q.chan([[212, 656], [313, 656], [313, 630]], 3, unload > 0.05 ? HI : tubeHot ? HI : LO);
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
  // regulator under the tee: a diaphragm and spring set by the knob
  s += Q.poly(Q.rect(-262, -228, 372, 424), use > 0.05 ? LO : INNER, '') + Q.cut([[-266, 368], [-224, 368], [-224, 424], [-228, 424], [-228, 372], [-262, 372], [-262, 424], [-266, 424]]);
  s += Q.springV(-245, 340, 372, 8, 4, 2.2, lit('regulator')) + Q.poly(Q.rect(-262, -228, 318, 340), lit('regulator') ? HI : STEEL, lit('regulator') ? LITS : ST('hi', 1.3));
  for (let k = 0; k < 7; k++) s += Q.line([[-260 + k * 5, 320], [-260 + k * 5, 338]], PAL.ground, 1);
  // coupler and hose
  s += Q.chan([[-266, 390], [-300, 390], [-300, 300], [-318, 300]], 4, use > 0.05 ? LO : INNER) + Q.poly(Q.rect(-338, -318, 290, 310), STEEL, ST('hi', 1.2));
  s += Q.line([[-338, 300], [-380, 300], [-420, 240], [-440, 120], [-430, 0]], PAL.dim, 9) + Q.line([[-338, 300], [-380, 300], [-420, 240], [-440, 120], [-430, 0]], PAL.ground, 4);
  if (use > 0.05) s += Q.flow([[-224, 450], [-245, 440], [-245, 400], [-266, 390], [-300, 390], [-300, 300], [-338, 300], [-380, 300], [-420, 240], [-440, 120], [-430, 0]], PAL.line, t, 2.2, use, 70);
  // ---- front: the two gauge faces
  s += QF.chan([[-266, 460], [-300, 460]], 4, STEEL) + dial(QF, -344, 468, 40, psi, lit('gauge'));
  s += QF.chan([[-262, 400], [-296, 400]], 3, STEEL) + dial(QF, -330, 384, 28, Math.min(psi, reg * use + (1 - use) * reg), false);
  return s;
}

const api = { viewC, K, CAM, pumpState, TK, PU, VMAX, VMIN };
if (typeof module !== 'undefined') module.exports = api; else root.Compressor = api;
})(typeof window !== 'undefined' ? window : globalThis);
