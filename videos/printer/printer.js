// The 3D printer Short: blueprint drawings, millimetres, z up. Browser (window.Printer) or Node.
// Truth model: a bed-slinger FDM printer like a Prusa MK4 / Creality Ender-3: the head moves in X on two rods and a
// belt, the bed moves in Y on its own belt, the whole X gantry rises in Z on two lead screws. 1.75 mm filament, a 0.4 mm
// nozzle at about 210 C, 0.2 mm layers. The print is a small tug boat, 60 x 31 x 48 mm (the size of a 3DBenchy).
//  P  the whole printer (Q is the same drawing, used to crossfade between two shots of it). Options: hp (print height,
//     0..48 mm), park (0 printing, 1 head lifted and parked to the left), th (toolpath distance in mm), lit parts.
//  S  the boat model in the slicer: slice lines (slice 0..1), one layer lifted out (lift) with its toolpath drawn
//     (path 0..1), and a plate of G-code (gcode).
//  H  the hot end cut in half: extruder gears, PTFE tube, heatsink and fan, heat break, heater block with its heater
//     and thermistor, nozzle; the filament melting on its way down, the line coming out on the layers below.
//     Options: feed (filament speed), heat (0..1), air, the filament feed distance fd.
//  L  a corner of the print up close: stacked lines of plastic (0.45 x 0.2 mm), walls and a criss-cross infill, the
//     nozzle laying the top layer. Options: lp (layers done, fractional: the top layer's progress), rise, air.
(function (root) {
const Pl = root.Plane || require('../plane-brakes/plane.js');
const Pr = root.Press || require('../hydraulic-press/press.js');
const St = root.Start || require('../car-wont-start/start.js');
const { kit, camera, ST, PAL, mix, range, clamp, f, deg, fillFor, norm, cross, add, scl, sub, dot, cone, lerp } = Pl.lib;
const { solids } = Pr, { faceText, cable, ringAt, dotAt } = St;
const LITS = `stroke="${PAL.ground}" stroke-width="1.3" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
const DARK = mix(PAL.ground, '#000000', 0.35), HOT = PAL.lit, MELT = mix(PAL.lit, '#ffffff', 0.15);
const FIL = mix(PAL.dim, PAL.line, 0.35);                                   // the filament's colour (cold plastic)
const PRINT = mix(PAL.ground, PAL.dim, 0.42);                               // printed plastic, set
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
let UID = 0;                                                                 // unique ids for clip paths in one page
const pts2 = (K, P) => P.map(p => { const q = K.P(p); return f(q[0]) + ',' + f(q[1]); }).join(' ');
const strokeC = (col, w, op = 1) => `stroke="${col}" stroke-opacity="${f(op)}" stroke-width="${w}" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round" fill="none"`;

// ==== the boat (print coordinates: mm, origin on the bed at the middle of the boat, x to the bow) =====================
const HULL_H = 22, CAB = { x0: -22, x1: 4, y: 11, z0: 22, z1: 40 }, ROOF = { x0: -25, x1: 7, y: 13, z0: 40, z1: 42.5 }, CHIM = { c: [-14, 0], r: 4.5, z0: 42.5, z1: 48 };
const BOAT_H = 48;
// the hull's outline at height z: flat stern with rounded corners, straight sides, a pointed bow; it flares as it rises
function hullOutline(z) {
  const u = clamp(z / HULL_H), L = 48 + 12 * u, W = 20 + 11 * Math.pow(u, 0.6), x0 = -L * 0.45, x1 = L * 0.55, r = 4, hw = W / 2, P = [];
  for (const x of range(x1, 0, 14)) { const q = x / x1; P.push([x, hw * (1 - q * q)]); }                 // bow to midships, +y side
  for (const a of range(90, 180, 6)) P.push([x0 + r + r * Math.cos(a * deg) , hw - r + r * Math.sin(a * deg)]);
  for (const a of range(180, 270, 6)) P.push([x0 + r + r * Math.cos(a * deg), -hw + r + r * Math.sin(a * deg)]);
  for (const x of range(0, x1, 14)) { const q = x / x1; P.push([x, -hw * (1 - q * q)]); }
  // drop repeats
  return P.filter((p, i) => i === 0 || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 1e-6).slice(0, -1);
}
const rectOutline = (x0, x1, y) => [[x1, y], [x0, y], [x0, -y], [x1, -y]];
const circOutline = (c, r, n = 24) => range(0, 360, n).slice(0, n).map(a => [c[0] + r * Math.cos(a * deg), c[1] + r * Math.sin(a * deg)]);
// the layer being printed at height z: its outline (the nozzle traces it)
const layerOutline = z => z < HULL_H ? hullOutline(z) : z < CAB.z1 ? rectOutline(CAB.x0, CAB.x1, CAB.y) : z < ROOF.z1 ? rectOutline(ROOF.x0, ROOF.x1, ROOF.y) : circOutline(CHIM.c, CHIM.r);
const perim = P => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += Math.hypot(b[0] - a[0], b[1] - a[1]); } return s; };
// a point a distance d along a closed outline, and the outline from its start up to d
function along(P, d) { const L = perim(P); d = ((d % L) + L) % L; const out = [P[0]];
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d <= l) { const u = d / l, q = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; out.push(q); return { p: q, done: out }; }
    d -= l; out.push(b); }
  return { p: P[0], done: out }; }
// the outline's edges facing the camera (so slice lines never show through the body)
const facingEdges = (P, C) => { const segs = [], cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length;
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; let n = [b[1] - a[1], -(b[0] - a[0])];
    const m = [(a[0] + b[0]) / 2 - cx, (a[1] + b[1]) / 2 - cy]; if (n[0] * m[0] + n[1] * m[1] < 0) n = [-n[0], -n[1]];
    if (n[0] * C.d[0] + n[1] * C.d[1] > 0) segs.push([a, b]); }
  return segs; };
// criss-cross infill lines clipped to a convex outline (spacing sp, angle +-45 by layer)
function infillLines(P, sp, ang) {
  const c = Math.cos(ang), s = Math.sin(ang), Q = P.map(p => [p[0] * c + p[1] * s, -p[0] * s + p[1] * c]);   // rotate so lines run along u
  const v0 = Math.min(...Q.map(q => q[1])), v1 = Math.max(...Q.map(q => q[1])), out = [];
  for (let v = Math.ceil(v0 / sp) * sp; v < v1; v += sp) { const xs = [];
    for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length]; if ((a[1] - v) * (b[1] - v) < 0) xs.push(a[0] + (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1])); }
    if (xs.length >= 2) { xs.sort((a, b) => a - b); const back = (u, w) => [u * c - w * s, u * s + w * c]; out.push([back(xs[0], v), back(xs[xs.length - 1], v)]); } }
  return out; }
const shrink = (P, k) => { const cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length; return P.map(p => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]); };

// the boat printed up to height hp, drawn at origin o (world) with scale k; band: height of the visible layer bands
function boatSvg(K, C, o, hp, { k = 1, band = 2, fresh = null, lit = {}, infill = 0, lines = 0, solidTone = 'mid' } = {}) {
  const S = solids(K, C), W = (x, y, z) => [o[0] + x * k, o[1] + y * k, o[2] + z * k];
  const ex = (P, z0, z1, tone, L) => S.ext(P, ([u, v], w) => W(u, v, w), z0, z1, tone, L);
  // ext() maps (u, v) and w: here the profile is (x, y) and w is z
  const prism = (P, z0, z1, tone, L, sm2 = false) => S.ext(P, ([x, y], z) => W(x, y, z), z0, z1, tone, L, { smooth: sm2 });
  let s = '';
  const HL = !!lit.hull, CL = !!lit.cabin;
  // hull in bands, each with the outline at its middle (the flare shows as steps, like the layers)
  const hTop = Math.min(hp, HULL_H);
  for (let z0 = 0; z0 < hTop - 1e-6; z0 += band) { const z1 = Math.min(z0 + band, hTop); s += prism(hullOutline((z0 + z1) / 2), z0, z1, solidTone, HL, true); }
  if (hp > CAB.z0) {
    // windows and a door on the cabin walls facing the viewer are drawn after the box
    s += prism(rectOutline(CAB.x0, CAB.x1, CAB.y), CAB.z0, Math.min(hp, CAB.z1), solidTone, CL);
    const zt = Math.min(hp, CAB.z1), win = (x0, x1, z0, z1, y) => { const a = Math.max(z0, CAB.z0), b = Math.min(z1, zt); return b > a ? K.poly([W(x0, y, a), W(x1, y, a), W(x1, y, b), W(x0, y, b)], DARK, ST('hi', 0.9)) : ''; };
    if (C.d[1] < 0) { s += win(-18, -11, 28, 36, -CAB.y - 0.05) + win(-8, -1, 28, 36, -CAB.y - 0.05); }
    if (C.d[0] > 0) { s += win(CAB.x1 + 0.05, CAB.x1 + 0.05, 0, 0, 0); }
    // the front window on the bow side, seen when the camera is on +x
    if (C.d[0] > 0) { const a = 27, b = Math.min(36, zt); if (b > a) s += K.poly([W(CAB.x1 + 0.05, -7, a), W(CAB.x1 + 0.05, 7, a), W(CAB.x1 + 0.05, 7, b), W(CAB.x1 + 0.05, -7, b)], DARK, ST('hi', 0.9)); }
    // the door on the stern side, seen when the camera is on -x
    if (C.d[0] < 0) { const a = 22.5, b = Math.min(35, zt); if (b > a) s += K.poly([W(CAB.x0 - 0.05, -4, a), W(CAB.x0 - 0.05, 4, a), W(CAB.x0 - 0.05, 4, b), W(CAB.x0 - 0.05, -4, b)], DARK, ST('hi', 0.9)); }
  }
  if (hp > ROOF.z0) s += prism(rectOutline(ROOF.x0, ROOF.x1, ROOF.y), ROOF.z0, Math.min(hp, ROOF.z1), solidTone, CL);
  if (hp > CHIM.z0) { const zt = Math.min(hp, CHIM.z1); s += S.tube(W(CHIM.c[0], CHIM.c[1], CHIM.z0), W(CHIM.c[0], CHIM.c[1], zt), CHIM.r * k, solidTone, CL, { n: 24 });
    if (zt >= CHIM.z1 - 0.01) s += K.poly(ringAt(W(CHIM.c[0], CHIM.c[1], CHIM.z1 + 0.02), [0, 0, 1], (CHIM.r - 1.2) * k, 20), DARK, ST('hi', 0.8)); }
  // layer lines on the faces facing the viewer, every `lines` mm
  if (lines > 0) for (let z = lines; z < hp - 0.2; z += lines) { const P = layerOutline(z), segs = facingEdges(P, C);
    const zz = z < HULL_H ? z : z;
    for (const [a, b] of segs) s += K.line([W(a[0], a[1], zz), W(b[0], b[1], zz)], ST('hi', 0.7, 0.35)); }
  // the top of an unfinished print: the fresh layer, with infill showing through the walls
  if (hp > 0.05 && hp < BOAT_H - 0.01) { const P = layerOutline(hp), top = P.map(p => W(p[0], p[1], hp + 0.02));
    if (infill > 0.01 && hp < HULL_H) { const id = 'inf' + (UID++), I = shrink(P, 0.86);
      s += `<clipPath id="${id}"><polygon points="${pts2(K, top)}"/></clipPath>`;
      s += K.poly(top, DARK, ST('hi', 0.9));
      const ang = (Math.floor(hp / 0.2) % 2 ? 1 : -1) * 45 * deg;
      s += `<g clip-path="url(#${id})">` + infillLines(I, 4, ang).map(([a, b]) => K.line([W(a[0], a[1], hp + 0.02), W(b[0], b[1], hp + 0.02)], strokeC(PRINT, 2.2, infill)) + K.line([W(a[0], a[1], hp + 0.02), W(b[0], b[1], hp + 0.02)], ST('hi', 0.6, 0.6 * infill))).join('') + '</g>';
      s += K.line(top.concat([top[0]]), strokeC(PAL.line, 1.6)) + K.line(shrink(P, 0.93).map(p => W(p[0], p[1], hp + 0.02)).concat([W(shrink(P, 0.93)[0][0], shrink(P, 0.93)[0][1], hp + 0.02)]), strokeC(PAL.line, 1.1, 0.7)); }
    if (fresh) s += K.line(fresh.map(p => W(p[0], p[1], hp + 0.03)), strokeC(HOT, 2.6)); }
  return s;
}

// ==== P: the whole printer ===========================================================================================
// Base: two Y rails x +-(60..80), y -215..215, z 0..35. Frame columns x +-(195..215), y -10..10, z 0..440, top beam
// z 420..440, crossbar z 35..55. Lead screws x +-170, smooth rods x +-198, both at y -30. Bed: carriage z 60..66, sheet
// z 78..81, 250 x 220, centre at y = by (it slides). Head: the nozzle tip at (hx, -75, nz); the gantry at gz = nz + 70.
const CAM_P = camera(-32, 22), KP = kit(CAM_P);
const BED_Z = 81, NOZ_Y = -75, HEAD_UP = 70;
const PARK = { x: -118, z: 150 };
// where the head and the bed are at a moment: printing (the nozzle follows the layer's outline) or parked
function headAt(o) {
  const hp = clamp(o.hp === undefined ? BOAT_H : o.hp, 0, BOAT_H), park = clamp(o.park || 0);
  const P = layerOutline(Math.min(hp, BOAT_H - 0.01)), a = along(P, o.th || 0);
  const px = a.p[0], py = a.p[1];
  const hx = lerp(px, PARK.x, sm(park)), by = lerp(NOZ_Y - py, 30, sm(park)), nz = lerp(BED_Z + hp, Math.max(BED_Z + hp + 40, PARK.z + BED_Z), sm(park));
  return { hp, park, hx, by, nz, gz: nz + HEAD_UP, done: a.done, layer: P };
}
const PP = { spool: [-30, 50, 560], head: null, bed: [0, -75, 81], xmotor: [-238, -30, 0], ymotor: [0, 235, 30], zmotor: [-170, -30, 20], lcd: [-120, -232, 45], belt: [0, -30, 0], screw: [-170, -30, 250] };
function viewP(t, o = {}) {
  const K = KP, C = CAM_P, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const H = headAt(o), { hx, by, gz, nz, hp } = H;
  const steps = o.steps || 0;
  let s = '';
  // floor shadow
  s += K.poly(ringAt([0, 0, -12], [0, 0, 1], 1, 64).map(p => [p[0] * 290, p[1] * 300, -12]), mix(PAL.ground, '#000000', 0.18), `fill-opacity="0.5"`);
  // ---- back: Y motor and the back plate, the electronics box at the far right
  { const YL = lit('ymotor'); s += S.box(-24, 24, 214, 256, 2, 50, 'mid', YL) + S.box(-22, 22, 212, 214, 4, 48, 'lo', false);
    s += S.tube([0, 212, 26], [0, 200, 26], 6, 'hi', YL, { n: 16 }); }
  s += S.box(-90, 90, 205, 215, 0, 40, 'lo', false);
  { const EL = lit('psu'); s += S.box(222, 270, -40, 90, 0, 190, 'lo', EL);
    for (let z = 30; z < 170; z += 16) s += K.line([[221.5, -20, z], [221.5, 10, z]], ST('lo', 1.2, 0.8));
    s += faceText(K, (u, v) => [221.4, u, v], 50, 150, 12, '24 V', { fill: EL ? PAL.ground : PAL.dim, w: 800 }); }
  // ---- the far column, its Z motor, lead screw and smooth rod
  const column = sg => { let c = '';
    c += S.box(sg > 0 ? 195 : -215, sg > 0 ? 215 : -195, -40, 30, 0, 18, 'lo', false);
    c += S.box(sg > 0 ? 195 : -215, sg > 0 ? 215 : -195, -10, 10, 18, 440, 'mid', false);
    for (let z = 60; z < 420; z += 60) c += dotAt(K, [sg * 205, -10.5, z], 1.8, PAL.ground, ST('hi', 0.8));
    const ZL = lit('zmotor');
    c += S.box(sg * 170 - 21, sg * 170 + 21, -51, -9, 2, 44, 'mid', ZL) + S.box(sg * 170 - 19, sg * 170 + 19, -52, -50, 6, 40, 'lo', false);
    c += S.tube([sg * 170, -30, 44], [sg * 170, -30, 52], 9, 'hi', ZL, { n: 18 });                        // coupler
    // lead screw: a rod with thread lines that turn with the gantry height
    const SL = lit('screw');
    c += S.tube([sg * 170, -30, 52], [sg * 170, -30, 412], 4, 'hi', SL, { n: 14 });
    for (let z = 56; z < 410; z += 4) { const ph = (z - gz * 1.0) * 0; c += K.line([[sg * 170 - 4, -30 - 0.5, z], [sg * 170 + 4, -30 - 0.5, z + 2]], ST(SL ? 'lit' : 'lo', 0.7, 0.6)); }
    c += S.box(sg * 170 - 9, sg * 170 + 9, -39, -21, 412, 420, 'mid', false);
    c += S.tube([sg * 198, -30, 18], [sg * 198, -30, 420], 4, 'hi', false, { n: 14 });
    return c; };
  s += column(1);
  // ---- base: rails, feet, front plate
  for (const sg of [1, -1]) { const x0 = sg > 0 ? 60 : -80, x1 = sg > 0 ? 80 : -60;
    s += S.box(x0, x1, -215, 205, 0, 35, 'mid', false);
    s += K.line([[x0 - 0.5 + (sg < 0 ? 0 : 0), -205, 17.5], [x0 - 0.5, 195, 17.5]], ST('lo', 1.2, 0.8));      // the extrusion's slot
    for (const y of [-200, 190]) s += S.tube([sg * 70, y, 0], [sg * 70, y, -10], 9, 'lo', false, { n: 16 }); }
  { const YB = lit('ybelt'); s += K.line([[0, -205, 26], [0, 200, 26]], strokeC(YB ? HOT : DARK, 4)) + K.line([[0, -205, 32], [0, 200, 32]], strokeC(YB ? HOT : PAL.dim, 2)); }
  s += S.box(-90, 90, -225, -215, 0, 42, 'mid', false);
  // the bar between the columns, under the bed
  s += S.box(-215, 215, 5, 25, 35, 55, 'mid', false);
  // ---- the bed: carriage, springs, the steel sheet
  { const BL = lit('bed');
    s += cable(K, [[0, by + 100, 58], [0, by + 140, 50], [0, 200, 45]], 3, PAL.dim, { op: 0.8 });
    s += S.box(-6, 6, by - 20, by + 20, 30, 60, 'lo', false);                                                // belt clamp
    s += S.box(-118, 118, by - 108, by + 108, 60, 66, 'mid', BL);
    for (const [x, y] of [[-105, -95], [105, -95], [-105, 95], [105, 95]]) s += S.tube([x, by + y, 66], [x, by + y, 78], 5, 'hi', false, { n: 14 });
    s += S.box(-125, 125, by - 110, by + 110, 78, 81, 'hi', BL);
    // the sheet's grid and the tab at the front
    const BZ = 81.05; for (let x = -100; x <= 100; x += 25) s += K.line([[x, by - 105, BZ], [x, by + 105, BZ]], ST('lo', 0.6, 0.5));
    for (let y = -100; y <= 100; y += 25) s += K.line([[-120, by + y, BZ], [120, by + y, BZ]], ST('lo', 0.6, 0.5));
    s += S.box(-20, 20, by - 122, by - 110, 78, 81, 'hi', BL); }
  // ---- the print on the bed (the boat's middle sits where the nozzle's toolpath says)
  { const fresh = H.park < 0.5 && hp < BOAT_H - 0.01 ? H.done : null;
    s += boatSvg(K, C, [0, by, BED_Z], hp, { band: 4, fresh, lit: { hull: lit('print'), cabin: lit('print') }, infill: o.infill === undefined ? 1 : o.infill, solidTone: 'hi' }); }
  // ---- spool on top, filament off its front
  const SPL = lit('spool'), sc = PP.spool, fd = o.fd || 0;
  { s += S.box(-20, 20, 0, 70, 440, 452, 'mid', false) + S.box(-12, 12, 40, 56, 452, 475, 'mid', false);
    s += S.tube(add(sc, [32, 0, 0]), add(sc, [36, 0, 0]), 98, 'mid', false, { n: 56 });
    s += S.tube(add(sc, [32, 0, 0]), add(sc, [-28, 0, 0]), 84, 'lo', SPL, { n: 56, solid: SPL ? mix(PAL.lit, PAL.ground, 0.15) : mix(PAL.ground, PAL.dim, 0.55) });
    for (let k = 1; k < 10; k++) s += K.line(range(140, 330, 30).map(a => add(sc, [-28.2 + k * 0 , (84 - k * 0) * Math.cos(a * deg) * 0 , 0])).slice(0, 0), '');
    s += S.tube(add(sc, [-28, 0, 0]), add(sc, [-32, 0, 0]), 98, 'mid', false, { n: 56 });
    const rot = -fd / 84;
    for (let k = 0; k < 6; k++) { const a = rot + k * 60 * deg, c0 = add(sc, [-32.2, 50 * Math.cos(a), 50 * Math.sin(a)]);
      s += K.poly(ringAt(c0, [1, 0, 0], 17, 20), DARK, ST('hi', 0.8)); }
    s += K.poly(ringAt(add(sc, [-32.2, 0, 0]), [1, 0, 0], 22, 24), fillFor('hi', 0.7), ST('hi', 1));
    s += K.poly(ringAt(add(sc, [-32.4, 0, 0]), [1, 0, 0], 9, 16), DARK, ST('hi', 0.8));
    }
  // ---- the top beam
  s += S.box(-215, 215, -10, 10, 420, 440, 'mid', false);
  if (!o.nobrand) s += faceText(K, (u, v) => [u, -10.5, v], -120, 425, 11, 'HOW SH*T WORKS  MK1', { fill: PAL.dim, w: 800 });
  // ---- the near column
  s += column(-1);
  // ---- X gantry: ends, rods, belt, motor
  const XL = lit('xmotor'), XB = lit('xbelt');
  s += S.box(155, 215, -52, -8, gz - 28, gz + 28, 'mid', false);
  s += K.line([[-218, -30, gz], [212, -30, gz]], strokeC(XB ? HOT : DARK, 4));
  for (const dz of [18, -18]) s += S.tube([212, -30, gz + dz], [-212, -30, gz + dz], 4, 'hi', false, { n: 14 });
  s += S.box(-215, -155, -52, -8, gz - 28, gz + 28, 'mid', false);
  s += S.box(-262, -218, -51, -9, gz - 22, gz + 22, 'mid', XL);
  s += S.box(-260, -220, -52.5, -51, gz - 20, gz + 20, 'lo', false);
  { const pr = XL ? HOT : PAL.line, pc = [-238, -55, gz];
    s += S.tube([-238, -52, gz], [-238, -60, gz], 6, 'hi', XL, { n: 18 });
    // the pulley's teeth turn with the belt (a step at a time when steps is on)
    const tt = steps > 0.5 ? Math.floor(hx / 0.2) * 0.2 : hx, a0 = tt / 6;
    for (let k = 0; k < 20; k++) { const a = a0 + k * 18 * deg; s += K.line([add(pc, [6 * Math.cos(a), -5.5, 6 * Math.sin(a)]), add(pc, [7.4 * Math.cos(a), -5.5, 7.4 * Math.sin(a)])], strokeC(pr, 1.2)); } }
  s += K.line([[-238, -30, gz + 7], [212, -30, gz + 7]], strokeC(XB ? HOT : PAL.dim, 2)) + K.line([[-238, -30, gz - 7], [212, -30, gz - 7]], strokeC(XB ? HOT : PAL.dim, 2));
  // ---- the print head
  const HD = lit('head'), HT = lit('hotend');
  s += S.box(hx - 26, hx + 26, -50, -8, gz - 26, gz + 26, 'mid', false);                          // carriage on the rods
  s += S.box(hx - 21, hx + 21, -60, -18, gz + 28, gz + 70, 'mid', lit('extruder'));                 // extruder motor
  s += S.box(hx - 28, hx + 28, -100, -50, gz - 36, gz + 40, 'hi', HD);                              // head housing
  s += K.poly(ringAt([hx - 4, -100.3, gz + 2], [0, 1, 0], 18, 28), DARK, ST('hi', 1));               // hot end fan
  for (let k = 0; k < 5; k++) { const a = (t * 24 + k * 72) * deg; s += K.line([[hx - 4, -100.6, gz + 2], [hx - 4 + 15 * Math.cos(a), -100.6, gz + 2 + 15 * Math.sin(a)]], ST('hi', 1.4, 0.8)); }
  s += faceText(K, (u, v) => [u, -100.4, v], hx + 18, gz + 30, 6, 'MK1', { fill: HD ? PAL.ground : PAL.dim, w: 800 });
  s += S.box(hx + 14, hx + 34, -98, -70, gz - 56, gz - 20, 'mid', lit('fan'));                      // part-cooling duct
  s += S.box(hx - 8, hx + 10, NOZ_Y - 9, NOZ_Y + 9, nz + 7, nz + 17, 'hi', HT);                       // heater block
  s += cone(K, C, [hx, NOZ_Y, nz + 7], [hx, NOZ_Y, nz + 0.4], 5, 1, 'hi', { n: 18, solid: HT ? PAL.lit : undefined });
  s += S.tube([hx, NOZ_Y, nz + 17], [hx, NOZ_Y, gz - 36], 3.5, 'hi', false, { n: 12 });
  // ---- filament in its PTFE tube, from the spool round to the top of the extruder
  { const FL = lit('filament');
    s += cable(K, [add(sc, [-10, -84, -20]), [-20, -60, 470], [hx * 0.5 - 10, -70, (470 + gz + 80) / 2 + 20], [hx, -80, gz + 92], [hx, -80, gz + 70]], 7, FL ? PAL.lit : mix(PAL.ground, PAL.dim, 0.3), { edge: FL ? PAL.ground : PAL.line, op: 0.95, flow: FL ? 0 : 0 }); }
  // ---- the screen at the front left
  { const LL = lit('lcd');
    s += S.box(-170, -70, -248, -222, 8, 72, 'mid', LL);
    s += K.poly([[-160, -248.4, 22], [-100, -248.4, 22], [-100, -248.4, 62], [-160, -248.4, 22 + 40]], DARK, ST('hi', 1));
    s += faceText(K, (u, v) => [u, -248.6, v], -156, 50, 7, `NOZZLE ${o.temp || 215}\u00B0`, { fill: PAL.lit, anchor: 'start', w: 800 }) + faceText(K, (u, v) => [u, -248.6, v], -156, 40, 7, 'BED 60\u00B0', { fill: PAL.line, anchor: 'start', w: 800 });
    s += faceText(K, (u, v) => [u, -248.6, v], -156, 28, 6, `LAYER ${Math.max(1, Math.round(hp / 0.2))} / 240`, { fill: PAL.dim, anchor: 'start', w: 800 });
    s += K.poly(ringAt([-85, -248.4, 40], [0, 1, 0], 9, 20), fillFor('hi', 0.8), ST('hi', 1)); }
  return s;
}

// ==== S: the model in the slicer =====================================================================================
// The boat on a small grid plate; slice lines every mm (each one stands for five 0.2 mm layers); a layer at z 12 lifted
// out to the right with its toolpath; a G-code plate standing at the back left.
const CAM_S = camera(-35, 24), KS = kit(CAM_S);
const LIFT_Z = 12, LIFT_O = [95, 0, 20];
const SP = { boat: [0, 0, 24], layer: [95, 0, 20], gcode: [-60, 45, 60], cabin: [-9, 0, 31], slice: [20, -10, 12] };
const GCODE = ['; LAYER 60 / 240', 'G1 Z12.0', 'G1 X25.4 Y-1.6 E0.81', 'G1 X21.9 Y-8.7 E0.42', 'G1 X10.2 Y-14.0 E0.66', 'G1 X-19.6 Y-14.0 E1.43', 'G1 X-23.1 Y-10.5 E0.25', 'G1 X-23.1 Y10.5 E1.02', '...'];
function viewS(t, o = {}) {
  const K = KS, C = CAM_S, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const slice = clamp(o.slice || 0), lift = clamp(o.lift || 0), path = clamp(o.path || 0), gc = clamp(o.gcode || 0);
  let s = '';
  // the plate and its grid
  s += S.box(-160, 150, -45, 45, -3, 0, 'lo', false);
  for (let x = -150; x <= 140; x += 10) s += K.line([[x, -45, 0.05], [x, 45, 0.05]], ST('lo', 0.6, 0.45));
  for (let y = -40; y <= 40; y += 10) s += K.line([[-160, y, 0.05], [150, y, 0.05]], ST('lo', 0.6, 0.45));
  // the G-code plate at the back
  if (gc > 0.01) { const M = (u, v) => [u, 46, v], GL = lit('gcode');
    let g = `<g opacity="${f(gc)}">` + S.box(-128, -42, 46, 49, 8, 96, 'lo', false) + K.poly([M(-125, 11), M(-45, 11), M(-45, 93), M(-125, 93)], DARK, ST(GL ? 'lit' : 'hi', 1.1));
    const n = GCODE.length, on = Math.floor(path * (n - 2)) + 2;
    GCODE.forEach((ln, i) => { const cur = i === Math.min(n - 2, on); g += faceText(K, M, -121, 84 - i * 9.2, 7.4, ln, { fill: i === 0 ? PAL.dim : cur && path > 0 ? PAL.lit : PAL.line, anchor: 'start', w: cur ? 800 : 600, op: i < on + 1 ? 1 : 0.45 }); });
    s += g + '</g>'; }
  // the model; with the layer lifted out, the boat stays whole (it is the plan, the layer is a copy)
  s += boatSvg(K, C, [0, 0, 0], BOAT_H, { band: 4, lit: { hull: lit('boat'), cabin: lit('boat') }, solidTone: 'mid' });
  // slice lines up to the scan height, the scan plane glowing at the top of the sweep
  if (slice > 0.01) { const zt = BOAT_H * slice, SL = lit('slices');
    for (let z = 1; z <= zt + 1e-6; z += 1) { const P = layerOutline(Math.min(z, BOAT_H - 0.01)), segs = facingEdges(P, C), hot = zt - z < 3 && slice < 0.999;
      for (const [a, b] of segs) s += K.line([[a[0], a[1], z], [b[0], b[1], z]], strokeC(hot || SL ? HOT : PAL.line, hot ? 1.6 : 1, hot ? 1 : 0.75)); }
    if (slice < 0.999) s += K.poly([[-45, -30, zt], [45, -30, zt], [45, 30, zt], [-45, 30, zt]], HOT, `fill-opacity="0.12" ${strokeC(HOT, 1, 0.7)}`); }
  // the lifted layer and its toolpath: two walls and the infill, drawn as the nozzle would
  if (lift > 0.01) { const P = hullOutline(LIFT_Z), op = sm(lift), oz = LIFT_O[2] * sm(lift) + LIFT_Z * (1 - sm(lift)), ox = LIFT_O[0] * sm(lift);
    const W = (x, y) => [ox + x, y, oz], top = P.map(p => W(p[0], p[1]));
    let g = `<g opacity="${f(op)}">`;
    g += S.ext(P, ([x, y], z) => [ox + x, y, z], oz - 0.6, oz, 'mid', false);
    g += K.poly(top, DARK, ST('hi', 1));
    // the path, in order: outer wall, inner wall, infill; drawn up to `path`
    const segs = [], ring = Q => { for (let i = 0; i < Q.length; i++) segs.push([Q[i], Q[(i + 1) % Q.length]]); };
    ring(shrink(P, 0.985)); ring(shrink(P, 0.94)); infillLines(shrink(P, 0.9), 4, 45 * deg).forEach((ab, i) => segs.push(i % 2 ? [ab[1], ab[0]] : ab));
    const len = segs.reduce((a, [p, q]) => a + Math.hypot(q[0] - p[0], q[1] - p[1]), 0); let left = path * len, tip = null;
    for (const [p, q] of segs) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (left <= 0) { g += K.line([W(...p), W(...q)], ST('hi', 0.6, 0.35)); continue; }
      const u = Math.min(1, left / l), e = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
      g += K.line([W(...p), W(...e)], strokeC(HOT, 2.2)); if (u < 1) { g += K.line([W(...e), W(...q)], ST('hi', 0.6, 0.35)); tip = e; } left -= l; }
    if (tip && path > 0 && path < 1) g += dotAt(K, W(...tip), 1.6, '#ffffff', `stroke="${HOT}" stroke-width="2" vector-effect="non-scaling-stroke"`);
    // a dashed tie back to where it came from in the model
    g += K.line([[30, 0, LIFT_Z], W(-28, 0)], `stroke="${PAL.dim}" stroke-opacity="${f(0.6 * op)}" stroke-width="1.2" stroke-dasharray="4 5" vector-effect="non-scaling-stroke" fill="none"`);
    s += g + '</g>'; }
  return s;
}

// ==== H: the hot end, cut in half ====================================================================================
// Filament axis along z at x = y = 0; the nozzle tip at z 0, the bed surface at z -2.0 (ten layers of 0.2 below the tip).
// Section plane y = 0, the camera looks at it nearly square on. Nozzle z 0..16 (hex 4..10, thread into the block 10..16),
// heater block z 10..22 (x -9..15, y -7..7), heat break z 20..34 (thin neck 24..28), heatsink z 32..60 with fins, fan on
// the left; PTFE/coupler z 60..68; extruder gears at z 80 either side of the filament (r 6.5), motor behind.
const CAM_H = camera(-18, 12), KH = kit(CAM_H);
const HP = { gears: [0, 0, 80], ptfe: [0, 0, 70], fins: [11, 0, 46], neck: [2.5, 0, 26], block: [8, 0, 16], heater: [9, 0, 16], thermistor: [-5, 0, 18], nozzle: [0, 0, 6], tip: [0, 0, 0], fan: [-22, 0, 46], fil: [0, 0, 105], melt: [0, 0, 12], line: [10, 0, -0.1], layers: [-15, 0, -1.2] };
function viewH(t, o = {}) {
  const K = KH, C = CAM_H, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const heat = clamp(o.heat === undefined ? 1 : o.heat), air = clamp(o.air || 0), fd = o.fd || 0;
  const Y = (x, z, y = 0) => [x, y, z];
  // a part cut in half: the back half's inside (dark) and its rim arcs, then the cut faces hatched
  const cutRect = (x0, x1, z0, z1, tone, L, tint) => { const q = [Y(x0, z0), Y(x1, z0), Y(x1, z1), Y(x0, z1)];
    return K.poly(q, L ? PAL.lit : PAL.ground, '') + (tint ? K.poly(q, tint.c, `fill-opacity="${f(tint.a)}"`) : '') + (L ? '' : K.poly(q, 'url(#hatch)')) + K.poly(q, 'none', L ? LITS : ST(tone, 1.4)); };
  const backArc = (z, r, tone = 'hi', op = 0.8) => K.line(range(0, 180, 24).map(a => Y(r * Math.cos(a * deg), z, r * Math.sin(a * deg))), ST(tone, 1, op));
  const bore = (r, z0, z1, col = DARK) => K.poly([Y(-r, z0, 0), Y(r, z0, 0), Y(r, z1, 0), Y(-r, z1, 0)], col, ST('lo', 0.8, 0.6));
  // round body: outer r1, inner r0
  const round = (r0, r1, z0, z1, tone, L, tint) => { let q = S.half([0, 0, z0], [0, 0, z1], r1, tone, { lit: L, cap: true });
    q += bore(r1 * 0.999, z0, z1, mix(PAL.ground, '#000000', 0.2)); if (r0 > 0) q += bore(r0, z0, z1);
    q += backArc(z1, r1) + (r0 > 0 ? backArc(z1, r0, 'lo') : '');
    return q + cutRect(-r1, -r0, z0, z1, tone, L, tint) + cutRect(r0, r1, z0, z1, tone, L, tint); };
  let s = '';
  // the layers already printed under the tip (0.2 mm each, 0.45 wide), stepping off to the right; the bed under them
  s += S.box(-40, 60, -14, 14, -6, -2.0, 'lo', false);
  for (let k = 0; k < 10; k++) { const z0 = -2.0 + k * 0.2; s += K.poly([Y(-36, z0), Y(46, z0), Y(46, z0 + 0.2), Y(-36, z0 + 0.2)], PRINT, ST('hi', 0.5, 0.5)); }
  // the line coming out: fresh (hot) under the tip, cooling to the right as the head moves left
  { const LL = lit('line'), n = 14; for (let k = 0; k < n; k++) { const x0 = 0.4 + k * 3, a = 1 - k / n; s += K.poly([Y(x0, -0.2), Y(x0 + 3, -0.2), Y(x0 + 3, 0), Y(x0, 0)], mix(PRINT, LL ? '#ffffff' : HOT, a), ''); } }
  // heater block (behind the nozzle in depth: it is a box, cut in half)
  { const BL = lit('block'), tint = { c: HOT, a: 0.45 * heat };
    s += S.box(-9, 15, 0, 7, 10, 22, 'mid', false);
    s += cutRect(-9, -2.5, 10, 22, 'hi', BL, tint) + cutRect(2.5, 15, 10, 22, 'hi', BL, tint);
    // heater cartridge across the block (along y), cut: a round end with its coil
    const HL = lit('heater'); s += K.poly(ringAt(Y(9, 16), [0, 1, 0], 3.2, 24), HL ? PAL.lit : mix(PAL.ground, HOT, 0.35 + 0.5 * heat), ST(HL ? 'lit' : 'hi', 1.2));
    for (let k = 0; k < 3; k++) s += K.poly(ringAt(Y(9, 16, -0.05), [0, 1, 0], 0.8 + k * 0.8, 16), 'none', strokeC(HL ? PAL.ground : '#ffffff', 0.8, 0.5 * heat));
    const TL = lit('thermistor'); s += K.poly(ringAt(Y(-5.5, 19), [0, 1, 0], 1.6, 16), TL ? PAL.lit : DARK, ST(TL ? 'lit' : 'hi', 1.1));
    const wire2 = (P, col) => K.line(St.spline(P, 8), strokeC(PAL.ground, 5)) + K.line(St.spline(P, 8), strokeC(col, 2.6));
    s += wire2([Y(9, 16, 7), Y(20, 22, 10), Y(30, 40, 12)], HOT) + wire2([Y(-5.5, 19, 7), Y(16, 26, 10), Y(28, 44, 12)], PAL.dim); }
  // nozzle: cone tip, hex, thread into the block; the 0.4 mm hole
  { const NL = lit('nozzle'), tint = { c: HOT, a: 0.35 * heat };
    s += cone(K, C, [0, 0, 4], [0, 0, 0.0], 4.2, 0.55, 'hi', { n: 24, solid: NL ? PAL.lit : undefined });
    s += round(1.0, 4.6, 4, 10, 'hi', NL, tint).replace(/^/, '');
    s += round(1.0, 3.0, 10, 16, 'hi', NL, tint);
    s += K.poly([Y(-0.2, 0), Y(0.2, 0), Y(0.2, 2.2), Y(-0.2, 2.2)], DARK, '');                                        // the hole
    s += K.poly([Y(-0.55, 0), Y(-0.2, 0), Y(-0.2, 2.2), Y(-1.0, 4), Y(-1.0, 4)], NL ? PAL.lit : PAL.ground, '') + K.poly([Y(0.2, 0), Y(0.55, 0), Y(1.0, 4), Y(0.2, 2.2)], NL ? PAL.lit : PAL.ground, '');
    s += K.poly([Y(-4.2, 4), Y(-0.55, 0), Y(-0.2, 0), Y(-0.2, 2.2), Y(-1, 4)], 'url(#hatch)', ST('hi', 1.1)) + K.poly([Y(4.2, 4), Y(0.55, 0), Y(0.2, 0), Y(0.2, 2.2), Y(1, 4)], 'url(#hatch)', ST('hi', 1.1)); }
  // heat break: the thin neck between the hot block and the cold heatsink
  { const NL = lit('neck');
    s += round(1.1, 3.2, 16, 24, 'hi', NL, { c: HOT, a: 0.25 * heat }) + round(1.1, 1.7, 24, 28, 'hi', NL) + round(1.1, 3.2, 28, 34, 'hi', NL); }
  // heatsink with fins, and its fan on the left blowing through
  { const FL = lit('fins');
    s += round(1.6, 5.5, 32, 60, 'mid', FL);
    for (let z = 34; z < 60; z += 3.2) { s += S.half([0, 0, z], [0, 0, z + 1.4], 12, 'mid', { lit: FL }) + cutRect(-12, -5.5, z, z + 1.4, 'mid', FL) + cutRect(5.5, 12, z, z + 1.4, 'mid', FL); }
    const FNL = lit('fan'); s += S.box(-30, -18, -13, 13, 33, 59, 'mid', FNL);
    s += K.poly(ringAt([-30.2, 0, 46], [1, 0, 0], 10.5, 28), DARK, ST('hi', 1));
    for (let k = 0; k < 7; k++) { const a = t * 30 + k * 2 * Math.PI / 7; s += K.line([[-30.4, 0, 46], [-30.4, 9.5 * Math.cos(a), 46 + 9.5 * Math.sin(a)]], ST('hi', 1.3, 0.8)); }
    if (air > 0.01) for (let k = 0; k < 4; k++) { const ph = (t * 0.9 + k / 4) % 1, z = 38 + k * 5.5, x0 = -16 + ph * 40;
      s += K.line([Y(x0, z, -1), Y(x0 + 7, z, -1)], strokeC(PAL.dim, 2, air * Math.sin(Math.PI * ph))) + K.poly([Y(x0 + 9, z, -1), Y(x0 + 6.5, z + 1.2, -1), Y(x0 + 6.5, z - 1.2, -1)], PAL.dim, `fill-opacity="${f(air * Math.sin(Math.PI * ph))}"`); } }
  // coupler and PTFE tube up to the extruder
  { const PL = lit('ptfe'); s += round(1.0, 4.5, 60, 68, 'mid', false) + round(1.0, 2.0, 68, 74, 'hi', PL); }
  // the filament: solid (moving lines) down to the neck, softening, then melt that fills the nozzle
  { const FL = lit('filament'), r = 0.875, fill = FL ? PAL.lit : FIL;
    s += K.poly([Y(-r, 26), Y(r, 26), Y(r, 120), Y(-r, 120)], fill, ST(FL ? 'lit' : 'hi', 0.9));
    for (let z = 26 + ((fd * 1.0) % 4 + 4) % 4 - 4; z < 120; z += 4) if (z > 26.5) s += K.line([Y(-r, z), Y(r, z - 0.6)], strokeC(FL ? PAL.ground : PAL.ground, 0.7, 0.5));
    // softening through the neck, melt in the block and nozzle (accent, brighter near the tip)
    const ML = lit('melt');
    s += K.poly([Y(-r, 26), Y(r, 26), Y(1.0, 20), Y(1.0, 4), Y(0.2, 2.2), Y(0.2, 0), Y(-0.2, 0), Y(-0.2, 2.2), Y(-1.0, 4), Y(-1.0, 20)], ML ? '#ffffff' : mix(FIL, HOT, 0.6 + 0.4 * heat), '');
    s += K.poly([Y(-r, 26), Y(r, 26), Y(1.0, 20), Y(-1.0, 20)], mix(FIL, HOT, 0.5 * heat), '');
    for (let k = 0; k < 4; k++) { const z = 20 - ((fd * 1.5 + k * 4) % 16); s += K.line([Y(-0.6, z), Y(0.6, z - 0.4)], strokeC('#ffffff', 0.8, 0.35 * heat)); } }
  // extruder: two gears gripping the filament, the motor behind; teeth turn with the feed
  { const GL = lit('gears'), gz = 80, ga = fd / 6.5;
    s += S.box(-26, 26, 0, 40, 70, 96, 'lo', lit('motor'));
    for (const sg of [-1, 1]) { const c = Y(sg * 7.6, gz, -0.3), a0 = sg * ga;
      s += K.poly(ringAt(c, [0, 1, 0], 6.8, 40), GL ? PAL.lit : fillFor('hi', 0.8), ST(GL ? 'lit' : 'hi', 1.2));
      for (let k = 0; k < 16; k++) { const a = -a0 + k * 22.5 * deg; s += K.line([add(c, [6 * Math.cos(a), -0.1, 6 * Math.sin(a)]), add(c, [7.6 * Math.cos(a), -0.1, 7.6 * Math.sin(a)])], strokeC(GL ? PAL.ground : PAL.line, 1.6)); }
      s += K.poly(ringAt(add(c, [0, -0.2, 0]), [0, 1, 0], 1.8, 16), DARK, ST('hi', 1));
      // arrows: the gears turn toward the filament and drive it down
      if (o.feed > 0.05) s += K.line(range(sg > 0 ? 200 : -20, sg > 0 ? 260 : 40, 8).map(a => add(c, [10 * Math.cos(a * deg), -0.3, 10 * Math.sin(a * deg)])), strokeC(HOT, 1.6, o.feed)); }
    s += faceText(K, (u, v) => [u, -1.2, v], 0, 92, 3.2, 'EXTRUDER', { fill: PAL.dim, w: 800 }); }
  return s;
}

// ==== L: a corner of the print up close ==============================================================================
// Lines 0.45 wide and 0.2 tall. The corner at the origin faces the viewer: walls along the front (y 0..0.9) and the left
// (x 0..0.9), two lines each; inside a criss-cross infill (lines 3 mm apart, +-45 deg by layer). The print runs on past
// x = 8, y = 8 where it fades. The nozzle (tip 0.9 across, cone up to r 4) lays the top layer.
const CAM_L = camera(-38, 26), KL = kit(CAM_L), LW = 0.45, LH = 0.2, LN = 7, EXT = 8;
const LP = { nozzle: [0, 0, 1.6], walls: [3, 0, 1.1], infill: [4, 4, 1.2], top: [4, 0.2, 1.4], corner: [0, 0, 0.8] };
// the toolpath of layer k: a list of straight segments [[x, y], [x, y]] in print order
function lpath(k) { const segs = [];
  segs.push([[EXT, LW / 2], [LW / 2, LW / 2]], [[LW / 2, LW / 2], [LW / 2, EXT]]);                               // outer wall
  segs.push([[EXT, 1.5 * LW], [1.5 * LW, 1.5 * LW]], [[1.5 * LW, 1.5 * LW], [1.5 * LW, EXT]]);                  // inner wall
  const sp = 3, sg = k % 2 ? 1 : -1, m = 2 * LW;
  for (let c = -EXT; c < 2 * EXT; c += sp) { // lines y = sg*(x) + c, clipped to [m, EXT]^2
    const P = []; for (const x of [m, EXT]) { const y = sg * x + c; if (y >= m && y <= EXT) P.push([x, y]); }
    for (const y of [m, EXT]) { const x = sg * (y - c); if (x >= m && x <= EXT) P.push([x, y]); }
    if (P.length >= 2) { P.sort((a, b) => a[0] - b[0]); segs.push(segs.length % 2 ? [P[0], P[P.length - 1]] : [P[P.length - 1], P[0]]); } }
  return segs; }
const plen = segs => segs.reduce((a, [p, q]) => a + Math.hypot(q[0] - p[0], q[1] - p[1]), 0);
function viewL(t, o = {}) {
  const K = KL, C = CAM_L, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const lp = Math.max(0, o.lp === undefined ? LN - 0.5 : o.lp), full = Math.min(LN, Math.floor(lp)), fr0 = lp - Math.floor(lp), TRV = 0.06, frac = Math.max(0, (fr0 - TRV) / (1 - TRV)), air = clamp(o.air || 0), rise = clamp(o.rise || 0);
  const WL = lit('walls'), IL = lit('infill');
  // one line of plastic between two points at layer z0: a rounded bead (an 8-sided profile across the line)
  const bead = (p, q, z0, col, op = 1, L = false) => { const d = norm([q[0] - p[0], q[1] - p[1], 0]), nrm = [-d[1], d[0], 0];
    const prof = range(0, 360, 8).slice(0, 8).map(a => [Math.cos(a * deg) * LW / 2, Math.sin(a * deg) * LH / 2 + LH / 2]);
    const M = ([u, v], w) => [p[0] + d[0] * w + nrm[0] * u, p[1] + d[1] * w + nrm[1] * u, z0 + v], len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const out = S.ext(prof, M, 0, len, 'mid', false, { smooth: true });
    return col ? out.replace(/fill="#[0-9a-f]{6}"/g, m => `fill="${mix(m.slice(6, 13), col, 0.55)}"`) : out; };
  let s = '';
  // the layers: each built from its segments, sorted far to near so the beads overlap right
  const fresh = (k, dist, total) => k === full ? Math.max(0, 1 - (total - dist) / 6) : 0;
  for (let k = 0; k <= full && k < LN + 1; k++) { if (k === full && frac <= 0 && k > 0) { /* nothing of this layer yet */ }
    const segs = lpath(k), z0 = k * LH, total = k < full ? Infinity : frac * plen(segs); let acc = 0; const items = [];
    segs.forEach((sg, i) => { const l = Math.hypot(sg[1][0] - sg[0][0], sg[1][1] - sg[0][1]); if (acc >= total) { acc += l; return; }
      const u = Math.min(1, (total - acc) / l), e = [sg[0][0] + (sg[1][0] - sg[0][0]) * u, sg[0][1] + (sg[1][1] - sg[0][1]) * u];
      const isWall = i < 4; items.push({ p: sg[0], q: e, wall: isWall, end: acc + l * u }); acc += l; });
    items.sort((a, b) => C.D([(a.p[0] + a.q[0]) / 2, (a.p[1] + a.q[1]) / 2, 0]) - C.D([(b.p[0] + b.q[0]) / 2, (b.p[1] + b.q[1]) / 2, 0]));
    for (const it of items) { if (Math.hypot(it.q[0] - it.p[0], it.q[1] - it.p[1]) < 0.02) continue;
      const hot = k === full ? Math.max(0, 1 - (total - it.end) / 5) : 0, tint = (it.wall && WL) || (!it.wall && IL) ? PAL.lit : null;
      s += bead(it.p, it.q, z0, hot > 0.02 ? mix(PRINT, HOT, hot) : tint, 1, false); } }
  // fade the far edges of the print into the ground
  { const id = 'fadeL' + (UID++); }
  // the nozzle: at the end of the toolpath on the top layer, lifted by `rise`
  { const k = full, segs = lpath(k), total = frac * plen(segs); let acc = 0, tip = segs[0][0];
    for (const [p, q] of segs) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (acc + l >= total) { const u = (total - acc) / l; tip = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; break; } acc += l; tip = q; }
    let nz = k * LH + LH + rise * LH + 0.02;
    // the first moment of a layer: the nozzle travels from the last layer's end and rises 0.2 mm
    if (fr0 < TRV && k > 0) { const pv = lpath(k - 1), e = pv[pv.length - 1][1], u = sm(fr0 / TRV); tip = [e[0] + (tip[0] - e[0]) * u, e[1] + (tip[1] - e[1]) * u]; nz -= LH * (1 - u); }
    const NL = lit('nozzle');
    s += cone(K, C, [tip[0], tip[1], nz + 0.35], [tip[0], tip[1], nz], 0.45, 0.45, 'hi', { n: 24, solid: NL ? PAL.lit : undefined });
    s += cone(K, C, [tip[0], tip[1], nz + 3.2], [tip[0], tip[1], nz + 0.35], 3.6, 0.45, 'hi', { n: 32, solid: NL ? PAL.lit : undefined });
    s += S.tube([tip[0], tip[1], nz + 3.2], [tip[0], tip[1], nz + 6.5], 3.9, 'mid', NL, { n: 6 });
    // a glow at the tip where the plastic comes out
    const q = K.P([tip[0], tip[1], nz]); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="0.9" fill="url(#flameG)" fill-opacity="0.7"/>`;
    // the part-cooling air, sweeping down past the nozzle onto the fresh line
    if (air > 0.01) for (let j = 0; j < 5; j++) { const ph = (t * 1.1 + j / 5) % 1, a = (40 + j * 22) * deg, r0 = 5 - 3.6 * ph;
      const P0 = [tip[0] + r0 * Math.cos(a), tip[1] + r0 * Math.sin(a), nz + 2.2 - 1.8 * ph];
      s += K.line([P0, [P0[0] - 1.1 * Math.cos(a), P0[1] - 1.1 * Math.sin(a), P0[2] - 0.55]], strokeC(PAL.dim, 3, 0.8 * air * Math.sin(Math.PI * ph))); } }
  return s;
}

const api = { viewP, viewQ: viewP, viewS, viewH, viewL, KP, KQ: KP, KS, KH, KL, PP, SP, HP, LP, CAM_P, CAM_S, CAM_H, CAM_L, headAt, BOAT_H, layerOutline, lpath, LN };
if (typeof module !== 'undefined') module.exports = api; else root.Printer = api;
})(typeof window !== 'undefined' ? window : globalThis);
