// AC, fridge and heat pump: blueprint drawings, millimetres, z up. Browser (window.Cold) or Node.
// Truth model: a 3-ton split heat pump (outdoor unit with scroll compressor, reversing valve and a wrap-around coil;
// indoor air handler with a filter, blower and A-coil) and a top-freezer frost-free fridge.
//  L  the loop on a board: evaporator, compressor, condenser, expansion valve, pipes coloured by state
//  U  the outdoor unit cut open: coils on two sides, top fan and motor, scroll compressor, accumulator, reversing valve,
//     control box with contactor and run capacitor, service valves and the line set
//  A  the indoor air handler, front off: filter, blower wheel, A-coil, TXV, drain pan and drain line with a trap
//  F  the fridge cut in half: freezer, fresh food, evaporator behind the freezer panel, fan, defrost heater, damper,
//     compressor, condenser and its fan in the machine compartment
//  H  the house: air handler in a closet, ducts, thermostat, breaker panel, outdoor unit, fridge in the kitchen
//  T  close-up: thermostat and breaker panel
(function (root) {
const Pl = root.Plane || require('../plane-brakes/plane.js');
const Pr = root.Press || require('../hydraulic-press/press.js');
const St = root.Start || require('../car-wont-start/start.js');
const { kit, camera, ST, PAL, mix, range, clamp, f, deg, fillFor, norm, cross, add, scl, sub, hull, dot, cone } = Pl.lib;
const { solids, section } = Pr, { faceText, cable, frame, ringAt, dotAt, sm } = St;
const LITS = `stroke="${PAL.ground}" stroke-width="1.3" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
const DARK = mix(PAL.ground, '#000000', 0.35), COPPER = mix(PAL.lit, PAL.line, 0.35), ICE = '#eaf6fb';
const HOT = PAL.lit, COLD = PAL.dim, LIQ = PAL.line;
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pts2 = (K, a) => a.map(p => { const q = K.P(p); return f(q[0]) + ',' + f(q[1]); }).join(' ');
// a slab spanned by unit vectors U, V (its face) and W (its thickness) from origin o
const slabM = (o, U, V, W) => ([u, v], w) => add(o, add(scl(U, u), add(scl(V, v), scl(W, w))));
// a finned coil: slab with fin lines across its visible face, hairpin tube ends on one edge, optional frost/dirt/ice
function coilSlab(K, C, S, o, U, V, W, lu, lv, lw, { lit = false, pitch = 9, frost = 0, dirt = 0, ice = 0, glow = 0, finDir = 'u', id = 0 } = {}) {
  const M = slabM(o, U, V, W);
  let s = S.ext([[0, 0], [lu, 0], [lu, lv], [0, lv]], M, 0, lw, 'mid', lit);
  // which big face shows: w = 0 or w = lw
  const wf = dot(W, C.d) < 0 ? 0 : lw, F = (u, v) => M([u, v], wf);
  const st = lit ? `stroke="${PAL.ground}" stroke-opacity="0.45" stroke-width="0.7" vector-effect="non-scaling-stroke"` : ST('lo', 0.6, 0.55);
  if (finDir === 'u') for (let u = pitch; u < lu - 2; u += pitch) s += K.line([F(u, 2), F(u, lv - 2)], st);
  else for (let v = pitch; v < lv - 2; v += pitch) s += K.line([F(2, v), F(lu - 2, v)], st);
  // copper tube passes, seen as rows of dots across the face
  for (let v = 30; v < lv - 10; v += 46) for (let u = 22; u < lu - 10; u += 64) s += dotAt(K, F(u, v + ((u / 64) % 2) * 20), 1.5, lit ? PAL.ground : COPPER);
  const face = [F(0, 0), F(lu, 0), F(lu, lv), F(0, lv)];
  if (glow > 0.01) s += K.poly(face, HOT, `fill-opacity="${f(0.35 * glow)}"`);
  if (dirt > 0.01) { s += K.poly(face, DARK, `fill-opacity="${f(0.55 * dirt)}"`);
    for (let k = 0; k < 90; k++) { const u = hash(k + id * 97) * lu, v = hash(k * 3.1 + id) * lv, a = hash(k * 7.7) * 6.28, L = 6 + 10 * hash(k * 1.3);
      s += K.line([F(u, v), F(clamp(u + L * Math.cos(a), 0, lu), clamp(v + L * Math.sin(a), 0, lv))], `stroke="${mix(PAL.ground, PAL.dim, 0.5)}" stroke-opacity="${f(dirt * 0.8)}" stroke-width="1.4" vector-effect="non-scaling-stroke"`); } }
  if (frost > 0.01) { s += K.poly(face, ICE, `fill-opacity="${f(0.38 * frost)}"`);
    for (let k = 0; k < 120; k++) s += dotAt(K, F(hash(k * 2.3 + id) * lu, hash(k * 5.9 + id * 3) * lv), 1 + 1.6 * hash(k), ICE, `fill-opacity="${f(frost)}"`); }
  if (ice > 0.01) { // a block of ice grown out of the face, thickest at the bottom
    const th = 40 * ice, P = [F(-6, -6), F(lu + 6, -6), add(F(lu + 6, -6), scl(W, wf ? th : -th)), add(F(-6, -6), scl(W, wf ? th : -th))];
    const top = lv * Math.min(1, 0.4 + 0.7 * ice), Q = [F(-6, -6), F(lu + 6, -6), F(lu + 6, top), F(-6, top)].map(p => add(p, scl(W, wf ? th : -th)));
    s += K.poly(P, ICE, `fill-opacity="${f(0.6 * ice)}" ${ST('hi', 1)}`) + K.poly(Q, ICE, `fill-opacity="${f(0.25 + 0.45 * ice)}" ${ST('hi', 1.2)}`);
    for (let k = 0; k < 9; k++) { const u = (k + 0.5) / 9 * lu; s += K.line([add(F(u, top * 0.1), scl(W, wf ? th : -th)), add(F(u + 20, top * 0.8), scl(W, wf ? th : -th))], `stroke="${PAL.dim}" stroke-opacity="0.5" stroke-width="1" vector-effect="non-scaling-stroke"`); } }
  return s; }
// a fan: blades in the plane normal to ax through c, turning by ang (degrees)
function fan(K, C, c, ax, r, ang, { n = 4, r0 = 0.25, lit = false, w = 0.38, tone = 'mid' } = {}) {
  const [, t1, t2] = frame(ax), P = (rr, a) => add(c, add(scl(t1, rr * Math.cos(a)), scl(t2, rr * Math.sin(a))));
  let s = '';
  const blades = [];
  for (let k = 0; k < n; k++) { const a = ang * deg + k * 2 * Math.PI / n, Q = [];
    for (const u of range(0, 1, 8)) Q.push(P(r * (r0 + (1 - r0) * u), a - w * (0.6 + 0.6 * u)));
    for (const u of range(1, 0, 8)) Q.push(P(r * (r0 + (1 - r0) * u), a + w * (0.3 + 0.5 * u)));
    blades.push(Q); }
  for (const Q of blades) s += K.poly(Q, lit ? PAL.lit : fillFor(tone, 0.7), lit ? LITS : ST('hi', 1.1));
  s += K.poly(ringAt(c, ax, r * r0, 24), fillFor('hi', 0.6), ST('hi', 1.2));
  return s; }
const puff = (K, p, r, op) => { const q = K.P(p); return `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(r)}" fill="url(#puff)" fill-opacity="${f(op)}"/>`; };
// a water drop falling
const drop = (K, p, r = 5, col = PAL.dim) => { const q = K.P(p); return `<path d="M${f(q[0])} ${f(q[1] - 2.2 * r)} Q${f(q[0] + r)} ${f(q[1] - 0.2 * r)} ${f(q[0])} ${f(q[1] + r)} Q${f(q[0] - r)} ${f(q[1] - 0.2 * r)} ${f(q[0])} ${f(q[1] - 2.2 * r)}Z" fill="${col}" stroke="${PAL.line}" stroke-width="1" vector-effect="non-scaling-stroke"/>`; };
// a tag engraved on a face: rule lines like a label plate
const plate = (K, M, u0, v0, w, h, lit) => { let s = K.poly([M(u0, v0), M(u0 + w, v0), M(u0 + w, v0 + h), M(u0, v0 + h)], lit ? PAL.lit : fillFor('hi', 0.5), lit ? LITS : ST('hi', 0.9));
  for (let k = 1; k < 4; k++) s += K.line([M(u0 + 0.15 * w, v0 + k * h / 4), M(u0 + (k === 1 ? 0.85 : 0.6) * w, v0 + k * h / 4)], ST('lo', 0.7, 0.8)); return s; };
// refrigerant pipe: copper, optionally insulated (thick dark sleeve), flow coloured by state
const pipe = (K, P, { w = 5, ins = false, flow = 0, t = 0, col = LIQ, speed = 60, op = 1, lit = false } = {}) =>
  cable(K, P, ins ? w * 2.2 : w, lit ? PAL.lit : ins ? DARK : COPPER, { flow, t, speed, fcol: col, op, edge: lit ? PAL.ground : PAL.line });

// ==== L: the loop on a board =========================================================================================
// Board x -900..900, y -500..500. Evaporator (indoor) on the left at x -620, condenser (outdoor) on the right at x 620,
// a wall line between them at x 0. Compressor at the back right (x 330, y 260), expansion valve at the front middle.
// Flow: evaporator -> suction line -> compressor -> discharge -> condenser -> liquid line -> valve -> evaporator.
const CAM_L = camera(-24, 34), KL = kit(CAM_L);
const LP = { evap: [-620, 0, 200], comp: [330, 260, 160], cond: [620, 0, 200], valve: [-200, -330, 40], wall: [0, 0, 300], suction: [-250, 330, 60],
  discharge: [500, 260, 330], liquid: [300, -330, 40], evapIn: [-620, -250, 60], board: [0, -500, 0], indoor: [-620, -420, 0], outdoor: [620, -420, 0] };
function viewL(t, o = {}) {
  const K = KL, C = CAM_L, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const fl = clamp(o.flow === undefined ? 1 : o.flow), heat = clamp(o.heat || 0), spin = o.spin || 0, boil = clamp(o.boil || 0), air = clamp(o.air === undefined ? 1 : o.air);
  // state colours: in cooling the evaporator side is cold, the condenser side hot; heat mode swaps the coils' jobs
  const cIn = heat > 0.5 ? HOT : COLD, cOut = heat > 0.5 ? COLD : HOT;
  let s = '';
  s += S.box(-900, 900, -500, 500, -24, 0, 'lo', false);
  for (let x = -860; x <= 860; x += 40) s += K.line([[x, -500, 0.5], [x, -488, 0.5]], ST(x % 200 === 0 ? 'mid' : 'lo', 0.8));
  // the house wall between indoor and outdoor
  s += S.box(-14, 14, -480, 480, 0, 380, 'lo', lit('wall'));
  for (let z = 40; z < 380; z += 60) s += K.line([[-14.5, -480, z], [-14.5, 480, z]], ST('lo', 0.7, 0.5));
  // pipes (drawn under the parts they join)
  const PS = [[-620, -50, 80], [-620, 330, 80], [-200, 330, 80], [-14, 330, 80], [200, 400, 80], [330, 420, 120], [330, 372, 150]];     // suction
  const PD = [[330, 260, 340], [330, 260, 440], [500, 260, 440], [620, 200, 440], [620, -85, 440], [620, -85, 392]];                                    // discharge
  const PQ = [[620, -120, 80], [620, -330, 60], [300, -330, 60], [-14, -330, 40], [-170, -330, 40]];                                   // liquid
  const PE = [[-230, -330, 40], [-620, -330, 40], [-620, -120, 80]];                                                                    // after the valve
  s += pipe(K, PS, { w: 8, ins: true, flow: fl * 0.9, t, col: cIn === COLD ? COLD : HOT, speed: -70 * (heat > 0.5 ? -1 : 1) * -1, lit: lit('suction') });
  s += pipe(K, PQ, { w: 5, flow: fl * 0.9, t, col: LIQ, speed: 50, lit: lit('liquid') });
  s += pipe(K, PE, { w: 5, flow: fl * 0.9, t, col: COLD, speed: 50, lit: lit('after') });
  // evaporator (indoor coil) and its blower behind it
  s += fan(K, C, [-620, 160, 220], [0, 1, 0], 150, spin, { n: 5, lit: false });
  s += S.tube([-620, 175, 220], [-620, 230, 220], 60, 'mid', false, { n: 24 });
  s += coilSlab(K, C, S, [-820, -120, 60], [1, 0, 0], [0, 0, 1], [0, 1, 0], 400, 330, 70, { lit: lit('evap'), frost: clamp(o.efrost || 0), ice: clamp(o.eice || 0), glow: heat > 0.5 ? 0.6 * fl : 0, id: 1 });
  if (boil > 0.01) for (let k = 0; k < 16; k++) { const u = hash(k * 4.1) * 380 + 10, ph = (t * 0.6 + hash(k)) % 1, v = 20 + ph * 300;
    s += dotAt(K, [-820 + u, -122, 60 + v], 3 + 3 * ph, 'none', `stroke="${PAL.line}" stroke-width="1.2" stroke-opacity="${f(boil * (1 - ph))}" vector-effect="non-scaling-stroke"`); }
  // compressor: dome on feet with the motor terminal box
  { const CL = lit('comp'), c = [330, 260, 0];
    for (const a of [45, 135, 225, 315]) s += S.tube(add(c, [110 * Math.cos(a * deg), 110 * Math.sin(a * deg), 0]), add(c, [110 * Math.cos(a * deg), 110 * Math.sin(a * deg), 20]), 16, 'lo', false, { n: 10 });
    s += S.tube([330, 260, 18], [330, 260, 280], 110, 'mid', CL, { n: 40 });
    s += cone(K, C, [330, 260, 280], [330, 260, 340], 110, 50, 'mid', { n: 40, solid: CL ? PAL.lit : undefined });
    s += S.box(200, 226, 200, 290, 150, 220, 'hi', CL);
    for (let k = 0; k < 4; k++) s += K.line(ringAt([330, 260, 60 + 60 * k], [0, 0, 1], 110.5, 48).filter(p => dot(sub(p, [330, 260, 0]), C.d) > 0), ST('lo', 0.7, 0.5));
    if (fl > 0.01) for (let k = 0; k < 3; k++) { const ph = (t * 1.6 + k / 3) % 1; s += K.line(ringAt([330, 260, 120], [0, 0, 1], 130 + 60 * ph, 48).filter(p => dot(sub(p, [330, 260, 120]), C.d) > 0), `stroke="${PAL.line}" stroke-opacity="${f(0.5 * fl * (1 - ph))}" stroke-width="1.2" vector-effect="non-scaling-stroke"`); } }
  s += pipe(K, PD, { w: 6, flow: fl * 0.9, t, col: HOT, speed: 70, lit: lit('discharge') });
  // condenser (outdoor coil) with its fan in front
  s += coilSlab(K, C, S, [420, -120, 60], [1, 0, 0], [0, 0, 1], [0, 1, 0], 400, 330, 70, { lit: lit('cond'), glow: heat > 0.5 ? 0 : 0.6 * fl, frost: clamp(o.ofrost || 0), id: 2 });
  s += fan(K, C, [620, -150, 220], [0, 1, 0], 150, spin * 1.2, { n: 3 });
  // expansion valve: brass body with a diaphragm head and sensing bulb capillary
  { const VL = lit('valve');
    s += S.box(-230, -170, -360, -300, 10, 70, 'hi', VL) + S.tube([-200, -330, 70], [-200, -330, 96], 40, 'mid', VL, { n: 28 }) + S.tube([-200, -330, 96], [-200, -330, 104], 20, 'hi', VL, { n: 16 });
    s += K.line([[-200, -330, 104], [-210, -200, 150], [-380, 120, 110], [-560, 330, 72]], ST(VL ? 'lit' : 'mid', 1.4)); s += S.tube([-600, 330, 72], [-540, 330, 72], 12, 'hi', VL, { n: 12 }); }
  // air through the coils: cold out of the indoor coil, hot out of the outdoor one
  if (air > 0.01) for (let k = 0; k < 4; k++) { const z = 110 + k * 70;
    s += S.flow([[-620 - 150 + 100 * k, 120, z], [-620 - 150 + 100 * k, -160, z], [-620 - 150 + 100 * k, -420, z + 20]], cIn, t, 3, air * 0.9, 60);
    s += S.flow([[470 + 100 * k, 120, z], [470 + 100 * k, -180, z], [470 + 100 * k, -430, z + 40]], cOut, t, 3, air * 0.9, 60); }
  return s;
}

// ==== U: the outdoor unit cut open ===================================================================================
// Cabinet x 0..820, y 0..820, z 0..860 on a pad. Coil on the back (y 770..800) and the right (x 770..800); the front
// and left panels are off. Compressor at (250, 330), accumulator at (480, 560), reversing valve above the compressor,
// control box on the front right with the contactor and the run capacitor. Fan on top at (440, 460), motor below it.
const CAM_U = camera(-34, 26), KU = kit(CAM_U);
const UP = { comp: [250, 330, 300], accum: [500, 580, 250], valve: [440, 300, 600], fan: [440, 460, 860], motor: [440, 460, 770], cap: [700, 40, 640],
  contactor: [640, 30, 720], box: [680, 80, 640], coil: [785, 400, 450], coilB: [400, 785, 450], svc: [-40, 140, 220], top: [410, 410, 870], base: [400, 400, 20] };
function viewU(t, o = {}) {
  const K = KU, C = CAM_U, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const fl = clamp(o.flow || 0), heat = clamp(o.heat || 0), spin = o.spin || 0, frost = clamp(o.frost || 0), dirt = clamp(o.dirt || 0), ice = clamp(o.ice || 0);
  const steam = clamp(o.steam || 0), bulge = clamp(o.bulge || 0), run = clamp(o.run || 0), air = clamp(o.air || 0);
  let s = '';
  s += S.box(-120, 940, -120, 940, -70, 0, 'lo', false);                       // concrete pad
  s += S.box(0, 820, 0, 820, 0, 46, 'lo', lit('base'));                          // base pan
  for (let x = 60; x < 820; x += 120) s += K.line([[x, 0, 46.5], [x, 760, 46.5]], ST('lo', 0.6, 0.5));
  // back and right coils with their wire guards outside, corner posts
  s += S.box(800, 820, 780, 820, 46, 860, 'mid', false);
  s += coilSlab(K, C, S, [30, 770, 60], [1, 0, 0], [0, 0, 1], [0, 1, 0], 740, 760, 30, { lit: lit('coil'), frost, dirt, ice, id: 3 });
  s += coilSlab(K, C, S, [770, 30, 60], [0, 1, 0], [0, 0, 1], [1, 0, 0], 740, 760, 30, { lit: lit('coil'), frost, dirt, ice, id: 4 });
  // copper headers and return bends at the coil's front edge
  s += pipe(K, [[770, 30, 120], [770, 30, 780]], { w: 7, lit: lit('coil') });
  for (let z = 100; z < 800; z += 46) s += S.tube([770, 22, z], [800, 22, z], 6, 'hi', false, { n: 8 });
  // accumulator (suction side), standing behind the compressor
  { const AL = lit('accum'); s += S.tube([500, 580, 46], [500, 580, 400], 62, 'mid', AL, { n: 32 }) + cone(K, C, [500, 580, 400], [500, 580, 432], 62, 26, 'mid', { n: 32, solid: AL ? PAL.lit : undefined }); }
  // compressor on rubber feet: shell, dome, terminal cover, suction stub on the side, discharge out of the top
  { const CL = lit('comp'), c = [250, 330], jig = run * 1.4 * Math.sin(t * 70);
    for (const a of [30, 150, 270]) s += S.tube([c[0] + 105 * Math.cos(a * deg), c[1] + 105 * Math.sin(a * deg), 46], [c[0] + 105 * Math.cos(a * deg), c[1] + 105 * Math.sin(a * deg), 70], 20, 'lo', false, { n: 10 });
    s += S.box(130, 370, 210, 450, 66, 76, 'lo', false);
    s += S.tube([c[0] + jig, c[1], 76], [c[0] + jig, c[1], 470], 120, 'mid', CL, { n: 44 });
    s += cone(K, C, [c[0] + jig, c[1], 470], [c[0] + jig, c[1], 530], 120, 46, 'mid', { n: 44, solid: CL ? PAL.lit : undefined });
    for (const z of [180, 300, 420]) s += K.line(ringAt([c[0] + jig, c[1], z], [0, 0, 1], 120.5, 48).filter(p => dot(sub(p, [c[0], c[1], z]), C.d) > 0), ST('lo', 0.7, 0.6));
    s += S.box(110 + jig, 134 + jig, 280, 380, 300, 390, 'hi', lit('terminal'));
    s += faceText(K, (u, v) => [u, 330 - 151 * Math.sin(34 * deg), v], 0, 0, 1, '', {});
    if (run > 0.01) for (let k = 0; k < 3; k++) { const ph = (t * 1.8 + k / 3) % 1; s += K.line(ringAt([c[0], c[1], 280], [0, 0, 1], 140 + 70 * ph, 48).filter(p => dot(sub(p, [c[0], c[1], 280]), C.d) > 0), `stroke="${PAL.line}" stroke-opacity="${f(0.55 * run * (1 - ph))}" stroke-width="1.3" vector-effect="non-scaling-stroke"`); } }
  // pipework: accumulator to compressor suction, discharge to the reversing valve, valve to coil / accumulator / line set
  const RV = [440, 300, 610], hotC = HOT, gasIn = heat > 0.5 ? HOT : COLD;
  s += pipe(K, [[500, 580, 432], [500, 580, 470], [420, 470, 470], [372, 380, 260], [366, 340, 250]], { w: 7, flow: fl, t, col: COLD, speed: 60 });
  s += pipe(K, [[250, 330, 530], [250, 330, 600], [330, 300, 610], [380, 300, 610]], { w: 6, flow: fl, t, col: hotC, speed: 70, lit: lit('discharge') });
  s += pipe(K, [[480, 300, 610], [560, 300, 610], [700, 260, 700], [770, 200, 760]], { w: 7, flow: fl, t, col: heat > 0.5 ? COLD : HOT, speed: 60 * (heat > 0.5 ? -1 : 1) });
  s += pipe(K, [[440, 300, 588], [460, 420, 560], [500, 580, 470]], { w: 6, flow: fl, t, col: COLD, speed: 60 });
  s += pipe(K, [[420, 300, 588], [300, 200, 520], [120, 140, 300], [0, 140, 260], [-120, 140, 250]], { w: 7, ins: true, flow: fl, t, col: gasIn, speed: 60 * (heat > 0.5 ? 1 : -1), lit: lit('lineset') });
  s += pipe(K, [[770, 60, 140], [600, 60, 130], [200, 90, 150], [0, 90, 170], [-120, 90, 170]], { w: 4.5, flow: fl, t, col: LIQ, speed: 50 * (heat > 0.5 ? -1 : 1), lit: lit('lineset') });
  // reversing valve: a brass barrel with the pilot solenoid; its slide shifts with heat
  { const VL = lit('valve');
    s += S.tube([380, 300, 610], [500, 300, 610], 24, 'hi', VL, { n: 28 });
    for (const x of [380, 500]) s += S.tube([x, 300, 610], [x + (x < 400 ? -8 : 8), 300, 610], 18, 'mid', VL, { n: 20 });
    s += S.box(420, 470, 286, 316, 636, 672, 'mid', lit('solenoid'));
    s += K.line([[420 + 50 * heat, 274, 610], [440 + 50 * heat, 274, 610]], ST(VL ? 'lit' : 'hi', 3)); }
  // service valves where the line set leaves
  for (const [y, z] of [[140, 250], [90, 170]]) s += S.box(-30, 10, y - 22, y + 22, z - 22, z + 22, 'hi', lit('svc')) + S.tube([-10, y, z + 22], [-10, y, z + 40], 9, 'mid', false, { n: 10 });
  // fan motor hanging from the top guard, the blades, the guard rings and the top panel frame
  { const ML = lit('motor'); s += S.tube([440, 460, 700], [440, 460, 800], 72, 'mid', ML, { n: 36 });
    for (const a of [0, 120, 240]) { const p = [440 + 76 * Math.cos(a * deg), 460 + 76 * Math.sin(a * deg)]; s += K.line([[p[0], p[1], 740], [440 + 300 * Math.cos(a * deg), 460 + 300 * Math.sin(a * deg), 858]], ST('mid', 2.2)); }
    s += S.tube([440, 460, 800], [440, 460, 820], 12, 'hi', false, { n: 10 }); }
  s += fan(K, C, [440, 460, 820], [0, 0, 1], 300, spin, { n: 3, lit: lit('fan'), w: 0.45 });
  // top panel: four bars round the guard (front and left bars thin so the inside shows)
  s += S.box(0, 820, 780, 820, 846, 872, 'mid', false) + S.box(780, 820, 0, 820, 846, 872, 'mid', false);
  for (const r of [120, 200, 280, 320]) s += K.line(ringAt([440, 460, 872], [0, 0, 1], r, 64), ST('hi', r === 320 ? 1.8 : 0.9, r === 320 ? 1 : 0.7));
  for (let k = 0; k < 12; k++) { const a = k * 30 * deg; s += K.line([[440 + 120 * Math.cos(a), 460 + 120 * Math.sin(a), 872], [440 + 320 * Math.cos(a), 460 + 320 * Math.sin(a), 872]], ST('hi', 0.8, 0.7)); }
  s += S.box(0, 820, 0, 18, 846, 872, 'mid', false) + S.box(0, 18, 0, 820, 846, 872, 'mid', false);
  // control box on the front right: open box with the contactor and the run capacitor
  { const BL = lit('box'); s += S.box(600, 760, 60, 150, 520, 780, 'mid', BL);
    const CN = lit('contactor'); s += S.box(612, 676, 30, 60, 680, 760, 'hi', CN);
    for (const z of [700, 724, 748]) for (const x of [626, 660]) s += dotAt(K, [x, 29, z], 2.2, CN ? PAL.ground : PAL.line);
    const CP = lit('cap'), cc = [716, 30], b = bulge;
    s += S.tube([cc[0], cc[1], 560], [cc[0], cc[1], 700], 34, 'mid', CP, { n: 32 });
    s += cone(K, C, [cc[0], cc[1], 700], [cc[0], cc[1], 702 + 34 * b], 34, 8 + 14 * (1 - b), 'hi', { n: 32, solid: CP ? PAL.lit : undefined });
    for (const a of [-1, 0, 1]) s += dotAt(K, [cc[0] + 14 * a, cc[1] - 8, 703 + 30 * b], 2.6, CP ? PAL.ground : PAL.line);
    s += K.line([[cc[0], cc[1], 702 + 30 * b], [cc[0] - 20, cc[1] - 30, 740], [646, 40, 760]], ST(CP ? 'lit' : 'mid', 1.4));
    s += K.line([[cc[0] + 14, cc[1], 702 + 30 * b], [300, 260, 380], [134, 330, 345]], ST('lo', 1.2, 0.8)); }
  // front-left corner post closes the cabinet
  s += S.box(0, 24, 0, 24, 46, 846, 'mid', false);
  for (const z of [120, 320, 520, 720]) s += dotAt(K, [-0.5, 12, z], 2.2, PAL.ground, ST('hi', 0.9));
  s += plate(K, (u, v) => [u, 59.5, v], 690, 540, 60, 40, false);
  // air: drawn in through the coils, blown up out of the top (hot in cooling, cold in heating)
  if (air > 0.01) { const col = heat > 0.5 ? COLD : HOT;
    for (let k = 0; k < 4; k++) { const z = 200 + k * 160; s += S.flow([[1000, 200 + 150 * k, z], [800, 200 + 150 * k, z], [560, 420, z + 80]], col === HOT ? PAL.line : PAL.dim, t, 3, air * 0.7, 60); }
    for (let k = 0; k < 5; k++) { const a = k * 72 * deg + 0.4; s += S.flow([[440 + 150 * Math.cos(a), 460 + 150 * Math.sin(a), 880], [440 + 190 * Math.cos(a), 460 + 190 * Math.sin(a), 1150]], col, t, 4, air, 70); } }
  if (steam > 0.01) for (let k = 0; k < 10; k++) { const ph = (t * 0.35 + hash(k * 3.3)) % 1, x = 200 + 500 * hash(k), y = 300 + 400 * hash(k * 1.7);
    s += puff(K, [x, y, 880 + ph * 420], 30 + 70 * ph, steam * 0.55 * Math.sin(Math.PI * ph)); }
  return s;
}

// ==== A: the indoor air handler, front panel off =====================================================================
// Cabinet x 0..560, y 0..560, z 0..1500. Filter at the bottom (z 40..70), blower wheel (axis along y) at z 420,
// drain pan z 770..810, A-coil z 820..1260, supply plenum on top. Drain line out the right side to a P-trap.
const CAM_A = camera(-32, 22), KA = kit(CAM_A);
const AP = { filter: [280, 20, 56], blower: [280, 120, 420], motor: [280, 300, 420], coil: [160, 60, 1040], apex: [280, 60, 1260], pan: [280, 40, 790],
  drain: [640, 100, 700], trap: [700, 100, 420], txv: [40, 70, 900], supply: [280, 280, 1560], ret: [280, 280, -40] };
function viewA(t, o = {}) {
  const K = KA, C = CAM_A, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const air = clamp(o.air === undefined ? 1 : o.air), spin = o.spin || 0, dirt = clamp(o.dirt || 0), ice = clamp(o.ice || 0), frost = clamp(o.frost || 0);
  const clog = clamp(o.clog || 0), leak = clamp(o.leak || 0), heat = clamp(o.heat || 0), water = clamp(o.water === undefined ? 0.2 : o.water), fl = clamp(o.flow || 0);
  let s = '';
  // return plenum below, cabinet back and right walls, floor
  s += S.box(0, 560, 0, 560, -160, 0, 'lo', false);
  s += S.box(0, 560, 540, 560, 0, 1500, 'lo', false) + S.box(540, 560, 0, 560, 0, 1500, 'lo', false);
  for (let z = 120; z < 1500; z += 120) s += K.line([[539.5, 0, z], [539.5, 540, z]], ST('lo', 0.6, 0.4));
  // drain line out of the right wall to a trap (behind the wall in depth, so first)
  { const DL = lit('drain'); const P = [[560, 100, 786], [640, 100, 786], [640, 100, 470], [640, 100, 400], [700, 100, 380], [760, 100, 400], [760, 100, 470], [800, 100, 470], [900, 100, 470]];
    s += cable(K, P, 9, DL ? PAL.lit : mix(PAL.ground, PAL.line, 0.55), { edge: DL ? PAL.ground : PAL.line, flow: (1 - clog) * 0.6 * water, t, speed: 40, fcol: PAL.dim });
    if (clog > 0.01) { const q = K.P([700, 100, 392]); s += `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(14 + 22 * clog)}" ry="${f(10 + 14 * clog)}" fill="${DARK}" stroke="${PAL.lit}" stroke-width="1.4" stroke-opacity="${f(clog)}" vector-effect="non-scaling-stroke"/>`;
      for (let k = 0; k < 7; k++) s += dotAt(K, [690 + 22 * hash(k), 100, 384 + 18 * hash(k * 2)], 2 + 2 * hash(k * 5), PAL.dim, `fill-opacity="${f(clog)}"`); } }
  // blower: scroll housing back plate, wheel turning, motor inside, outlet up
  { const BL = lit('blower'), M = ([u, v], w) => [u, w, v];
    const scroll = range(0, 1.75 * Math.PI, 40).map(a => [280 + (150 + 50 * a / 5.5) * Math.cos(a + 1.6), 420 + (150 + 50 * a / 5.5) * Math.sin(a + 1.6)]).concat([[460, 640], [330, 640]]);
    s += S.ext(scroll, M, 500, 520, 'lo', false);
    const WL = lit('wheel');
    s += S.tube([280, 480, 420], [280, 110, 420], 150, 'mid', WL, { n: 48 });
    for (let k = 0; k < 36; k++) { const a = (spin + k * 10) * deg, c = Math.cos(a), sn = Math.sin(a);
      const p0 = [280 + 150 * c, 110, 420 + 150 * sn]; if (dot([c, 0, sn], C.d) < -0.1) continue;
      s += K.line([p0, [280 + 150 * c, 480, 420 + 150 * sn]], ST(WL ? 'lit' : 'lo', 0.9, 0.8)); }
    s += K.poly(ringAt([280, 110, 420], [0, 1, 0], 110, 40), DARK, ST('mid', 1.2));
    s += S.tube([280, 120, 420], [280, 330, 420], 70, 'hi', lit('motor'), { n: 32 });
    for (let k = 0; k < 3; k++) { const a = (k * 120 + 30) * deg; s += K.line([[280 + 72 * Math.cos(a), 120, 420 + 72 * Math.sin(a)], [280 + 140 * Math.cos(a), 112, 420 + 140 * Math.sin(a)]], ST('hi', 2.2)); }
    // the scroll's side band edge on the near side
    s += K.line(scroll.map(([u, v]) => [u, 100, v]), ST(BL ? 'lit' : 'mid', 2.2)); }
  // drain pan and the water in it
  { const PL = lit('pan'); s += S.box(20, 540, 30, 530, 770, 812, 'mid', PL);
    const wz = 772 + 38 * clamp(water + 0.8 * leak); s += K.poly([[30, 40, wz], [530, 40, wz], [530, 520, wz], [30, 520, wz]], PAL.dim, `fill-opacity="${f(0.35 + 0.3 * water)}" ${ST('lo', 0.8)}`); }
  // A-coil: two finned slabs leaning together, end plate at the back; frost or ice on it
  { const CL = lit('coil'), a = Math.atan2(440, 240), U1 = [Math.cos(a), 0, Math.sin(a)], U2 = [-Math.cos(a), 0, Math.sin(a)], L = Math.hypot(240, 440) - 30;
    s += K.poly([[40, 520, 820], [520, 520, 820], [280, 520, 1260]], fillFor('lo', 0.6), ST('mid', 1.2));
    s += coilSlab(K, C, S, [470, 60, 820], U2, [0, 1, 0], [Math.sin(a), 0, -Math.cos(a)].map(x => -x), L, 460, 46, { lit: CL, frost, ice, finDir: 'v', pitch: 12, id: 5 });
    s += coilSlab(K, C, S, [40, 60, 820], U1, [0, 1, 0], [Math.sin(a), 0, -Math.cos(a)], L, 460, 46, { lit: CL, frost, ice, finDir: 'v', pitch: 12, id: 6 });
    for (let k = 0; k < 9; k++) s += S.tube(add([40, 50, 820], scl(U1, 30 + k * 50)), add([40, 60, 820], scl(U1, 30 + k * 50)), 6, 'hi', false, { n: 8 }); }
  // TXV and distributor at the coil inlet, lines leaving through the left side
  { const VL = lit('txv'); s += pipe(K, [[-200, 70, 960], [-40, 70, 960], [30, 70, 960], [30, 70, 920]], { w: 4.5, flow: fl, t, col: LIQ, speed: 50, lit: lit('liquid') });
    s += S.box(14, 50, 52, 88, 880, 920, 'hi', VL) + S.tube([32, 70, 920], [32, 70, 940], 22, 'mid', VL, { n: 20 });
    for (let k = 0; k < 5; k++) s += K.line([[32, 70, 880], [40 + 40 * k, 52, 850 + 70 * k]], ST(VL ? 'lit' : 'mid', 1.1));
    s += pipe(K, [[280, 40, 1200], [280, 30, 1300], [100, 30, 1340], [-200, 30, 1340]], { w: 7, ins: true, flow: fl, t, col: heat > 0.5 ? HOT : COLD, speed: -60, lit: lit('suction') }); }
  // filter at the bottom: frame and pleats, dirt builds on it
  { const FL = lit('filter'); s += S.box(10, 550, 10, 550, 40, 72, 'hi', FL);
    for (let x = 30; x < 540; x += 20) s += K.line([[x, 10, 72.5], [x, 550, 72.5]], ST(FL ? 'lit' : 'lo', 0.8, 0.8));
    if (dirt > 0.01) { s += K.poly([[10, 10, 73], [550, 10, 73], [550, 550, 73], [10, 550, 73]], DARK, `fill-opacity="${f(0.75 * dirt)}"`);
      for (let k = 0; k < 60; k++) s += dotAt(K, [20 + 520 * hash(k), 20 + 520 * hash(k * 1.9), 73], 1.5 + 2 * hash(k * 3), mix(PAL.ground, PAL.dim, 0.5), `fill-opacity="${f(dirt)}"`); }
    s += plate(K, (u, v) => [u, 9.5, v], 380, 46, 120, 20, FL); }
  // supply plenum on top
  s += S.box(40, 520, 40, 520, 1500, 1640, 'mid', lit('supply'));
  // front frame: corner posts and rails the front panel screws onto, with their screw holes
  s += S.box(520, 560, -6, 24, 0, 1500, 'mid', lit('frame')) + S.box(0, 560, -6, 24, 1460, 1500, 'mid', false);
  for (const z of [80, 400, 760, 1100, 1440]) s += dotAt(K, [540, -6.5, z], 2.4, PAL.ground, ST('hi', 0.9));
  for (const x of [60, 280, 500]) for (const z of [1480]) s += dotAt(K, [x, -6.5, z], 2.4, PAL.ground, ST('hi', 0.9));
  s += plate(K, (u, v) => [u, -6.5, v], 120, 1340, 160, 70, false);
  // air up through the filter, wheel, coil and out
  if (air > 0.01) { const col = heat > 0.5 ? HOT : COLD;
    for (let k = 0; k < 4; k++) { const x = 100 + 120 * k; s += S.flow([[x, 200, -140], [x, 200, 60], [x, 200, 200]], PAL.line, t, 3, air * 0.7 * (1 - 0.7 * dirt), 60);
      s += S.flow([[x, 160, 860], [x, 160, 1180], [x, 160, 1460], [x, 160, 1720]], col, t, 3.5, air * (1 - 0.6 * Math.max(dirt, ice)), 60); } }
  if (leak > 0.01) for (let k = 0; k < 6; k++) { const ph = (t * 0.8 + k / 6) % 1, x = 60 + 80 * k; s += drop(K, [x, 26, 770 - ph * 760], 5, PAL.dim).replace('<path', `<path opacity="${f(leak * (1 - 0.6 * ph))}"`); }
  return s;
}

// ==== F: the fridge cut in half ======================================================================================
// Cut plane x = 360 (we look at the cut face and into the far half, x 360..720). Depth y 0..700 (doors y -60..0),
// height z 0..1760. Freezer y 20..560, z 1240..1700; fresh food y 20..620, z 220..1160; evaporator behind the
// freezer's rear panel (y 570..640); duct down the back wall to the damper; machine compartment y 380..700, z 60..300.
const CAM_F = camera(-58, 18), KF = kit(CAM_F);
const FP = { evap: [500, 600, 1420], fan: [500, 600, 1630], heater: [500, 600, 1275], damper: [500, 612, 1100], comp: [560, 470, 160], cond: [430, 620, 160],
  cfan: [480, 625, 170], freezer: [500, 280, 1460], fresh: [500, 300, 700], seal: [360, -10, 1000], panel: [360, 565, 1450], machine: [500, 560, 160] };
function viewF(t, o = {}) {
  const K = KF, C = CAM_F, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const spin = o.spin || 0, cspin = o.cspin === undefined ? 1.4 * spin : o.cspin, frost = clamp(o.frost || 0), heat = clamp(o.defrost || 0), damper = clamp(o.damper === undefined ? 0.7 : o.damper);
  const dirt = clamp(o.dirt || 0), air = clamp(o.air === undefined ? 1 : o.air), run = clamp(o.run || 0), fl = clamp(o.flow || 0), ghost = o.ghost === undefined ? 1 : o.ghost;
  const X0 = 360, X1 = 720, IN = 670;
  let s = '';
  // far side wall's inner face, back walls' inner faces, cavity floors (drawn first: farthest)
  s += K.poly([[IN, 20, 1240], [IN, 560, 1240], [IN, 560, 1700], [IN, 20, 1700]], fillFor('lo', 0.75), ST('lo', 1));
  s += K.poly([[IN, 20, 220], [IN, 380, 220], [IN, 380, 340], [IN, 620, 340], [IN, 620, 1160], [IN, 20, 1160]], fillFor('lo', 0.8), ST('lo', 1));
  s += K.poly([[X0, 620, 340], [IN, 620, 340], [IN, 620, 1160], [X0, 620, 1160]], fillFor('lo', 0.55), ST('lo', 1));
  s += K.poly([[X0, 640, 1240], [IN, 640, 1240], [IN, 640, 1700], [X0, 640, 1700]], fillFor('lo', 0.5), ST('lo', 1));
  s += K.poly([[X0, 20, 1240], [IN, 20, 1240], [IN, 560, 1240], [X0, 560, 1240]], fillFor('lo', 0.9), ST('lo', 1));
  s += K.poly([[X0, 20, 220], [IN, 20, 220], [IN, 380, 220], [X0, 380, 220]], fillFor('lo', 0.9), ST('lo', 1));
  s += K.poly([[X0, 380, 340], [IN, 380, 340], [IN, 620, 340], [X0, 620, 340]], fillFor('lo', 0.9), ST('lo', 1));
  s += K.poly([[X0, 380, 220], [IN, 380, 220], [IN, 380, 340], [X0, 380, 340]], fillFor('lo', 0.6), ST('lo', 1));
  // machine compartment: compressor, condenser coil and its fan on the base pan
  { s += K.poly([[X0, 380, 60], [IN, 380, 60], [IN, 700, 60], [X0, 700, 60]], fillFor('lo', 0.85), ST('lo', 1));
    s += S.tube([560, 625, 170], [600, 625, 170], 24, 'hi', false, { n: 16 }) + fan(K, C, [545, 625, 170], [1, 0, 0], 70, cspin, { n: 4, lit: lit('cfan') });
    s += coilSlab(K, C, S, [420, 560, 70], [0, 1, 0], [0, 0, 1], [1, 0, 0], 130, 200, 60, { lit: lit('cond'), dirt, pitch: 8, finDir: 'u', id: 7 });
    const CL = lit('comp'), jig = run * 1.2 * Math.sin(t * 70);
    s += S.tube([560 + jig, 470, 66], [560 + jig, 470, 220], 70, 'mid', CL, { n: 32 }) + cone(K, C, [560 + jig, 470, 220], [560 + jig, 470, 258], 70, 28, 'mid', { n: 32, solid: CL ? PAL.lit : undefined });
    s += S.box(482, 492, 430, 510, 130, 190, 'hi', false);

    if (run > 0.01) for (let k = 0; k < 3; k++) { const ph = (t * 1.8 + k / 3) % 1; s += K.line(ringAt([560, 470, 160], [0, 0, 1], 84 + 46 * ph, 40).filter(p => dot(sub(p, [560, 470, 160]), C.d) > 0), `stroke="${PAL.line}" stroke-opacity="${f(0.55 * run * (1 - ph))}" stroke-width="1.2" vector-effect="non-scaling-stroke"`); }
    if (fl > 0.01) s += pipe(K, [[560, 470, 258], [600, 640, 300], [600, 690, 900], [600, 690, 1260], [560, 640, 1290]], { w: 4, flow: fl, t, col: COLD, speed: -50 }); }
  // evaporator behind the freezer panel: coil, defrost heater under it, fan at the top
  { const EL = lit('evap');
    s += coilSlab(K, C, S, [390, 575, 1300], [1, 0, 0], [0, 0, 1], [0, 1, 0], 260, 260, 55, { lit: EL, frost, pitch: 8, id: 8 });
    const HL = lit('heater') || heat > 0.4, hp = [[390, 590, 1282], [650, 590, 1282], [650, 620, 1282], [390, 620, 1282]];
    s += cable(K, hp, 6, HL ? PAL.lit : mix(PAL.ground, PAL.line, 0.5), { edge: HL ? mix(PAL.lit, '#ffffff', 0.4) : PAL.line });
    if (heat > 0.01) { const q = K.P([520, 600, 1290]); s += `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(150)}" ry="${f(40)}" fill="url(#flameG)" fill-opacity="${f(0.55 * heat)}"/>`;
      for (let k = 0; k < 5; k++) { const ph = (t * 1.2 + k / 5) % 1; s += drop(K, [420 + 55 * k, 575, 1296 - ph * 40], 3.5, PAL.dim).replace('<path', `<path opacity="${f(heat * (1 - ph))}"`); } }
    s += S.tube([500, 640, 1630], [500, 612, 1630], 34, 'mid', false, { n: 24 });
    s += fan(K, C, [500, 600, 1630], [0, 1, 0], 62, spin, { n: 5, lit: lit('fan') }); }
  // freezer rear panel: phantom outline so the evaporator behind it shows; grille slots at the top
  s += K.poly([[X0, 566, 1240], [IN, 566, 1240], [IN, 566, 1700], [X0, 566, 1700]], 'none', `stroke="${lit('panel') ? PAL.lit : PAL.line}" stroke-opacity="${f(0.75 * ghost)}" stroke-width="${lit('panel') ? 2.4 : 1.3}" stroke-dasharray="10 7" vector-effect="non-scaling-stroke"`);
  for (let k = 0; k < 6; k++) s += K.line([[400 + 45 * k, 566, 1600], [430 + 45 * k, 566, 1600]], ST('mid', 2, ghost));
  // damper: a flap at the duct outlet into the fresh food section
  { const DL = lit('damper'), a = damper * 70 * deg, hz = 1120;
    s += S.box(X0, IN, 600, 620, 1060, 1140, 'lo', false);
    s += S.ext([[0, 0], [220, 0], [220, 70], [0, 70]], ([u, v], w) => [400 + u, 600 - v * Math.sin(a) - w * Math.cos(a), hz - v * Math.cos(a) + w * Math.sin(a)], 0, 6, 'hi', DL); }
  // shelves and food
  { const shelf = z => S.box(X0, IN, 30, 600, z, z + 10, 'hi', false);
    s += shelf(560) + shelf(860);
    s += S.box(X0, IN, 30, 300, 230, 350, 'mid', lit('crisper'));
    s += S.box(420, 520, 120, 260, 570, 700, 'mid', false) + S.tube([600, 200, 870], [600, 200, 1080], 34, 'hi', false, { n: 20 }) + S.tube([600, 200, 1080], [600, 200, 1120], 14, 'mid', false, { n: 10 });
    s += S.box(420, 600, 300, 480, 870, 950, 'mid', false) + S.tube([560, 420, 570], [560, 420, 660], 60, 'mid', false, { n: 28 });
    s += S.box(X0, IN, 30, 540, 1440, 1450, 'hi', false);
    s += S.box(400, 560, 80, 300, 1250, 1360, 'mid', false) + S.box(420, 620, 320, 520, 1250, 1320, 'hi', false) + S.box(440, 600, 120, 360, 1450, 1520, 'mid', false); }
  // cold air: out of the fan, over the freezer, down the duct, through the damper, back along the floor
  if (air > 0.01) { const op = air * 0.95;
    s += S.flow([[500, 560, 1640], [500, 400, 1670], [500, 120, 1650], [500, 80, 1560]], COLD, t, 3.5, op, 60);
    s += S.flow([[500, 80, 1280], [500, 300, 1258], [500, 540, 1258], [500, 590, 1300]], COLD, t, 3, op, 60);
    s += S.flow([[460, 630, 1240], [460, 630, 1140], [460, 560, 1080], [460, 300, 1050], [460, 120, 900]], COLD, t, 3, op * damper, 60); }
  // the far halves of the doors and the top close the cabinet: the inside shows only through the cut
  s += S.box(X0, X1, -60, 0, 1220, 1760, 'mid', lit('door')) + S.box(X0, X1, -60, 0, 60, 1210, 'mid', lit('door')) + S.box(X0, X1, 0, 700, 1700, 1760, 'mid', false);
  s += S.box(X0 + 30, X0 + 60, -92, -60, 1300, 1520, 'hi', false) + S.box(X0 + 30, X0 + 60, -92, -60, 900, 1150, 'hi', false);
  for (const z of [1300, 1520, 900, 1150]) s += S.box(X0 + 30, X0 + 60, -66, -60, z - 10, z, 'lo', false);
  // the cut face: insulation (hatched) between the outer shell and the liners; doors closed in section
  { const Q = a => a.map(([y, z]) => [X0, y, z]), cut = a => K.cut(Q(a), lit('walls') ? 'lit' : 'hi', 1.5);
    s += cut([[-60, 1220], [0, 1220], [0, 1760], [-60, 1760]]) + cut([[-60, 60], [0, 60], [0, 1210], [-60, 1210]]);             // doors
    s += cut([[0, 1700], [700, 1700], [700, 1760], [0, 1760]]);                                                                    // top
    s += cut([[0, 1160], [620, 1160], [620, 1240], [0, 1240]]);                                                                    // divider
    s += cut([[640, 340], [700, 340], [700, 1700], [640, 1700]]) + cut([[620, 340], [640, 340], [640, 1060], [620, 1060]]);        // back wall
    s += cut([[0, 60], [380, 60], [380, 300], [700, 300], [700, 340], [380, 340], [380, 220], [0, 220]]);                           // bottom
    s += cut([[0, 220], [20, 220], [20, 1160], [0, 1160]]) + cut([[0, 1240], [20, 1240], [20, 1700], [0, 1700]]);                  // front liners
    // door gaskets: magnetic seals pressed between door and cabinet
    for (const [z0, z1] of [[1236, 1710], [76, 1150]]) for (const z of [z0, z1]) { const q = K.P([X0, -8, z]); s += `<rect x="${f(q[0] - 7)}" y="${f(q[1] - 7)}" width="14" height="14" rx="3" fill="${lit('seal') ? PAL.lit : fillFor('hi', 0.6)}" ${lit('seal') ? LITS : ST('hi', 1.1)}/>`; }
    // feet
    s += S.box(X0, X0 + 60, 20, 80, 0, 60, 'lo', false) + S.box(X0, X0 + 60, 600, 660, 0, 60, 'lo', false); }
  return s;
}

// ==== H: the house ===================================================================================================
// House x 0..3000, y 0..2200, z 0..2500, front (y = 0) and left (x = 0) walls cut away; air handler in a closet at
// the back right, ducts along the ceiling, thermostat on the inner wall, breaker panel, fridge in the kitchen at the
// back left, outdoor unit outside on the right at x 3300..3900.
const CAM_H = camera(-30, 30), KH = kit(CAM_H);
const HP = { handler: [2550, 1800, 800], out: [2600, -1000, 400], stat: [1795, 900, 1450], panel: [2995, 400, 1300], fridge: [500, 1850, 900], duct: [1500, 1900, 2350],
  house: [1500, 1100, 1200], lineset: [3150, 1700, 600], vent1: [700, 1000, 2440], vent2: [2300, 800, 2440] };
function viewH(t, o = {}) {
  const K = KH, C = CAM_H, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const air = clamp(o.air === undefined ? 1 : o.air), heat = clamp(o.heat || 0), snow = clamp(o.snow || 0), spin = o.spin || 0, frost = clamp(o.frost || 0), fl = clamp(o.flow || 0);
  let s = '';
  s += S.box(-400, 4300, -400, 2600, -80, 0, 'lo', false);
  if (snow > 0.01) s += K.poly([[-400, -400, 1], [4300, -400, 1], [4300, 2600, 1], [-400, 2600, 1]], ICE, `fill-opacity="${f(0.35 * snow)}"`);
  // floor, back wall (y 2200), right wall (x 3000), interior wall at x 1800 (with a doorway), closet walls
  s += S.box(0, 3000, 0, 2200, 0, 30, 'mid', false);
  for (let x = 200; x < 3000; x += 200) s += K.line([[x, 0, 30.5], [x, 2200, 30.5]], ST('lo', 0.5, 0.4));
  s += S.box(0, 3000, 2160, 2200, 30, 2500, 'lo', false) + S.box(2960, 3000, 0, 2200, 30, 2500, 'lo', lit('rwall'));
  // breaker panel on the right wall's inner face
  { const PL = lit('panel'); s += S.box(2900, 2960, 300, 560, 1000, 1600, 'mid', PL); for (let k = 0; k < 8; k++) s += S.box(2895, 2900, 340 + (k % 2) * 110, 420 + (k % 2) * 110, 1100 + Math.floor(k / 2) * 100, 1160 + Math.floor(k / 2) * 100, 'hi', false); }
  // closet with the air handler (back right), its supply trunk along the ceiling and the return grille
  { const HL = lit('handler');
    s += S.box(2300, 2800, 1650, 2150, 30, 300, 'lo', false) + S.box(2300, 2800, 1650, 2150, 300, 1700, 'mid', HL);
    for (let z = 400; z < 1650; z += 60) s += K.line([[2299.5, 1700, z], [2299.5, 2100, z]], ST(HL ? 'lit' : 'lo', 0.6, 0.6));
    s += S.box(2420, 2680, 1770, 2030, 1700, 2340, 'mid', false);
    const DL = lit('duct'); s += S.box(400, 2680, 1800, 2000, 2340, 2470, 'mid', DL);
    for (const [x, y] of [[700, 1000], [2300, 800]]) { s += S.box(x - 120, x + 120, y, 1800, 2380, 2460, 'mid', DL); s += K.poly([[x - 110, y, 2379], [x + 110, y, 2379], [x + 110, y + 220, 2379], [x - 110, y + 220, 2379]], DARK, ST('hi', 1)); }
    s += S.box(2300, 2340, 1700, 2100, 60, 300, 'hi', false); }
  // line set from the outdoor unit through the wall to the handler
  s += pipe(K, [[2600, -700, 300], [2700, -300, 300], [2930, 0, 300], [2930, 1500, 300], [2900, 1800, 900], [2800, 1800, 900]], { w: 10, ins: true, flow: fl, t, col: heat > 0.5 ? HOT : COLD, speed: 60, lit: lit('lineset') });
  // fridge in the kitchen
  { const FL = lit('fridge'); s += S.box(300, 900, 1500, 2150, 30, 1800, 'mid', FL); s += K.line([[299.5, 1500, 1250], [299.5, 2150, 1250]], ST(FL ? 'lit' : 'hi', 1.4)); s += S.box(290, 300, 1560, 1590, 1350, 1600, 'hi', false) + S.box(290, 300, 1560, 1590, 900, 1150, 'hi', false);
    s += S.box(900, 1700, 1600, 2150, 30, 900, 'lo', false); }
  // interior wall at x 1800 with a doorway, thermostat on its face
  s += S.box(1800, 1840, 0, 1000, 30, 2500, 'lo', false) + S.box(1800, 1840, 1000, 1900, 2100, 2500, 'lo', false) + S.box(1800, 1840, 1900, 2160, 30, 2500, 'lo', false);
  { const TL = lit('stat'); s += S.box(1770, 1800, 830, 970, 1380, 1520, 'hi', TL); s += K.poly([[1769, 850, 1420], [1769, 950, 1420], [1769, 950, 1490], [1769, 850, 1490]], TL ? PAL.ground : DARK, ST('mid', 0.8)); }
  // supply air out of the vents, warm or cool
  if (air > 0.01) for (const [x, y] of [[700, 1000], [2300, 800]]) for (let k = 0; k < 3; k++) s += S.flow([[x - 60 + 60 * k, y + 110, 2370], [x - 120 + 120 * k, y - 100, 1800], [x - 200 + 200 * k, y - 300, 1300]], heat > 0.5 ? HOT : COLD, t, 3.5, air, 60);
  // cut edges of the front and left walls and the roof section above
  const cut = a => K.cut(a, 'hi', 1.4);
  s += cut([[0, 0, 0], [3000, 0, 0], [3000, 0, 30], [0, 0, 30]].map(p => p));
  s += cut([[0, -40, 2500], [0, 2240, 2500], [0, 2240, 2540], [0, -40, 2540]]) + cut([[0, -40, 30], [0, 0, 30], [0, 0, 2540], [0, -40, 2540]]);
  if (snow > 0.01) s += K.line([[0, 2200, 2545], [0, 0, 2545], [3000, 0, 2545]], `stroke="${ICE}" stroke-opacity="${f(snow)}" stroke-width="6" vector-effect="non-scaling-stroke" stroke-linecap="round"`);
  // outdoor unit outside (behind the right wall in depth? it is at larger x, so draw before the wall's inner things)
  { const UL = lit('out'), x0 = 2300, y0 = -1300;
    s += S.box(x0 - 60, x0 + 660, y0 - 60, y0 + 660, 0, 60, 'lo', false);
    s += S.box(x0, x0 + 600, y0, y0 + 600, 60, 700, 'mid', UL);
    for (let z = 100; z < 680; z += 24) s += K.line([[x0 - 0.5, y0 + 20, z], [x0 - 0.5, y0 + 580, z]], ST(UL ? 'lit' : 'lo', 0.7, 0.7)) + K.line([[x0 + 20, y0 - 0.5, z], [x0 + 580, y0 - 0.5, z]], ST(UL ? 'lit' : 'lo', 0.7, 0.7));
    if (frost > 0.01) s += K.poly([[x0 - 1, y0, 60], [x0 - 1, y0 + 600, 60], [x0 - 1, y0 + 600, 700], [x0 - 1, y0, 700]], ICE, `fill-opacity="${f(0.7 * frost)}"`) + K.poly([[x0, y0 - 1, 60], [x0 + 600, y0 - 1, 60], [x0 + 600, y0 - 1, 700], [x0, y0 - 1, 700]], ICE, `fill-opacity="${f(0.7 * frost)}"`);
    s += K.poly(ringAt([x0 + 300, y0 + 300, 701], [0, 0, 1], 240, 40), DARK, ST('hi', 1.2)) + fan(K, C, [x0 + 300, y0 + 300, 702], [0, 0, 1], 230, spin, { n: 3 });
    if (air > 0.01) for (let k = 0; k < 3; k++) { const a = k * 120 * deg; s += S.flow([[x0 + 300 + 100 * Math.cos(a), y0 + 300 + 100 * Math.sin(a), 720], [x0 + 300 + 140 * Math.cos(a), y0 + 300 + 140 * Math.sin(a), 1200]], heat > 0.5 ? COLD : HOT, t, 4, air, 70); } }
  return s;
}

// ==== T: thermostat and breaker panel close-up =======================================================================
// Wall plane y = 0 (we face it). Thermostat x 0..140, z 0..140 on the left; breaker panel x 340..760, z -260..420 on the right.
const CAM_T = camera(-18, 10), KT = kit(CAM_T);
const TP = { stat: [70, -20, 70], screen: [70, -26, 86], panel: [550, -40, 80], ac: [640, -70, 230], main: [550, -70, 380] };
function viewT(t, o = {}) {
  const K = KT, C = CAM_T, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const trip = clamp(o.trip || 0), mode = o.mode || 'COOL', set = o.set === undefined ? 72 : o.set, now = o.now === undefined ? 78 : o.now, blink = o.blink ? ((t * 2) % 1 < 0.5 ? 1 : 0.25) : 1;
  let s = '';
  s += K.poly([[-200, 0, -360], [900, 0, -360], [900, 0, 520], [-200, 0, 520]], fillFor('lo', 0.35), ST('lo', 1));
  for (let x = -160; x < 900; x += 80) s += K.line([[x, -0.5, -360], [x, -0.5, 520]], ST('lo', 0.5, 0.3));
  // thermostat: base plate, body, screen with mode, set point and room temperature, buttons
  { const TL = lit('stat'); s += S.box(-10, 150, -6, 0, -10, 150, 'lo', false) + S.box(0, 140, -26, -6, 0, 140, 'mid', TL);
    const M = (u, v) => [u, -26.5, v], SL = lit('screen');
    s += K.poly([M(14, 40), M(126, 40), M(126, 126), M(14, 126)], SL ? PAL.lit : DARK, ST(SL ? 'lit' : 'hi', 1.2));
    const fc = SL ? PAL.ground : PAL.line;
    s += faceText(K, M, 70, 108, 14, mode, { fill: fc, anchor: 'middle', w: 800, op: blink });
    s += faceText(K, M, 70, 64, 40, set + '°', { fill: SL ? PAL.ground : PAL.lit, anchor: 'middle', w: 800 });
    s += faceText(K, M, 70, 46, 11, 'ROOM ' + now + '°', { fill: fc, anchor: 'middle', w: 600, op: 0.85 });
    for (const u of [36, 70, 104]) s += K.poly(ringAt([u, -26.5, 20], [0, 1, 0], 7, 16), fillFor('hi', 0.7), ST('hi', 1)); }
  // breaker panel: box, dead front, two columns of breakers, the main at the top, the AC double breaker
  { const PL = lit('panel'); s += S.box(340, 760, -60, 0, -260, 420, 'mid', PL) + S.box(356, 744, -64, -60, -244, 404, 'hi', false);
    const M = (u, v) => [u, -64.5, v];
    s += S.box(470, 630, -84, -64, 340, 400, 'mid', lit('main')) + S.box(520, 580, -100, -84, 360, 380, 'hi', lit('main'));
    for (let r = 0; r < 9; r++) for (const side of [0, 1]) { const x = side ? 570 : 420, z = 290 - r * 56, isAC = side === 1 && (r === 1 || r === 2);
      if (isAC && r === 2) continue;
      const h = isAC ? 108 : 50, z0 = isAC ? z - 56 : z, AL = isAC && lit('ac');
      s += S.box(x, x + 110, -80, -64, z0 - 2, z0 + h - 2, 'mid', AL);
      const pos = isAC ? (trip > 0.5 ? 0.5 : 1) * 1 : 1, hx = x + 20 + 50 * (isAC ? (1 - trip * 0.5) : 1);
      s += S.box(hx - 12, hx + 12, -98, -80, z0 + 6, z0 + h - 10, 'hi', AL);
      if (isAC) s += faceText(K, (u, v) => [u, -80.5, v], x + 24, z0 + h / 2 - 4, 14, 'AC', { fill: AL ? PAL.ground : PAL.line, anchor: 'middle', w: 800 });
      s += K.line([M(x - 40, z0 + 10), M(x - 8, z0 + 10)], ST('lo', 0.8, 0.8)); } }
  return s;
}

const api = { viewL, viewU, viewA, viewF, viewH, viewT, KL, KU, KA, KF, KH, KT, LP, UP, AP, FP, HP, TP, CAM_L, CAM_U, CAM_A, CAM_F, CAM_H, CAM_T };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Cold = api;
})(typeof window !== 'undefined' ? window : globalThis);
