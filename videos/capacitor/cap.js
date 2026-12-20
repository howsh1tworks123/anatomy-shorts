// The AC run capacitor Short: blueprint drawings, millimetres, z up. Browser (window.Cap) or Node.
// Truth model: a 45/5 uF 440 VAC dual run capacitor (C, HERM, FAN) in the control box of a split AC's outdoor unit,
// the PSC fan motor it feeds, and the outdoor disconnect. The outdoor unit (U) and the breaker panel (T) come from
// the AC / fridge / heat pump video (cold.js).
//  C  the capacitor close-up on the control box's back panel: can, strap, three terminals, wires, the contactor;
//     options: bulge (swollen top), leak (oil), cut (half section: the film roll in oil), heat, meter (reading),
//     zap (stored charge between the terminals)
//  M  a PSC motor cut open, end on: stator, main and second winding, squirrel-cage rotor, the capacitor in series with
//     the second winding, and a scope plate with both currents; phase 0 = one winding (the field only flips, the rotor
//     hums), phase 1 = both (the field turns, the rotor follows)
//  D  the outdoor disconnect box on the wall, door open, pull-out block (pulled = power off)
(function (root) {
const Pl = root.Plane || require('../plane-brakes/plane.js');
const Pr = root.Press || require('../hydraulic-press/press.js');
const St = root.Start || require('../car-wont-start/start.js');
const Co = root.Cold || require('../cold-machines/cold.js');
const { kit, camera, ST, PAL, mix, range, clamp, f, deg, fillFor, norm, cross, add, scl, sub, dot, cone } = Pl.lib;
const { solids } = Pr, { faceText, cable, ringAt, dotAt } = St;
const LITS = `stroke="${PAL.ground}" stroke-width="1.3" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
const DARK = mix(PAL.ground, '#000000', 0.35), COPPER = mix(PAL.lit, PAL.line, 0.35), OIL = mix(PAL.lit, PAL.ground, 0.35);
const HOT = PAL.lit, COLD = PAL.dim;
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// the half of a horizontal ring facing the viewer, in order from one side to the other
const front = (c, ax, r, n, C) => { const a0 = Math.atan2(-C.d[1], -C.d[0]); return range(a0 - Math.PI / 2, a0 + Math.PI / 2, Math.round(n / 2)).map(a => add(c, [r * Math.cos(a), r * Math.sin(a), 0])); };
// a thin wire: smooth through its points, constant width on screen (core over a ground-coloured outline)
const spl = (P, n = 8) => { const out = []; for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
  for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } }
  out.push(P[P.length - 1]); return out; };
const wire = (K, P, col, { w = 3.2, lit = false, op = 1 } = {}) => { const Q = spl(P);
  return K.line(Q, `stroke="${PAL.ground}" stroke-opacity="${f(op)}" stroke-width="${f(w * 2.2 + 3)}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" fill="none"`) +
    K.line(Q, `stroke="${lit ? PAL.lit : PAL.line}" stroke-opacity="${f(op)}" stroke-width="${f(w * 2.2 + 1.4)}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" fill="none"`) +
    K.line(Q, `stroke="${lit ? PAL.lit : col}" stroke-opacity="${f(op)}" stroke-width="${f(w * 2.2)}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" fill="none"`); };
const plateM = (K, M, u0, v0, w, h, lit) => K.poly([M(u0, v0), M(u0 + w, v0), M(u0 + w, v0 + h), M(u0, v0 + h)], lit ? PAL.lit : fillFor('hi', 0.5), lit ? LITS : ST('hi', 0.9));

// ==== C: the capacitor close-up ======================================================================================
// Can: axis z at (0, 0), radius 32, z 0..120 (a 2.5 in x 4.75 in can). Top: HERM (-17, 6), C (0, -11), FAN (17, 6).
// Back panel of the control box at y 40..46. Contactor to the right at x 80..140. Meter on the left.
const CAM_C = camera(-30, 36), KC = kit(CAM_C), R = 32, HC = 120;
const TERM = { herm: [-17, 6], c: [0, -11], fan: [17, 6] };
const topZ = (x, y, b) => HC + 2 + 11 * b * (1 - Math.min(1, Math.hypot(x, y) / R));
const CP = { can: [0, -R, 60], top: [0, 0, HC + 4], herm: [-17, 6, HC + 14], c: [0, -11, HC + 14], fan: [17, 6, HC + 14], contactor: [110, 0, 90],
  meter: [-140, -60, 110], label: [0, -R, 70], roll: [-14, 0, 60], strap: [0, -R - 2, 40], panel: [40, 40, 160], compWire: [160, -10, 30], fanWire: [-60, 20, 200] };
function viewC(t, o = {}) {
  const K = KC, C = CAM_C, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const b = clamp(o.bulge || 0), leak = clamp(o.leak || 0), cut = clamp(o.cut || 0), heat = clamp(o.heat || 0), meter = clamp(o.meter || 0), zap = clamp(o.zap || 0);
  const canLit = lit('can');
  let s = '';
  // back panel of the control box with screws and a knockout, and its floor lip
  s += S.box(-130, 190, 40, 48, -8, 230, 'lo', false);
  for (const [x, z] of [[-115, 15], [175, 15], [-115, 215], [175, 215]]) s += dotAt(K, [x, 39.5, z], 2.4, PAL.ground, ST('hi', 0.9));
  s += S.box(-130, 190, -70, 48, -8, 0, 'lo', false);
  for (let x = -110; x < 190; x += 20) s += K.line([[x, -70, 0.5], [x, 40, 0.5]], ST('lo', 0.6, 0.4));
  // contactor: base, coil housing, two big line terminals with screws, the contact bar
  { const CN = lit('contactor');
    s += S.box(80, 145, -5, 40, 10, 30, 'lo', false) + S.box(84, 141, -2, 38, 30, 120, 'mid', CN);
    for (const z of [48, 100]) for (const x of [96, 128]) s += S.box(x - 9, x + 9, -8, -2, z - 9, z + 9, 'hi', CN) + dotAt(K, [x, -8.5, z], 2.6, CN ? PAL.ground : PAL.line);
    s += S.box(92, 133, -6, -2, 70, 78, 'hi', lit('bar')); s += faceText(K, (u, v) => [u, -2.5, v], 112, 86, 6, 'CONTACTOR', { fill: CN ? PAL.ground : PAL.dim, w: 600 }); }
  // strap ears screwed to the panel behind the can
  for (const sg of [-1, 1]) s += S.box(sg * 30 - 5, sg * 30 + 5, 22, 40, 0, 12, 'mid', false) + dotAt(K, [sg * 30, 21.5, 6], 1.8, PAL.ground);
  // the can: inside first (seen once the front half is cut away), then the shell over it
  if (cut > 0.01) { const op = Math.min(1, cut * 1.5);
    // the cut face: a plane through the axis, facing the viewer; the roll is the stripes, oil fills round it
    const cy = 0, ax = [Math.cos(-30 * deg), Math.sin(-30 * deg), 0], M2 = (u, z) => [u * ax[0], u * ax[1] + cy, z];
    s += K.poly(ringAt([0, 0, 0], [0, 0, 1], R, 48).filter(p => dot(sub(p, [0, 0, 0]), C.d) >= 0).concat([]).map(p => p), fillFor('lo', 0.5), ST('lo', 0.8, 0.5 * op));
    s += K.poly([M2(-R, 2), M2(R, 2), M2(R, HC), M2(-R, HC)], OIL, `fill-opacity="${f(0.35 * op)}" ${ST('hi', 1.2, op)}`);
    const RL = lit('roll');
    for (const sg of [-1, 1]) { for (let r = 7; r <= 27; r += 1.6) s += K.line([M2(sg * r, 10), M2(sg * r, HC - 12)], RL ? `stroke="${PAL.lit}" stroke-opacity="${f(op)}" stroke-width="1.2" vector-effect="non-scaling-stroke"` : ST('hi', 0.8, 0.8 * op));
      s += K.poly([M2(sg * 6, 10), M2(sg * 28, 10), M2(sg * 28, HC - 12), M2(sg * 6, HC - 12)], RL ? PAL.lit : 'none', `fill-opacity="${f(RL ? 0.25 * op : 0)}" ${ST(RL ? 'lit' : 'hi', 1.2, op)}`); }
    s += K.poly([M2(-5, 6), M2(5, 6), M2(5, HC - 6), M2(-5, HC - 6)], fillFor('mid', 0.8), ST('hi', 1, op));          // the core
    for (const sg of [-1, 1]) s += K.line([M2(sg * 20, HC - 12), M2(sg * 20, HC - 4), M2(sg * 17, HC + 2)], ST('mid', 1.3, op));   // tabs up to the terminals
    s += K.poly([M2(-R, 0), M2(-R + 2, 0), M2(-R + 2, HC + 2), M2(-R, HC + 2)], 'url(#hatch)', ST('hi', 0.8, op)) + K.poly([M2(R - 2, 0), M2(R, 0), M2(R, HC + 2), M2(R - 2, HC + 2)], 'url(#hatch)', ST('hi', 0.8, op)); }
  { const op = 1 - cut, g = op < 0.999 ? `<g opacity="${f(op)}">` : '<g>';
    s += g + S.tube([0, 0, 0], [0, 0, HC], R, 'mid', canLit, { n: 48 });
    for (const z of [8, HC - 8]) s += K.line(front([0, 0, z], [0, 0, 1], R + 0.4, 48, C), ST('hi', 1, 0.8));
    // label plate on the front of the can (flat, like the printed sticker)
    { const n = norm([C.d[0], C.d[1], 0]), c0 = add([0, 0, 0], scl(n, -(R + 0.5))), u = norm(cross([0, 0, 1], n)), M = (a, z) => add(add(c0, scl(u, a)), [0, 0, z]);
      s += K.poly([M(-21, 8), M(21, 8), M(21, 74), M(-21, 74)], canLit ? PAL.lit : fillFor('hi', 0.55), canLit ? LITS : ST('hi', 0.9));
      s += faceText(K, M, 0, 60, 12, '45 + 5 \u00B5F', { fill: canLit ? PAL.ground : PAL.line, w: 800 }) + faceText(K, M, 0, 48, 8, '440 VAC', { fill: canLit ? PAL.ground : PAL.dim, w: 600 }) + faceText(K, M, 0, 39, 6.5, '\u00B16%  50/60 Hz', { fill: canLit ? PAL.ground : PAL.dim, w: 600 });
      for (let k = 0; k < 3; k++) s += K.line([M(-14, 16 + 6 * k), M(k === 2 ? 4 : 14, 16 + 6 * k)], ST('lo', 0.7, 0.8)); }
    if (heat > 0.01) s += K.poly(ringAt([0, 0, 0], [0, 0, 1], R, 32).filter(p => dot(sub(p, [0, 0, 0]), C.d) < 0).concat(ringAt([0, 0, HC], [0, 0, 1], R, 32).filter(p => dot(sub(p, [0, 0, HC]), C.d) < 0).reverse()), HOT, `fill-opacity="${f(0.3 * heat)}"`);
    // the top: a flat lid, or a swollen dome when it has failed
    s += cone(K, C, [0, 0, HC], [0, 0, HC + 2 + 11 * b], R, 6 + 20 * (1 - b), 'hi', { n: 48, solid: lit('top') ? PAL.lit : undefined });
    s += K.line(ringAt([0, 0, HC + 2], [0, 0, 1], R - 3, 48).concat([ringAt([0, 0, HC + 2], [0, 0, 1], R - 3, 48)[0]]), ST('lo', 0.8, 0.6 * (1 - b)));
    s += '</g>'; }
  // terminals: an insulated post with spade tabs, label engraved beside it
  for (const [k, [x, y]] of Object.entries(TERM)) { const z = topZ(x, y, b) - (cut > 0.5 ? 0 : 0), TL = lit(k);
    s += S.tube([x, y, z - 2], [x, y, z + 8], 7.5, 'mid', TL, { n: 20 });
    const n = k === 'c' ? 4 : 3;
    for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI + 0.3, d = [Math.cos(a), Math.sin(a), 0];
      const P = [add([x, y, z + 8], scl(d, 4)), add([x, y, z + 8], scl(d, 9)), add([x, y, z + 15], scl(d, 9)), add([x, y, z + 15], scl(d, 4))];
      s += K.poly(P, TL ? PAL.lit : fillFor('hi', 0.8), TL ? LITS : ST('hi', 0.9)); }
    s += faceText(K, (u, v) => [u, v, topZ(x, y - 13, b) + 0.6], x, y - 15, 6.5, k.toUpperCase(), { fill: TL ? PAL.lit : PAL.line, w: 800 }); }
  // wires, pushed onto the tabs: HERM to the compressor (down and right), FAN up to the fan motor, C to the contactor
  const tz = k => topZ(...TERM[k], b) + 12;
  s += wire(K, [[-17, 6, tz('herm')], [-24, 14, HC + 30], [-60, 24, HC + 20], [-100, 24, 60], [-120, 10, 4]], COPPER, { w: 2, lit: lit('hermWire') });
  s += wire(K, [[17, 6, tz('fan')], [22, 20, HC + 36], [10, 30, HC + 80], [-30, 32, 225]], PAL.dim, { w: 1.6, lit: lit('fanWire') });
  s += wire(K, [[0, -11, tz('c')], [8, -22, HC + 26], [50, -24, HC + 10], [96, -12, 104]], PAL.line, { w: 1.8, lit: lit('cWire') });
  s += wire(K, [[128, -12, 100], [150, -30, 150], [170, -30, 225]], PAL.line, { w: 1.8 });
  // mounting strap round the can, screwed to the panel
  { const P = front([0, 0, 6], [0, 0, 1], R + 1.5, 48, C); s += K.line(P, `stroke="${PAL.line}" stroke-width="5" vector-effect="non-scaling-stroke" stroke-opacity="${f(1 - cut * 0.6)}"`);
    s += K.line(P, `stroke="${mix(PAL.ground, PAL.line, 0.5)}" stroke-width="3" vector-effect="non-scaling-stroke" stroke-opacity="${f(1 - cut * 0.6)}"`);
    }
  // oil leaking from under the top and down the can, a pool on the floor
  if (leak > 0.01) { const n = norm([C.d[0], C.d[1], 0]), c0 = scl(n, -(R + 0.8)), u = norm(cross([0, 0, 1], n));
    const L = 0.25 + 0.75 * leak;
    for (const [a, w] of [[10, 5], [-6, 3.5]]) { const P = []; for (const z of range(HC, HC - 120 * L * (a > 0 ? 1 : 0.6), 10)) P.push(add(add(c0, scl(u, a + 1.5 * Math.sin(z * 0.15))), [0, 0, z]));
      s += `<polyline points="${P.map(p => K.P(p)).map(q => f(q[0]) + ',' + f(q[1])).join(' ')}" fill="none" stroke="${OIL}" stroke-width="${f(w * 0.5)}" stroke-linecap="round" stroke-opacity="${f(0.75 * leak)}"/>`; }
    s += K.poly(ringAt([-12, -40, 0.8], [0, 0, 1], 8 + 12 * leak, 24), OIL, `fill-opacity="${f(0.5 * leak)}" ${ST('hi', 0.8, leak)}`); }
  // heat shimmer rising off the top
  if (heat > 0.01) for (let k = 0; k < 5; k++) { const ph = (t * 0.5 + k / 5) % 1, x = -24 + 12 * k, P = [];
    for (const z of range(0, 70, 14)) P.push([x + 5 * Math.sin(z * 0.12 + t * 3 + k), -4, HC + 30 + ph * 60 + z]);
    s += K.line(P, `stroke="${HOT}" stroke-opacity="${f(0.8 * heat * Math.sin(Math.PI * ph))}" stroke-width="2" vector-effect="non-scaling-stroke" fill="none"`); }
  // a spark jumping between HERM and C: the stored charge
  if (zap > 0.01) { const a = [-17, 6, tz('herm') + 4], c = [0, -11, tz('c') + 4], P = [a];
    for (let k = 1; k < 6; k++) { const u = k / 6, j = (hash(k + Math.floor(t * 14) * 7) - 0.5) * 10; P.push(add(add(scl(a, 1 - u), scl(c, u)), [j, -j * 0.5, 6 + j])); } P.push(c);
    const q = K.P(add(scl(a, 0.5), scl(c, 0.5)));
    s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="40" fill="url(#arcG)" fill-opacity="${f(zap)}"/>` + K.line(P, `stroke="#ffffff" stroke-opacity="${f(zap)}" stroke-width="2.4" vector-effect="non-scaling-stroke" fill="none"`); }
  // a capacitance meter with its leads on C and HERM
  if (meter > 0.01) { const op = meter, ML = lit('meter'), g = `<g opacity="${f(op)}">`;
    let m = g + S.box(-250, -160, -80, -56, 0, 170, 'mid', ML) + S.box(-242, -168, -81, -78, 90, 160, 'lo', false);
    const MF = (u, v) => [u, -81.5, v];
    m += K.poly([MF(-240, 124), MF(-170, 124), MF(-170, 154), MF(-240, 154)], DARK, ST('hi', 1));
    m += faceText(K, MF, -205, 131, 22, o.read || '45.0', { fill: lit('read') ? PAL.lit : PAL.line, w: 800 }) + faceText(K, MF, -176, 118, 7, '\u00B5F', { fill: PAL.dim, anchor: 'end', w: 600 });
    m += K.poly(ringAt([-205, -81.5, 64], [0, 1, 0], 20, 32), fillFor('hi', 0.6), ST('hi', 1.1)) + K.line([[-205, -82, 64], [-192, -82, 74]], ST('hi', 2));
    for (const x of [-230, -180]) m += dotAt(K, [x, -81, 20], 4, DARK, ST('hi', 1));
    m += wire(K, [[-230, -84, 20], [-200, -110, 10], [-90, -70, 120], [-30, -20, HC + 30], [-17, 6, tz('herm') + 2]], PAL.line, { w: 1.3 });
    m += wire(K, [[-180, -84, 20], [-150, -110, 10], [-60, -80, 110], [-6, -40, HC + 34], [0, -11, tz('c') + 2]], HOT, { w: 1.3 });
    s += m + '</g>'; }
  return s;
}

// ==== M: a PSC motor cut open, end on ================================================================================
// Axis along y through (0, 0, 0). Stator: outer r 120, bore r 66, 80 deep (y 0..80). Main winding coils top and bottom,
// the second winding left and right. Rotor r 62 with 18 bars. The capacitor stands on the right, in series with the
// second winding. A scope plate above shows both currents: main (line colour) and second (accent).
const CAM_M = camera(-22, 16), KM = kit(CAM_M), OM = 0.55;                        // OM: drawn mains frequency, slowed (Hz)
const MP = { stator: [0, 0, 110], main: [0, -14, 82], aux: [82, -14, 0], rotor: [0, -6, 30], field: [0, -30, 0], cap: [230, 0, -60], scope: [0, 60, 250], shaft: [0, -70, 0] };
function viewM(t, o = {}) {
  const K = KM, C = CAM_M, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const on = clamp(o.power === undefined ? 1 : o.power), ph = clamp(o.phase || 0), hum = clamp(o.hum || 0);
  const w = 2 * Math.PI * OM * t, im = Math.cos(w) * on, ia = Math.sin(w) * on * ph;
  const F = (x, z, y = 0) => [x, y, z];
  let s = '';
  // base plate and feet
  s += S.box(-200, 200, -40, 120, -165, -140, 'lo', false);
  for (const x of [-150, 150]) s += S.box(x - 30, x + 30, 0, 80, -140, -118, 'mid', false);
  // scope plate behind: both currents over two cycles, a cursor at now
  { const SL = lit('scope'), M = (u, v) => [u, 130, v];
    s += S.box(-190, 190, 130, 140, 150, 330, 'lo', SL);
    s += plateM(K, M, -175, 160, 350, 160, false);
    s += K.line([M(-165, 240), M(165, 240)], ST('lo', 0.7, 0.6)) + K.line([M(-165, 170), M(-165, 310)], ST('lo', 0.7, 0.6));
    const curve = (fn, st) => K.line(range(-165, 165, 80).map(u => M(u, 240 + 55 * fn(w + (u - 120) / 330 * 4 * Math.PI))), st);
    s += curve(x => Math.cos(x) * on, `stroke="${PAL.line}" stroke-width="2.2" vector-effect="non-scaling-stroke" fill="none"`);
    s += curve(x => Math.sin(x) * on * ph, `stroke="${HOT}" stroke-width="2.2" stroke-opacity="${f(0.25 + 0.75 * ph)}" vector-effect="non-scaling-stroke" fill="none"`);
    s += K.line([M(120, 170), M(120, 310)], ST('hi', 1, 0.7)) + dotAt(K, M(120, 240 + 55 * im), 4, PAL.line) + (ph > 0.05 ? dotAt(K, M(120, 240 + 55 * ia), 4, HOT, `fill-opacity="${f(ph)}"`) : '');
    s += faceText(K, M, -160, 296, 12, 'MAIN', { fill: PAL.line, anchor: 'start', w: 800 }) + faceText(K, M, -110, 296, 12, '2ND WINDING', { fill: HOT, anchor: 'start', w: 800, op: 0.3 + 0.7 * ph }); }
  // stator: a ring of laminations, the back face first, then the bore and the front face with its slots
  s += S.tube([0, 80, 0], [0, 0, 0], 120, 'mid', lit('stator'), { n: 64 });
  { const Fr = (r, a) => F(r * Math.cos(a), r * Math.sin(a), -0.5);
    s += K.poly(ringAt([0, -0.5, 0], [0, 1, 0], 120, 64), fillFor('mid', 0.9), ST('hi', 1.4));
    s += K.poly(ringAt([0, -0.5, 0], [0, 1, 0], 66, 48), DARK, ST('hi', 1.2));
    for (let k = 0; k < 24; k++) { const a = k * 15 * deg + 7.5 * deg; s += K.poly([Fr(68, a - 0.05), Fr(98, a - 0.07), Fr(98, a + 0.07), Fr(68, a + 0.05)], DARK, ST('lo', 0.7, 0.8)); }
    for (let k = 0; k < 48; k++) { const a = k * 7.5 * deg; s += K.line([Fr(104, a), Fr(119, a)], ST('lo', 0.5, 0.35)); }
    for (const a of [45, 135, 225, 315]) s += dotAt(K, Fr(110, a * deg), 3, PAL.ground, ST('hi', 1)); }
  // rotor: squirrel cage turning (or only buzzing in place)
  { const rot = (o.th || 0) * deg + hum * 1.5 * deg * Math.sin(t * 2 * Math.PI * 7.3), RL = lit('rotor');
    s += K.poly(ringAt([0, -2, 0], [0, 1, 0], 62, 48), RL ? PAL.lit : fillFor('hi', 0.55), RL ? LITS : ST('hi', 1.3));
    for (let k = 0; k < 18; k++) { const a = rot + k * 20 * deg; s += dotAt(K, F(52 * Math.cos(a), 52 * Math.sin(a), -2.5), 3.6, RL ? PAL.ground : DARK, ST('hi', 0.8)); }
    s += K.poly(ringAt([0, -2.5, 0], [0, 1, 0], 44, 40), 'none', ST(RL ? 'lit' : 'lo', 0.8, 0.7));
    for (let k = 0; k < 6; k++) { const a = rot + k * 60 * deg; s += K.line([F(16 * Math.cos(a), 16 * Math.sin(a), -2.5), F(40 * Math.cos(a), 40 * Math.sin(a), -2.5)], ST('lo', 1, 0.7)); }
    s += S.tube([0, -2, 0], [0, -70, 0], 10, 'hi', lit('shaft'), { n: 20 });
    s += K.line([F(0, 0, -70.5), F(8 * Math.cos(rot), 8 * Math.sin(rot), -70.5)], ST('lo', 2));                         // keyway mark shows the turn
    if (hum > 0.01) for (let k = 0; k < 3; k++) { const p2 = (t * 2 + k / 3) % 1; s += K.line(ringAt([0, -40, 0], [0, 1, 0], 130 + 60 * p2, 64), `stroke="${PAL.line}" stroke-opacity="${f(0.5 * hum * (1 - p2))}" stroke-width="1.3" vector-effect="non-scaling-stroke" fill="none"`); } }
  // windings: end turns bulging out of the slots in front; brightness follows each current
  const coil = (a0, I, col, L) => { const P = range(a0 - 38, a0 + 38, 16).map(a => F(84 * Math.cos(a * deg), 84 * Math.sin(a * deg), -10 - 6 * Math.cos((a - a0) * deg * 2.3)));
    const op = 0.45 + 0.55 * Math.abs(I); return cable(K, P, 13, L ? PAL.lit : col, { edge: L ? PAL.ground : PAL.line, op }); };
  const ML = lit('main'), AL = lit('aux');
  for (const a of [90, 270]) s += coil(a, im, mix(DARK, PAL.line, 0.35 + 0.65 * Math.abs(im)), ML);
  for (const a of [0, 180]) s += coil(a, ia, mix(DARK, HOT, 0.2 + 0.8 * Math.abs(ia) * ph + 0.2 * ph), AL);
  // the field: an arrow through the bore, flipping (one winding) or turning (both)
  if (on > 0.01) { const bx = ia, bz = im, L = Math.hypot(bx, bz), FL = lit('field');
    if (L > 0.04) { const u = [bx / L, bz / L], len = 58 * L, tip = F(u[0] * len, u[1] * len, -34), tail = F(-u[0] * len, -u[1] * len, -34);
      const nrm = [-u[1], u[0]], hd = 16 * Math.min(1, L * 1.5);
      s += K.line([tail, tip], `stroke="${PAL.ground}" stroke-width="10" vector-effect="non-scaling-stroke" stroke-linecap="round"`) + K.line([tail, tip], `stroke="${FL ? '#ffffff' : HOT}" stroke-width="6" vector-effect="non-scaling-stroke" stroke-linecap="round"`);
      s += K.poly([tip, F(u[0] * (len - hd) + nrm[0] * hd * 0.6, u[1] * (len - hd) + nrm[1] * hd * 0.6, -34), F(u[0] * (len - hd) - nrm[0] * hd * 0.6, u[1] * (len - hd) - nrm[1] * hd * 0.6, -34)], FL ? '#ffffff' : HOT, ST('hi', 1.2));
      s += faceText(K, (a, b) => F(a, b, -34), -u[0] * len - 10 * u[0], -u[1] * len - 18, 0.01, '', {}); } }
  // supply leads from the left, the capacitor on the right in series with the second winding
  s += cable(K, [[-260, -30, 40], [-180, -20, 60], [-110, -12, 70], [-40, -12, 86]], 4, lit('supply') ? PAL.lit : PAL.line, {});
  s += cable(K, [[-260, -30, 20], [-170, -20, 10], [-110, -12, -40], [-40, -12, -86]], 4, lit('supply') ? PAL.lit : PAL.dim, {});
  { const CL = lit('cap'), c = [230, 0, -120];
    s += cable(K, [[-260, -30, 20], [-240, -60, -100], [100, -60, -128], [200, -20, -122]], 3.5, PAL.dim, { op: 0.9 });
    s += cable(K, [[230, 0, 10], [220, -20, 60], [150, -20, 40], [96, -12, 10]], 3.5, CL ? PAL.lit : HOT, { edge: CL ? PAL.ground : PAL.line, op: 0.5 + 0.5 * ph });
    s += S.tube(c, add(c, [0, 0, 120]), 26, 'mid', CL, { n: 32 }) + cone(K, C, add(c, [0, 0, 120]), add(c, [0, 0, 124]), 26, 16, 'hi', { n: 32, solid: CL ? PAL.lit : undefined });
    for (const dx of [-9, 9]) s += S.tube(add(c, [dx, 0, 124]), add(c, [dx, 0, 134]), 4, 'hi', CL, { n: 12 }); }
  return s;
}

// ==== D: the outdoor disconnect on the wall ==========================================================================
// House wall in the plane y = 0 (outside face), x -300..300, z -200..400. Box x -90..90, y -70..0, z 0..240, door hinged
// on the left and swung open toward the viewer. Pull-out block in the middle; pulled = it slides out 90 mm (power off).
const CAM_D = camera(-28, 20), KD = kit(CAM_D);
const DP = { box: [0, -70, 120], block: [0, -110, 125], handle: [0, -130, 125], conduit: [60, -30, -100], wall: [-200, 0, 300] };
function viewD(t, o = {}) {
  const K = KD, C = CAM_D, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]), pull = clamp(o.pulled || 0);
  let s = '';
  // siding on the wall, ground below
  s += S.box(-320, 320, 0, 30, -200, 420, 'lo', false);
  for (let z = -180; z < 420; z += 40) s += K.line([[-320, -0.5, z], [320, -0.5, z]], ST('lo', 0.7, 0.5));
  s += S.box(-320, 320, -260, 30, -230, -200, 'lo', false);
  // conduit from the box down to the ground and off toward the unit
  s += S.tube([60, -30, 0], [60, -30, -200], 13, 'mid', false, { n: 18 }) + S.tube([-60, -30, 0], [-60, -30, -120], 13, 'mid', false, { n: 18 });
  s += S.tube([-60, -30, -120], [-60, -200, -150], 13, 'mid', false, { n: 18 });
  // the box with its open door
  const BL = lit('box');
  s += S.box(-90, 90, -70, 0, 0, 240, 'mid', BL);
  s += S.box(-82, 82, -71, -66, 8, 232, 'lo', false);
  s += S.box(-60, 60, -72, -68, 40, 210, 'mid', false);
  // fuse clips / jaws inside, seen when the block is out
  for (const x of [-30, 30]) for (const z of [90, 160]) s += S.box(x - 8, x + 8, -76, -72, z - 10, z + 10, 'hi', false);
  // pull-out block: slides out along -y, handle on its face, ON / OFF engraved
  { const y = -72 - 90 * pull, PL = lit('block');
    s += S.box(-50, 50, y - 26, y, 85, 165, 'hi', PL);
    s += S.box(-26, 26, y - 40, y - 26, 118, 132, 'mid', PL) + S.box(-30, -22, y - 40, y - 26, 108, 142, 'mid', PL) + S.box(22, 30, y - 40, y - 26, 108, 142, 'mid', PL);
    s += faceText(K, (u, v) => [u, y - 26.5, v], 0, 95, 14, pull > 0.5 ? 'OFF' : 'ON', { fill: PL ? PAL.ground : PAL.line, w: 800 }); }
  // door hinged on the left edge (x -90), opened about 110 degrees toward the viewer
  { const a = 110 * deg, hx = -90, hy = -70, P = (d, z) => [hx + d * Math.cos(a), hy - d * Math.sin(a), z];
    const D = [[0, 0], [180, 0], [180, 240], [0, 240]];
    s += K.poly(D.map(([d, z]) => P(d, z)), fillFor('mid', 0.9), ST('hi', 1.3));
    s += K.poly([[20, 20], [160, 20], [160, 220], [20, 220]].map(([d, z]) => P(d, z)), 'none', ST('lo', 0.8, 0.7));
    s += faceText(K, (u, v) => P(u, v), 90, 150, 16, 'DANGER', { fill: HOT, w: 800 }) + faceText(K, (u, v) => P(u, v), 90, 128, 10, 'HIGH VOLTAGE', { fill: PAL.line, w: 600 }); }
  s += plateM(K, (u, v) => [u, -70.5, v], 50, 214, 30, 16, false);
  return s;
}

const api = Object.assign({}, { viewC, viewM, viewD, KC, KM, KD, CP, MP, DP, CAM_C, CAM_M, CAM_D, OM,
  viewU: Co.viewU, KU: Co.KU, UP: Co.UP, viewT: Co.viewT, KT: Co.KT, TP: Co.TP });
if (typeof module !== 'undefined') module.exports = api; else root.Cap = api;
})(typeof window !== 'undefined' ? window : globalThis);
