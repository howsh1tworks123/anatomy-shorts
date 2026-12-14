// Forklift, blueprint style. Millimetres. Browser (window.Forklift) or Node.
// Truth model: sit-down counterbalance truck, propane engine, 2,500 kg (5,000 lb) at a 600 mm (24 in) load centre,
// truck about 3,600 kg (8,000 lb); wheelbase 1,650; triplex mast with full free lift (1,250 mm) and a top fork height
// of about 4,750 mm. x runs forward (front axle at 0, forks +x), y to the left, z up; the truck is cut at y = 0 and the
// near (right) half taken away.
// Mast: the free-lift cylinder rides on the inner mast; its chain runs from the barrel over a sheave on the rod to the
// carriage, so the carriage climbs twice the rod's stroke. Then two main cylinders push the intermediate mast up, and
// chains anchored on the outer mast run over sheaves on its crosshead to the inner mast, which climbs twice as far.
// Views:  F the whole truck, half-section (with zoomed cams for the mast, cab and engine)
//         H the hydraulic circuit, cut open: tank, gear pump, valve block, relief valve, lift and tilt cylinders
//         P from above: wheels, the steer axle's pivot pin, the stability triangle and the centre of gravity
(function (root) {
const Pl = root.Plane || require('../plane-brakes/plane.js');
const Pr = root.Press || require('../hydraulic-press/press.js');
const Ev = root.Everyday || require('../everyday-hydraulics/everyday.js');
const { kit, camera, fillFor, ST, PAL, mix, range, lam, norm, cross, dot, sub, add, scl, lerp, clamp, f, deg, cone, tyre } = Pl.lib;
const { solids } = Pr, { plane } = Ev;
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const HI = PAL.lit, LO = mix(PAL.ground, PAL.dim, 0.34), INNER = mix(PAL.ground, PAL.dim, 0.06), AIR = mix(PAL.ground, PAL.dim, 0.13);
const LITS = `stroke="${PAL.ground}" stroke-width="1.3" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
const MV = k => mix(PAL.ground, PAL.line, 0.16 + 0.22 * k);
const STEEL = mix(PAL.ground, PAL.line, 0.42), CHAIN = mix(PAL.ground, PAL.line, 0.7);
const XZ = (x, z, y = 0) => [x, y, z];

// ---- the truck's numbers ---------------------------------------------------------------------------------------------
const FK = { WB: 1650, RF: 265, WF: 180, YF: 460, RR: 205, WR: 150, YR: 390, W: 540,
  MX: 300, MZ: 300, FL: 1250, LC: 600, face: 515, palL: 1220,
  mTruck: 3600, xTruck: -1000, zTruck: 700, mLoad: 2270, top: 4750 };
// mast stages for a fork height F (blade underside above the floor, mm): free lift first, then the main stage
function mastOf(F) {
  F = clamp(F, 0, FK.top); const fr = Math.min(F, FK.FL) / 2, e = Math.max(0, F - FK.FL) / 2;
  return { F, fr, e, carZ: 60 + F, inner: 2 * e, inter: e };
}
// load centre of gravity (truck frame, before tilt) and the combined one
const loadCG = F => [FK.face + FK.LC, 0, F + 45 + 560];
function cgOf(F, load = 1, side = 0) {
  const L = loadCG(F), m = FK.mTruck + FK.mLoad * load;
  return [(FK.mTruck * FK.xTruck + FK.mLoad * load * L[0]) / m, side, (FK.mTruck * FK.zTruck + FK.mLoad * load * L[2]) / m];
}

// rotations in the x-z plane: tilt about the mast pivot (positive leans the mast back) and tip about the front tyres'
// contact (positive lifts the back wheels)
const rotXZ = (p, c, a) => { const dx = p[0] - c[0], dz = p[2] - c[1], C = Math.cos(a), S = Math.sin(a); return [c[0] + dx * C - dz * S, p[1], c[1] + dx * S + dz * C]; };
const posed = (C, fn) => Object.assign({}, C, { P: p => C.P(fn(p)), D: p => C.D(fn(p)) });

// ==== F: the truck, cut down the middle ===============================================================================
const CAM_F = camera(28, 15), KF = kit(CAM_F);
function viewF(t, o = {}) {
  const lit = k => !!(o.lit && o.lit[k]), th = (o.th || 0) * deg, spin = o.spin || 0;
  const tip = (o.tip || 0) * deg, tilt = (o.tilt || 0) * deg, M = mastOf(o.F || 0), load = o.load === undefined ? 1 : o.load;
  const T = p => rotXZ(p, [0, 0], -tip), Tm = p => T(rotXZ(p, [FK.MX, FK.MZ], tilt));
  const C = posed(CAM_F, T), K = kit(C), S = solids(K, C), Q = plane(K, XZ);
  const Cm = posed(CAM_F, Tm), Km = kit(Cm), Sm = solids(Km, Cm), Qm = plane(Km, XZ);
  const W = FK.W;
  let s = '';
  // the floor's shadow (does not tip)
  { const G = kit(CAM_F); s += G.poly(range(0, 2 * Math.PI, 40).map(a => [-450 + 1700 * Math.cos(a), 250 + 620 * Math.sin(a), 0]), mix(PAL.ground, '#000000', 0.18), 'fill-opacity="0.55"'); }
  // ---- far wheels and the steer axle under the counterweight
  s += tyre(K, C, [-FK.WB, FK.YR, FK.RR], FK.RR, FK.WR, 'mid', spin * FK.RF / FK.RR, { nuts: 6 });
  s += tyre(K, C, [0, FK.YF, FK.RF], FK.RF, FK.WF, 'mid', spin, { nuts: 8 });
  // drive axle tube and hub
  s += S.half([0, 0, FK.RF], [0, FK.YF - 80, FK.RF], 70, 'mid');
  s += S.tube([0, FK.YF - 110, FK.RF], [0, FK.YF - 70, FK.RF], 150, 'hi', false);
  // steer axle: beam, kingpin, the double-ended steer cylinder, tie rod
  s += S.box(-FK.WB - 70, -FK.WB + 70, 0, FK.YR - 60, 170, 260, 'mid', false);
  s += S.tube([-FK.WB, FK.YR - 60, 120], [-FK.WB, FK.YR - 60, 300], 34, 'hi', false);
  s += S.tube([-FK.WB + 110, 0, 300], [-FK.WB + 110, 240, 300], 48, lit('steer') ? 'lit' : 'mid', lit('steer'));
  s += S.tube([-FK.WB + 110, 240, 300], [-FK.WB + 110, 300, 300], 18, 'hi', false) + K.line([[-FK.WB + 110, 300, 300], [-FK.WB + 40, FK.YR - 60, 260]], ST('hi', 3));
  // ---- the far half of the body: counterweight, frame and hood, cowl
  const CW = [[-2080, 210], [-1912, 210]].concat(range(Math.PI, 40 * deg, 16).map(a => [-FK.WB + 262 * Math.cos(a), 205 + 262 * Math.sin(a)])).concat([[-1450, 1265], [-1900, 1265], [-2030, 1210], [-2080, 1090]]);
  const FR = [[-1450, 330], [-313, 330]].concat(range(168 * deg, 41.4 * deg, 18).map(a => [320 * Math.cos(a), FK.RF + 320 * Math.sin(a)]))
    .concat([[240, 477], [240, 1250], [196, 1318], [-110, 1385], [-170, 1350], [-170, 700], [-480, 700], [-480, 1120], [-1450, 1120]]);
  s += S.ext(CW, ([u, v], w) => [u, w, v], 0, W, 'mid', lit('cw'));
  s += S.ext(FR, ([u, v], w) => [u, w, v], 0, W, 'mid', false);
  // the operator's floor plate, across the foot well
  s += S.box(-480, -170, 0, W - 20, 640, 660, 'lo', false);
  // ---- the cut faces, then each bay's far wall
  s += lit('cw') ? Q.poly(CW, PAL.lit, LITS) : Q.cut(CW);
  // tow pin at the back, lifting eye on top
  s += Q.poly(Q.rect(-2140, -2080, 330, 380), MV(1), ST('hi', 1.2)) + Q.dotAt(-2110, 355, 10, PAL.ground, ST('hi', 1.2));
  s += Q.poly(range(0, Math.PI, 16).map(a => [-1530 + 60 * Math.cos(a), 1265 + 60 * Math.sin(a)]).concat([[-1510, 1265]]).concat(range(Math.PI, 0, 16).map(a => [-1530 + 30 * Math.cos(a), 1265 + 30 * Math.sin(a)])).concat([[-1470, 1265]]), MV(1), ST('hi', 1.2));
  for (let k = 0; k < 7; k++) s += Q.line([[-2050, 380 + k * 110], [-2010, 380 + k * 110]], PAL.line, 3);   // radiator slots in the back
  s += Q.cut(FR);
  const BAY = [[-1420, 360], [-480, 360], [-480, 1090], [-1420, 1090]], COWL = [[-140, 520], [205, 520], [205, 1240], [170, 1290], [-100, 1350], [-140, 1330]], WELL = [[-460, 360], [-190, 360], [-190, 630], [-460, 630]];
  s += Q.poly(BAY, INNER, ST('mid', 1)) + Q.poly(COWL, INNER, ST('mid', 1)) + Q.poly(WELL, INNER, ST('mid', 1));
  // ---- engine bay: radiator and fan, engine, torque converter, gearbox, pump, battery, air cleaner, vaporiser
  s += S.box(-1418, -1370, 0, 360, 420, 1060, 'lo', false);
  for (let k = 0; k < 14; k++) s += Q.line([[-1418, 440 + k * 44], [-1370, 440 + k * 44]], mix(PAL.ground, PAL.line, 0.35), 1.2);
  s += Q.cutR(-1418, -1370, 420, 1060);
  { const fc = [-1330, 0, 700], fa = th * 1.0; s += K.poly(range(-Math.PI / 2, Math.PI / 2, 24).map(a => add(fc, [0, 240 * Math.cos(a), 240 * Math.sin(a)])), 'none', ST('mid', 1.2));
    for (let k = 0; k < 6; k++) { const a = fa + k * Math.PI / 3; if (Math.cos(a) < 0) continue; const p1 = add(fc, [0, 40 * Math.cos(a), 40 * Math.sin(a)]), p2 = add(fc, [0, 225 * Math.cos(a), 225 * Math.sin(a)]), p3 = add(fc, [-30, 225 * Math.cos(a + 0.35), 225 * Math.sin(a + 0.35)]);
      s += K.poly([p1, p2, p3], fillFor('hi', 0.6), ST('hi', 1)); }
    s += Q.cutR(-1345, -1315, 650, 750); }
  // engine block: cut through the four bores; pistons on a turning crank; head, cam cover, spark plugs, oil pan
  const BX = [-1290, -830], CR = 470, bores = [-1237, -1131, -1025, -919];
  s += S.box(BX[0], BX[1], 0, 230, 380, 820, 'mid', lit('engine'));
  s += S.box(BX[0] + 10, BX[1] - 10, 0, 210, 820, 900, 'mid', false) + S.box(BX[0] + 30, BX[1] - 30, 0, 170, 900, 960, 'hi', false);
  s += S.box(BX[0] + 20, BX[1] - 20, 0, 220, 330, 380, 'lo', false);
  s += Q.cutR(BX[0], BX[1], 380, 820) + Q.cutR(BX[0] + 10, BX[1] - 10, 820, 900);
  bores.forEach((x, i) => { const ph = th + [0, Math.PI, Math.PI, 0][i], zc = CR + 50 * Math.cos(ph), zp = zc + Math.sqrt(150 * 150 - (50 * Math.sin(ph)) ** 2), xcr = x + 50 * Math.sin(ph);
    s += Q.bore(x - 46, x + 46, 560, 815, null, 'u');
    s += Q.line([[xcr, zc], [x, zp]], STEEL, 16) + Q.dotAt(xcr, zc, 4, PAL.line);
    s += Q.round(x - 44, x + 44, zp, zp + 70, lit('engine'), 'u');
    s += Q.dotAt(x, 845, 5, PAL.line, ST('hi', 1)); });
  s += Q.line([[BX[0] - 30, CR], [BX[1] + 40, CR]], PAL.line, 6);
  // crank pulley, fan pulley, the belt between them; water pump
  { const cp = [BX[0] - 40, CR], fp = [-1300, 700], rc = 55, rf = 40, beltCol = mix(PAL.ground, PAL.line, 0.6);
    s += Q.line([[cp[0] - rc, cp[1]], [fp[0] - rf, fp[1]]], beltCol, 7) + Q.line([[cp[0] + rc, cp[1]], [fp[0] + rf, fp[1]]], beltCol, 7);
    for (const [c, r] of [[cp, rc], [fp, rf]]) s += Q.poly(range(0, 2 * Math.PI, 28).map(a => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]), MV(1), ST('hi', 1.3)) + Q.dotAt(c[0], c[1], 4, PAL.line); }
  // flywheel / torque converter, gearbox, the hydraulic pump on top, shaft forward to the differential
  s += S.half([-830, 0, CR], [-700, 0, CR], 205, 'mid') + Q.cutR(-830, -700, CR - 205, CR + 205);
  s += Q.poly(range(0, 2 * Math.PI, 30).map(a => [-765 + 40 * Math.cos(a) * 0.6, CR + 150 * Math.sin(a)]), INNER, ST('mid', 1));
  s += S.box(-700, -430, 0, 200, 330, 620, 'mid', false) + Q.cutR(-700, -430, 330, 620);
  for (const [x, r] of [[-640, 90], [-540, 70]]) s += Q.gear(x, 480, r, 14, th * 0.6 * (r === 90 ? 1 : -1.28), false, STEEL);
  s += S.tube([-780, 0, 700], [-660, 0, 700], 62, lit('pump') ? 'lit' : 'hi', lit('pump'));
  s += Q.round(-780, -660, 640, 760, lit('pump'), 'v');
  s += K.line([[-430, 0, 420], [-80, 0, 300]], ST('hi', 5));
  // differential, cut: crown wheel and pinion
  s += Q.poly(range(0, 2 * Math.PI, 40).map(a => [170 * Math.cos(a), FK.RF + 170 * Math.sin(a)]), MV(0.8), ST('hi', 1.4));
  s += Q.gear(0, FK.RF, 120, 28, -th * 0.12, lit('drive'), null) + Q.gear(-138, FK.RF + 6, 28, 8, th * 0.5, lit('drive'), null);
  s += Q.cut(range(0, 2 * Math.PI, 40).map(a => [170 * Math.cos(a), FK.RF + 170 * Math.sin(a)]).concat(range(2 * Math.PI, 0, 40).map(a => [150 * Math.cos(a), FK.RF + 150 * Math.sin(a)])));
  // hydraulic tank under the floor, with its oil
  s += S.box(-455, -195, 0, 300, 370, 625, 'mid', lit('tank'));
  s += Q.poly(Q.rect(-455, -195, 370, 560), lit('tank') ? HI : LO, ST('mid', 0.8)) + Q.poly(Q.rect(-455, -195, 560, 625), AIR, '');
  s += Q.cut([[-465, 360], [-185, 360], [-185, 635], [-465, 635], [-465, 360], [-455, 370], [-455, 625], [-195, 625], [-195, 370], [-455, 370]]);
  s += Q.line([[-235, 625], [-235, 700]], STEEL, 18);                                                     // filler neck
  // battery, air cleaner, propane vaporiser (behind the cut, on the far side)
  s += S.box(-760, -560, 280, 470, 820, 1020, 'mid', false) + S.tube([-1180, 260, 980], [-960, 260, 980], 85, 'mid', false) + S.box(-1240, -1120, 160, 300, 960, 1060, 'hi', lit('gas'));
  // ---- hoses: pump to valve, valve to the mast (drawn before the mast, under the cowl)
  const valve = [[-110, 880], [130, 880], [130, 1030], [-110, 1030]];
  const hoseP = [[-720, 0, 760], [-720, 0, 880], [-300, 0, 960], [-120, 0, 960]], hoseL = [[130, 0, 950], [230, 0, 900], [260, 0, 330]];
  s += K.line(hoseP, ST(lit('hose') ? 'lit' : 'hi', 5)) + K.line(hoseL, ST(lit('hose') ? 'lit' : 'hi', 5));
  if (o.flowP) s += S.flow(hoseP, PAL.ground, t, 2.2) + S.flow(hoseL, PAL.ground, t, 2.2);
  // control valve: three spools, levers up through the cowl
  s += S.box(-110, 130, 0, 200, 880, 1030, 'hi', lit('valve')) + Q.cutR(-110, 130, 880, 1030);
  [0, 1, 2].forEach(i => { const z = 905 + i * 45, sx = (o.spool || [0, 0, 0])[i] * 20, on = lit('valve') && (o.spool || [0, 0, 0])[i] !== 0;
    s += Q.bore(-95, 115, z - 14, z + 14, null, 'v') + Q.round(-80 + sx, 100 + sx, z - 12, z + 12, on, 'v');
    const lv = [[-60 + sx * 2 + i * 30, 1030], [-60 + i * 30 - sx * 3, 1440]];
    s += Q.line(lv, lit('levers') ? PAL.lit : STEEL, 12) + Q.dotAt(...lv[1], 9, lit('levers') ? PAL.lit : PAL.line, ST('hi', 1)); });
  // steering column, orbitrol and wheel; the pedals (inching, brake)
  s += S.box(-40, 60, 0, 120, 1120, 1240, 'mid', lit('steer')) + Q.line([[0, 1240], [-260, 1560]], STEEL, 20);
  { const wc = [-270, 0, 1575], ax = norm([0.55, 0, 0.83]), t1 = norm(cross(ax, [0, 1, 0])), t2 = cross(ax, t1);
    const ring = rr => range(0, 2 * Math.PI, 48).map(a => add(wc, add(scl(t1, rr * Math.cos(a)), scl(t2, rr * Math.sin(a)))));
    s += K.line(ring(190), ST(lit('steer') ? 'lit' : 'hi', 6)) + K.line(ring(190), `stroke="${PAL.ground}" stroke-width="1.5" vector-effect="non-scaling-stroke"`) + K.line([add(wc, scl(t1, -185)), add(wc, scl(t1, 185))], ST('hi', 4)) + K.poly(ring(40), fillFor('hi', 0.7), ST('hi', 1)); }
  for (const [y, k] of [[260, 'inch'], [90, 'brake']]) { const dn = (k === 'inch' ? (o.inch || 0) : (o.brake || 0)) * 40, a = [-300, y - 50, 700 - dn], b = [-300, y + 50, 700 - dn], c = [-360, y + 50, 780 - dn], d = [-360, y - 50, 780 - dn];
    s += K.line([[-200, y, 660], [-330, y, 740 - dn]], ST('hi', 3)) + K.poly([a, b, c, d], lit(k) ? PAL.lit : fillFor('hi', 0.8), lit(k) ? LITS : ST('hi', 1.2)); }
  // seat on the hood, backrest; the hood's hinge
  s += S.ext([[-1260, 1120], [-800, 1120], [-780, 1170], [-800, 1220], [-1230, 1225]], ([u, v], w) => [u, w, v], 0, 260, 'hi', lit('seat'));
  s += S.ext([[-1300, 1180], [-1220, 1180], [-1140, 1720], [-1220, 1740]], ([u, v], w) => [u, w, v], 0, 260, 'hi', lit('seat'));
  s += Q.cut([[-1260, 1120], [-800, 1120], [-780, 1170], [-800, 1220], [-1230, 1225]]) + Q.cut([[-1300, 1180], [-1220, 1180], [-1140, 1720], [-1220, 1740]]);
  s += Q.dotAt(-470, 1120, 7, PAL.ground, ST('hi', 1.2));
  // propane tank across the back: shell cut through, liquid below, gas above; bracket, strap, hose to the vaporiser
  { const tc = [-1760, 1490], r = 165; s += S.tube([tc[0], 0, tc[1]], [tc[0], 400, tc[1]], r, lit('gas') ? 'lit' : 'hi', lit('gas'));
    s += Q.poly(range(0, 2 * Math.PI, 48).map(a => [tc[0] + (r - 8) * Math.cos(a), tc[1] + (r - 8) * Math.sin(a)]), AIR, '');
    s += Q.poly(range(Math.PI + 0.45, 2 * Math.PI - 0.45, 30).map(a => [tc[0] + (r - 8) * Math.cos(a), tc[1] + (r - 8) * Math.sin(a)]), lit('gas') ? HI : LO, '');
    s += Q.cut(range(0, 2 * Math.PI, 48).map(a => [tc[0] + r * Math.cos(a), tc[1] + r * Math.sin(a)]).concat(range(2 * Math.PI, 0, 48).map(a => [tc[0] + (r - 8) * Math.cos(a), tc[1] + (r - 8) * Math.sin(a)])));
    s += Q.line([[tc[0] - 120, 1265], [tc[0] - 120, tc[1] - 100]], STEEL, 16) + Q.line([[tc[0] + 120, 1265], [tc[0] + 120, tc[1] - 100]], STEEL, 16);
    s += K.line([[tc[0], 400, tc[1]], [tc[0] + 60, 430, tc[1] - 140], [-1180, 300, 1010]], ST(lit('gas') ? 'lit' : 'mid', 3)); }
  // ---- overhead guard: far posts, roof rails, slats cut at the middle
  const GZ = 2150;
  s += S.tube([-1520, 470, 1265], [-1470, 470, GZ], 32, 'hi', false) + S.tube([190, 470, 1300], [30, 470, GZ], 32, 'hi', false);
  s += S.box(-1520, 80, 440, 500, GZ - 30, GZ + 30, 'hi', lit('guard'));
  for (let x = -1440; x <= 20; x += 115) s += S.box(x - 18, x + 18, 0, 470, GZ - 18, GZ + 18, 'mid', lit('guard')) + Q.cutR(x - 18, x + 18, GZ - 18, GZ + 18);
  s += S.tube([60, 300, GZ + 30], [60, 300, GZ + 100], 22, 'hi', false) + S.tube([-1500, 250, GZ + 30], [-1500, 250, GZ + 120], 40, 'mid', false);   // work light, beacon
  // ---- the tilt cylinder (far one): from the frame to the outer mast
  { const base = [-220, 470, 870], end = Tm([FK.MX + 40, 470, 1080]), endT = [FK.MX + 40, 470, 1080], dirW = norm(sub(rotXZ(endT, [FK.MX, FK.MZ], tilt), base));
    const L = Math.hypot(...sub(rotXZ(endT, [FK.MX, FK.MZ], tilt), base)), bE = add(base, scl(dirW, 330));
    s += S.tube(base, bE, 48, lit('tilt') ? 'lit' : 'mid', lit('tilt')) + S.tube(bE, add(base, scl(dirW, L)), 20, 'hi', false); }
  // ---- the mast (drawn with the mast's tilt): outer, intermediate and inner rails on the far side
  const rail = (x0, x1, y0, y1, z0, z1, tone, on) => Sm.box(x0, x1, y0, y1, z0, z1, tone, on);
  const rollers = (x, y, zs) => zs.map(z => Km.poly(range(0, 2 * Math.PI, 20).map(a => [x + 22 * Math.cos(a), y, z + 22 * Math.sin(a)]), fillFor('hi', 0.8), ST('hi', 1))).join('');
  s += rail(260, 400, 380, 440, 90, 2150, 'mid', lit('outer'));
  s += Sm.box(250, 410, 0, 440, 90, 170, 'mid', false) + Sm.box(250, 410, 0, 440, 2080, 2150, 'mid', false);           // outer tie bars
  s += Qm.cutR(250, 410, 90, 170) + Qm.cutR(250, 410, 2080, 2150);
  // main lift cylinder (far) and its chain: anchor on the outer mast, over the intermediate's sheave, to the inner mast
  { const yc = 300, x = 210, top = 2100 + M.inter, sh = 2140 + M.inter;
    s += Sm.tube([x, yc, 120], [x, yc, 1900], 55, lit('main') ? 'lit' : 'mid', lit('main')) + Sm.tube([x, yc, 1900], [x, yc, top], 30, 'hi', false);
    s += Km.line([[x + 70, yc, 1800], [x + 70, yc, sh]], ST(lit('chain2') ? 'lit' : 'hi', 5)) + Km.line([[x + 130, yc, sh], [x + 130, yc, 130 + M.inner + 120]], ST(lit('chain2') ? 'lit' : 'hi', 5));
    s += Km.poly(range(0, 2 * Math.PI, 24).map(a => [x + 100 + 32 * Math.cos(a), yc, sh + 32 * Math.sin(a)]), fillFor('hi', 0.8), ST('hi', 1.2)); }
  s += rail(280, 410, 335, 380, 110 + M.inter, 2140 + M.inter, 'mid', lit('inter')) + rollers(345, 335, [200 + M.inter, 2050 + M.inter]);
  s += Sm.box(270, 420, 0, 380, 2060 + M.inter, 2140 + M.inter, 'mid', lit('inter')) + Qm.cutR(270, 420, 2060 + M.inter, 2140 + M.inter);
  s += rail(300, 420, 290, 335, 130 + M.inner, 2130 + M.inner, 'hi', lit('inner')) + rollers(360, 290, [230 + M.inner, 2030 + M.inner]);
  s += Sm.box(290, 430, 0, 335, 130 + M.inner, 200 + M.inner, 'hi', lit('inner')) + Qm.cutR(290, 430, 130 + M.inner, 200 + M.inner);
  s += Sm.box(290, 430, 0, 335, 2070 + M.inner, 2130 + M.inner, 'hi', lit('inner')) + Qm.cutR(290, 430, 2070 + M.inner, 2130 + M.inner);
  // the free-lift cylinder, cut in half: barrel on the inner mast, rod, sheave, chain from barrel to carriage
  { const x = 250, b0 = 140 + M.inner, b1 = 1290 + M.inner, rt = b1 + 60 + M.fr, sh = rt + 30, on = lit('free');
    s += Qm.bore(x - 55, x + 55, b0, b1, on || o.flowP ? HI : LO, 'u') + Qm.cut([[x - 62, b0], [x + 62, b0], [x + 62, b1], [x - 62, b1], [x - 62, b0], [x - 55, b0 + 8], [x - 55, b1], [x + 55, b1], [x + 55, b0 + 8], [x - 55, b0 + 8]]);
    s += Qm.round(x - 53, x + 53, b0 + 20 + M.fr, b0 + 80 + M.fr, on, 'u') + Qm.round(x - 18, x + 18, b0 + 80 + M.fr, rt, on, 'u');
    s += Qm.poly(Qm.rect(x - 55, x + 55, b0 + 8, b0 + 20 + M.fr), on || o.flowP ? HI : LO, '');
    s += Qm.poly(range(0, 2 * Math.PI, 28).map(a => [x + 40 * Math.cos(a), sh + 40 * Math.sin(a)]), lit('sheave') ? PAL.lit : MV(1), lit('sheave') ? LITS : ST('hi', 1.4)) + Qm.dotAt(x, sh, 4, PAL.line);
    const cTop = M.carZ + 470, cc = lit('chain') ? PAL.lit : CHAIN;
    s += Qm.line([[x - 40, b1 - 40], [x - 40, sh]], cc, 9) + Qm.line([[x + 40, sh], [x + 40 + 0.01, cTop]], cc, 9);
    for (let z = b1 - 30; z < sh; z += 30) s += Qm.dotAt(x - 40, z, 2, PAL.ground);
    for (let z = cTop + 10; z < sh; z += 30) s += Qm.dotAt(x + 40, z, 2, PAL.ground);
    s += Qm.dotAt(x - 40, b1 - 40, 8, PAL.ground, ST('hi', 1.4)) + Qm.line([[x + 40, cTop], [440, cTop]], STEEL, 10) + Qm.dotAt(440, cTop, 8, PAL.ground, ST('hi', 1.4)); }
  // carriage: plate and bars, cut at the middle; load backrest; the far fork; side-shift cylinder
  { const z0 = M.carZ, on = lit('carriage'), ss = o.shift || 0;
    s += Sm.box(430, 470, 0, 460, z0, z0 + 470, 'hi', on) + Qm.cutR(430, 470, z0, z0 + 470);
    s += Sm.box(470, 500, 0, 520, z0 + 380, z0 + 470, 'hi', on) + Sm.box(470, 500, 0, 520, z0 + 40, z0 + 120, 'hi', on);
    s += Qm.cutR(470, 500, z0 + 380, z0 + 470) + Qm.cutR(470, 500, z0 + 40, z0 + 120);
    s += Sm.tube([480, 0, z0 + 250], [480, 380, z0 + 250], 30, lit('shift') ? 'lit' : 'mid', lit('shift'));
    for (let y = 60; y <= 440; y += 95) s += Sm.box(450, 475, y - 12, y + 12, z0 + 470, z0 + 1380, 'mid', false);
    s += Sm.box(440, 480, 0, 460, z0 + 1340, z0 + 1400, 'mid', false) + Qm.cutR(440, 480, z0 + 1340, z0 + 1400);
    // fork: shank hung on the bars, heel, blade
    const yf = 290 + ss, fk = [[500, z0 + 470], [545, z0 + 470], [545, z0 + 80], [560, M.F + 45], [1585, M.F + 45], [1585, M.F + 12], [1560, M.F], [520, M.F], [500, M.F + 40]];
    s += Sm.ext(fk, ([u, v], w) => [u, w, v], yf - 60, yf + 60, 'hi', lit('fork'));
    s += Rollers2();
    function Rollers2() { return Km.poly(range(0, 2 * Math.PI, 20).map(a => [430 + 22 * Math.cos(a), 300, z0 + 80 + 22 * Math.sin(a)]), fillFor('hi', 0.8), ST('hi', 1)) + Km.poly(range(0, 2 * Math.PI, 20).map(a => [430 + 22 * Math.cos(a), 300, z0 + 400 + 22 * Math.sin(a)]), fillFor('hi', 0.8), ST('hi', 1)); }
    // the pallet and its load, cut through the middle
    if (load > 0.01) { const zb = M.F + 45, x0 = FK.face, x1 = FK.face + FK.palL, ld = `opacity="${f(load)}"`;
      let L = '';
      L += Sm.box(x0, x1, 0, 500, zb, zb + 22, 'mid', false) + Sm.box(x0, x1, 0, 500, zb + 120, zb + 142, 'mid', false);
      for (const y of [460]) L += Sm.box(x0, x1, y - 45, y + 45, zb + 22, zb + 120, 'lo', false);
      L += Qm.cutR(x0, x1, zb, zb + 22) + Qm.cutR(x0, x1, zb + 120, zb + 142);
      for (const x of [x0, (x0 + x1) / 2 - 50, x1 - 100]) L += Qm.cutR(x, x + 100, zb + 22, zb + 120);
      const bz = zb + 142, cols = 3, rows = 3, bw = (x1 - x0 - 30) / cols, bh = 330;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const xa = x0 + 15 + c * bw, za = bz + r * bh;
        L += Sm.box(xa + 4, xa + bw - 4, 0, 480, za + 4, za + bh - 4, 'mid', lit('load'));
        L += Qm.poly(Qm.rect(xa + 4, xa + bw - 4, za + 4, za + bh - 4), lit('load') ? PAL.lit : INNER, lit('load') ? LITS : ST('hi', 1.3));
        L += Qm.line([[xa + 4, za + bh * 0.5], [xa + bw - 4, za + bh * 0.5]], mix(PAL.ground, PAL.line, 0.3), 2); }
      s += `<g ${ld}>${L}</g>`; } }
  // ---- overlays: the seesaw (pivot, two weights and their arms), the load centre, the centre of gravity
  if (o.seesaw) { const a = o.seesaw, G = kit(CAM_F), Pv = [0, 0, 0];
    const wedge = [[-90, 0, -150], [90, 0, -150], [0, 0, 0]].map(T);
    s += `<g opacity="${f(a)}">` + G.poly(wedge, PAL.lit, LITS);
    const L = Tm(loadCG(M.F)), Cg = T([FK.xTruck, 0, FK.zTruck]), mL = FK.mLoad * load, sc = 0.14;
    const arrow = (p, len, on) => { const A = G.P(p), B = G.P([p[0], p[1], p[2] - len]); return `<line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1]) - 14}" stroke="${on ? PAL.lit : PAL.line}" stroke-width="5" stroke-linecap="round"/><polygon points="${f(B[0])},${f(B[1])} ${f(B[0] - 11)},${f(B[1] - 20)} ${f(B[0] + 11)},${f(B[1] - 20)}" fill="${on ? PAL.lit : PAL.line}"/>`; };
    s += arrow(Cg, FK.mTruck * sc, false) + (mL > 1 ? arrow(L, mL * sc, true) : '');
    const arm = (p, on) => G.line([[0, 0, 0].map((v, i) => i === 2 ? -60 : v), [p[0], 0, -60]], `stroke="${on ? PAL.lit : PAL.line}" stroke-width="3" vector-effect="non-scaling-stroke"`) + G.line([[p[0], 0, -90], [p[0], 0, -30]], `stroke="${on ? PAL.lit : PAL.line}" stroke-width="3"`);
    s += arm(Cg, false) + (mL > 1 ? arm(L, true) : '');
    for (const p of [Cg].concat(mL > 1 ? [L] : [])) { const q = G.P(p); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="12" fill="${PAL.ground}" stroke="${PAL.line}" stroke-width="3"/><path d="M${f(q[0] - 12)} ${f(q[1])}A12 12 0 0 1 ${f(q[0])} ${f(q[1] - 12)}V${f(q[1])}Z M${f(q[0] + 12)} ${f(q[1])}A12 12 0 0 1 ${f(q[0])} ${f(q[1] + 12)}V${f(q[1])}Z" fill="${PAL.line}"/>`; }
    s += `</g>`; }
  if (o.lc) { const a = o.lc, z = M.F + 45 + 40, A = Km.P([545, 0, z]), B = Km.P([545 + FK.LC, 0, z]);
    s += `<g opacity="${f(a)}"><line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" stroke="${PAL.lit}" stroke-width="4"/>` +
      [A, B].map(q => `<line x1="${f(q[0])}" y1="${f(q[1] - 18)}" x2="${f(q[0])}" y2="${f(q[1] + 18)}" stroke="${PAL.lit}" stroke-width="4"/>`).join('') + `</g>`; }
  return s;
}

// ==== H: the hydraulic circuit, cut open =============================================================================
// Drawn in the plane y = 0 with a little depth. u across, v up (mm, at drawing scale).
const CAM_H = camera(-12, 12), KH = kit(CAM_H);
function viewH(t, o = {}) {
  const K = KH, S = solids(K, CAM_H), Q = plane(K, XZ), lit = k => !!(o.lit && o.lit[k]), th = (o.th || 0) * deg;
  const sp = o.spool || [0, 0, 0], run = o.pump !== undefined ? o.pump : 1, relief = clamp(o.relief || 0), lift = clamp(o.lift || 0), tiltP = clamp(o.tiltP === undefined ? 0.5 : o.tiltP), fuse = clamp(o.fuse || 0);
  const PRESS = HI, RET = mix(PAL.ground, PAL.dim, 0.42);
  let s = '';
  const pipe = (a, col, w = 22) => Q.chan(a, w / 2, col);
  const moving = (a, back) => Q.flow(back ? a.slice().reverse() : a, PAL.ground, t, 2.4, 1, 90);
  // the tank: oil, air above, strainer, return pipe, breather
  s += S.box(0, 560, 0, 240, 0, 460, 'mid', lit('tank')) + Q.poly(Q.rect(10, 550, 10, 330), lit('tank') ? HI : LO, '') + Q.poly(Q.rect(10, 550, 330, 450), AIR, '');
  s += Q.cut([[0, 0], [560, 0], [560, 460], [0, 460], [0, 0], [10, 10], [10, 450], [550, 450], [550, 10], [10, 10]]);
  s += Q.poly(Q.rect(400, 500, 30, 110), 'none', ST('hi', 1.3)); for (let k = 0; k < 6; k++) s += Q.line([[400 + k * 20, 30], [400 + k * 20, 110]], PAL.line, 1);
  s += Q.line([[60, 460], [60, 520]], STEEL, 26) + Q.poly(Q.rect(30, 90, 520, 545), MV(1), ST('hi', 1.2));
  // pump: two gears meshing in a housing; suction from the strainer, pressure out of the top
  const PC = [800, 220];
  s += S.box(PC[0] - 160, PC[0] + 160, 0, 200, PC[1] - 120, PC[1] + 120, 'mid', lit('pump')) + Q.cutR(PC[0] - 160, PC[0] + 160, PC[1] - 120, PC[1] + 120);
  s += Q.poly(Q.rect(PC[0] - 150, PC[0] + 150, PC[1] - 110, PC[1] + 110), INNER, '');
  s += Q.gear(PC[0] - 55, PC[1], 52, 10, run * th * 2, lit('pump'), null) + Q.gear(PC[0] + 55, PC[1], 52, 10, -run * th * 2 + Math.PI / 10, lit('pump'), null);
  s += Q.line([[PC[0] - 55, PC[1]], [PC[0] - 260, PC[1] - 160]], STEEL, 22) + Q.dotAt(PC[0] - 260, PC[1] - 160, 26, MV(1), ST('hi', 1.3));       // drive shaft from the engine
  const suc = [[450, 30], [450, -60], [PC[0], -60], [PC[0], PC[1] - 110]];
  const pres = [[PC[0], PC[1] + 110], [PC[0], 640], [1060, 640]];
  s += pipe(suc, LO) + pipe(pres, run > 0.05 ? PRESS : LO);
  if (run > 0.05) s += moving(suc) + moving(pres);
  // relief valve at the pump outlet: a ball held on its seat by a spring; it lifts and dumps oil straight to the tank
  { const lift2 = relief * 30, on = lit('relief') || relief > 0.05, x = 660;
    s += pipe([[PC[0], 700], [x + 55, 700]], run > 0.05 ? PRESS : LO, 18);
    s += S.box(x - 55, x + 55, 0, 160, 560, 840, 'hi', false) + Q.cutR(x - 55, x + 55, 560, 840);
    s += Q.poly(Q.rect(x - 20, x + 20, 580, 830), INNER, '') + Q.poly(Q.rect(x - 20, x + 20, 640 + lift2, 720), run > 0.05 ? PRESS : LO, '');
    s += Q.poly(Q.rect(x + 20, x + 55, 688, 712), run > 0.05 ? PRESS : LO, '');
    s += Q.ball(x, 630 + lift2, 20, on) + Q.springV(x, 655 + lift2, 820, 15, 7, 6, on);
    const dump = [[x, 580], [x, 520], [520, 520], [520, 460]];
    s += Q.poly(Q.rect(x - 8, x + 8, 560, 610 + lift2 * 0), relief > 0.05 ? PRESS : RET, '');
    s += pipe(dump, relief > 0.05 ? PRESS : RET, 16); if (relief > 0.05) s += moving(dump); }
  // valve block: three sections stacked with a gap between them (lift, tilt, side shift); each a spool in a bore,
  // with the P (pressure) and T (tank) galleries tied through the left end; A and B ports out of each section's top
  const rows = [1000, 820, 640], names = ['lift', 'tilt', 'shift'];
  s += pipe([[1080, 640], [1080, 1000]], run > 0.05 ? PRESS : LO, 18) + pipe([[1118, 600], [1118, 1000]], RET, 14);
  const ports = [];
  rows.forEach((v, i) => { const x = sp[i], on = x !== 0;
    s += S.box(1060, 1720, 0, 220, v - 60, v + 60, 'hi', lit('valve')) + Q.cutR(1060, 1720, v - 60, v + 60);
    s += Q.poly(Q.rect(1072, 1090, v - 50, v + 50), run > 0.05 ? PRESS : LO, '') + Q.poly(Q.rect(1110, 1126, v - 50, v + 50), RET, '');
    s += Q.poly(Q.rect(1140, 1700, v - 22, v + 22), INNER, ST('mid', 1));
    s += Q.poly(Q.rect(1090, 1380 + x * 60, v - 30, v - 22), run > 0.05 ? PRESS : LO, '');              // P feed under the bore
    const sx = x * 60; s += Q.round(1150 + sx, 1690 + sx, v - 6, v + 6, false, 'v');
    for (const [a, b] of [[1170, 1240], [1340, 1420], [1520, 1600]]) s += Q.round(a + sx, b + sx, v - 20, v + 20, on && lit('valve'), 'v');
    s += Q.line([[1150 + sx, v], [1000, v]], STEEL, 10) + Q.line([[1000, v], [940 - x * 50, v + 110]], lit('levers') ? PAL.lit : STEEL, 14) + Q.dotAt(940 - x * 50, v + 110, 16, lit('levers') ? PAL.lit : PAL.line, ST('hi', 1));
    const A = 1290, B = 1470, Aon = x > 0, Bon = x < 0;
    s += Q.poly(Q.rect(A - 12, A + 12, v + 22, v + 60), Aon ? PRESS : on ? RET : LO, '');
    if (i > 0) s += Q.poly(Q.rect(B - 12, B + 12, v + 22, v + 60), Bon ? PRESS : on ? RET : LO, '');
    else s += Q.poly(Q.rect(B - 14, B + 14, v + 52, v + 70), MV(1), ST('hi', 1));                      // lift has no B port: plugged
    ports.push({ A: [A, v + 60], B: [B, v + 60], Aon, Bon, on }); });
  // the side shifter's two hoses leave the block through couplings
  { const tp = ports[2]; for (const [p, yv, on] of [[tp.A, 712, tp.Aon], [tp.B, 738, tp.Bon]]) { const ln = [p, [p[0], yv], [1760, yv]];
      s += pipe(ln, on ? PRESS : tp.on ? RET : LO, 12) + Q.poly(Q.rect(1760, 1800, yv - 13, yv + 13), MV(1), ST('hi', 1.2)); } }
  // return: T gallery back to the tank top
  const ret = [[1118, 600], [1118, 470], [300, 470], [300, 450]];
  s += pipe(ret, RET); if (run > 0.05 && (sp.some(x => x !== 0) || relief > 0.05 || o.down)) s += moving(ret);
  // lift cylinder: single-acting, oil in at the bottom through the flow regulator and velocity fuse; rod, sheave, chain
  const LCx = 2250, LB = [300, 1350], pz = LB[0] + 60 + lift * 700, Lon = lit('lift');
  const lp = ports[0], lline = [lp.A, [lp.A[0], 1140], [1960, 1140], [1960, 150], [LCx, 150], [LCx, LB[0]]];
  const lOil = sp[0] > 0 || o.down ? PRESS : LO;
  s += pipe(lline, lOil, 20); if (sp[0] > 0) s += moving(lline); if (o.down) s += moving(lline, true);
  s += S.box(LCx - 90, LCx + 90, 0, 160, LB[0], LB[1], 'mid', Lon) + Q.bore(LCx - 75, LCx + 75, LB[0] + 10, LB[1] - 10, null, 'u');
  s += Q.poly(Q.rect(LCx - 75, LCx + 75, LB[0] + 10, pz), lOil === PRESS || Lon ? HI : LO, '');
  s += Q.cut([[LCx - 90, LB[0]], [LCx + 90, LB[0]], [LCx + 90, LB[1]], [LCx - 90, LB[1]], [LCx - 90, LB[0]], [LCx - 75, LB[0] + 10], [LCx - 75, LB[1] - 10], [LCx + 75, LB[1] - 10], [LCx + 75, LB[0] + 10], [LCx - 75, LB[0] + 10]]);
  s += Q.round(LCx - 73, LCx + 73, pz, pz + 70, Lon, 'u') + Q.round(LCx - 28, LCx + 28, pz + 70, pz + 70 + 1050, Lon, 'u');
  const shz = pz + 1150; s += Q.poly(range(0, 2 * Math.PI, 30).map(a => [LCx + 70 * Math.cos(a), shz + 70 * Math.sin(a)]), lit('sheave') ? PAL.lit : MV(1), lit('sheave') ? LITS : ST('hi', 1.4)) + Q.dotAt(LCx, shz, 6, PAL.line);
  const cc = lit('chain') ? PAL.lit : CHAIN, anc = [LCx - 70, LB[1] + 40], carZ = 400 + lift * 1400;
  s += Q.line([anc, [LCx - 70, shz]], cc, 12) + Q.line([[LCx + 70, shz], [LCx + 70, carZ + 300]], cc, 12) + Q.dotAt(...anc, 10, PAL.ground, ST('hi', 1.4));
  s += S.box(LCx + 40, LCx + 260, 0, 200, carZ, carZ + 300, 'hi', lit('carriage')) + Q.cutR(LCx + 40, LCx + 260, carZ, carZ + 300);
  s += S.box(LCx + 260, LCx + 700, 0, 120, carZ, carZ + 40, 'hi', lit('carriage'));
  // flow regulator + velocity fuse at the cylinder's inlet
  { const on = lit('regulator'); s += S.box(LCx - 110, LCx + 110, 0, 180, 60, 240, 'hi', false) + Q.cutR(LCx - 110, LCx + 110, 60, 240);
    s += Q.poly(Q.rect(LCx - 70, LCx + 70, 110, 190), lOil === PRESS ? HI : LO, '') + Q.round(LCx - 50, LCx + 50, 130 + 30 * fuse, 170, on, 'v');
    s += Q.poly(Q.rect(LCx - 12, LCx + 12, 190, LB[0]), lOil === PRESS ? HI : LO, '') + Q.poly(Q.rect(LCx - 12, LCx + 12, 130, 170).map(([u, v]) => [u, v]), PAL.ground, '');
    s += Q.springV(LCx + 85, 110, 210, 10, 5, 4, on); }
  // tilt cylinder: double-acting, under the block; rod out of the left end to the mast bracket
  { const v = 300, x0 = 1250, x1 = 1650, pp = x1 - 60 - 220 * tiltP, on = lit('tilt'), tp = ports[1];
    const aL = [tp.A, [tp.A[0], 905], [1780, 905], [1780, v], [x1, v]], bL = [tp.B, [tp.B[0], 925], [1820, 925], [1820, 200], [1300, 200], [1300, v - 60]];
    s += pipe(aL, tp.Aon ? PRESS : tp.on ? RET : LO, 14) + pipe(bL, tp.Bon ? PRESS : tp.on ? RET : LO, 14);
    if (tp.on) { s += moving(aL, !tp.Aon) + moving(bL, !tp.Bon); }
    s += S.box(x0, x1, 0, 130, v - 60, v + 60, 'mid', on) + Q.bore(x0 + 10, x1 - 10, v - 48, v + 48, null, 'v');
    s += Q.poly(Q.rect(pp + 30, x1 - 10, v - 48, v + 48), tp.Aon ? HI : LO, '') + Q.poly(Q.rect(x0 + 10, pp, v - 48, v + 48), tp.Bon ? HI : LO, '');
    s += Q.cut([[x0, v - 60], [x1, v - 60], [x1, v + 60], [x0, v + 60], [x0, v - 60], [x0 + 10, v - 48], [x0 + 10, v + 48], [x1 - 10, v + 48], [x1 - 10, v - 48], [x0 + 10, v - 48]]);
    s += Q.round(pp, pp + 30, v - 46, v + 46, on, 'v') + Q.round(pp - 260, pp, v - 16, v + 16, on, 'v') + Q.dotAt(pp - 260, v, 22, MV(1), ST('hi', 1.3)); }
  return s;
}

// ==== P: from above — the stability triangle =========================================================================
const CAM_P = camera(22, 64), KP = kit(CAM_P);
function viewP(t, o = {}) {
  const K = KP, C = CAM_P, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const F = o.F || 0, load = o.load === undefined ? 1 : o.load, st = (o.steer || 0) * deg, side = o.side || 0, tri = o.tri === undefined ? 1 : o.tri;
  let s = '';
  const fl = (pts, fill, st2) => K.poly(pts.map(([x, y]) => [x, y, 0]), fill, st2);
  // floor tiles
  for (let x = -2700; x <= 2100; x += 600) s += K.line([[x, -1500, 0], [x, 1500, 0]], ST('lo', 1, 0.3));
  for (let y = -1500; y <= 1500; y += 600) s += K.line([[-2700, y, 0], [2100, y, 0]], ST('lo', 1, 0.3));
  // turning: rear steer; the turning centre lies on the front axle's line
  if (o.turn) { const a = o.turn, yc = st !== 0 ? -FK.WB / Math.tan(st) : 1e9;
    if (Math.abs(yc) < 1e5) { const arc = (r, col, w) => K.line(range(0, 2 * Math.PI, 90).map(q => [r * Math.cos(q), yc + r * Math.sin(q), 2]), `stroke="${col}" stroke-opacity="${f(a)}" stroke-width="${w}" vector-effect="non-scaling-stroke"`);
      const rTail = Math.hypot(-2080, -yc + (yc > 0 ? -FK.W : FK.W)), rIn = Math.abs(yc) - FK.YF;
      s += arc(rTail, PAL.lit, 4) + arc(Math.abs(yc) + (yc > 0 ? -1 : 1) * 0, PAL.dim, 1.5);
      s += K.line([[0, yc, 2], [0, 0, 2]], ST('lo', 1.5, a)) + `<circle cx="${f(K.P([0, yc, 0])[0])}" cy="${f(K.P([0, yc, 0])[1])}" r="9" fill="${PAL.dim}" opacity="${f(a)}"/>`; } }
  // wheels: front pair fixed, rear pair on kingpins
  const wheel = (x, y, r, w, ang, tone) => { const ax = [-Math.sin(ang), Math.cos(ang), 0]; return cone(K, C, [x - ax[0] * w / 2, y - ax[1] * w / 2, r], [x + ax[0] * w / 2, y + ax[1] * w / 2, r], r, r, tone, { n: 40, solid: tone === 'lit' ? PAL.lit : undefined }); };
  for (const sy of [-1, 1]) s += wheel(-FK.WB, sy * FK.YR, FK.RR, FK.WR, st, lit('rear') ? 'lit' : 'mid');
  s += S.box(-FK.WB - 50, -FK.WB + 50, -FK.YR + 70, FK.YR - 70, 170, 250, lit('axle') ? 'lit' : 'mid', lit('axle'));
  s += S.box(-30, 30, -FK.YF + 80, FK.YF - 80, 230, 300, 'mid', false);
  for (const sy of [-1, 1]) s += wheel(0, sy * FK.YF, FK.RF, FK.WF, 0, lit('front') ? 'lit' : 'mid');
  // the body as see-through solids, so the wheels, axles and the floor stay readable
  { let B = '';
    const CW = [[-2080, 210], [-2080, 1090], [-2030, 1210], [-1900, 1265], [-1450, 1265], [-1450, 210]], FR = [[-1450, 330], [240, 330], [240, 1250], [196, 1318], [-110, 1385], [-170, 1350], [-170, 700], [-480, 700], [-480, 1120], [-1450, 1120]];
    B += S.ext(CW, ([u, v], w) => [u, w, v], -FK.W, FK.W, 'mid', lit('cw')) + S.ext(FR, ([u, v], w) => [u, w, v], -FK.W, FK.W, 'mid', false);
    B += S.box(-1260, -800, -260, 260, 1120, 1220, 'hi', false) + S.box(-1300, -1220, -260, 260, 1180, 1720, 'hi', false);
    B += S.box(-1840, -1680, -380, 380, 1330, 1650, 'hi', lit('gas'));
    const M = mastOf(F); B += S.box(260, 430, -440, 440, 90, 2150 + M.inner, 'mid', false) + S.box(430, 500, -460, 460, M.carZ, M.carZ + 470, 'hi', false);
    for (const sy of [-1, 1]) B += S.box(470, 1585, sy * 290 - 60, sy * 290 + 60, F, F + 45, 'hi', lit('fork'));
    s += `<g opacity="${f(o.xray === undefined ? 0.45 : o.xray)}">${B}</g>`;
    if (load > 0.01) { const q = [[FK.face, -500], [FK.face + FK.palL, -500], [FK.face + FK.palL, 500], [FK.face, 500]], z0 = F + 45, z1 = F + 1180;
      s += `<g opacity="${f(load * 0.8)}">` + K.line(q.concat([q[0]]).map(([x, y]) => [x, y, z1]), ST(lit('load') ? 'lit' : 'mid', 2)) + K.line(q.concat([q[0]]).map(([x, y]) => [x, y, z0]), ST('mid', 1, 0.6)) + q.map(([x, y]) => K.line([[x, y, z0], [x, y, z1]], ST('mid', 1, 0.6))).join('') + `</g>`; } }
  // the pivot pin at the middle of the steer axle
  { const q = K.P([-FK.WB, 0, 330]); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="13" fill="${lit('pivot') ? PAL.lit : PAL.line}" stroke="${PAL.ground}" stroke-width="2"/>`; }
  // stability triangle on the floor: front tyre contacts and the point under the pivot
  if (tri > 0.01) { const T3 = [[0, FK.YF], [0, -FK.YF], [-FK.WB, 0]];
    s += `<g opacity="${f(tri)}">` + fl(T3, PAL.lit, `fill-opacity="0.16" stroke="${PAL.lit}" stroke-width="5" vector-effect="non-scaling-stroke" stroke-linejoin="round"`);
    for (const p of T3) { const q = K.P([p[0], p[1], 0]); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="9" fill="${PAL.lit}"/>`; }
    s += K.line([[-FK.WB, 0, 0], [-FK.WB, 0, 330]], `stroke="${PAL.lit}" stroke-width="2" stroke-dasharray="0" vector-effect="non-scaling-stroke"`) + `</g>`; }
  // the combined centre of gravity: a ball in the air on a plumb line to its shadow on the floor
  if (o.cg) { const a = o.cg, G = cgOf(F, load, side), top = K.P(G), bot = K.P([G[0], G[1], 0]);
    const inside = G[0] <= 0 && G[0] >= -FK.WB && Math.abs(G[1]) <= FK.YF * (G[0] + FK.WB) / FK.WB;
    s += `<g opacity="${f(a)}"><line x1="${f(top[0])}" y1="${f(top[1])}" x2="${f(bot[0])}" y2="${f(bot[1])}" stroke="${PAL.line}" stroke-width="2.5"/>` +
      `<ellipse cx="${f(bot[0])}" cy="${f(bot[1])}" rx="45" ry="24" fill="${inside ? PAL.line : PAL.lit}"/>` +
      `<circle cx="${f(top[0])}" cy="${f(top[1])}" r="60" fill="${PAL.ground}" stroke="${PAL.line}" stroke-width="3"/><path d="M${f(top[0] - 60)} ${f(top[1])}A60 60 0 0 1 ${f(top[0])} ${f(top[1] - 60)}V${f(top[1])}Z M${f(top[0] + 60)} ${f(top[1])}A60 60 0 0 1 ${f(top[0])} ${f(top[1] + 60)}V${f(top[1])}Z" fill="${PAL.line}"/></g>`; }
  return s;
}

const api = { FK, mastOf, cgOf, loadCG, viewF, viewH, viewP, KF, KH, KP, CAM_F, CAM_H, CAM_P };
if (typeof module !== 'undefined') module.exports = api; else root.Forklift = api;
})(typeof window !== 'undefined' ? window : globalThis);
