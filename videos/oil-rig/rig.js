// How an oil rig works: blueprint drawings, metres, z up. Browser (window.Rig) or Node.
// Truth model: real rigs, simplified but true in layout and proportion (vertical depth is compressed where noted).
//  D  Deepsea Atlantic, a GVA 7500 semi-submersible drilling rig: twin pontoons, four columns, box deck, one derrick
//     with two well centres, top drive, heave compensator, pipe stands, driller's cabin, mud pumps, shale shakers,
//     cranes, helideck, living quarters, free-fall lifeboats, azimuth thrusters (dynamic positioning); the riser runs
//     down to the blowout preventer on the seabed (water depth compressed).
(function (root) {
const Pl = root.Plane || require('../plane-brakes/plane.js');
const Pr = root.Press || require('../hydraulic-press/press.js');
const St = root.Start || require('../car-wont-start/start.js');
const { kit, camera, ST, PAL, mix, range, clamp, f, deg, fillFor, norm, cross, add, scl, sub, dot, lerp } = Pl.lib;
const { solids } = Pr, { faceText, ringAt, dotAt, sm } = St;
const LITS = `stroke="${PAL.ground}" stroke-width="1.3" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
const SEA = mix(PAL.ground, PAL.dim, 0.18), DEEP = mix(PAL.ground, '#000000', 0.25), MUD = mix(PAL.lit, PAL.ground, 0.45);
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lw = (tone, w = 1, op = 1) => ST(tone, w, op);
// a lattice tower: square section from w0 at z0 to w1 at z1, centred on (cx, cy); girts every step, X braces on the
// faces that face the camera
function lattice(K, C, cx, cy, z0, z1, w0, w1, { step = 6, tone = 'hi', lit = false, sw = 1.2, braces = true } = {}) {
  const st = lit ? `stroke="${PAL.lit}" stroke-width="${sw + 0.6}" vector-effect="non-scaling-stroke" stroke-linecap="round"` : lw(tone, sw);
  const stb = lit ? `stroke="${PAL.lit}" stroke-opacity="0.8" stroke-width="${sw}" vector-effect="non-scaling-stroke"` : lw(tone, sw * 0.7, 0.75);
  const corner = (i, z) => { const w = lerp(w0, w1, (z - z0) / (z1 - z0)) / 2, sx = [-1, 1, 1, -1][i], sy = [-1, -1, 1, 1][i]; return [cx + sx * w, cy + sy * w, z]; };
  let back = '', front = '';
  const zs = []; for (let z = z0; z < z1 - 1e-6; z += step) zs.push(z); zs.push(z1);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, a0 = corner(i, z0), b0 = corner(j, z0), mid = scl(add(a0, b0), 0.5), n = norm(sub(mid, [cx, cy, z0]));
    const isFront = dot(n, C.d) < 0; let s = '';
    for (let k = 0; k < zs.length; k++) { s += K.line([corner(i, zs[k]), corner(j, zs[k])], stb);
      if (braces && k + 1 < zs.length) s += K.line([corner(i, zs[k]), corner(j, zs[k + 1])], stb) + K.line([corner(j, zs[k]), corner(i, zs[k + 1])], stb); }
    if (isFront) front += s; else back += s; }
  for (let i = 0; i < 4; i++) { const leg = K.line([corner(i, z0), corner(i, z1)], st); const n = norm(sub(corner(i, z0), [cx, cy, z0])); if (dot(n, C.d) < -0.2) front += leg; else back += leg; }
  return { back, front, corner };
}

// ---- the fleet that built Johan Sverdrup, in metres (x along the hull, bow toward xb). Each maker returns svg strings:
// u (under the sea tint) and a (above it). Faces toward -x and -y are the ones the cameras see.
function fleet(K, C, S, t) {
  const bx = (xa, xb, y0, y1, z0, z1, tone, L) => S.box(Math.min(xa, xb), Math.max(xa, xb), y0, y1, z0, z1, tone, L);
  const hull = (plan, z0, z1, tone, L) => S.ext(plan, ([u, v], w) => [u, v, w], z0, z1, tone, L);
  // a ship's plan: square stern at xs, pointed bow at xb
  const plan = (xs, xb, y0, y1, bowLen) => { const d = Math.sign(xb - xs), yc = (y0 + y1) / 2, xk = xb - d * bowLen; return [[xs, y0], [xk, y0], [xb, yc], [xk, y1], [xs, y1]]; };
  const thin = (tone = 'hi', w = 0.8, op = 0.85) => lw(tone, w, op);
  const litSt = (L, w = 1.4) => L ? `stroke="${PAL.lit}" stroke-width="${w + 0.8}" vector-effect="non-scaling-stroke" stroke-linecap="round"` : lw('hi', w);
  // a row of windows along a face (a to b at height z)
  const win = (a, b, n, h = 1.8) => { let s = ''; for (let i = 0; i < n; i++) { const u0 = (i + 0.2) / n, u1 = (i + 0.8) / n, p = add(a, scl(sub(b, a), u0)), q = add(a, scl(sub(b, a), u1));
    s += K.poly([p, q, add(q, [0, 0, h]), add(p, [0, 0, h])], PAL.dim, 'fill-opacity="0.5" stroke="none"'); } return s; };
  // a railing along a polyline at deck height
  const rail = (pts, h = 1.2) => { let s = K.line(pts.map(p => add(p, [0, 0, h])), thin('hi', 0.6, 0.7)); for (let i = 0; i + 1 < pts.length; i++) { const L = Math.hypot(...sub(pts[i + 1], pts[i])), n = Math.max(1, Math.round(L / 6));
    for (let k = 0; k <= n; k++) { const p = add(pts[i], scl(sub(pts[i + 1], pts[i]), k / n)); s += K.line([p, add(p, [0, 0, h])], thin('hi', 0.5, 0.6)); } } return s; };
  // a helideck: octagon on posts with a ring and an H
  const heli = (c, r) => { const oct = range(0, 2 * Math.PI, 8).slice(0, 8).map(a => [c[0] + r * Math.cos(a + Math.PI / 8), c[1] + r * Math.sin(a + Math.PI / 8), c[2]]);
    let s = K.poly(oct, fillFor('mid', 0.95), lw('hi', 1.1)) + K.line(range(0, 2 * Math.PI, 33).map(a => [c[0] + r * 0.62 * Math.cos(a), c[1] + r * 0.62 * Math.sin(a), c[2] + 0.05]), lw('hi', 0.8, 0.8));
    const h = r * 0.28; s += K.line([[c[0] - h, c[1] - h * 0.7, c[2] + 0.05], [c[0] + h, c[1] - h * 0.7, c[2] + 0.05]], lw('hi', 1)) + K.line([[c[0] - h, c[1] + h * 0.7, c[2] + 0.05], [c[0] + h, c[1] + h * 0.7, c[2] + 0.05]], lw('hi', 1)) + K.line([[c[0], c[1] - h * 0.7, c[2] + 0.05], [c[0], c[1] + h * 0.7, c[2] + 0.05]], lw('hi', 1));
    return s; };
  // a lattice boom: two chords from the foot points to the tip, laced in a zigzag
  const boom = (b0, b1, tip, L, n = 12) => { const st = litSt(L, 1.5); let s = K.line([b0, tip], st) + K.line([b1, tip], st);
    for (let i = 0; i < n; i++) { const p = add(b0, scl(sub(tip, b0), i / n)), q = add(b1, scl(sub(tip, b1), (i + 0.5) / n)), r = add(b0, scl(sub(tip, b0), (i + 1) / n)); s += K.line([p, q, r], L ? `stroke="${PAL.lit}" stroke-opacity="0.8" stroke-width="0.9" vector-effect="non-scaling-stroke"` : thin('hi', 0.7, 0.7)); }
    return s; };
  // a hook block hanging at p on a hoist line from the tip
  const hoist = (tip, p, L) => K.line([tip, add(p, [0, 0, 4])], `stroke="${PAL.line}" stroke-width="1" vector-effect="non-scaling-stroke"`) + bx(p[0] - 1.6, p[0] + 1.6, p[1] - 1.2, p[1] + 1.2, p[2] + 1, p[2] + 4, 'hi', L) + K.line([add(p, [0, 0, 1]), p], lw('hi', 1.2));
  // a wake trailing behind a moving hull (stern at s, heading dir along x)
  const wake = (s, dir, w, len = 40) => { let q = ''; for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const u = (t * 0.6 + k / 3) % 1, a = add(s, [-dir * (4 + u * len), sd * (w / 2 + u * len * 0.25), 0.3]), b = add(a, [-dir * 7, sd * 1.5, 0]);
    q += K.line([a, b], `stroke="${PAL.line}" stroke-width="1.1" stroke-opacity="${f(0.75 * (1 - u))}" vector-effect="non-scaling-stroke"`); } return q; };
  // a tow line sagging between two points
  const tow = (a, b, sag = 3) => K.line(range(0, 1, 18).map(u => { const p = add(a, scl(sub(b, a), u)); return [p[0], p[1], Math.max(0.4, p[2] - sag * 4 * u * (1 - u))]; }), lw('hi', 1));
  // a tug: 32 m, a high bow, wheelhouse forward, funnel, towing winch aft (returns its tow hook point too)
  const tug = (x, y, dir, L, moving = true) => { const xs = x - dir * 16, xb = x + dir * 16;
    let a = hull(plan(xs, xb, y - 5.5, y + 5.5, 7), -3, 2.5, 'mid', L);
    a += bx(x + dir * 1, x + dir * 9, y - 3.6, y + 3.6, 2.5, 7.5, 'mid', L) + bx(x + dir * 2.5, x + dir * 8, y - 3, y + 3, 7.5, 10, 'hi', L);
    a += win([Math.min(x + dir * 2.5, x + dir * 8), y - 3.05, 8], [Math.max(x + dir * 2.5, x + dir * 8), y - 3.05, 8], 3, 1.4);
    a += S.tube([x - dir * 1.5, y, 7], [x - dir * 1.5, y, 11.5], 1.1, 'mid', L) + K.line([[x + dir * 5, y, 10], [x + dir * 5, y, 15]], thin()) + K.line([[x + dir * 5, y - 2, 14], [x + dir * 5, y + 2, 14]], thin());
    a += bx(x - dir * 7, x - dir * 11, y - 2.5, y + 2.5, 2.5, 4.6, 'hi', L) + rail([[xs, y - 5.5, 2.5], [x + dir * 9, y - 5.5, 2.5]], 1);
    if (moving) a += wake([xs, y, 0], dir, 11);
    return { a, hook: [x - dir * 14, y, 4.2] }; };
  // a platform supply vessel: 90 m, bridge and quarters forward, long open deck aft with cargo (pipe or containers)
  const psv = (x, y, dir, L, cargo = 'pipe') => { const xs = x - dir * 45, xb = x + dir * 45;
    let a = hull(plan(xs, xb, y - 10, y + 10, 16), -5, 4, 'mid', L);
    a += bx(x + dir * 14, x + dir * 31, y - 9, y + 9, 4, 13, 'mid', L) + bx(x + dir * 16, x + dir * 30, y - 8, y + 8, 13, 17, 'hi', L);
    a += win([Math.min(x + dir * 16, x + dir * 30), y - 8.05, 14.6], [Math.max(x + dir * 16, x + dir * 30), y - 8.05, 14.6], 6, 1.5) + win([Math.min(x + dir * 14, x + dir * 31), y - 9.05, 9], [Math.max(x + dir * 14, x + dir * 31), y - 9.05, 9], 7, 1.3);
    a += K.line([[x + dir * 24, y, 17], [x + dir * 24, y, 25]], thin()) + rail([[xs, y - 10, 4], [x + dir * 14, y - 10, 4]], 1.2);
    if (cargo === 'pipe') for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) a += S.tube([xs + dir * 3, y - 6 + k * 4, 5 + r * 1.9], [x + dir * 9, y - 6 + k * 4, 5 + r * 1.9], 0.9, 'hi', L);
    else for (let k = 0; k < 5; k++) a += bx(xs + dir * (4 + k * 8), xs + dir * (10 + k * 8), y - 7, y + 3, 4, 7, 'hi', L);
    a += wake([xs, y, 0], dir, 20);
    return { a }; };
  // a crawler crane on land at c (ground z): tracks, house, counterweight, a lattice boom to tip, backstays, the hoist
  const crawler = (c, tip, L, hook) => { const [x, y, z] = c; let a = '';
    for (const sy of [1, -1]) a += bx(x - 9, x + 9, y + sy * 3.2 - 1.6, y + sy * 3.2 + 1.6, z, z + 2.6, 'lo', L);
    a += bx(x - 6, x + 6, y - 4.5, y + 4.5, z + 2.6, z + 8, 'mid', L) + bx(x - 11, x - 6, y - 4, y + 4, z + 3.2, z + 8.5, 'hi', L) + bx(x + 3, x + 7, y - 5.5, y - 2.5, z + 4.5, z + 9.5, 'hi', L);
    const f0 = [x + 5, y - 2, z + 8], f1 = [x + 5, y + 2, z + 8], mast = [x - 5, y, z + 22];
    a += K.line([[x - 9, y, z + 8.5], mast, tip], thin('hi', 0.8, 0.8)) + K.line([[x + 2, y, z + 8], mast], thin('hi', 0.9, 0.9)) + boom(f0, f1, tip, L, 10);
    if (hook) a += hoist(tip, hook, false); return a; };
  // a fabrication hall: walls with ribs, a pitched roof, a big door on the -x end
  const shed = (x0, x1, y0, y1, z0, h, L) => { let a = S.box(x0, x1, y0, y1, z0, z0 + h, 'lo', L) + S.ext([[y0, z0 + h], [y1, z0 + h], [(y0 + y1) / 2, z0 + h * 1.25]], ([u, v], w) => [w, u, v], x0, x1, 'mid', L);
    for (let x = x0 + 10; x < x1 - 1; x += 10) a += K.line([[x, y0 - 0.1, z0], [x, y0 - 0.1, z0 + h]], thin('mid', 0.6, 0.7));
    a += K.poly([[x0 - 0.1, y0 + 10, z0], [x0 - 0.1, y1 - 10, z0], [x0 - 0.1, y1 - 10, z0 + h * 0.85], [x0 - 0.1, y0 + 10, z0 + h * 0.85]], 'none', lw('hi', 1, 0.8));
    for (let k = 1; k < 6; k++) a += K.line([[x0 - 0.1, y0 + 10, z0 + h * 0.85 * k / 6], [x0 - 0.1, y1 - 10, z0 + h * 0.85 * k / 6]], thin('mid', 0.5, 0.6)); return a; };
  return { bx, hull, plan, win, rail, heli, boom, hoist, wake, tow, tug, psv, crawler, shed, thin, litSt };
}

// ---- D: Deepsea Atlantic ----------------------------------------------------------------------------------
// x along the pontoons (bow at +x), y across, z up from the pontoon keel. Operating draft 23 m. Deck box z 36..46.
const CAM_D = camera(-36, 17), KD = kit(CAM_D);
const DW = { WL: 23, SEA: -95, DK0: 36, DK1: 46, DF: 54, DC: [0, 0] };
const DP = { rig: [0, 0, 46], derrick: [0, 0, 90], topdrive: [0, 0, 80], floor: [0, 0, 54], cabin: [-11, -12, 58], stands: [7, 8, 70],
  pontoon: [0, -30, 5], column: [40, -30, 30], thruster: [52, -30, -2], riser: [0, 0, 0], bop: [0, 0, -88], seabed: [0, 0, -95],
  pumps: [-30, 18, 50], shakers: [-14, 20, 52], heli: [37, -26, 64.5], lq: [34, -22, 54], boats: [42, -38, 44], crane: [-34, -30, 60],
  pipedeck: [-28, -6, 48], comp: [0, 0, 100], water: [0, 0, 23] };
function viewD(t, o = {}) {
  const K = KD, C = CAM_D, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const heave = (o.heave || 0) * 1.6 * Math.sin(t * 2 * Math.PI / 9), td = clamp(o.td === undefined ? 0.2 : o.td), dpOn = clamp(o.dp || 0), mud = clamp(o.mud || 0);
  const H = p => [p[0], p[1], p[2] + heave];                // the rig moves with the waves; the riser string and seabed don't
  const box = (x0, x1, y0, y1, z0, z1, tone, L, opt) => S.box(x0, x1, y0, y1, z0 + heave, z1 + heave, tone, L, opt);
  let s = '';
  // seabed and the BOP (depth compressed)
  const sb = DW.SEA, G = [[-120, -90, sb], [120, -90, sb], [120, 90, sb], [-120, 90, sb]];
  s += K.poly(G, mix(PAL.ground, PAL.dim, 0.08), lw('lo', 1, 0.6));
  for (let k = 0; k < 40; k++) { const x = -110 + hash(k) * 220, y = -80 + hash(k * 3.3) * 160; s += K.line([[x, y, sb], [x + 3 + 4 * hash(k * 7), y, sb]], lw('lo', 0.8, 0.5)); }
  // o.tmpl: the steel drilling template on the seabed, a frame with well slots the rig drills through
  if (o.tmpl) { const TL = lit('template'); s += S.box(-16, 16, -11, 11, sb, sb + 2.4, 'mid', TL);
    for (const x of [-10.5, -3.5, 3.5, 10.5]) for (const y of [-5, 5]) s += K.line(range(0, 2 * Math.PI, 16).map(q => [x + 2 * Math.cos(q), y + 2 * Math.sin(q), sb + 2.45]), TL ? `stroke="${PAL.ground}" stroke-width="1.2" vector-effect="non-scaling-stroke"` : lw('hi', 1));
    for (const [x, y] of [[-16, -11], [16, -11], [16, 11], [-16, 11]]) s += S.box(x - 1.2, x + 1.2, y - 1.2, y + 1.2, sb, sb + 4, 'hi', TL); }
  { const BL = lit('bop'), z0 = sb, c = [0, 0];
    s += S.box(-6, 6, -6, 6, z0, z0 + 1.2, 'mid', false);                 // template / guide base
    s += S.box(-4, 4, -4, 4, z0 + 1.2, z0 + 3, 'mid', BL);                // wellhead connector
    s += S.box(-3.2, 3.2, -3.2, 3.2, z0 + 3, z0 + 9, 'hi', BL);            // rams
    for (const zz of [z0 + 4.5, z0 + 7.2]) s += S.box(-5.2, 5.2, -1.4, 1.4, zz - 0.9, zz + 0.9, 'mid', BL); // ram bonnets
    s += S.tube([0, 0, z0 + 9], [0, 0, z0 + 12.5], 3, 'hi', BL);           // annular
    s += S.box(-2, 2, -2, 2, z0 + 12.5, z0 + 14.5, 'mid', BL);             // riser connector (LMRP)
    for (const [x, y] of [[-5, 4.5], [5, 4.5]]) s += S.tube([x, y, z0 + 1.2], [x, y, z0 + 8], 0.9, 'mid', false); // accumulator bottles
  }
  // riser from the BOP up to the moonpool (does not heave: the tensioners take up the motion)
  { const RL = lit('riser'); s += S.tube([0, 0, sb + 14.5], [0, 0, DW.DK0 - 2], 0.9, 'hi', RL);
    for (let z = sb + 20; z < DW.WL - 4; z += 9) s += S.tube([0, 0, z], [0, 0, z + 0.7], 1.25, 'mid', RL);   // buoyancy joint flanges
    if (mud > 0.01) { // mud down the drill pipe (inside, lit) and back up the riser (dimmer)
      s += S.flow([[0.3, 0, DW.DK0], [0.3, 0, sb + 10]], PAL.lit, t, 2.2, mud, 30) + S.flow([[-0.8, 0, sb + 14], [-0.8, 0, DW.DK0]], mix(PAL.lit, PAL.line, 0.5), t, 2.2, 0.8 * mud, 22); } }
  // pontoons, thrusters (under water)
  for (const y of [-30, 30]) {
    const PL = lit('pontoon'); s += box(-58, 58, y - 8, y + 8, 0, 9, 'mid', PL);
    s += box(-58, -54, y - 8, y + 8, 0, 9, 'mid', PL);
    for (const x of [-50, -30, 30, 50]) { const TL = lit('thrusters'), c0 = H([x, y, 0]), c1 = H([x, y, -3]);
      s += S.tube(c0, c1, 1, 'mid', TL) + S.tube(add(c1, [0, 0, 0]), add(c1, [0, 0, -2.2]), 2.2, 'hi', TL);
      if (dpOn > 0.01) { const a = (x > 0 ? 1 : -1) * 0.6 + 0.4 * Math.sin(t * 0.5 + x); const dir = [Math.cos(a), Math.sin(a), 0];
        for (let k = 0; k < 3; k++) { const ph = ((t * 0.9 + k / 3) % 1), p0 = add(c1, [0, 0, -1.1]), p1 = add(p0, scl(dir, 4 + 16 * ph));
          s += K.line([add(p0, scl(dir, 3 + 14 * ph)), p1], `stroke="${PAL.dim}" stroke-opacity="${f(dpOn * (1 - ph) * 0.9)}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round"`); } } } }
  // columns (two per pontoon)
  const cols = ''; let colS = '';
  for (const x of [-40, 40]) for (const y of [-30, 30]) colS += box(x - 8, x + 8, y - 8, y + 8, 9, DW.DK0, 'mid', lit('column'));
  s += colS;
  // the sea surface: translucent, so the hull under it shows through tinted
  { const z = DW.WL, W = [[-120, -90, z], [120, -90, z], [120, 90, z], [-120, 90, z]];
    s += K.poly(W, SEA, `fill-opacity="0.55" ${lw('lo', 1, 0.7)}`);
    for (let k = 0; k < 26; k++) { const x = -110 + hash(k * 1.7) * 220, y = -84 + hash(k * 4.1) * 168, L = 6 + 8 * hash(k), sh = 3 * Math.sin(t * 0.8 + k);
      s += K.line([[x + sh, y, z], [x + sh + L, y, z]], lw('lo', 1, 0.5)); }
    // waterline rings where the columns pierce the surface
    for (const x of [-40, 40]) for (const y of [-30, 30]) s += K.line([[x - 8, y - 8, z + heave], [x + 8, y - 8, z + heave], [x + 8, y + 8, z + heave], [x - 8, y + 8, z + heave], [x - 8, y - 8, z + heave]], lw('hi', 1.1, 0.8)); }
  // columns above the water (redrawn so the surface doesn't tint them)
  for (const x of [-40, 40]) for (const y of [-30, 30]) s += box(x - 8, x + 8, y - 8, y + 8, DW.WL - heave, DW.DK0, 'mid', lit('column'));
  // the deck box with its moonpool
  s += box(-46, 46, -40, 40, DW.DK0, DW.DK1, 'mid', lit('deck'));
  // deck edge details: a band of rule lines on the visible sides
  for (let z = DW.DK0 + 3; z < DW.DK1; z += 3) s += K.line([H([46.2, -40, z]), H([46.2, 40, z])], lw('lo', 0.7, 0.6)) + K.line([H([-46, -40.2, z]), H([46, -40.2, z])], lw('lo', 0.7, 0.6));
  const D1 = DW.DK1;
  // pipe deck (aft, -x): racks of drill pipe lying along x
  { const PDL = lit('pipedeck'); s += box(-44, -14, -18, 6, D1, D1 + 0.6, 'lo', false);
    for (let r = 0; r < 5; r++) for (let k = 0; k < 9; k++) { const y = -16 + k * 2.4, z = D1 + 0.6 + 0.4 + r * 0.75; s += S.tube(H([-42, y + (r % 2) * 1.2, z]), H([-16, y + (r % 2) * 1.2, z]), 0.38, 'hi', PDL); } }
  // mud module (aft port corner): pump house with the mud pumps and the shakers in front of the derrick
  { const PU = lit('pumps'); s += box(-44, -20, 10, 38, D1, D1 + 9, 'mid', PU);
    for (let k = 0; k < 4; k++) s += box(-42 + k * 5.6, -38 + k * 5.6, 8.6, 10, D1 + 1, D1 + 6, 'hi', PU);   // pump ends seen through the open side
    for (let k = 0; k < 6; k++) s += K.line([H([-44, 38.1, D1 + 1.5 * (k + 1)]), H([-20, 38.1, D1 + 1.5 * (k + 1)])], lw('lo', 0.7, 0.5));
    const SH = lit('shakers'); s += box(-18, -8, 14, 26, D1, D1 + 4.5, 'mid', SH);
    for (let k = 0; k < 4; k++) s += box(-17.5 + k * 2.4, -16 + k * 2.4, 13, 14, D1 + 2, D1 + 4, 'hi', SH);
    if (mud > 0.01) s += S.flow([H([-8, 20, D1 + 4.5]), H([-14, 20, D1 + 4.5]), H([-20, 22, D1 + 6])], mix(PAL.lit, PAL.line, 0.5), t, 2, mud, 10); }
  // living quarters (bow starboard, -y), with windows, and the lifeboats hanging off the side
  { const LQ = lit('lq'); s += box(22, 46, -40, -14, D1, D1 + 12, 'mid', LQ) + box(26, 46, -40, -20, D1 + 12, D1 + 16, 'mid', LQ);
    for (let fl = 0; fl < 3; fl++) for (let k = 0; k < 10; k++) { const x = 24 + k * 2.2, z = D1 + 2 + fl * 3.6; s += K.poly([H([x, -40.2, z]), H([x + 1.2, -40.2, z]), H([x + 1.2, -40.2, z + 1.6]), H([x, -40.2, z + 1.6])], LQ ? PAL.ground : mix(PAL.ground, PAL.dim, 0.35), lw('lo', 0.6, 0.6)); }
    for (let k = 0; k < 3; k++) { const BL = lit('boats'), x = 26 + k * 7, y = -41.5, z = D1 + 3; // free-fall boats on ramps pointing down at the sea
      const P = [[x, y, z], [x + 5.4, y, z - 2.2], [x + 5.4, y - 2.4, z - 2.2], [x, y - 2.4, z]].map(H);
      s += K.line([H([x - 0.5, y + 0.4, z + 0.6]), H([x + 6.5, y + 0.4, z - 2.4])], lw('hi', 1.4));
      s += S.ext([[0, 0], [5.6, 0], [5.6, 1.6], [0.6, 1.9], [0, 1.2]], ([u, v], w) => H([x + u * 0.93, y - w, z - u * 0.39 + v]), 0, 2.4, 'hi', true);
    } }
  // helideck: octagon on legs, cantilevered over the bow
  { const HL = lit('heli'), c = [37, -26, D1 + 18.5], R = 11, oct = range(0, 2 * Math.PI, 8).slice(0, 8).map(a => H([c[0] + R * Math.cos(a + Math.PI / 8), c[1] + R * Math.sin(a + Math.PI / 8), c[2]]));
    for (const p of [oct[1], oct[3], oct[4], oct[6]]) s += K.line([p, H([clamp(p[0] - heave, 27, 45), clamp(p[1], -39, -21), D1 + 16])], lw('hi', 1.3));
    s += K.poly(oct, HL ? PAL.lit : fillFor('hi', 0.8), HL ? LITS : lw('hi', 1.4));
    s += K.line(range(0, 2 * Math.PI, 40).map(a => H([c[0] + 6 * Math.cos(a), c[1] + 6 * Math.sin(a), c[2] + 0.05])), HL ? `stroke="${PAL.ground}" stroke-width="1.6" vector-effect="non-scaling-stroke"` : lw('lit', 1.6));
    s += faceText(K, (u, v) => H([c[0] + v, c[1] - u, c[2] + 0.06]), 0, -2.5, 6, 'H', { fill: HL ? PAL.ground : PAL.line, w: 800 }); }
  // cranes: pedestal, cab, lattice boom
  for (const [x, y, a] of [[-38, -33, Math.PI + 0.5], [14, 34, 0.5]]) { const CL = lit('crane'), b = H([x, y, D1]);
    s += S.tube(b, add(b, [0, 0, 8]), 1.6, 'mid', CL) + box(x - 2, x + 2, y - 2, y + 2, D1 + 8, D1 + 11, 'hi', CL);
    const tip = add(b, [20 * Math.cos(a), 20 * Math.sin(a), 18]), base = add(b, [0, 0, 10]);
    s += K.line([add(base, [0.8, 0.8, 0]), tip, add(base, [-0.8, -0.8, 0])], CL ? `stroke="${PAL.lit}" stroke-width="2.2" vector-effect="non-scaling-stroke"` : lw('hi', 1.4));
    for (let k = 1; k < 8; k++) { const p = add(base, scl(sub(tip, base), k / 8)); s += K.line([add(p, [0.8 * (1 - k / 8), 0.8 * (1 - k / 8), 0]), add(p, [-0.8 * (1 - k / 8), -0.8 * (1 - k / 8), 0])], lw('hi', 0.8, 0.8)); }
    s += K.line([tip, add(tip, [0, 0, -12])], lw('mid', 0.8)); }
  // drill floor: a raised substructure box in the middle, with the setback (pipe stands) and driller's cabin
  { const FL = lit('floor'); s += box(-12, 12, -12, 12, D1, DW.DF, 'mid', FL);
    for (let z = D1 + 2; z < DW.DF; z += 2) s += K.line([H([12.1, -12, z]), H([12.1, 12, z])], lw('lo', 0.7, 0.5));
    // driller's cabin: glass box at the floor edge
    const CB = lit('cabin'); s += box(-12, -6, -13.5, -9, DW.DF, DW.DF + 4, 'hi', CB);
    s += K.poly([H([-12, -13.6, DW.DF + 1.4]), H([-6, -13.6, DW.DF + 1.4]), H([-6, -13.6, DW.DF + 3.6]), H([-12, -13.6, DW.DF + 3.6])], CB ? PAL.ground : mix(PAL.ground, PAL.dim, 0.4), lw('hi', 0.8)); }
  // derrick: lattice tower over the two well centres, crown block on top, top drive on rails, compensator cylinders
  const DT = 60, z0 = DW.DF, z1 = DW.DF + DT, DL = lit('derrick');
  const tower = lattice(K, C, 0, 0, z0 + heave, z1 + heave, 18, 7, { step: 6, lit: DL });
  // pipe stands racked in the setback (behind the well centre, +y side), drawn before the front faces of the tower
  const stands = o.stands === undefined ? 1 : clamp(o.stands);
  let rack = ''; { const SL = lit('stands'), n = Math.round(30 * stands);
    for (let i = 0; i < n; i++) { const r = Math.floor(i / 6), c = i % 6, x = -5 + c * 2, y = 4 + r * 1.3; rack += K.line([H([x, y, z0 + 0.2]), H([x + 0.3, y, z0 + 28])], SL ? `stroke="${PAL.lit}" stroke-width="1.6" vector-effect="non-scaling-stroke"` : lw('hi', 1.1, 0.9)); }
    rack += K.line([H([-6, 9, z0 + 27]), H([6, 9, z0 + 27])], lw('hi', 1.4)); }   // the fingerboard
  s += tower.back + rack;
  // top drive and the travelling block hanging from the crown, on its rails; the drill string below it into the floor
  { const TL = lit('topdrive'), zT = lerp(z1 - 8, z0 + 4, td) + heave, zc = z1 + heave;
    s += K.line([[-1.2, -2.6, z0 + heave], [-1.2, -2.6, zc - 3]], lw('hi', 1.2)) + K.line([[1.2, -2.6, z0 + heave], [1.2, -2.6, zc - 3]], lw('hi', 1.2));   // guide rails
    s += K.line([[0, -0.6, zc - 3], [0, -0.6, zT + 3]], lw('mid', 0.9)) + K.line([[0.5, -0.4, zc - 3], [0.5, -0.4, zT + 3]], lw('mid', 0.9));            // drill line
    s += S.box(-1.8, 1.8, -2.4, 1.2, zT + 2, zT + 4.6, 'mid', TL);                              // travelling block
    s += S.box(-1.6, 1.6, -2.2, 1.2, zT - 1.6, zT + 2, 'hi', TL);                               // top drive motor
    s += S.tube([0, -0.5, zT - 1.6], [0, -0.5, z0 + heave], 0.35, 'hi', lit('string'));            // drill pipe from the top drive into the floor
    if (o.spin) { const a = o.spin * deg; s += K.line([[0.35 * Math.cos(a), -0.5 + 0.35 * Math.sin(a), zT - 1.6], [0.35 * Math.cos(a), -0.5 + 0.35 * Math.sin(a), z0 + heave + 1]], lw('lit', 1.2, 0.9)); } }
  s += tower.front;
  // crown block and the heave compensator on top
  { const CL = lit('comp'), zc = z1 + heave; s += S.box(-4, 4, -4, 4, zc, zc + 2, 'mid', CL);
    const ext = 1.5 + 1.2 * Math.sin(t * 2 * Math.PI / 9) * (o.heave || 0);
    for (const x of [-2.6, 2.6]) s += S.tube([x, 0, zc + 2], [x, 0, zc + 7], 0.9, 'mid', CL) + S.tube([x, 0, zc + 7], [x, 0, zc + 7 + ext], 0.45, 'hi', CL);
    s += S.box(-3.4, 3.4, -1.2, 1.2, zc + 7 + ext, zc + 8.4 + ext, 'hi', CL); }
  return s;
}

// ---- W: the well in cross-section (schematic, depth compressed) -------------------------------------------------
// A block of the earth cut along y = 0: x across (the well turns toward +x), z up, seabed at z = 0, sea surface at
// z = 70. Rock layers; a shale cap rock over oil-soaked sandstone; the well drops, bends and runs horizontally.
const CAM_W = camera(-10, 9), KW = kit(CAM_W);
const WELL = { R0: 0, KOP: -120, RB: 60, ZH: -200, XE: 190, CAP: [-160, -176], RES: [-176, -228], OWC: -214 };
// the well path: straight down to the kick-off point, a quarter circle, then horizontal; s is the length along it
const WLEN = { v: -WELL.KOP, c: Math.PI / 2 * WELL.RB };
function wPath(s) { const { KOP, RB } = WELL;
  if (s <= WLEN.v) return { p: [0, 0, -s], d: [0, 0, -1] };
  if (s <= WLEN.v + WLEN.c) { const a = (s - WLEN.v) / RB; return { p: [RB - RB * Math.cos(a), 0, KOP - RB * Math.sin(a)], d: [Math.sin(a), 0, -Math.cos(a)] }; }
  const x = RB + (s - WLEN.v - WLEN.c); return { p: [x, 0, KOP - RB], d: [1, 0, 0] }; }
const WEND = WLEN.v + WLEN.c + (WELL.XE - WELL.RB);
const wOff = (s, r) => { const { p, d } = wPath(s); return [p[0] - d[2] * r, 0, p[2] + d[0] * r]; };   // offset to the left of travel
const WP = { seabed: [0, 0, 0], bop: [0, 0, 8], riser: [0, 0, 40], cap: [-90, 0, -168], res: [-120, 0, -200], owc: [120, 0, -220], kop: [0, 0, -120],
  curve: [18, 0, -163], horiz: [130, 0, -180], conductor: [-9, 0, -10], surface: [-7, 0, -45], inter: [-5.5, 0, -100], prod: [40, 0, -176],
  bit: [0, 0, -60], ssv: [0, 0, -30], tubing: [0, 0, -80], perf: [150, 0, -180], plug: [0, 0, -60], tree: [0, 0, 12], cement: [-8, 0, -30], mud: [0, 0, -40], cuttings: [-30, 0, 2] };
function viewW(t, o = {}) {
  const K = KW, C = CAM_W, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const depth = clamp(o.depth === undefined ? 1 : o.depth), drilled = depth * WEND, casing = o.casing === undefined ? 4 : o.casing;
  const mud = clamp(o.mud || 0), kick = clamp(o.kick || 0), comp = clamp(o.comp || 0), plug = clamp(o.plug || 0), mwd = clamp(o.mwd || 0), inj = clamp(o.inj || 0);
  const X0 = -200, X1 = 210, ZB = -250, YB = 40;
  const P3 = (x, z, y = 0) => [x, y, z], pts = a => a.map(p => { const q = K.P(p); return f(q[0]) + ',' + f(q[1]); }).join(' ');
  const poly = (a, fill, st = '') => `<polygon points="${pts(a)}" fill="${fill}" ${st}/>`;
  let s = '';
  // the block: top (seabed) and the end face, then the cut face with its layers
  s += K.poly([P3(X0, 0, 0), P3(X1, 0, 0), P3(X1, 0, YB), P3(X0, 0, YB)], fillFor('mid', 0.9), lw('hi', 1.2));
  s += K.poly([P3(X1, 0, 0), P3(X1, ZB, 0), P3(X1, ZB, YB), P3(X1, 0, YB)], fillFor('mid', 0.4), lw('hi', 1.2));
  const capTop = x => WELL.CAP[0] + 10 * Math.exp(-(((x - 60) / 160) ** 2)), resTop = x => capTop(x) - 16, resBot = x => WELL.RES[1] + 4 * Math.exp(-(((x - 60) / 160) ** 2));
  const band = (top, bot, fill, st = '') => { const xs = range(X0, X1, 40); return poly(xs.map(x => P3(x, top(x))).concat(xs.slice().reverse().map(x => P3(x, bot(x)))), fill, st); };
  const layers = [[0, -40], [-40, -78], [-78, -112], [-112, -140], [-140, -160]];
  layers.forEach(([a, b], i) => { s += band(x => a === 0 ? 0 : a + 3 * Math.sin(x / 60 + i), x => b === -160 ? capTop(x) : b + 3 * Math.sin(x / 60 + i + 1), mix(PAL.ground, PAL.dim, 0.05 + 0.04 * (i % 2)), lw('lo', 0.9, 0.7));
    for (let k = 0; k < 18; k++) { const x = X0 + 10 + hash(k + i * 31) * (X1 - X0 - 30), z = (a + b) / 2 + (hash(k * 2.7 + i) - 0.5) * (a - b) * 0.6; s += K.line([P3(x, z), P3(x + 8 + 6 * hash(k), z)], lw('lo', 0.7, 0.45)); } });
  s += band(capTop, resTop, mix(PAL.ground, '#000000', 0.18), lw('hi', 1.1, 0.8) + (lit('cap') ? ` stroke="${PAL.lit}" stroke-width="2.4"` : ''));
  for (let k = 0; k < 30; k++) { const x = X0 + 6 + k * 13.5, z = capTop(x) - 4 - 8 * hash(k); s += K.line([P3(x, z), P3(x + 9, z - 0.6)], lw('mid', 0.7, 0.55)); }
  // reservoir: oil above the oil-water contact, water below; sand dots
  const RL = lit('res'), owc = WELL.OWC;
  s += band(resTop, x => Math.max(owc, resBot(x)), RL ? mix(PAL.lit, PAL.ground, 0.25) : mix(PAL.lit, PAL.ground, 0.6), lw('hi', 1));
  s += band(x => Math.max(owc, resBot(x)), resBot, mix(PAL.dim, PAL.ground, 0.62), lw('lo', 0.9));
  for (let k = 0; k < 220; k++) { const x = X0 + 4 + hash(k * 1.9) * (X1 - X0 - 8), z = resBot(x) + hash(k * 3.7) * (resTop(x) - resBot(x)); s += dotAt(K, P3(x, z), 0.9, PAL.ground, 'fill-opacity="0.55"'); }
  if (inj > 0.01) { // injected water pushing up under the oil (a rising front)
    const zf = owc + inj * 10; s += band(x => Math.min(resTop(x), zf + 2 * Math.sin(x / 20 + t)), x => Math.max(owc, resBot(x)), mix(PAL.dim, PAL.ground, 0.45), `fill-opacity="0.9"`); }
  s += band(resBot, x => ZB, mix(PAL.ground, PAL.dim, 0.06), lw('lo', 0.9, 0.7));
  s += K.poly([P3(X0, 0), P3(X1, 0), P3(X1, ZB), P3(X0, ZB)], 'none', lw('hi', 1.4));
  // sea above the seabed: water tint, surface line, the rig's pontoon silhouette
  s += K.poly([P3(X0, 0, 0), P3(X1, 0, 0), P3(X1, 70, 0), P3(X0, 70, 0)], SEA, 'fill-opacity="0.35"');
  s += K.line([P3(X0, 70), P3(X1, 70)], lw('lo', 1.2, 0.9));
  for (let k = 0; k < 12; k++) { const x = X0 + 15 + k * 34 + 4 * Math.sin(t + k); s += K.line([P3(x, 70.5), P3(x + 12, 70.5)], lw('lo', 1, 0.7)); }
  s += S.box(-60, 60, -6, 6, 66, 76, 'mid', false) + K.poly([P3(-24, 76), P3(-16, 76), P3(-16, 96), P3(-24, 96)], fillFor('mid', 0.6), lw('hi', 1)) + K.poly([P3(16, 76), P3(24, 76), P3(24, 96), P3(16, 96)], fillFor('mid', 0.6), lw('hi', 1));
  // the hole drilled so far: a dark bore with a band per casing string, cement in the gap
  const hole = r => (s0, s1) => { const n = Math.max(2, Math.ceil((s1 - s0) / 3)), L = range(s0, s1, n).map(q => wOff(q, r)), R = range(s1, s0, n).map(q => wOff(q, -r)); return L.concat(R); };
  const CS = [{ r: 15, to: 22, key: 'conductor' }, { r: 12, to: 70, key: 'surface' }, { r: 9.5, to: 125, key: 'inter' }, { r: 7, to: WLEN.v + WLEN.c + 6, key: 'prod' }, { r: 5.2, to: WEND, key: 'liner' }];
  const holeR = i => CS[i].r + 2.6;
  // bore of the open hole (deeper than the last casing set)
  for (let i = 0; i < CS.length; i++) { const from = i ? CS[i - 1].to : 0, to = Math.min(drilled, CS[i].to); if (to <= from) continue;
    s += poly(hole(holeR(i))(Math.max(0, from - 0.01), to), mix(PAL.ground, '#000000', 0.3), lw('mid', 0.9)); }
  // casing strings set so far, with cement between casing and rock
  for (let i = 0; i < Math.min(casing, CS.length); i++) { const cs = CS[i], to = Math.min(drilled, cs.to); if (to <= 0) continue;
    const CL = lit(cs.key) || lit('casing'), from = 0;
    if (o.cement === undefined || o.cement > i) s += poly(hole(holeR(i))(i ? CS[i - 1].to - 6 : from, to), mix(PAL.line, PAL.ground, 0.62), lw('mid', 0.6)) + poly(hole(holeR(i))(i ? CS[i - 1].to - 6 : from, to), 'url(#hatch)');
    s += poly(hole(cs.r)(from, to), mix(PAL.ground, '#000000', 0.32), '');
    const st = CL ? `stroke="${PAL.lit}" stroke-width="2.4" vector-effect="non-scaling-stroke"` : lw('hi', 1.4);
    const n = Math.ceil(to / 3); s += K.line(range(from, to, n).map(q => wOff(q, cs.r)), st) + K.line(range(from, to, n).map(q => wOff(q, -cs.r)), st);
    s += K.line([wOff(to, cs.r + 1.2), wOff(to, cs.r)], st) + K.line([wOff(to, -cs.r - 1.2), wOff(to, -cs.r)], st); }   // casing shoe
  // wellhead and BOP stack on the seabed, the riser up to the rig
  const BL = lit('bop'); if (plug < 0.5) s += S.box(-20, 20, -8, 8, 0, 4, 'mid', lit('wellhead')); if (comp < 0.5 && plug < 0.5) s += S.box(-11, 11, -7, 7, 4, 24, 'hi', BL) + S.box(-16, 16, -4, 4, 8, 12, 'mid', BL) + S.box(-16, 16, -4, 4, 15, 19, 'mid', BL);
  if (comp < 0.5 && plug < 0.5) s += S.tube([0, 0, 24], [0, 0, 66], 3.2, 'hi', lit('riser'));
  if (comp >= 0.5) s += S.box(-9, 9, -6, 6, 4, 20, 'hi', lit('tree')) + S.box(-18, 18, -3, 3, 9, 13, 'mid', lit('tree')) + S.box(-4, 4, -4, 4, 20, 26, 'mid', lit('tree'));   // a Christmas tree on the finished well
  if (o.cuttings) { for (let k = 0; k < 30; k++) { const x = -14 - hash(k) * 40 * o.cuttings, z = 0.5 + hash(k * 3) * 3 * (1 - Math.abs(x + 14) / 60); s += dotAt(K, P3(x, z, -1), 1.2, mix(PAL.line, PAL.ground, 0.4)); } }
  // drill string to the bit, spinning; mud down inside and up the annulus
  const sb = o.bit === undefined ? drilled : clamp(o.bit) * WEND;
  if (o.string !== 0 && comp < 0.5 && plug < 0.5) { const SL = lit('string'), n = Math.ceil(sb / 3) + 1;
    s += K.line(range(-70, sb - 3, n + 24).map(q => q < 0 ? [0.8, 0, -q] : wOff(q, 1.6)), SL ? `stroke="${PAL.lit}" stroke-width="2" vector-effect="non-scaling-stroke"` : lw('hi', 1.3));
    s += K.line(range(-70, sb - 3, n + 24).map(q => q < 0 ? [-0.8, 0, -q] : wOff(q, -1.6)), SL ? `stroke="${PAL.lit}" stroke-width="2" vector-effect="non-scaling-stroke"` : lw('hi', 1.3));
    const { p, d } = wPath(Math.max(3, sb)), BB = lit('bit'), nrm = [-d[2], 0, d[0]], bitR = CS.find(c => sb <= c.to + 0.01) ? holeR(CS.findIndex(c => sb <= c.to + 0.01)) - 0.4 : 3;
    const a = add(p, scl(d, -4)), q = [add(a, scl(nrm, bitR)), add(p, scl(nrm, bitR * 0.8)), add(p, scl(d, 1.5)), add(p, scl(nrm, -bitR * 0.8)), add(a, scl(nrm, -bitR))];
    s += K.poly(q, BB ? PAL.lit : fillFor('hi', 0.9), BB ? LITS : lw('hi', 1.3));
    if (o.spin) for (let k = 0; k < 3; k++) { const u = ((o.spin / 120 + k / 3) % 1) * 2 - 1; s += K.line([add(a, scl(nrm, u * bitR * 0.9)), add(p, scl(nrm, u * bitR * 0.7))], `stroke="${BB ? PAL.ground : PAL.lit}" stroke-width="1.4" vector-effect="non-scaling-stroke"`); }
    if (mud > 0.01) { const down = range(-70, sb - 5, n + 24).map(q => q < 0 ? [0, -0.5, -q] : wOff(q, 0)), ri = CS.findIndex(c => sb <= c.to + 0.01), rr = ri < 0 ? 2.5 : (ri > 0 && sb < CS[ri].to ? holeR(ri) : CS[ri].r) - 1.2;
      const upL = range(sb - 6, 0, n).map(q => wOff(q, Math.min(rr, q < CS[0].to ? 6 : 99) * 0.75)), upR = range(sb - 6, 0, n).map(q => wOff(q, -Math.min(rr, 99) * 0.75));
      s += S.flow(down, PAL.lit, t, 2.4, mud, 26) + S.flow(upL.concat([[-3, -0.5, 66]]), mix(PAL.lit, PAL.line, 0.55), t, 2, 0.85 * mud, 18) + S.flow(upR.concat([[3, -0.5, 66]]), mix(PAL.lit, PAL.line, 0.55), t, 2, 0.85 * mud, 18); }
    if (mwd > 0.01) for (let k = 0; k < 4; k++) { const q = sb - ((t * 40 + k * 30) % Math.max(30, sb)); if (q < 2) continue; const c = wOff(q, 0); s += dotAt(K, c, 3.2, 'none', `stroke="${PAL.lit}" stroke-width="2" stroke-opacity="${f(mwd)}"`); } }
  if (kick > 0.01) { const top = (sb - 10) - kick * (sb - 10); for (let k = 0; k < 26; k++) { const q = sb - 6 - ((k * 9 + t * 22) % Math.max(10, (sb - 6 - top))); if (q < 1) continue; const side = k % 2 ? 1 : -1, c = wOff(q, side * 5); s += dotAt(K, c, 1.2 + 1.8 * (1 - q / sb), 'none', `stroke="${PAL.line}" stroke-width="1.4" stroke-opacity="${f(kick)}"`); } }
  // completion: tubing, the subsurface safety valve, perforations into the rock, oil flowing in
  if (comp > 0.01) { const TL = lit('tubing'), n = Math.ceil(WEND / 3);
    s += K.line(range(0, WLEN.v + WLEN.c - 4, n).map(q => wOff(q, 2.6)), TL ? `stroke="${PAL.lit}" stroke-width="2.2" vector-effect="non-scaling-stroke"` : lw('hi', 1.3, comp)) + K.line(range(0, WLEN.v + WLEN.c - 4, n).map(q => wOff(q, -2.6)), TL ? `stroke="${PAL.lit}" stroke-width="2.2" vector-effect="non-scaling-stroke"` : lw('hi', 1.3, comp));
    const SV = lit('ssv'); s += K.poly([wOff(24, 4.2), wOff(34, 4.2), wOff(34, -4.2), wOff(24, -4.2)], SV ? PAL.lit : fillFor('hi', 0.9), SV ? LITS : lw('hi', 1.2));
    const PF = lit('perf'); for (let k = 0; k < 14; k++) { const q = WLEN.v + WLEN.c + 10 + k * 9; if (q > WEND - 3) break; for (const sd of [-1, 1]) s += K.line([wOff(q, sd * 5.2), wOff(q, sd * (13 + 5 * hash(k + sd)))], PF ? `stroke="${PAL.lit}" stroke-width="2" vector-effect="non-scaling-stroke"` : lw('hi', 1.1, comp)); }
    if (o.prodflow) s += S.flow(range(WEND - 4, 0, 80).map(q => wOff(q, 0)).concat([[0, 0, 12]]), PAL.lit, t, 2.4, clamp(o.prodflow), 24); }
  // plugged and abandoned: cement plugs in the casing, casing cut below the seabed, no wellhead
  if (plug > 0.01) { for (const [a, b] of [[WLEN.v + 10, WLEN.v + 40], [60, 85], [6, 22]]) s += poly(hole(CS[Math.min(3, a > 125 ? 3 : a > 70 ? 2 : a > 22 ? 1 : 1)].r - 0.2)(a, b), mix(PAL.line, PAL.ground, 0.5), `fill-opacity="${f(plug)}" ${lw('hi', 1)}`); }
  return s;
}

// ---- B: blowout preventer close-up, cut in half at y = 0 (metres, schematic bore) ---------------------------------
// Bottom up: wellhead connector, three pipe rams, casing shear ram, two blind shear rams, LMRP connector, two annular
// preventers, flex joint, riser. Rams slide in from bonnets on both sides; the annulars squeeze a rubber donut.
const CAM_B = camera(-14, 10), KB = kit(CAM_B);
const BR = [{ z: 2.0, k: 'pipe', key: 'pipe1' }, { z: 3.4, k: 'pipe', key: 'pipe2' }, { z: 4.8, k: 'pipe', key: 'pipe3' }, { z: 6.4, k: 'shear', key: 'cshear' }, { z: 7.8, k: 'shear', key: 'shear1' }, { z: 9.2, k: 'shear', key: 'shear2' }];
const BPT = { stack: [0, 0, 8], wellhead: [0, 0, 0.8], pipe1: [1.4, 0, 2.5], pipe2: [1.4, 0, 3.9], pipe3: [1.4, 0, 5.3], cshear: [1.4, 0, 6.9], shear1: [1.4, 0, 8.3], shear2: [1.4, 0, 9.7],
  rams: [1.4, 0, 3.9], shears: [1.4, 0, 8.3], lmrp: [0, 0, 10.9], annular: [1.2, 0, 12.2], annular2: [1.2, 0, 14], flex: [0, 0, 15.3], riser: [0, 0, 17.5], pipe: [0, 0, 1.2],
  bonnet: [3.4, 0, 3.9], pods: [-2.8, 1, 12], accum: [3.9, 1.4, 6], cap: [0, 0, 13], leak: [0, 0, 11.5], well: [0, 0, -1.5] };
function viewB(t, o = {}) {
  const K = KB, C = CAM_B, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const pr = clamp(o.pipeRam || 0), sh = clamp(o.shear || 0), an = clamp(o.annular || 0), cap = clamp(o.cap || 0), buckle = clamp(o.buckle || 0), kick = clamp(o.kick || 0), leak = clamp(o.leak || 0);
  const lmrp = 1 - clamp(o.unlatch || 0);     // 1 = LMRP on; 0 = lifted away (for the capping stack)
  const BW = 2.3, BD = 1.7, BOR = 0.85, PR = 0.36, P3 = (x, z, y = 0) => [x, y, z];
  const cut = (x0, x1, z0, z1) => K.cut([P3(x0, z0), P3(x1, z0), P3(x1, z1), P3(x0, z1)], 'hi', 1.2);
  const dark = (x0, x1, z0, z1) => K.poly([P3(x0, z0), P3(x1, z0), P3(x1, z1), P3(x0, z1)], mix(PAL.ground, '#000000', 0.35), lw('mid', 0.8));
  let s = '';
  // seabed and the well below it
  s += K.poly([P3(-7, 0, -4), P3(7, 0, -4), P3(7, 0, 5), P3(-7, 0, 5)], fillFor('lo', 0.5), lw('lo', 1));
  for (let k = 0; k < 40; k++) s += dotAt(K, P3(-6.6 + hash(k) * 13.2, 0.02, -3.8 + hash(k * 7) * 8.6), 0.05, PAL.dim, 'fill-opacity="0.6"');
  // frame: four corner posts and cross bars (back pair first)
  const post = (x, y, top) => S.box(x - 0.14, x + 0.14, y - 0.14, y + 0.14, 0, top, 'mid', lit('frame'));
  const top = 10.4 + (lmrp > 0.5 ? 0 : 0);
  s += post(-3.3, 1.5, top) + post(3.3, 1.5, top);
  for (const z of [0.3, 5.9, 10.2]) s += S.box(-3.3, 3.3, 1.38, 1.62, z, z + 0.22, 'mid', lit('frame'));
  // accumulator bottles on the frame (back side), the control lines
  for (let k = 0; k < 4; k++) { const x = -3.0 + k * 0.5 + (k > 1 ? 4.5 : 0); s += S.tube([x, 1.15, 1.2], [x, 1.15, 5.4], 0.22, 'mid', lit('accum')) + S.tube([x, 1.15, 5.4], [x, 1.15, 5.65], 0.12, 'mid', lit('accum')); }
  // back half of the stack body
  const body = (z0, z1, w = BW) => S.box(-w, w, 0, BD, z0, z1, 'mid', lit('stack'));
  s += S.box(-1.7, 1.7, 0, 1.4, 0, 1.7, 'mid', lit('wellhead'));     // wellhead connector
  for (const r of BR) { s += body(r.z - 0.2, r.z + 1.2);
    for (const sd of [-1, 1]) { const BL = lit(r.key) || lit(r.k === 'pipe' ? 'rams' : 'shears') || lit('bonnet'); s += S.box(sd > 0 ? BW : -BW - 1.3, sd > 0 ? BW + 1.3 : -BW, 0, 0.75, r.z + 0.05, r.z + 0.95, 'mid', BL);
      s += S.box(sd > 0 ? BW + 1.3 : -BW - 1.6, sd > 0 ? BW + 1.6 : -BW - 1.3, 0, 0.45, r.z + 0.25, r.z + 0.75, 'mid', BL); } }   // bonnet and its locking cap
  // the cut face of the lower stack: body hatched, the bore and the ram cavities dark, the rams sliding in
  s += cut(-1.7, 1.7, 0, 1.7) + dark(-BOR, BOR, 0, 1.7);
  for (const r of BR) { s += cut(-BW, BW, r.z - 0.2, r.z + 1.2) + dark(-BOR, BOR, r.z - 0.2, r.z + 1.2);
    for (const sd of [-1, 1]) s += K.cut([P3(sd * BW, r.z + 0.05), P3(sd * (BW + 1.3), r.z + 0.05), P3(sd * (BW + 1.3), r.z + 0.95), P3(sd * BW, r.z + 0.95)], 'mid', 1); }
  // cavities
  for (const r of BR) s += dark(-BW - 1.1, BW + 1.1, r.z + 0.15, r.z + 0.85);
  // the pipe (drawn before the rams so the rams cover it), with an optional buckle off centre between 6 and 10 m
  const bx = z => buckle * 0.42 * Math.exp(-(((z - 8) / 2.2) ** 2)) * (1 + 0.15 * Math.sin(z * 3));
  const cutZ = 8.3, sev = sh > 0.85 && buckle < 0.5;  // a clean cut only when the pipe is centred
  const pipeOn = o.pipe !== 0, pipeTop = lmrp > 0.5 ? 19 : 10.4;
  if (pipeOn) { const zs = range(0, pipeTop, 90), L = zs.map(z => P3(bx(z) - PR, z, -0.01)), R = zs.map(z => P3(bx(z) + PR, z, -0.01)), PL = lit('pipe');
    const seg = (a, b, dz) => { const q = zs.filter(z => z >= a && z <= b); return K.poly(q.map(z => P3(bx(z) - PR, z + dz, -0.01)).concat(q.slice().reverse().map(z => P3(bx(z) + PR, z + dz, -0.01))), PL ? PAL.lit : fillFor('hi', 0.85), PL ? LITS : lw('hi', 1.1)); };
    if (sev) s += seg(0, cutZ - 0.05, -0.15 * (sh - 0.85) / 0.15) + seg(cutZ + 0.05, pipeTop, 0.4 * (sh - 0.85) / 0.15);
    else s += seg(0, pipeTop, 0); }
  // rams: pipe rams have a half-moon notch that closes round the pipe; shear rams carry blades that pass each other
  for (const r of BR) { const cl = r.k === 'pipe' ? pr : sh, RL = lit(r.key) || lit(r.k === 'pipe' ? 'rams' : 'shears');
    for (const sd of [-1, 1]) { const stop = r.k === 'pipe' ? (pipeOn ? PR + 0.02 : 0) : (sd > 0 ? -0.15 : 0.15) , gap = (BW + 1.0) - cl * (BW + 1.0 - Math.abs(stop));
      const inner = r.k === 'shear' ? (buckle > 0.5 && r.key === 'shear1' ? Math.max(gap, Math.abs(bx(r.z + 0.5)) + PR + 0.02) : gap) : gap;
      const xi = sd * Math.max(inner, r.k === 'pipe' ? (pipeOn ? PR + 0.02 : 0.0) : -9), xo = sd * (BW + 1.0 + 0.1), z0 = r.z + 0.2, z1 = r.z + 0.8;
      const blade = r.k === 'shear' ? (sd > 0 ? [z0, z0 + 0.3] : [z1 - 0.3, z1]) : null;
      let q;
      if (r.k === 'pipe') q = [P3(xo, z0), P3(xi, z0), P3(xi, z1), P3(xo, z1)];
      else q = [P3(xo, z0), P3(xi + sd * 0.25, z0), P3(xi, blade[0]), P3(xi, blade[1]), P3(xi + sd * 0.25, z1), P3(xo, z1)];
      s += K.poly(q, RL ? PAL.lit : mix(PAL.line, PAL.ground, 0.4), RL ? LITS : lw('hi', 1.1));
      s += K.line([P3(xi + sd * 0.3, z0 + 0.12), P3(xi + sd * 0.3, z1 - 0.12)], lw(RL ? 'mid' : 'lo', 0.8, 0.8));     // the ram's rubber packer
      s += K.line([P3(xo, (z0 + z1) / 2), P3(sd * (BW + 1.25), (z0 + z1) / 2)], lw('hi', 2.2)); } }               // ram rod to the bonnet piston
  // kick: gas bubbles climbing the bore, stopped below any closed ram
  if (kick > 0.01) { const stopZ = pr > 0.9 ? 2.0 : sh > 0.9 && !buckle ? 7.8 : 99;
    for (let k = 0; k < 40; k++) { const z = 0.2 + ((k * 0.61 + t * 1.6) % 20); if (z > Math.min(stopZ, pipeTop)) continue; const x = (k % 2 ? 1 : -1) * (PR + 0.12 + 0.1 * hash(k)) + bx(z);
      s += dotAt(K, P3(x, z, -0.05), 0.07 + 0.05 * hash(k * 3), PAL.line, `fill-opacity="${f(kick * 0.85)}"`); } }
  // LMRP: connector, two annular preventers (domed bodies with a rubber donut), control pods, flex joint, riser
  if (lmrp > 0.01) { const dz = (1 - lmrp) * 10, Z = z => z + dz, op = lmrp;
    let u = '';
    u += S.box(-1.9, 1.9, 0, 1.4, Z(10.4), Z(11.3), 'mid', lit('lmrp'));
    for (const [z0, z1, key] of [[11.4, 13.0, 'annular'], [13.2, 14.8, 'annular2']]) {
      const AL = lit(key) || lit('annulars'), prof = [[2.1, 0], [2.1, 0.55], [1.7, 1.15], [0.9, 1.6]].map(([r, h]) => [r, Z(z0) + h]);
      u += S.box(-2.1, 2.1, 0, 1.6, Z(z0), Z(z0 + 0.55), 'mid', AL) + S.box(-1.7, 1.7, 0, 1.3, Z(z0 + 0.55), Z(z0 + 1.15), 'mid', AL) + S.box(-0.9, 0.9, 0, 0.9, Z(z0 + 1.15), Z(z1), 'mid', AL);
      const face = [P3(-2.1, Z(z0)), P3(2.1, Z(z0)), P3(2.1, Z(z0 + 0.55)), P3(1.7, Z(z0 + 1.15)), P3(0.9, Z(z0 + 1.6)), P3(-0.9, Z(z0 + 1.6)), P3(-1.7, Z(z0 + 1.15)), P3(-2.1, Z(z0 + 0.55))];
      u += K.cut(face, 'hi', 1.2);
      const a = key === 'annular' ? an : an * 0.0, rIn = BOR - a * (BOR - (pipeOn ? PR + 0.02 : 0)), PU = a;
      u += dark(-BOR, BOR, Z(z0), Z(z0 + 1.6));
      for (const sd of [-1, 1]) { // the rubber donut, squeezed inward by the piston below it
        const zz = Z(z0 + 0.45 - PU * 0.15), q = [P3(sd * rIn, zz + 0.15), P3(sd * (rIn + 0.15), zz), P3(sd * 1.45, zz), P3(sd * 1.45, zz + 0.75), P3(sd * (rIn + 0.15), zz + 0.75), P3(sd * rIn, zz + 0.6)];
        u += K.poly(q, AL ? PAL.lit : mix(PAL.dim, PAL.ground, 0.35), AL ? LITS : lw('hi', 1));
        for (let k = 1; k < 4; k++) u += K.line([P3(sd * (rIn + 0.12 + k * 0.28), zz + 0.08), P3(sd * (rIn + 0.12 + k * 0.28), zz + 0.67)], lw('hi', 1.4, 0.7));   // steel inserts
        u += K.poly([P3(sd * 1.5, Z(z0) + 0.05), P3(sd * 2.0, Z(z0) + 0.05), P3(sd * 2.0, zz - 0.02 + 0.0), P3(sd * 1.5, zz - 0.02)], mix(PAL.line, PAL.ground, 0.4), lw('mid', 0.8)); }   // piston
      if (pipeOn) { const zs = range(Z(z0), Z(z0 + 1.6), 8); u += K.poly(zs.map(z => P3(bx(z) - PR, z, -0.02)).concat(zs.slice().reverse().map(z => P3(bx(z) + PR, z, -0.02))), lit('pipe') ? PAL.lit : fillFor('hi', 0.85), lit('pipe') ? LITS : lw('hi', 1.1)); } }
    for (const sd of [-1, 1]) { const PL = lit('pods'); u += S.box(sd * 2.4 - 0.5, sd * 2.4 + 0.5, 0.6, 1.5, Z(11.6), Z(13.6), 'mid', PL) + S.tube([sd * 2.4, 1.05, Z(13.6)], [sd * 1.2, 1.05, Z(16.4)], 0.09, 'lo', PL); }
    u += S.box(-0.9, 0.9, 0, 0.9, Z(14.9), Z(15.7), 'mid', lit('flex')) + K.cut([P3(-0.9, Z(14.9)), P3(0.9, Z(14.9)), P3(0.9, Z(15.7)), P3(-0.9, Z(15.7))], 'hi', 1) + dark(-0.5, 0.5, Z(14.9), Z(15.7));
    if (!o.noRiser) { const RL = lit('riser'); u += S.box(-0.7, 0.7, 0, 0.7, Z(15.7), Z(20), 'mid', RL) + K.cut([P3(-0.7, Z(15.7)), P3(0.7, Z(15.7)), P3(0.7, Z(20)), P3(-0.7, Z(20))], 'hi', 1) + dark(-0.45, 0.45, Z(15.7), Z(20));
      if (pipeOn) u += K.poly([P3(-PR, Z(15.7), -0.02), P3(PR, Z(15.7), -0.02), P3(PR, Z(20), -0.02), P3(-PR, Z(20), -0.02)], fillFor('hi', 0.85), lw('hi', 1.1));
      for (const z of [16.6, 18.4]) u += S.box(-1.05, 1.05, 0, 1.0, Z(z), Z(z + 0.3), 'mid', RL); }
    s += op < 1 ? `<g opacity="${f(op)}">${u}</g>` : u; }
  // front posts of the frame
  s += post(-3.3, -0.2, top) + post(3.3, -0.2, top);
  // oil and gas leaking from the open top (Macondo, before the cap)
  if (leak > 0.01) { for (let k = 0; k < 60; k++) { const a = (k * 0.37 + t * 0.6) % 1, z = 10.5 + a * 9, x = (hash(k) - 0.5) * (0.6 + a * 5) + Math.sin(t + k) * 0.3 * a;
      s += dotAt(K, P3(x, z, -0.3), 0.18 + a * 0.4, mix(PAL.ground, '#000000', 0.55), `fill-opacity="${f(leak * (1 - a) * 0.9)}"`); } }
  // capping stack lowered onto the LMRP mandrel: a tall block of valves with a choke line out the side
  if (cap > 0.01) { const dz = (1 - cap) * 9, Z = z => z + dz, CL = lit('cap');
    s += S.box(-1.6, 1.6, 0, 1.4, Z(10.6), Z(11.4), 'mid', CL) + S.box(-1.4, 1.4, 0, 1.3, Z(11.4), Z(16.2), 'mid', CL);
    for (const z of [12.0, 13.4, 14.8]) for (const sd of [-1, 1]) s += S.box(sd > 0 ? 1.4 : -2.5, sd > 0 ? 2.5 : -1.4, 0.1, 0.9, Z(z), Z(z + 0.8), 'mid', CL);
    s += K.cut([P3(-1.4, Z(11.4)), P3(1.4, Z(11.4)), P3(1.4, Z(16.2)), P3(-1.4, Z(16.2))], 'hi', 1.2) + dark(-BOR, BOR, Z(10.6), Z(16.2));
    for (const z of [12.0, 13.4, 14.8]) s += K.poly([P3(-BOR, Z(z) + 0.1), P3(BOR, Z(z) + 0.1), P3(BOR, Z(z) + 0.7), P3(-BOR, Z(z) + 0.7)], clamp(o.capShut || 0) > 0.5 ? (CL ? PAL.lit : mix(PAL.line, PAL.ground, 0.4)) : 'none', lw('hi', 1));
    s += S.box(-0.5, 0.5, 0, 0.8, Z(16.2), Z(17), 'mid', CL) + S.tube([1.6, 0.4, Z(15.6)], [4.5, 0.4, Z(15.6)], 0.15, 'mid', CL); }
  return s;
}

// ---- P: Johan Sverdrup field centre (metres; x east, y north, z up from sea level; water depth 115 m) ----------------
// Five steel jackets in a row joined by bridges: living quarters, drilling, processing (P1), riser platform, P2 (phase 2).
const CAM_P = camera(-32, 16), KP = kit(CAM_P), PSEA = -115;
const PX = { lq: -210, d: -105, p1: 0, rp: 105, p2: 210 };
const PPT = { field: [0, 0, 40], lq: [-210, 0, 50], d: [-105, 0, 45], p1: [0, 0, 45], rp: [105, 0, 40], p2: [210, 0, 45], derrick: [-105, 0, 80],
  heli: [-210, -6, 78], bridge: [-52, 0, 38], jacket: [0, 0, -60], flare: [250, 0, 150], oilpipe: [260, -120, PSEA], gaspipe: [280, -60, PSEA], cable: [300, 40, PSEA],
  wells: [-105, 0, -60], risers: [118, -20, -50], seismic: [-120, -140, PSEA], seabed: [0, -120, PSEA], water: [0, -150, 0], ship: [60, -95, 6], boats: [-226, -18, 36],
  lqwin: [-210, -16, 50], cranes: [0, -26, 70], helicopter: [-320, -80, 110], control: [-210, -16, 44], sep: [0, -22, 40], comp: [210, -20, 42] };
function viewP(t, o = {}) {
  const K = KP, C = CAM_P, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const p2 = clamp(o.p2 === undefined ? 1 : o.p2), oil = clamp(o.oil || 0), gas = clamp(o.gas || 0), pw = clamp(o.power || 0), seis = clamp(o.seismic || 0), inj = clamp(o.inj || 0);
  let s = '', above = '';
  // o.build: the field centre going up in stages (undefined = finished): jackets RP, D, P1, LQ; then the decks in the
  // order they were set (RP Apr 2018, D Jun 2018, P1 Mar 2019, LQ Mar 2019); then the bridges
  const BLD = o.build === undefined ? 99 : o.build, JI = { rp: 0, d: 1, p1: 2, lq: 3, p2: -1 }, TI = { rp: 4, d: 5, p1: 6, lq: 7 };
  const jv = k => k === 'p2' ? 1 : clamp(BLD - JI[k]), tv = k => clamp(BLD - TI[k]), bv = clamp(BLD - 8);
  const drop = (k, q) => { const a = tv(k); if (a >= 0.999) return q; if (a <= 0.001) return ''; const e = a * a * (3 - 2 * a), d = sub(K.P([0, 0, (1 - e) * 60]), K.P([0, 0, 0]));
    return `<g opacity="${f(Math.min(1, e * 2))}" transform="translate(${f(d[0])},${f(d[1])})">${q}</g>`; };
  // seabed
  s += K.poly([[-330, -260, PSEA], [380, -260, PSEA], [380, 120, PSEA], [-330, 120, PSEA]], mix(PAL.ground, PAL.dim, 0.08), lw('lo', 1, 0.6));
  for (let k = 0; k < 60; k++) { const x = -320 + hash(k) * 690, y = -250 + hash(k * 3.3) * 360; s += K.line([[x, y, PSEA], [x + 6 + 8 * hash(k * 7), y, PSEA]], lw('lo', 0.8, 0.45)); }
  // permanent seismic cables in rows on the seabed, sensors every so often; a pulse rings out when o.seismic
  if (!o.noSeis) { const SL = lit('seismic') || seis > 0.01; for (let r = 0; r < 7; r++) { const y = -230 + r * 48, pts = [[-320, y, PSEA + 0.3], [370, y + 14, PSEA + 0.3]];
      s += K.line(pts, SL ? `stroke="${PAL.lit}" stroke-opacity="${f(0.5 + 0.5 * clamp(seis + (lit('seismic') ? 1 : 0)))}" stroke-width="1.4" vector-effect="non-scaling-stroke"` : lw('lo', 1, 0.8));
      for (let k = 0; k < 24; k++) { const a = k / 23; s += dotAt(K, [lerp(-320, 370, a), y + 14 * a, PSEA + 0.3], 1.1, SL ? PAL.lit : PAL.dim); } }
    if (seis > 0.01) for (let k = 0; k < 3; k++) { const a = ((t * 0.35 + k / 3) % 1), R = 30 + a * 260; s += K.line(range(0, 2 * Math.PI, 60).map(q => [-40 + R * Math.cos(q), -60 + R * 0.7 * Math.sin(q), PSEA + 0.5]), `stroke="${PAL.lit}" stroke-width="1.4" stroke-opacity="${f(seis * (1 - a))}" vector-effect="non-scaling-stroke"`); } }
  // export pipelines (oil, gas) and the power cable from shore, all running off east
  const pipe = (pts, key, col, on) => { const L = lit(key); let q = K.line(pts, L ? `stroke="${PAL.lit}" stroke-width="3.4" vector-effect="non-scaling-stroke" stroke-linecap="round"` : lw('hi', 2.6)); if (on > 0.01) q += S.flow(pts.map(p => [p[0], p[1], p[2] + 1]), col, t, 2.4, on, 30); return q; };
  const pv = clamp((BLD - 8.6) / 0.4) || (lit('oilpipe') || lit('gaspipe') || lit('cable') ? 1 : 0), s0 = s; if (pv > 0.01) {
  s += pipe([[PX.rp + 10, -14, PSEA + 1.5], [PX.rp + 60, -70, PSEA + 1.5], [380, -210, PSEA + 1.5]], 'oilpipe', PAL.lit, oil);
  s += pipe([[PX.rp + 14, -6, PSEA + 1.5], [PX.rp + 90, -40, PSEA + 1.5], [380, -110, PSEA + 1.5]], 'gaspipe', PAL.line, gas);
  s += pipe([[PX.p2 + 12, 8, PSEA + 1], [PX.p2 + 70, 30, PSEA + 1], [380, 60, PSEA + 1]], 'cable', PAL.lit, pw);
  if (pv < 1) s = s0 + `<g opacity="${f(pv)}">${s.slice(s0.length)}</g>`; }
  // jackets (under water first), then the sea surface, then everything above water
  const jk = { lq: [44, 22], d: [56, 30], p1: [62, 36], rp: [52, 28], p2: [58, 34] }, DECK = 22;
  const jW = (k, z) => lerp(jk[k][0], jk[k][1], (z - PSEA) / (DECK - PSEA));
  const jackets = {};
  for (const k of Object.keys(PX)) { if (k === 'p2' && p2 < 0.02) continue; if (jv(k) < 0.01) continue; const L = lit('jacket') || lit(k);
    jackets[k] = [lattice(K, C, PX[k], 0, PSEA, 0, jk[k][0], jW(k, 0), { step: 22, tone: 'mid', lit: L, sw: 1.3 }), lattice(K, C, PX[k], 0, 0, DECK, jW(k, 0), jk[k][1], { step: 22, tone: 'hi', lit: L, sw: 1.4 })];
    let q = jackets[k][0].back + jackets[k][0].front;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) q += S.box(PX[k] + sx * jk[k][0] / 2 - 3, PX[k] + sx * jk[k][0] / 2 + 3, sy * jk[k][0] / 2 - 3, sy * jk[k][0] / 2 + 3, PSEA, PSEA + 4, 'mid', false);  // pile sleeves
    s += jv(k) < 1 ? `<g opacity="${f(jv(k))}">${q}</g>` : q; }
  // well conductors inside the drilling jacket; risers clamped to the riser platform's jacket
  if (jv('d') > 0.5) { const WL = lit('wells'); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = PX.d - 7.5 + i * 3, y = -4.5 + j * 3; s += K.line([[x, y, PSEA], [x, y, DECK]], WL ? `stroke="${PAL.lit}" stroke-width="1.3" vector-effect="non-scaling-stroke"` : lw('lo', 0.9, 0.8)); }
    if (inj > 0.01) for (const x of [PX.d - 6, PX.d + 3]) s += S.flow([[x, -3, DECK], [x, -3, PSEA - 10]], PAL.dim, t, 2.2, inj, 22);
    const RL = lit('risers'); for (let i = 0; i < 5; i++) { const x = PX.rp - 12 + i * 6; s += K.line([[x, -16, PSEA + 1.5], [x, -14.5, DECK]], RL ? `stroke="${PAL.lit}" stroke-width="2" vector-effect="non-scaling-stroke"` : lw('hi', 1.4)); } }
  s += K.poly([[-330, -260, 0], [380, -260, 0], [380, 120, 0], [-330, 120, 0]], SEA, `fill-opacity="0.42" ${lw('lo', 1, 0.6)}`);
  for (let k = 0; k < 40; k++) { const x = -320 + hash(k * 1.7) * 690, y = -250 + hash(k * 5.1) * 360, d = 5 * Math.sin(t * 0.8 + k); s += K.line([[x + d, y, 0.2], [x + d + 12, y, 0.2]], lw('lo', 1, 0.6)); }
  for (const k of Object.keys(jackets)) { const q = jackets[k][1].back + jackets[k][1].front; s += jv(k) < 1 ? `<g opacity="${f(jv(k))}">${q}</g>` : q; }
  // topsides: a deck box with modules on it
  const deck = (k, w, d, h, L) => S.box(PX[k] - w / 2, PX[k] + w / 2, -d / 2, d / 2, DECK, DECK + h, 'mid', L);
  const modl = (x0, x1, y0, y1, z0, z1, L, tone = 'mid') => S.box(x0, x1, y0, y1, z0, z1, tone, L);
  const rail = (x0, x1, y, z) => K.line([[x0, y, z], [x1, y, z]], lw('hi', 0.8, 0.7));
  const crane = (x, y, z, a, L) => { const b = [x + 26 * Math.cos(a), y + 26 * Math.sin(a), z + 22]; return S.tube([x, y, z], [x, y, z + 8], 2, 'mid', L) + K.line([[x, y, z + 7], b], L ? `stroke="${PAL.lit}" stroke-width="2.6" vector-effect="non-scaling-stroke"` : lw('hi', 2)) + K.line([[x, y, z + 14], b], lw('hi', 0.9, 0.8)) + K.line([b, [b[0], b[1], b[2] - 14]], lw('lo', 0.8)); };
  // bridges between neighbouring topsides
  const bridge = (xa, xb, L) => { let q = ''; const z0 = DECK + 10, z1 = DECK + 15; for (const y of [-3, 3]) { q += K.line([[xa, y, z0], [xb, y, z0]], L ? `stroke="${PAL.lit}" stroke-width="2" vector-effect="non-scaling-stroke"` : lw('hi', 1.3)) + K.line([[xa, y, z1], [xb, y, z1]], lw('hi', 1.1));
      for (let k = 0; k <= 10; k++) { const x = lerp(xa, xb, k / 10), x2 = lerp(xa, xb, (k + 1) / 10); q += K.line([[x, y, z0], [x, y, z1]], lw('mid', 0.8)); if (k < 10) q += K.line([[x, y, z0], [x2, y, z1]], lw('mid', 0.7, 0.7)); } }
    return q; };
  const BL = lit('bridge');
  if (bv > 0.01) { const q = bridge(PX.lq + 17, PX.d - 27, BL) + bridge(PX.d + 27, PX.p1 - 33, BL) + bridge(PX.p1 + 33, PX.rp - 25, BL); above += bv < 1 ? `<g opacity="${f(bv)}">${q}</g>` : q; }
  if (p2 > 0.02) above += `<g opacity="${f(p2)}">` + bridge(PX.rp + 25, PX.p2 - 30, BL) + '</g>';
  // LQ: a block of cabins with window rows, helideck on top, lifeboats on the south side
  { const above0 = above; above = '';  const L = lit('lq'), x = PX.lq; above += deck('lq', 34, 34, 4, L) + modl(x - 15, x + 15, -15, 15, DECK + 4, DECK + 40, L, 'hi');
    for (let r = 0; r < 9; r++) for (let k = 0; k < 9; k++) above += K.poly([[x - 13 + k * 3.1, -15.05, DECK + 7 + r * 3.8], [x - 11.4 + k * 3.1, -15.05, DECK + 7 + r * 3.8], [x - 11.4 + k * 3.1, -15.05, DECK + 9 + r * 3.8], [x - 13 + k * 3.1, -15.05, DECK + 9 + r * 3.8]], lit('lqwin') ? PAL.lit : mix(PAL.dim, PAL.ground, 0.3), '');
    const HL = lit('heli'), hc = [x, -4, DECK + 46], R = 14; above += S.box(x - 3, x + 3, -7, -1, DECK + 40, DECK + 45.5, 'mid', false);
    above += K.poly(range(0, 2 * Math.PI, 8).slice(0, 8).map(a => [hc[0] + R * Math.cos(a + Math.PI / 8), hc[1] + R * Math.sin(a + Math.PI / 8), hc[2]]), HL ? PAL.lit : fillFor('mid', 0.9), HL ? LITS : lw('hi', 1.3));
    above += K.line(range(0, 2 * Math.PI, 40).map(a => [hc[0] + 8 * Math.cos(a), hc[1] + 8 * Math.sin(a), hc[2] + 0.05]), HL ? `stroke="${PAL.ground}" stroke-width="1.4" vector-effect="non-scaling-stroke"` : lw('lit', 1.4));
    above += K.line([[hc[0] - 3, hc[1] - 4, hc[2] + 0.1], [hc[0] - 3, hc[1] + 4, hc[2] + 0.1]], lw('hi', 1.8)) + K.line([[hc[0] + 3, hc[1] - 4, hc[2] + 0.1], [hc[0] + 3, hc[1] + 4, hc[2] + 0.1]], lw('hi', 1.8)) + K.line([[hc[0] - 3, hc[1], hc[2] + 0.1], [hc[0] + 3, hc[1], hc[2] + 0.1]], lw('hi', 1.8));
    const LB = lit('boats'); for (let k = 0; k < 3; k++) { const bx = x - 12 + k * 9; above += K.line([[bx, -17, DECK + 10], [bx + 7, -17, DECK + 5]], lw('mid', 1.2)) + S.box(bx, bx + 7, -20, -17, DECK + 6, DECK + 9.5, 'hi', LB); }
    above += crane(x + 16, 14, DECK + 4, 0.6, lit('cranes'));  above = above0 + drop('lq', above); }
  // drilling platform: deck, drill floor, derrick and pipe deck
  { const above0 = above; above = '';  const L = lit('d'), x = PX.d; above += deck('d', 54, 40, 8, L) + modl(x - 24, x - 4, -17, 17, DECK + 8, DECK + 20, L) + modl(x + 6, x + 24, -16, 0, DECK + 8, DECK + 16, L);
    above += modl(x - 8, x + 8, -8, 8, DECK + 20, DECK + 25, lit('derrick')); const dl = lattice(K, C, x, 0, DECK + 25, DECK + 75, 14, 5, { step: 7, tone: 'hi', lit: lit('derrick'), sw: 1.2 }); above += dl.back + dl.front + S.box(x - 3, x + 3, -3, 3, DECK + 75, DECK + 78, 'mid', lit('derrick'));
    for (let k = 0; k < 6; k++) above += K.line([[x + 7 + k * 2.4, 4, DECK + 8.2], [x + 7 + k * 2.4, 16, DECK + 8.2]], lw('hi', 1.4)); above += crane(x - 24, -18, DECK + 20, Math.PI + 0.7, lit('cranes'));  above = above0 + drop('d', above); }
  // processing platform P1: three stacked module levels, pipe racks, vent stacks
  { const above0 = above; above = '';  const L = lit('p1'), x = PX.p1, SP = lit('sep'); above += deck('p1', 66, 48, 6, L);
    above += modl(x - 30, x - 4, -22, 22, DECK + 6, DECK + 18, L) + modl(x + 2, x + 30, -22, 4, DECK + 6, DECK + 20, L) + modl(x - 26, x - 6, -18, 10, DECK + 18, DECK + 28, L) + modl(x + 6, x + 28, -16, 2, DECK + 20, DECK + 30, L);
    for (let k = 0; k < 3; k++) above += S.tube([x - 28 + k * 9, -23.5, DECK + 12], [x - 22 + k * 9, -23.5, DECK + 12], 3, SP ? 'hi' : 'mid', SP);   // separator train
    for (let k = 0; k < 4; k++) above += rail(x - 30, x + 30, -22.5, DECK + 7.5 + k * 2.6); above += S.tube([x + 24, 10, DECK + 6], [x + 24, 10, DECK + 42], 1.2, 'mid', false) + crane(x + 30, 22, DECK + 6, 0.4, lit('cranes'));  above = above0 + drop('p1', above); }
  // riser platform: inlet manifolds, pig launchers; export lines down the jacket
  { const above0 = above; above = '';  const L = lit('rp'), x = PX.rp; above += deck('rp', 50, 40, 6, L) + modl(x - 22, x + 2, -18, 18, DECK + 6, DECK + 16, L) + modl(x + 6, x + 22, -14, 10, DECK + 6, DECK + 13, L);
    for (let k = 0; k < 4; k++) above += S.tube([x + 6, -16 + k * 4, DECK + 7], [x + 22, -16 + k * 4, DECK + 7], 1, 'hi', lit('risers')); above += crane(x - 24, 20, DECK + 6, Math.PI - 0.4, lit('cranes'));  above = above0 + drop('rp', above); }
  // P2 with power-from-shore converter and the flare tower leaning out east
  if (p2 > 0.02) { const L = lit('p2'), x = PX.p2; let q = deck('p2', 60, 46, 6, L) + modl(x - 28, x, -21, 21, DECK + 6, DECK + 20, L) + modl(x + 4, x + 28, -20, 6, DECK + 6, DECK + 22, lit('comp')) + modl(x - 22, x - 4, -16, 8, DECK + 20, DECK + 30, L);
    const fl = lattice(K, C, x + 34, 0, DECK + 6, DECK + 120, 12, 4, { step: 10, tone: 'hi', lit: lit('flare'), sw: 1.1 }); q += S.box(x + 28, x + 40, -6, 6, DECK, DECK + 6, 'mid', false) + fl.back + fl.front;
    const fz = DECK + 122, fs = 2 + 10 * clamp(o.flare || 0); q += K.poly([[x + 32, -2, fz], [x + 36, -2, fz], [x + 36, 2, fz + 1], [x + 32, 2, fz + 1]], fillFor('mid', 0.9), lw('hi', 1));
    q += `<ellipse cx="${f(K.P([x + 34, 0, fz + fs])[0])}" cy="${f(K.P([x + 34, 0, fz + fs])[1])}" rx="${f(fs * 0.55)}" ry="${f(fs * 1.1)}" fill="url(#flameG)" opacity="${f(0.6 + 0.4 * Math.sin(t * 9) ** 2)}"/>`;
    q += crane(x - 30, -22, DECK + 6, Math.PI + 0.5, lit('cranes')); above += p2 < 1 ? `<g opacity="${f(p2)}">${q}</g>` : q; }
  // a supply ship alongside and a helicopter on its way in
  if (o.ship) { const L = lit('ship'), sx = lerp(260, 60, clamp(o.ship)), sy = -95; above += K.poly([[sx - 40, sy - 9, 0.5], [sx + 34, sy - 9, 0.5], [sx + 44, sy, 0.5], [sx + 34, sy + 9, 0.5], [sx - 40, sy + 9, 0.5]], fillFor('mid', 0.9), lw('hi', 1.2)) + S.box(sx - 40, sx + 34, sy - 9, sy + 9, 0.5, 6, 'mid', L) + S.box(sx + 18, sx + 32, sy - 7, sy + 7, 6, 15, 'hi', L);
    for (let k = 0; k < 4; k++) above += S.box(sx - 36 + k * 12, sx - 27 + k * 12, sy - 6, sy + 6, 6, 10, 'lo', false); }
  if (o.heliOn) { const a = clamp(o.heliT), e = a * a * (3 - 2 * a), hp = [lerp(-420, PX.lq, e), lerp(-200, -4, e), lerp(140, DECK + 49, e)], HL = lit('helicopter');
    above += S.box(hp[0] - 6, hp[0] + 5, hp[1] - 2, hp[1] + 2, hp[2], hp[2] + 4, 'hi', HL) + K.line([[hp[0] + 5, hp[1], hp[2] + 2.5], [hp[0] + 16, hp[1], hp[2] + 3.5]], lw('hi', 2)) + S.box(hp[0] + 15, hp[0] + 17, hp[1] - 0.4, hp[1] + 0.4, hp[2] + 2.5, hp[2] + 6, 'hi', HL);
    const ra = t * 25; above += K.line([[hp[0] + 11 * Math.cos(ra), hp[1] + 11 * Math.sin(ra), hp[2] + 5.5], [hp[0] - 11 * Math.cos(ra), hp[1] - 11 * Math.sin(ra), hp[2] + 5.5]], lw('hi', 1.4)) + K.line([[hp[0] + 11 * Math.cos(ra + 1.57), hp[1] + 11 * Math.sin(ra + 1.57), hp[2] + 5.5], [hp[0] - 11 * Math.cos(ra + 1.57), hp[1] - 11 * Math.sin(ra + 1.57), hp[2] + 5.5]], lw('hi', 1.4)); }
  return s + above;
}

// ---- G: geology block and a seismic survey (schematic; x east, y north, z up, seabed z = 0, sea surface z = 60) ----
const CAM_G = camera(-28, 20), KG = kit(CAM_G);
const GB = { X0: -220, X1: 220, Y0: -110, Y1: 110, ZB: -280, SS: 60, CX: 40 };
const gAnti = (x, A) => A * Math.exp(-(((x - GB.CX) / 115) ** 2));
const GL = [[0, 0], [-34, 4], [-70, 10], [-104, 18], [-140, 34], [-162, 40], [-200, 42], [-228, 30], [-250, 20], [-262, 14]];   // [base depth, anticline height]
const gZ = (i, x) => i >= GL.length ? GB.ZB : GL[i][0] + gAnti(x, GL[i][1]);
const G_CAP = 4, G_RES = 5, G_SRC = 8, G_OWC = -178, G_GOC = -150;
const GPT = { block: [0, -110, -120], cap: [40, -110, -126], res: [40, -110, -150], gas: [40, -110, -126], oil: [40, -110, -165], water: [-90, -110, -175], source: [-60, -110, -255],
  trap: [40, -110, -140], ship: [0, -110, 62], guns: [0, -110, 58], streamer: [-120, -110, 58], seabed: [0, 0, 0], sea: [100, -110, 40], well: [40, -110, -60] };
function viewG(t, o = {}) {
  const K = KG, C = CAM_G, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const { X0, X1, Y0, Y1, ZB, SS } = GB, xs = range(X0, X1, 60), ysF = Y0;
  let s = '';
  const band = (i, fill, st = '') => K.poly(xs.map(x => [x, ysF, gZ(i, x)]).concat(xs.slice().reverse().map(x => [x, ysF, gZ(i + 1, x)])), fill, st);
  const side = (i, fill, st = '') => K.poly([[X0, Y0, gZ(i, X0)], [X0, Y1, gZ(i, X0)], [X0, Y1, gZ(i + 1, X0)], [X0, Y0, gZ(i + 1, X0)]], fill, st);
  const tone = i => i === G_CAP ? mix(PAL.ground, '#000000', 0.22) : i === G_SRC ? mix(PAL.ground, '#000000', 0.32) : mix(PAL.ground, PAL.dim, 0.04 + 0.05 * (i % 2));
  for (let i = 0; i < GL.length; i++) { const L = (i === G_CAP && lit('cap')) || (i === G_SRC && lit('source')), st = L ? `stroke="${PAL.lit}" stroke-width="2.2" vector-effect="non-scaling-stroke"` : lw('lo', 0.9, 0.8);
    s += side(i, tone(i), st) + (i === G_RES ? band(i, mix(PAL.dim, PAL.ground, 0.62), st) : band(i, tone(i), st));
    if (i !== G_RES) for (let k = 0; k < 16; k++) { const x = X0 + 8 + hash(k + i * 17) * (X1 - X0 - 30), z = (gZ(i, x) + gZ(i + 1, x)) / 2 + (hash(k * 3 + i) - 0.5) * 0.6 * (gZ(i, x) - gZ(i + 1, x)); s += K.line([[x, ysF - 0.1, z], [x + 10, ysF - 0.1, z + (gZ(i, x + 10) - gZ(i, x))]], lw('lo', 0.7, 0.45)); } }
  // the trap: gas cap and oil in the reservoir sand under the dome, above the spill line; water below
  { const top = x => gZ(G_RES, x), bot = x => gZ(G_RES + 1, x), clip = (lo, hi) => { const q = xs.filter(x => top(x) > lo); if (q.length < 2) return '';
      return q.map(x => [x, ysF - 0.05, top(x)]).concat(q.slice().reverse().map(x => [x, ysF - 0.05, Math.max(lo, bot(x))])); };
    const oi = clamp(o.fill === undefined ? 1 : o.fill), OL = lit('oil') || lit('trap'), GLt = lit('gas') || lit('trap');
    if (oi > 0.01) { const ow = lerp(-205, G_OWC, oi), q = clip(ow); if (q) s += K.poly(q, OL ? PAL.lit : mix(PAL.lit, PAL.ground, 0.45), `fill-opacity="${f(0.4 + 0.6 * oi)}" ${lw('hi', 1)}`);
      const g = clip(G_GOC); if (g && oi > 0.6) s += K.poly(g, GLt ? PAL.line : mix(PAL.line, PAL.ground, 0.35), `fill-opacity="${f((oi - 0.6) / 0.4)}" ${lw('hi', 1)}`); }
    for (let k = 0; k < 260; k++) { const x = X0 + 4 + hash(k * 1.9) * (X1 - X0 - 8), z = bot(x) + hash(k * 3.7) * (top(x) - bot(x)); s += dotAt(K, [x, ysF - 0.1, z], 0.9, PAL.ground, 'fill-opacity="0.5"'); }
    if (o.migrate) for (let k = 0; k < 5; k++) { const x0 = -150 + k * 45, pts = range(0, 1, 12).map(a => { const x = lerp(x0, GB.CX + (x0 - GB.CX) * 0.15, a); return [x, ysF - 0.3, lerp(gZ(G_SRC, x0) + 3, gZ(G_RES, x) - 4, a)]; }); s += S.flow(pts, PAL.lit, t, 1.8, clamp(o.migrate), 10); } }
  // seabed top and outline
  s += K.poly([[X0, Y0, 0], [X1, Y0, 0], [X1, Y1, 0], [X0, Y1, 0]], mix(PAL.ground, PAL.dim, 0.12), lw('hi', 1.2));
  s += K.poly([[X0, Y0, 0], [X1, Y0, 0], [X1, Y0, ZB], [X0, Y0, ZB]], 'none', lw('hi', 1.4)) + K.poly([[X0, Y0, 0], [X0, Y1, 0], [X0, Y1, ZB], [X0, Y0, ZB]], 'none', lw('hi', 1.4));
  // water: front face tint and the surface
  s += K.poly([[X0, Y0, 0], [X1, Y0, 0], [X1, Y0, SS], [X0, Y0, SS]], SEA, 'fill-opacity="0.35"') + K.poly([[X0, Y0, 0], [X0, Y1, 0], [X0, Y1, SS], [X0, Y0, SS]], SEA, 'fill-opacity="0.25"');
  s += K.poly([[X0, Y0, SS], [X1, Y0, SS], [X1, Y1, SS], [X0, Y1, SS]], SEA, `fill-opacity="0.3" ${lw('lo', 1, 0.8)}`);
  // appraisal well into the crest
  if (o.well) { const d = clamp(o.well), zEnd = lerp(SS, gZ(G_RES + 1, GB.CX) + 6, d); s += K.line([[GB.CX, ysF - 0.5, SS], [GB.CX, ysF - 0.5, zEnd]], `stroke="${PAL.lit}" stroke-width="2.4" vector-effect="non-scaling-stroke"`) + S.box(GB.CX - 8, GB.CX + 8, ysF - 8, ysF + 8, SS, SS + 6, 'mid', lit('well')) + lattice(K, C, GB.CX, ysF, SS + 6, SS + 30, 6, 2, { step: 6, tone: 'hi', sw: 1 }).front; }
  // the survey: a ship towing an airgun array and streamers of hydrophones; a sound pulse and its echoes
  if (o.survey) { const sx = lerp(X1 + 30, X0 + 160, clamp(o.ship)), y = ysF, SL = lit('ship'), z = SS;
    s += K.poly([[sx - 18, y - 4, z], [sx + 14, y - 4, z], [sx + 20, y, z], [sx + 14, y + 4, z], [sx - 18, y + 4, z]], fillFor('mid', 0.9), lw('hi', 1.2)) + S.box(sx - 18, sx + 14, y - 4, y + 4, z, z + 4, 'mid', SL) + S.box(sx + 4, sx + 12, y - 3, y + 3, z + 4, z + 10, 'hi', SL) + S.box(sx - 16, sx - 8, y - 3, y + 3, z + 4, z + 6, 'lo', SL);
    const gx = sx - 28, GLt = lit('guns'); s += K.line([[sx - 18, y, z + 1], [gx, y, z - 2]], lw('mid', 0.9)); for (let k = 0; k < 3; k++) s += S.tube([gx - 3, y - 4 + k * 4, z - 2], [gx + 3, y - 4 + k * 4, z - 2], 0.9, 'hi', GLt);
    const STl = lit('streamer'); for (let k = 0; k < 4; k++) { const yy = y - 15 + k * 10, x1 = gx - 12, x2 = Math.max(X0 + 2, gx - 200); s += K.line([[sx - 18, y, z + 1], [x1, yy, z - 2], [x2, yy, z - 2]], STl ? `stroke="${PAL.lit}" stroke-width="1.6" vector-effect="non-scaling-stroke"` : lw('hi', 1.1)); for (let j = 0; j < 12; j++) s += dotAt(K, [lerp(x1, x2, j / 11), yy, z - 2], 1.1, STl ? PAL.lit : PAL.line); }
    const pulse = clamp(o.pulse || 0); if (pulse > 0.01) for (let k = 0; k < 3; k++) { const a = (t * 0.5 + k / 3) % 1, R = a * 200; const arc = range(Math.PI, 2 * Math.PI, 40).map(q => [gx + R * Math.cos(q), y - 0.4, z - 2 + R * Math.sin(q)]).filter(p => p[2] > ZB && p[0] > X0 && p[0] < X1);
      s += K.line(arc, `stroke="${PAL.line}" stroke-width="1.5" stroke-opacity="${f(pulse * (1 - a))}" vector-effect="non-scaling-stroke"`); }
    const rays = clamp(o.rays || 0); if (rays > 0.01) for (const [i, d] of [[3, 40], [G_CAP, 70], [G_RES + 1, 110], [7, 150]]) { const xr = gx - d / 2, zr = gZ(i, xr), pts = [[gx, y - 0.6, z - 2], [xr, y - 0.6, zr], [gx - d, y - 0.6, z - 2]];
      s += K.line(pts, `stroke="${PAL.lit}" stroke-width="1.4" stroke-opacity="${f(rays * 0.9)}" vector-effect="non-scaling-stroke"`) + dotAt(K, pts[1], 2, PAL.lit, `fill-opacity="${f(rays)}"`); } }
  return s;
}

// ---- S: the process train on the platform (schematic, metres): tree, separators, pumps, compressor, injection ------
const CAM_S = camera(-30, 26), KS = kit(CAM_S);
const SPT = { tree: [-52, -10, 8], manifold: [-38, -10, 4], sep: [-5, -5, 8], sep2: [31, -5, 7], pump: [50, -12, 3], comp: [12, 20, 6], export: [66, -12, 3], gasexport: [66, 20, 4],
  lift: [-40, 24, 4], water: [-10, -22, 3], inj: [-34, -24, 3], injtree: [-52, -24, 6], esd: [-44, -10, 4], flare: [40, 26, 14], deck: [0, 0, 0], weir: [9, -5, 6] };
function viewS(t, o = {}) {
  const K = KS, C = CAM_S, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const fl = clamp(o.flow === undefined ? 1 : o.flow), esd = clamp(o.esd || 0), on = fl * (1 - esd), gl = clamp(o.lift || 0), wi = clamp(o.inj || 0);
  let s = '';
  // deck plate with grating lines and a kerb
  s += S.box(-62, 70, -32, 32, -1.2, 0, 'lo', false);
  for (let k = 0; k <= 26; k++) s += K.line([[-62 + k * 5.08, -32, 0.02], [-62 + k * 5.08, 32, 0.02]], lw('lo', 0.6, 0.5));
  const line = (pts, key, col, a, w = 1.4) => { const L = lit(key); let q = K.line(pts, L ? `stroke="${PAL.lit}" stroke-width="${w + 1.4}" vector-effect="non-scaling-stroke" stroke-linejoin="round"` : lw('hi', w + 0.6)); if (a > 0.01) q += S.flow(pts, col, t, 2.2, a, 14); return q; };
  const valve = (p, key, shut) => { const L = lit(key) || lit('esd'), c = K.P(p), r = 2.6; return `<path d="M${f(c[0] - r)},${f(c[1] - r * 0.7)} L${f(c[0] + r)},${f(c[1] + r * 0.7)} L${f(c[0] + r)},${f(c[1] - r * 0.7)} L${f(c[0] - r)},${f(c[1] + r * 0.7)} Z" fill="${shut > 0.5 ? PAL.lit : L ? PAL.lit : PAL.ground}" stroke="${L || shut > 0.5 ? PAL.lit : PAL.line}" stroke-width="1.4" vector-effect="non-scaling-stroke"/>`; };
  s += S.box(38, 42, 24, 28, 0, 2, 'mid', lit('flare')) + S.box(4, 22, 14, 26, 0, 10, 'mid', lit('comp')) + S.tube([22, 20, 5], [27, 20, 5], 3, 'hi', lit('comp')) + S.tube([13, 26, 10], [13, 26, 14], 1.2, 'mid', lit('comp'));
  // Christmas trees: production and injection
  const tree = (x, y, key) => { const L = lit(key); let q = S.box(x - 3, x + 3, y - 3, y + 3, 0, 2, 'mid', L); for (let k = 0; k < 3; k++) q += S.box(x - 2, x + 2, y - 2, y + 2, 2 + k * 3, 4.6 + k * 3, 'hi', L) + S.tube([x - 4, y, 3.3 + k * 3], [x - 2, y, 3.3 + k * 3], 1.1, 'mid', L);
    q += S.box(x - 1.2, x + 1.2, y - 1.2, y + 1.2, 11, 13, 'mid', L) + S.tube([x + 2, y, 7.3], [x + 7, y, 7.3], 0.9, 'hi', L); return q; };
  s += tree(-52, -10, 'tree') + tree(-52, -24, 'injtree');
  // manifold and lines into the first-stage separator
  s += line([[-45, -10, 7.3], [-38, -10, 7.3], [-38, -10, 4], [-27, -5, 4], [-27, -5, 8]], 'manifold', PAL.lit, on);
  s += valve([-42, -10, 7.3], 'esd', esd);
  // separators: horizontal vessels, the first one cut open: water at the bottom, oil above, gas on top, a weir
  const SL = lit('sep'); s += S.box(-24, -20, -9, -1, 0, 3, 'mid', false) + S.box(10, 14, -9, -1, 0, 3, 'mid', false) + S.tube([-25, -5, 8], [15, -5, 8], 5.5, 'hi', SL);
  { const y = -10.6, Z = (x, z) => [x, y, z], lv = clamp(o.levels === undefined ? 1 : o.levels), wz = 2.5 + 2 * lv, oz = wz + 3.4 * lv;
    s += K.poly([Z(-23, 3), Z(13, 3), Z(13, 13), Z(-23, 13)], mix(PAL.ground, '#000000', 0.3), lw('hi', 1.2));
    s += K.poly([Z(-23, 3), Z(9, 3), Z(9, wz), Z(-23, wz)], lit('water') ? PAL.lit : mix(PAL.dim, PAL.ground, 0.4), '');
    s += K.poly([Z(-23, wz), Z(9, wz), Z(9, oz), Z(-23, oz)], lit('oil') ? PAL.lit : mix(PAL.lit, PAL.ground, 0.4), '');
    s += K.poly([Z(9.5, 3), Z(13, 3), Z(13, 3 + 3 * lv), Z(9.5, 3 + 3 * lv)], lit('oil') ? PAL.lit : mix(PAL.lit, PAL.ground, 0.4), '');
    s += K.line([Z(9, 3), Z(9, 9.4)], lit('weir') ? `stroke="${PAL.lit}" stroke-width="2.6" vector-effect="non-scaling-stroke"` : lw('hi', 2));     // weir plate
    s += K.line([Z(-21, 6), Z(-21, 12)], lw('hi', 1.6)) + K.line([Z(-21, 6), Z(-17, 6)], lw('hi', 1.2));                                         // inlet diverter
    for (let k = 0; k < 18; k++) { const a = (t * 0.25 + hash(k)) % 1, x = -20 + hash(k * 3) * 26; if (lv > 0.5) s += dotAt(K, Z(x, lerp(oz - 0.5, 12.5, a)), 0.5, PAL.line, `fill-opacity="${f((1 - a) * on)}"`); }
    for (let k = 0; k < 10; k++) { const a = (t * 0.2 + hash(k * 5)) % 1, x = -20 + hash(k * 7) * 26; s += dotAt(K, Z(x, lerp(oz - 0.4, wz + 0.2, a)), 0.45, PAL.dim, `fill-opacity="${f((1 - a) * on)}"`); } }
  s += S.box(25, 28, -8, -2, 0, 3, 'mid', false) + S.box(36, 39, -8, -2, 0, 3, 'mid', false) + S.tube([22, -5, 7], [41, -5, 7], 3.8, 'hi', lit('sep2'));
  // oil: sep 1 -> sep 2 -> export pump -> pipeline
  s += line([[13, -5, 3.5], [18, -5, 3.5], [18, -5, 5], [22, -5, 5]], 'oilline', PAL.lit, on) + line([[41, -5, 4], [46, -12, 3], [50, -12, 3]], 'oilline', PAL.lit, on);
  s += S.box(47, 54, -15, -9, 0, 5, 'mid', lit('pump')) + S.tube([47, -12, 3], [44, -12, 3], 1.5, 'hi', lit('pump'));
  s += line([[54, -12, 3], [66, -12, 3], [66, -12, -1.2], [70, -12, -1.2]], 'export', PAL.lit, on); s += valve([61, -12, 3], 'esd', esd);
  // gas: off the top to the compressor; out to export, some back down to the well as gas lift
  s += line([[-5, -5, 13.5], [-5, -5, 18], [5, 20, 18], [5, 20, 8]], 'gasline', PAL.line, on) + line([[31, -5, 10.8], [31, -5, 18], [10, 20, 18]], 'gasline', PAL.line, on);
  s += line([[27, 20, 5], [66, 20, 5], [66, 20, -1.2], [70, 20, -1.2]], 'gasexport', PAL.line, on); s += valve([58, 20, 5], 'esd', esd);
  s += line([[4, 22, 4], [-40, 24, 4], [-48, -8, 4], [-50, -10, 4]], 'lift', PAL.line, on * gl, 1.1);
  s += line([[40, 26, 0], [40, 26, 14]], 'flare', PAL.line, 0, 1.4) + S.box(38, 42, 24, 28, 0, 2, 'mid', lit('flare'));   // line up to the flare boom
  // water: off the bottom to the hydrocyclones, then the injection pump and back down an injection well
  s += line([[-15, -5, 2.7], [-15, -10, 2], [-10, -22, 2]], 'water', PAL.dim, on);
  for (let k = 0; k < 3; k++) s += S.tube([-12 + k * 3, -22, 0], [-12 + k * 3, -22, 7], 1.1, 'hi', lit('water'));
  s += line([[-12, -22, 2], [-30, -24, 2]], 'water', PAL.dim, wi) + S.box(-36, -28, -27, -21, 0, 5, 'mid', lit('inj'));
  s += line([[-36, -24, 2.5], [-45, -24, 7.3]], 'inj', PAL.dim, wi);
  return s;
}

// ---- R: the family of offshore rigs, left to right into deeper water (metres; depths compressed past ~150 m) --------
const CAM_R = camera(-9, 8), KR = kit(CAM_R);
const RX = { jackup: -640, hibernia: -470, jacket: -310, trolla: -150, semi: 30, tlp: 210, spar: 380, drillship: 510, fpso: 840 };
const rSea = x => -lerp(70, 520, clamp((x + 700) / 1600));   // seabed depth under x
const RPT = Object.fromEntries(Object.entries(RX).map(([k, x]) => [k, [x, 0, 20]]));
Object.assign(RPT, { seabed: [0, -60, rSea(0)], water: [0, -120, 0], shuttle: [1170, 0, 10], history: [-640, 0, 30], fixed: [-310, 0, 0], floating: [380, 0, 0], all: [80, 0, -100] });
function viewR(t, o = {}) {
  const K = KR, C = CAM_R, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const show = k => o.only ? (o.only[k] !== undefined ? o.only[k] : 0.25) : 1;
  const heave = k => (o.heave ? 1.2 * Math.sin(t * 2 * Math.PI / 10 + RX[k] * 0.01) : 0);
  let under = '', above = '';
  // sloping seabed
  const xs = range(-760, 1340, 40);
  under += K.poly(xs.map(x => [x, -110, rSea(x)]).concat(xs.slice().reverse().map(x => [x, 110, rSea(x)])), mix(PAL.ground, PAL.dim, 0.08), lw('lo', 1, 0.6));
  for (let k = 0; k < 80; k++) { const x = -750 + hash(k) * 1720, y = -100 + hash(k * 3.3) * 200; under += K.line([[x, y, rSea(x)], [x + 8, y, rSea(x + 8)]], lw('lo', 0.8, 0.45)); }
  const grp = (k, q) => { const a = show(k); return a >= 0.999 ? q : `<g opacity="${f(a)}">${q}</g>`; };
  const deckBlock = (x, w, d, z0, h, L, der = true) => { let q = S.box(x - w / 2, x + w / 2, -d / 2, d / 2, z0, z0 + h, 'mid', L) + S.box(x - w / 2 + 4, x - 2, -d / 2 + 3, d / 2 - 6, z0 + h, z0 + h + 8, 'mid', L);
    if (der) { const dl = lattice(K, C, x + w / 4, 0, z0 + h, z0 + h + 40, 10, 3, { step: 8, tone: 'hi', lit: L, sw: 1 }); q += dl.back + dl.front; } return q; };
  const moor = (pts, L) => pts.map(([a, b]) => { const n = 16, q = range(0, 1, n).map(u => { const p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; p[2] -= 30 * Math.sin(Math.PI * u) * 0.4; return p; }); return K.line(q, L ? `stroke="${PAL.lit}" stroke-width="1.4" vector-effect="non-scaling-stroke"` : lw('lo', 1, 0.85)); }).join('');
  // jack-up: three legs on the seabed, hull jacked up clear of the waves, cantilever derrick
  { const k = 'jackup', x = RX[k], L = lit(k), sb = rSea(x); let u = '', a = '';
    for (const [lx, ly] of [[-24, -22], [-24, 22], [26, 0]]) { const l1 = lattice(K, C, x + lx, ly, sb, 0, 7, 7, { step: 8, tone: 'mid', lit: L, sw: 1 }), l2 = lattice(K, C, x + lx, ly, 0, 70, 7, 7, { step: 8, tone: 'hi', lit: L, sw: 1.1 }); u += l1.back + l1.front + S.box(x + lx - 7, x + lx + 7, ly - 7, ly + 7, sb, sb + 4, 'mid', L); a += l2.back + l2.front; }
    a = S.box(x - 34, x + 34, -30, 30, 22, 32, 'mid', L) + a + deckBlock(x - 30, 22, 22, 32, 6, L, true).replace(/^/, '') + S.box(x - 14, x + 4, -24, -6, 32, 46, 'hi', L);
    under += grp(k, u); above += grp(k, a); }
  // Hibernia: a concrete gravity base with a toothed ice wall at the waterline
  { const k = 'hibernia', x = RX[k], L = lit(k), sb = rSea(x); let u = S.tube([x, 0, sb], [x, 0, sb + 70], 52, 'mid', L), a = '';
    const tooth = range(0, 2 * Math.PI, 32).slice(0, 32).map((q, i) => { const r = i % 2 ? 44 : 52; return [x + r * Math.cos(q), r * Math.sin(q), -10]; });
    u += S.tube([x, 0, sb + 70], [x, 0, -10], 46, 'mid', L);
    a += S.tube([x, 0, -10], [x, 0, 12], 44, 'mid', L) + K.poly(tooth, fillFor('mid', 0.95), lw('hi', 1.2)) + K.poly(tooth.map(p => [p[0], p[1], 12]), fillFor('hi', 0.9), L ? LITS : lw('hi', 1.2));
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) a += S.tube([x + sx * 16, sy * 16, 12], [x + sx * 16, sy * 16, 40], 7, 'mid', L);
    a += deckBlock(x, 80, 64, 40, 14, L);
    under += grp(k, u); above += grp(k, a); }
  // steel jacket
  { const k = 'jacket', x = RX[k], L = lit(k), sb = rSea(x), j1 = lattice(K, C, x, 0, sb, 0, 60, 34, { step: 20, tone: 'mid', lit: L }), j2 = lattice(K, C, x, 0, 0, 22, 34, 30, { step: 22, tone: 'hi', lit: L });
    under += grp(k, j1.back + j1.front); above += grp(k, j2.back + j2.front + deckBlock(x, 64, 50, 22, 16, L)); }
  // Troll A: four tall concrete legs on a cellular base, the tallest thing ever moved (472 m; drawn to the same depth scale)
  { const k = 'trolla', x = RX[k], L = lit(k), sb = rSea(x); let u = S.box(x - 48, x + 48, -48, 48, sb, sb + 36, 'mid', L), a = '';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) u += K.poly(range(0, 2 * Math.PI, 16).map(q => [x - 36 + i * 24 + 11 * Math.cos(q), -36 + j * 24 + 11 * Math.sin(q), sb + 36]), 'none', lw('mid', 0.9, 0.8));
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { u += S.tube([x + sx * 22, sy * 22, sb + 36], [x + sx * 14, sy * 14, 0], 12, 'mid', L); a += S.tube([x + sx * 14, sy * 14, 0], [x + sx * 13, sy * 13, 30], 9, 'hi', L); }
    a += deckBlock(x, 66, 56, 30, 14, L, false) + S.box(x + 10, x + 30, -10, 10, 44, 58, 'mid', L);
    under += grp(k, u); above += grp(k, a); }
  // semi-submersible: pontoons and columns, moored with eight lines
  { const k = 'semi', x = RX[k], L = lit(k), sb = rSea(x), h = heave(k); let u = '', a = '';
    for (const y of [-26, 26]) u += S.box(x - 50, x + 50, y - 8, y + 8, -24 + h, -14 + h, 'mid', L);
    for (const cx of [-36, 36]) for (const cy of [-26, 26]) { u += S.box(x + cx - 7, x + cx + 7, cy - 7, cy + 7, -14 + h, 0, 'mid', L); a += S.box(x + cx - 7, x + cx + 7, cy - 7, cy + 7, h, 18 + h, 'mid', L); }
    a += deckBlock(x, 90, 70, 18 + h, 10, L);
    u += moor([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([sx, sy]) => [[[x + sx * 43, sy * 33, -10 + h], [x + sx * 190, sy * 100, sb]], [[x + sx * 43, sy * 20, -10 + h], [x + sx * 210, sy * 40, sb]]]), L);
    u += K.line([[x + 20, 0, -14 + h], [x + 20, 0, sb + 6]], lw('hi', 1.2)) + S.box(x + 16, x + 24, -4, 4, sb, sb + 6, 'mid', L);
    under += grp(k, u); above += grp(k, a); }
  // tension-leg platform: buoyant hull pulled down by taut vertical tendons
  { const k = 'tlp', x = RX[k], L = lit(k), sb = rSea(x); let u = '', a = '';
    for (const y of [-30, 30]) u += S.box(x - 38, x + 38, y - 7, y + 7, -30, -20, 'mid', L);
    for (const cx of [-30, 30]) for (const cy of [-30, 30]) { u += S.tube([x + cx, cy, -30], [x + cx, cy, 0], 9, 'mid', L) + K.line([[x + cx, cy, -30], [x + cx, cy, sb + 6]], L ? `stroke="${PAL.lit}" stroke-width="2" vector-effect="non-scaling-stroke"` : lw('hi', 1.4)) + S.box(x + cx - 8, x + cx + 8, cy - 8, cy + 8, sb, sb + 6, 'mid', L);
      a += S.tube([x + cx, cy, 0], [x + cx, cy, 20], 9, 'mid', L); }
    a += deckBlock(x, 84, 84, 20, 12, L); under += grp(k, u); above += grp(k, a); }
  // spar: one deep floating cylinder like a fishing float, moored on lines
  { const k = 'spar', x = RX[k], L = lit(k), sb = rSea(x), h = heave(k) * 0.4; let u = S.tube([x, 0, -200 + h], [x, 0, 0], 20, 'mid', L), a = S.tube([x, 0, 0], [x, 0, 16 + h], 20, 'mid', L);
    for (let i = 1; i < 6; i++) u += K.line(range(-Math.PI * 0.75, Math.PI * 0.25, 20).map(q => [x + 20.2 * Math.cos(q), 20.2 * Math.sin(q), -200 + i * 33 + h]), lw('lo', 0.9, 0.8));
    a += deckBlock(x, 60, 56, 16 + h, 12, L);
    u += moor([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => [[x + sx * 14, sy * 14, -60 + h], [x + sx * 150, sy * 90, sb]]), L);
    under += grp(k, u); above += grp(k, a); }
  // drillship: holds position with thrusters, drills through a moonpool
  { const k = 'drillship', x = RX[k], L = lit(k), sb = rSea(x), h = heave(k); let u = '', a = '';
    const hull = (z) => [[x - 110, -20, z], [x + 90, -20, z], [x + 116, 0, z], [x + 90, 20, z], [x - 110, 20, z]];
    u += K.poly(hull(-12 + h), fillFor('mid', 0.9), lw('mid', 1));
    a += S.box(x - 110, x + 90, -20, 20, -12 + h, 6 + h, 'mid', L) + K.poly(hull(6 + h), fillFor('mid', 1), L ? LITS : lw('hi', 1.2));
    a += S.box(x + 66, x + 96, -16, 16, 6 + h, 30 + h, 'hi', L) + deckBlock(x - 10, 34, 30, 6 + h, 8, L) + S.box(x - 90, x - 40, -16, 16, 6 + h, 12 + h, 'lo', L);
    u += K.line([[x - 4, 0, -12 + h], [x - 4, 0, sb + 10]], lw('hi', 1.3)) + S.box(x - 9, x + 1, -5, 5, sb, sb + 10, 'mid', L);
    if (o.dp) for (const tx of [-90, -60, 40, 70]) u += K.line([[x + tx, 0, -13], [x + tx - 20 * Math.sin(t + tx), 0, -16]], `stroke="${PAL.lit}" stroke-width="2" stroke-opacity="0.8" vector-effect="non-scaling-stroke"`);
    under += grp(k, u); above += grp(k, a); }
  // FPSO: a ship with a process plant on deck, turret-moored at the bow (west), risers to the wells; a shuttle tanker astern
  { const k = 'fpso', x = RX[k], L = lit(k), sb = rSea(x), X = d => x - d; let u = '', a = '';
    const hull = (z) => [[X(-140), -28, z], [X(120), -28, z], [X(150), 0, z], [X(120), 28, z], [X(-140), 28, z]];
    u += K.poly(hull(-18), fillFor('mid', 0.9), lw('mid', 1)); a += S.box(X(120), X(-140), -28, 28, -18, 8, 'mid', L) + K.poly(hull(8), fillFor('mid', 1), L ? LITS : lw('hi', 1.2));
    for (let i = 0; i < 6; i++) a += S.box(X(-86 + i * 32), X(-110 + i * 32), -22, 22, 8, 20 + (i % 2) * 6, 'mid', L);
    a += S.box(X(-116), X(-140), -22, 22, 8, 36, 'hi', L) + S.tube([X(110), 0, -18], [X(110), 0, 14], 10, 'hi', L);
    const fb = lattice(K, C, X(-132), 0, 36, 76, 6, 2, { step: 8, tone: 'hi', sw: 1 }); a += fb.back + fb.front;
    u += moor([[0, -1], [1, -1], [1, 1], [0, 1], [1, 0]].map(([sx, sy]) => [[X(110), sy * 8, -18], [X(110 + sx * 120 + 40), sy * 120, sb]]), L);
    for (let i = 0; i < 3; i++) u += K.line(range(0, 1, 20).map((q, j, A) => [X(100 - i * 6) + 40 * Math.sin(Math.PI * q), 0, lerp(-18, sb, q)]), lw('hi', 1.1));
    if (o.shuttle) { const SL = lit('shuttle'), sx = x + 330 + (1 - clamp(o.shuttle)) * 200; a += S.box(sx - 100, sx + 110, -20, 20, -12, 8, 'mid', SL) + S.box(sx + 90, sx + 110, -16, 16, 8, 30, 'hi', SL) + K.line([[X(-140), 0, 6], [sx - 100, 0, 6]], lw('hi', 1.2));
      if (clamp(o.oilXfer || 0) > 0.01) a += S.flow([[X(-140), 3, 7], [sx - 100, 3, 7]], PAL.lit, t, 2.2, clamp(o.oilXfer), 20); }
    under += grp(k, u); above += grp(k, a); }
  // the sea surface between the two layers
  const sea = K.poly([[-760, -120, 0], [1340, -120, 0], [1340, 120, 0], [-760, 120, 0]], SEA, `fill-opacity="0.4" ${lw('lo', 1, 0.6)}`);
  let waves = ''; for (let k = 0; k < 60; k++) { const x = -750 + hash(k * 1.7) * 1900, y = -110 + hash(k * 5.1) * 220, d = 5 * Math.sin(t * 0.8 + k); waves += K.line([[x + d, y, 0.2], [x + d + 14, y, 0.2]], lw('lo', 1, 0.6)); }
  return under + sea + waves + above;
}

// ---- I: installing and removing topsides (metres). A jacket at x = 0 in 115 m of water; Pioneering Spirit, the
// 382 m twin-hulled lift ship, slides its bow slot round the jacket; a pipelay ship off to one side.
const CAM_I = camera(-30, 18), KI = kit(CAM_I), ISEA = -115;
const IPT = { jacket: [0, 0, -50], topside: [0, 0, 40], ship: [190, 0, 30], slot: [60, 0, 26], beams: [40, -32, 30], pipelay: [-170, -260, 10], pipe: [-120, -200, -60], stinger: [-110, -260, -4],
  piles: [-24, -24, ISEA + 8], hammer: [-24, -24, -60], legs: [0, 0, -40], seabed: [0, -100, ISEA], water: [0, -150, 0], barge: [-60, 120, 4] };
function viewI(t, o = {}) {
  const K = KI, C = CAM_I, S = solids(K, C), F = fleet(K, C, S, t), lit = k => !!(o.lit && o.lit[k]);
  const ps = clamp(o.ps || 0), top = clamp(o.top || 0), carry = clamp(o.carry || 0), lay = o.layOn ? clamp(o.lay || 0) : -1, pile = clamp(o.pile || 0), gbs = o.legs === 'gbs';
  const DECK = 24, shipX = 61 + (1 - ps) * 420;    // slot centre over the jacket when ps = 1
  let under = '', above = '';
  under += K.poly([[-360, -340, ISEA], [560, -340, ISEA], [560, 160, ISEA], [-360, 160, ISEA]], mix(PAL.ground, PAL.dim, 0.08), lw('lo', 1, 0.6));
  for (let k = 0; k < 50; k++) { const x = -350 + hash(k) * 900, y = -330 + hash(k * 3.3) * 480; under += K.line([[x, y, ISEA], [x + 8, y, ISEA]], lw('lo', 0.8, 0.45)); }
  // the support: a steel jacket with piles, or (Brent Delta) three concrete legs on a cell base
  if (o.noJacket) {} else if (!gbs) { const L = lit('jacket'), j1 = lattice(K, C, 0, 0, ISEA, 0, 56, 32, { step: 20, tone: 'mid', lit: L }), j2 = lattice(K, C, 0, 0, 0, DECK, 32, 30, { step: 24, tone: 'hi', lit: L });
    under += j1.back + j1.front; above += j2.back + j2.front;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const px = sx * 31, py = sy * 31, PL = lit('piles'), d = o.pileOn ? pile : 1;
      under += S.box(px - 3, px + 3, py - 3, py + 3, ISEA, ISEA + 10, 'mid', PL) + K.line([[px, py, ISEA + 10 + (1 - d) * 40], [px, py, ISEA - 30 * d]], PL ? `stroke="${PAL.lit}" stroke-width="2.4" vector-effect="non-scaling-stroke"` : lw('hi', 1.6)); }
    if (o.pileOn && pile < 1) { const hz = ISEA + 10 + (1 - pile) * 40 + 1.5 * Math.abs(Math.sin(t * 6)), HL = lit('hammer'); under += S.box(-34, -28, -34, -28, hz, hz + 12, 'hi', HL) + K.line([[-31, -31, hz + 12], [-31, -31, 0]], lw('lo', 1)); } }
  else { const L = lit('legs'); under += S.box(-60, 60, -60, 60, ISEA, ISEA + 40, 'mid', L);
    for (const [lx, ly] of [[-22, -16], [22, -16], [0, 22]]) { under += S.tube([lx, ly, ISEA + 40], [lx * 0.8, ly * 0.8, 0], 10, 'mid', L); above += S.tube([lx * 0.8, ly * 0.8, 0], [lx * 0.8, ly * 0.8, DECK], 9, 'hi', L); } }
  // Castorone, the pipelayer: 330 x 39 m, bow toward +x. Pipe joints come up from the holds, are welded into one
  // string along a covered firing line, leave over the stern stinger and hang in an S-curve to the seabed behind her.
  let near2 = '';
  if (lay >= 0) { const L = lit('pipelay'), PL = lit('pipe'), sx = -230 + lay * 160, sy = -260, xs = sx - 165, xb = sx + 165, B = 39, z0 = -12, z1 = 10;
    const pst = PL ? `stroke="${PAL.lit}" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linecap="round"` : lw('hi', 2.4);
    // the laid pipe on the seabed, from far behind up to the touchdown point
    const td = xs - 150; under += K.line([[-900, sy, ISEA + 1], [td, sy, ISEA + 1]], pst);
    // the stinger: a curved truss from the stern, with rollers; then the free span down to the seabed
    const sting = range(0, 1, 10).map(u => [xs - 60 * u, sy, 4 - 34 * u * u]);
    for (const d of [-3, 3]) under += K.line(sting.map(p => [p[0], p[1] + d, p[2]]), lw('mid', 1.4));
    for (let k = 1; k < 10; k++) { const p = sting[k]; under += K.line([[p[0], sy - 3, p[2]], [p[0], sy + 3, p[2]]], lw('mid', 0.9)) + K.line([[p[0], sy - 3, p[2]], [sting[k - 1][0], sy + 3, sting[k - 1][2] - 2]], lw('mid', 0.6, 0.6)); }
    const se = sting[10], span = range(0, 1, 30).map(u => { const e = u * u * (3 - 2 * u); return [lerp(se[0], td, u), sy, lerp(se[2], ISEA + 1, e)]; });
    under += K.line(sting.map(p => [p[0], p[1], p[2] + 1.2]), pst) + K.line(span, pst);
    // hull with a pointed bow; the parts above water
    const hullP = F.plan(xs, xb, sy - B / 2, sy + B / 2, 34);
    under += K.poly(hullP.map(([x, y]) => [x, y, z0]), fillFor('mid', 0.9), lw('mid', 1));
    above += F.hull(hullP, 0, z1, 'mid', L);
    for (let k = 0; k < 14; k++) above += K.line([[xs + 10 + k * 20, sy - B / 2 - 0.1, 1], [xs + 10 + k * 20, sy - B / 2 - 0.1, z1 - 1]], lw('mid', 0.6, 0.6));
    // pipe racks along both sides, pipe-handling cranes on pedestals
    const PR = lit('pipes'); for (const yy of [sy + 12, sy - 12]) for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) above += S.tube([xs + 70, yy + (k - 1) * 2.2, z1 + 1 + r * 1.9], [xs + 210, yy + (k - 1) * 2.2, z1 + 1 + r * 1.9], 0.95, 'hi', PR);
    for (const cxk of [xs + 100, xs + 190]) { const c0 = [cxk, sy + 16, z1]; above += S.tube(c0, add(c0, [0, 0, 10]), 2.2, 'mid', L) + S.box(cxk - 3, cxk + 3, sy + 13, sy + 19, z1 + 10, z1 + 15, 'hi', L) + F.boom([cxk - 1, sy + 14, z1 + 14], [cxk + 1, sy + 14, z1 + 14], [cxk - 30, sy - 2, z1 + 34], L, 8) + F.hoist([cxk - 30, sy - 2, z1 + 34], [cxk - 30, sy - 2, z1 + 12], false); }
    // the covered firing line down the centre, where the welding stations are; it runs out to the stern
    above += S.box(xs, xs + 250, sy - 6, sy + 6, z1, z1 + 9, 'mid', L);
    for (let k = 0; k < 12; k++) above += K.line([[xs + 10 + k * 20, sy - 6.1, z1 + 0.5], [xs + 10 + k * 20, sy - 6.1, z1 + 8.5]], lw('mid', 0.6, 0.7));
    above += F.win([xs + 6, sy - 6.1, z1 + 5.5], [xs + 244, sy - 6.1, z1 + 5.5], 24, 1.2);
    above += S.box(xs + 200, xs + 225, sy - 9, sy + 9, z1 + 9, z1 + 24, 'mid', L);    // the tensioner tower
    // the bow block: quarters, bridge, a helideck over the bow, a mast
    above += S.box(xb - 80, xb - 34, sy - B / 2 + 1, sy + B / 2 - 1, z1, z1 + 26, 'hi', L) + S.box(xb - 74, xb - 42, sy - 14, sy + 14, z1 + 26, z1 + 33, 'hi', L);
    for (let r = 0; r < 4; r++) above += F.win([xb - 80.1, sy - B / 2 + 3, z1 + 3 + r * 6], [xb - 80.1, sy + B / 2 - 3, z1 + 3 + r * 6], 9, 2) + F.win([xb - 78, sy - B / 2 + 0.9, z1 + 3 + r * 6], [xb - 36, sy - B / 2 + 0.9, z1 + 3 + r * 6], 10, 2);
    above += F.win([xb - 74.1, sy - 12, z1 + 29], [xb - 74.1, sy + 12, z1 + 29], 6, 2.2) + F.heli([xb - 24, sy, z1 + 22], 13) + S.tube([xb - 58, sy + 8, z1 + 33], [xb - 58, sy + 8, z1 + 48], 0.8, 'hi', false);
    above += S.tube([xb - 90, sy + 10, z1], [xb - 90, sy + 10, z1 + 20], 2.4, 'mid', L) + S.tube([xb - 90, sy - 10, z1], [xb - 90, sy - 10, z1 + 20], 2.4, 'mid', L);   // funnels
    above += F.wake([xs, sy, 0], 1, B, 60);
    // a supply ship alongside, bringing new pipe joints
    if (o.psvOn) near2 += F.psv(sx + 60, sy - 52, 1, lit('psv'), 'pipe').a; }
  // NKT Victoria, a cable layer: 140 x 31 m, two big turntables of coiled cable on deck, a tensioner, a chute at the stern
  if (o.cableOn) { const cab = clamp(o.cab || 0), L = lit('cableship'), CL = lit('cable'), cy = -150, cx = -120 + cab * 120, xs = cx - 70, xb = cx + 70, B = 31, z1 = 8;
    const cst = CL ? `stroke="${PAL.lit}" stroke-width="2.6" vector-effect="non-scaling-stroke" stroke-linecap="round"` : lw('hi', 2);
    const td = xs - 90; under += K.line([[-900, cy, ISEA + 1], [td, cy, ISEA + 1]], cst) + K.line(range(0, 1, 24).map(u => [lerp(xs - 4, td, u), cy, lerp(-2, ISEA + 1, Math.sin(u * Math.PI / 2))]), cst);
    const hp = F.plan(xs, xb, cy - B / 2, cy + B / 2, 22); under += K.poly(hp.map(([x, y]) => [x, y, -8]), fillFor('mid', 0.9), lw('mid', 1)); near2 += F.hull(hp, 0, z1, 'mid', L);
    for (let k = 0; k < 6; k++) near2 += K.line([[xs + 10 + k * 20, cy - B / 2 - 0.1, 1], [xs + 10 + k * 20, cy - B / 2 - 0.1, z1 - 1]], lw('mid', 0.6, 0.6));
    // the bridge block forward, with a helideck on top
    near2 += S.box(xb - 52, xb - 24, cy - B / 2 + 1, cy + B / 2 - 1, z1, z1 + 20, 'hi', L);
    for (let r = 0; r < 3; r++) near2 += F.win([xb - 52.1, cy - B / 2 + 3, z1 + 3 + r * 5.5], [xb - 52.1, cy + B / 2 - 3, z1 + 3 + r * 5.5], 8, 1.8) + F.win([xb - 50, cy - B / 2 + 0.9, z1 + 3 + r * 5.5], [xb - 26, cy - B / 2 + 0.9, z1 + 3 + r * 5.5], 6, 1.8);
    near2 += F.heli([xb - 38, cy, z1 + 21], 11) + K.line([[xb - 30, cy + 8, z1 + 20], [xb - 30, cy + 8, z1 + 34]], F.thin());
    // two turntables: low drums full of coiled cable, turning as it pays out
    for (const tx of [cx - 32, cx + 4]) { near2 += S.tube([tx, cy, z1], [tx, cy, z1 + 5], 13, 'mid', L) + S.tube([tx, cy, z1 + 5], [tx, cy, z1 + 6], 4, 'hi', L);
      for (let r = 0; r < 4; r++) near2 += K.line(range(0, 2 * Math.PI, 40).map(a => [tx + (6 + r * 1.8) * Math.cos(a + t * 0.6), cy + (6 + r * 1.8) * Math.sin(a + t * 0.6), z1 + 5.05]), CL ? `stroke="${PAL.lit}" stroke-width="0.9" stroke-opacity="0.9" vector-effect="non-scaling-stroke"` : lw('hi', 0.7, 0.75)); }
    // the cable runs off the turntables through a tensioner to the stern chute
    near2 += S.box(xs + 10, xs + 20, cy - 4, cy + 4, z1, z1 + 6, 'hi', L) + K.line([[cx - 32 - 6, cy, z1 + 5], [xs + 20, cy, z1 + 4], [xs + 10, cy, z1 + 4], [xs - 3, cy, z1 + 1], [xs - 4, cy, -2]], cst);
    near2 += S.tube([xs - 2, cy - 4, z1 + 1], [xs - 2, cy + 4, z1 + 1], 4, 'mid', L) + F.wake([xs, cy, 0], 1, B, 50); }
  // the topside: modules on a deck frame; rides on the jacket, or on the ship's lifting beams
  const tz = o.pick ? 9 + top * 14 : DECK + top * 22, tx = carry * (shipX - 61);
  const topside = (() => { const L = lit('topside'); let q = S.box(tx - 34, tx + 34, -24, 24, tz, tz + 8, 'mid', L) + S.box(tx - 30, tx - 2, -20, 20, tz + 8, tz + 24, 'mid', L) + S.box(tx + 2, tx + 30, -18, 8, tz + 8, tz + 20, 'mid', L) + S.box(tx - 24, tx - 6, -12, 12, tz + 24, tz + 32, 'hi', L);
    for (let k = 0; k < 4; k++) q += K.line([[tx - 34, -24.1, tz + 1.5 + k * 1.6], [tx + 34, -24.1, tz + 1.5 + k * 1.6]], lw('hi', 0.8, 0.6)); return q; })();
  // Pioneering Spirit: twin hulls joined aft, a 122 m slot in the bow, lifting beams along both sides of the slot
  let ship = '', near = '';
  if (o.psOn) { const L = lit('ship'), x0 = shipX - 122, BL = lit('beams'), z0 = -16, z1 = 14;
    const hullPoly = z => [[x0, -62, z], [x0 + 382, -62, z], [x0 + 382, 62, z], [x0, 62, z], [x0, 29.5, z], [x0 + 122, 29.5, z], [x0 + 122, -29.5, z], [x0, -29.5, z]];
    under += K.poly(hullPoly(z0), fillFor('mid', 0.9), lw('mid', 1));
    ship += S.box(x0, x0 + 122, 29.5, 62, z0, z1, 'mid', L) + S.box(x0 + 122, x0 + 382, -62, 62, z0, z1, 'mid', L);
    ship += K.poly([[x0, 29.5, z1], [x0 + 122, 29.5, z1], [x0 + 122, -29.5, z1], [x0 + 382, -29.5, z1], [x0 + 382, 62, z1], [x0, 62, z1]], fillFor('mid', 1), L ? LITS : lw('hi', 1.2));
    ship += S.box(x0 + 330, x0 + 380, -40, 40, z1, z1 + 34, 'hi', L) + S.box(x0 + 300, x0 + 330, -50, 50, z1, z1 + 12, 'mid', L) + S.box(x0 + 340, x0 + 372, -30, 30, z1 + 34, z1 + 42, 'hi', L);
    for (let r = 0; r < 5; r++) ship += F.win([x0 + 330 - 0.1, -38, z1 + 3 + r * 6], [x0 + 330 - 0.1, 38, z1 + 3 + r * 6], 16, 2.2) + F.win([x0 + 332, -40.1, z1 + 3 + r * 6], [x0 + 378, -40.1, z1 + 3 + r * 6], 9, 2.2);
    ship += F.win([x0 + 340 - 0.1, -28, z1 + 37], [x0 + 340 - 0.1, 28, z1 + 37], 12, 2.4) + F.heli([x0 + 392, 0, z1 + 36], 15) + S.tube([x0 + 366, 24, z1 + 42], [x0 + 366, 24, z1 + 56], 1, 'hi', false);
    for (const fy of [-46, 46]) ship += S.tube([x0 + 312, fy, z1 + 12], [x0 + 312, fy, z1 + 30], 3, 'mid', L);
    for (let k = 0; k < 16; k++) ship += K.line([[x0 + 128 + k * 15, 62.1, z0 + 2], [x0 + 128 + k * 15, 62.1, z1 - 2]], lw('mid', 0.6, 0.5));
    const crane = (cx, cy) => S.tube([cx, cy, z1], [cx, cy, z1 + 10], 4, 'mid', L) + K.line([[cx, cy, z1 + 8], [cx - 40, cy, z1 + 60]], lw('hi', 2.2)); ship += crane(x0 + 200, 50);
    near += S.box(x0, x0 + 122, -62, -29.5, z0, z1, 'mid', L) + crane(x0 + 200, -50);
    for (let k = 0; k < 8; k++) near += K.line([[x0 + 6 + k * 15, -62.1, z0 + 2], [x0 + 6 + k * 15, -62.1, z1 - 2]], lw('mid', 0.6, 0.5));
    for (let k = 7; k >= 0; k--) for (const sd of [1, -1]) { const bx = x0 + 8 + k * 14.5, bz = z1 + 2 + top * 8, b = S.box(bx, bx + 6, sd > 0 ? 22 : -37, sd > 0 ? 37 : -22, bz, bz + 6, 'mid', BL) + S.tube([bx + 3, sd * 33, z1], [bx + 3, sd * 33, bz], 1.6, 'hi', BL) + S.tube([bx + 3, sd * 26, z1], [bx + 3, sd * 26, bz], 1.6, 'hi', BL); if (sd > 0) ship += b; else near += b; } }
  // the transport barge in the slot, in the fjord, under the deck being picked up
  let slotBarge = ''; if (o.pick) { const bx = tx, BL = lit('barge'); slotBarge = S.box(bx - 60, bx + 60, -26, 26, -4, 5, 'mid', BL) + K.line([[bx - 60, -26.1, 2], [bx + 60, -26.1, 2]], lw('mid', 0.6, 0.6));
    for (let k = 0; k < 6; k++) slotBarge += S.box(bx - 50 + k * 20, bx - 46 + k * 20, -22, 22, 5, 9 - (o.pick && top > 0.05 ? 0 : 0), 'lo', false); }
  // barges carrying a topside or bringing scrap home
  if (o.barge) { const bx = -60, by = 120; above += S.box(bx - 60, bx + 60, by - 20, by + 20, -4, 4, 'mid', lit('barge')); }
  const sea = K.poly([[-360, -340, 0], [560, -340, 0], [560, 160, 0], [-360, 160, 0]], SEA, `fill-opacity="0.42" ${lw('lo', 1, 0.6)}`);
  let waves = ''; for (let k = 0; k < 40; k++) { const x = -350 + hash(k * 1.7) * 900, y = -330 + hash(k * 5.1) * 480, d = 5 * Math.sin(t * 0.8 + k); waves += K.line([[x + d, y, 0.2], [x + d + 12, y, 0.2]], lw('lo', 1, 0.6)); }
  // draw order: the ship's far hull goes behind the topside; the near hull (y < 0) in front of it
  return under + sea + waves + above + ship + slotBarge + (o.noTop ? '' : topside) + near + near2;
}

// ---- T: Troll A, built standing up in a fjord, then towed out (metres; 472 m tall, 303 m water at the field) ---------
const CAM_T = camera(-26, 12), KT = kit(CAM_T);
const TPT = { base: [0, 0, -330], cells: [0, 0, -310], skirts: [0, 0, -360], legs: [0, 0, -150], deck: [0, 0, 40], tugs: [260, -40, 4], fjord: [-200, 220, 60], water: [0, -200, 0], slip: [24, -24, -80] };
function viewT(t, o = {}) {
  const K = KT, C = CAM_T, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const slip = clamp(o.slip === undefined ? 1 : o.slip), sink = clamp(o.sink || 0), deck = clamp(o.deck === undefined ? 1 : o.deck), tow = clamp(o.tow || 0), fjord = clamp(o.fjord === undefined ? 1 : o.fjord), seated = clamp(o.seated || 0);
  // the structure floats: draught grows as the legs rise and when ballasted for deck mating; at the field it sits on the seabed
  const draft = lerp(60, 200, slip) + sink * 90, zOff = lerp(-draft, -330 + 0, seated) + (seated ? 0 : 0), X = tow * 520;
  const Z = z => z + (seated > 0 ? lerp(-draft, -303 - 36 + 36, seated) + 0 : -draft) + 0;
  let s = '', above = '';
  // fjord walls (two steep rock faces) fading as the tow heads out
  if (fjord > 0.01) { let q = ''; for (const sy of [1]) { const y0 = 150; q += K.poly([[-500, y0, -420], [700, y0, -420], [700, y0, 180], [-500, y0, 260]], mix(PAL.ground, PAL.dim, 0.1), lw('lo', 1, 0.7));
      for (let k = 0; k < 30; k++) { const x = -480 + hash(k) * 1160, z = -380 + hash(k * 3) * 520; q += K.line([[x, y0, z], [x + 20 + 30 * hash(k * 7), y0, z + 10 * (hash(k * 9) - 0.5)]], lw('lo', 0.8, 0.6)); } }
    s += `<g opacity="${f(fjord)}">${q}</g>`; }
  // seabed at the field once seated
  if (seated > 0.01) s += `<g opacity="${f(seated)}">` + K.poly([[-300, -260, -303], [500, -260, -303], [500, 140, -303], [-300, 140, -303]], mix(PAL.ground, PAL.dim, 0.08), lw('lo', 1, 0.6)) + '</g>';
  const base = Z(0), L = lit('base');
  // the cell base with its skirts (the skirts sink 36 m into the clay at the field)
  s += S.box(X - 70, X + 70, -60, 60, base - 36, base, 'lo', lit('skirts')) + S.box(X - 70, X + 70, -60, 60, base, base + 36, 'mid', L);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) s += K.poly(range(0, 2 * Math.PI, 16).map(q => [X - 56 + i * 28 + 13 * Math.cos(q), -42 + j * 28 + 13 * Math.sin(q), base + 36.05]), lit('cells') ? PAL.lit : 'none', lw('mid', 0.9, 0.8));
  // four legs, slipformed upward continuously
  const legTop = base + 36 + slip * (Z(0) < 0 ? 380 : 380);
  const legs = []; for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) legs.push([sx, sy]);
  let uLegs = '', aLegs = '';
  for (const [sx, sy] of legs) { const b = [X + sx * 30, sy * 28, base + 36], tp = [X + sx * 16, sy * 14, legTop], LL = lit('legs') || lit('slip');
    const mid = tp[2] > 0 && b[2] < 0 ? lerp(0, 1, (0 - b[2]) / (tp[2] - b[2])) : null;
    if (mid !== null) { const m = [lerp(b[0], tp[0], mid), lerp(b[1], tp[1], mid), 0]; uLegs += S.tube(b, m, 11, 'mid', LL); aLegs += S.tube(m, tp, 10, 'hi', LL); }
    else if (tp[2] <= 0) uLegs += S.tube(b, tp, 11, 'mid', LL); else aLegs += S.tube(b, tp, 10, 'hi', LL);
    if (slip < 1 && o.slipOn) aLegs += S.box(tp[0] - 13, tp[0] + 13, tp[1] - 13, tp[1] + 13, tp[2], tp[2] + 6, 'hi', lit('slip')); }
  s += uLegs;
  // sea surface
  s += K.poly([[-500, -320, 0], [800, -320, 0], [800, 150, 0], [-500, 150, 0]], SEA, `fill-opacity="0.42" ${lw('lo', 1, 0.6)}`);
  for (let k = 0; k < 40; k++) { const x = -480 + hash(k * 1.7) * 1260, y = -300 + hash(k * 5.1) * 440, d = 5 * Math.sin(t * 0.8 + k); s += K.line([[x + d, y, 0.2], [x + d + 14, y, 0.2]], lw('lo', 1, 0.6)); }
  above += aLegs;
  // the deck: floated in on barges, then the structure rises under it as ballast is pumped out
  if (deck > 0.01) { const dz = legTop + 2, DL = lit('deck'), dx = X + (1 - deck) * -260, dzz = deck < 1 ? 14 : dz;
    if (deck < 1) for (const by of [-40, 40]) above += S.box(dx - 60, dx + 60, by - 14, by + 14, -6, 6, 'mid', lit('barges'));
    above += S.box(dx - 50, dx + 50, -40, 40, dzz, dzz + 14, 'mid', DL) + S.box(dx - 44, dx, -36, 30, dzz + 14, dzz + 36, 'mid', DL) + S.box(dx + 6, dx + 44, -30, 20, dzz + 14, dzz + 28, 'hi', DL);
    const fl = lattice(K, C, dx + 40, 30, dzz + 14, dzz + 70, 8, 3, { step: 8, tone: 'hi', sw: 1 }); above += fl.back + fl.front; }
  // tugs on long lines, pulling at less than walking pace
  if (o.tugs) for (const [i, ty] of [[0, -60], [1, 0], [2, 60]]) { const tx = X + 240 + i * 30, TL = lit('tugs');
    above += S.box(tx - 14, tx + 14, ty - 5, ty + 5, -2, 4, 'mid', TL) + S.box(tx + 2, tx + 10, ty - 3, ty + 3, 4, 10, 'hi', TL) + K.line([[X + 70, ty * 0.5, 2], [tx - 14, ty, 2]], lw('hi', 1.1));
    above += K.line([[tx - 16, ty, 0.3], [tx - 40 - 10 * Math.sin(t + i), ty + 2, 0.3]], lw('lo', 1.2, 0.8)); }
  return s + above;
}

// ---- J: building Johan Sverdrup (metres). The riser platform's jacket (140 m, 26,000 t, Kvaerner Verdal) arrives
// lying on a launch barge, slides off its stern, floats on tanks at its base, and Heerema's crane ship Thialf stands
// it up and lowers it to the seabed 115 m down; 24 piles pin it (six per corner). Then Thialf lifts the riser deck on
// in modules. A heavy transport ship brings a deck from Korea. Jacket final position: base centre (0, 0, JSEA).
const CAM_J = camera(-30, 16), KJ = kit(CAM_J), JSEA = -115, JH = 140, JW0 = 56, JW1 = 30;
const JPT = { jacket: [0, 0, -50], top: [0, 0, 25], barge: [200, 0, 4], thialf: [30, 150, 30], cranes: [30, 110, 60], piles: [-28, -28, JSEA + 6],
  deck: [0, 0, 32], seabed: [0, -60, JSEA], tanks: [0, 0, -10], ship: [0, -10, 20], water: [0, -120, 0], float: [70, 0, -6] };
const jEase = u => { u = clamp(u); return u * u * (3 - 2 * u); };
// jacket pose from the launch (ln: 0 on the barge, 0.45 afloat) and the upending (0.5..1, base on the seabed)
function jPose(ln) {
  const a = clamp(ln / 0.45), b = clamp((ln - 0.5) / 0.5), bump = Math.sin(Math.PI * clamp((a - 0.15) / 0.85));
  if (b <= 0) { const th = lerp(-Math.atan(13 / 140), 0, a) + 0.38 * bump, bz = lerp(32, -6, jEase((a - 0.1) / 0.9)) - 12 * bump;
    return { base: [140 - 140 * jEase(a), 0, bz], th, a, b }; }
  return { base: [0, 0, lerp(-6, JSEA, jEase(b))], th: Math.PI / 2 * jEase(b * 1.25), a, b };
}
function viewJ(t, o = {}) {
  const K = KJ, C = CAM_J, S = solids(K, C), F = fleet(K, C, S, t), lit = k => !!(o.lit && o.lit[k]);
  const loX = !o.loOn ? 0 : (1 - jEase(o.lo)) * 300;   // load-out: the jacket skids from the quay onto the barge
  const ln = o.ln === undefined ? 1 : clamp(o.ln), pile = clamp(o.pile === undefined ? 1 : o.pile), mods = o.mods || 0, haul = clamp(o.haul || 0);
  let under = '', above = '', far = '', farU = '';
  under += K.poly([[-300, -260, JSEA], [560, -260, JSEA], [560, 260, JSEA], [-300, 260, JSEA]], mix(PAL.ground, PAL.dim, 0.08), lw('lo', 1, 0.6));
  for (let k = 0; k < 50; k++) { const x = -290 + hash(k) * 740, y = -250 + hash(k * 3.3) * 500; under += K.line([[x, y, JSEA], [x + 8, y, JSEA]], lw('lo', 0.8, 0.45)); }
  // a line split at the sea surface: the part under water goes under the sea tint
  const seg = (p, q, stU, stA, to) => { if ((p[2] >= 0) === (q[2] >= 0)) { if (p[2] >= 0) to.a += K.line([p, q], stA); else to.u += K.line([p, q], stU); return; }
    const u = p[2] / (p[2] - q[2]), m = [lerp(p[0], q[0], u), lerp(p[1], q[1], u), 0]; const [lo, hi] = p[2] < 0 ? [p, q] : [q, p]; to.u += K.line([lo, m], stU); to.a += K.line([m, hi], stA); };
  // ---- the jacket, posed: base point B, axis tilted up by th about y (th = 0 lying along +x, pi/2 standing)
  const P = { u: '', a: '' }; let J = null;
  if (!o.noJacket) { const ps = jPose(ln), B = ps.base, c = Math.cos(ps.th), s = Math.sin(ps.th), bob = ps.b <= 0 && ps.a >= 1 ? 0.8 * Math.sin(t * 1.3) : 0;
    const W = (u, v, w) => [B[0] + loX + u * c - w * s, B[1] + v, B[2] + bob + u * s + w * c];
    const hw = u => lerp(JW0, JW1, u / JH) / 2, L = lit('jacket');
    const stA = L ? `stroke="${PAL.lit}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round"` : lw('hi', 1.4), stU = L ? `stroke="${PAL.lit}" stroke-opacity="0.75" stroke-width="1.8" vector-effect="non-scaling-stroke"` : lw('mid', 1.3);
    const sbA = L ? `stroke="${PAL.lit}" stroke-opacity="0.7" stroke-width="1.1" vector-effect="non-scaling-stroke"` : lw('hi', 0.9, 0.75), sbU = lw('mid', 0.9, 0.7);
    J = { ps };
    const corner = (i, u) => { const h = hw(u), sv = [-1, 1, 1, -1][i], sw = [-1, -1, 1, 1][i]; return W(u, sv * h, sw * h); };
    const lv = [0, 24, 52, 84, 114, JH];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; seg(corner(i, 0), corner(i, JH), stU, stA, P);
      for (let k = 0; k < lv.length; k++) { seg(corner(i, lv[k]), corner(j, lv[k]), sbU, sbA, P); if (k + 1 < lv.length) { seg(corner(i, lv[k]), corner(j, lv[k + 1]), sbU, sbA, P); seg(corner(j, lv[k]), corner(i, lv[k + 1]), sbU, sbA, P); } } }
    // flotation tanks strapped to the base legs until it stands on the seabed
    const tk = 1 - clamp((ps.b - 0.85) / 0.15), TL = lit('tanks');
    if (tk > 0.01) for (const i of [0, 1, 2, 3]) { const a0 = corner(i, 4), a1 = corner(i, 30), q = S.tube(a0, a1, 4.2, 'hi', TL); const z = (a0[2] + a1[2]) / 2; if (z < 0) P.u += `<g opacity="${f(tk)}">${q}</g>`; else P.a += `<g opacity="${f(tk)}">${q}</g>`; }
    // pile sleeves (six per corner) and piles, once it is standing on the seabed
    if (ps.b >= 0.97) { const PL = lit('piles');
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (let k = 0; k < 6; k++) { const ang = Math.atan2(sy, sx) + (k - 2.5) * 0.32, px = sx * 28 + 9 * Math.cos(ang), py = sy * 28 + 9 * Math.sin(ang), d = pile;
        P.u += S.box(px - 1.6, px + 1.6, py - 1.6, py + 1.6, JSEA, JSEA + 9, 'mid', PL) + K.line([[px, py, JSEA + 9 + (1 - d) * 34], [px, py, JSEA - 26 * d]], PL ? `stroke="${PAL.lit}" stroke-width="2.2" vector-effect="non-scaling-stroke"` : lw('hi', 1.4)); }
      if (pile > 0.01 && pile < 0.99) { const ang = Math.atan2(-1, -1) - 2.5 * 0.32, px = -28 + 9 * Math.cos(ang), py = -28 + 9 * Math.sin(ang), hz = JSEA + 9 + (1 - pile) * 34 + 1.2 * Math.abs(Math.sin(t * 6)), HL = lit('hammer');
        // a hydraulic hammer: ram housing, anvil sleeve over the pile, the hoses and hoist running up to the crane hook
        P.u += S.tube([px, py, hz], [px, py, hz + 3], 3.4, 'hi', HL) + S.tube([px, py, hz + 3], [px, py, hz + 16], 2.6, 'hi', HL) + S.tube([px, py, hz + 16], [px, py, hz + 18], 3.2, 'mid', HL);
        P.u += K.line([[px, py, hz + 18], [px, py, -0.5]], lw('hi', 1.1)) + K.line([[px + 1.6, py, hz + 12], [px + 1.6, py + 2, -0.5]], lw('mid', 0.8, 0.8));
        J.hammer = [px, py, hz + 18]; } }
    J.top = W(JH, 0, 0); J.topA = W(JH, -8, 0); J.topB = W(JH, 8, 0); }
  // ---- the yard at Verdal (load-out only): a quay, a fabrication hall, crawler cranes either side of the jacket
  let yard = '', front = '';
  if (o.loOn) { const QX = 382, qz = 4, YL = lit('yard');
    yard += S.box(QX, 900, -260, 260, -8, qz, 'lo', false);
    for (let x = QX + 4; x < 900; x += 26) yard += K.line([[x, -259.9, qz - 1], [x, -259.9, qz - 7]], lw('lo', 0.6, 0.5));
    for (const y of [-14, 14]) yard += S.box(QX, 700, y - 1.5, y + 1.5, qz, qz + 1.5, 'mid', false);     // skid tracks running out to the barge
    for (let k = 0; k < 7; k++) yard += S.tube([QX + 1, -240 + k * 80, qz], [QX + 1, -240 + k * 80, qz + 1.6], 1, 'mid', false);   // bollards on the quay edge
    yard += F.shed(640, 820, -60, 60, qz, 46, YL) + F.shed(660, 800, 90, 170, qz, 30, false);
    const jx = 440 + (1 - jEase(o.lo)) * 300 - 300;   // the jacket's base end, as it moves
    yard += F.crawler([470, 70, qz], [500, 30, 96], YL, [500, 30, 70]);
    front += F.crawler([560, -80, qz], [575, -30, 100], YL, [575, -30, 74]);
    for (let k = 0; k < 4; k++) yard += S.box(700 + k * 22, 716 + k * 22, -130, -110, qz, qz + 14, 'mid', false);   // stacked steel and site cabins
  }
  // ---- H-851, the launch barge: 260 x 63 m, skid beams, a rocker arm at the stern; it recoils as the jacket goes
  if (!o.noJacket && ln < 0.75) { const ps = J.ps, rec = 70 * jEase((ps.a - 0.5) / 0.5), x0 = 120 + rec, x1 = x0 + 260, y0 = -31.5, y1 = 31.5, BL = lit('barge'), fade = 1 - clamp((ln - 0.6) / 0.15);
    let q = S.box(x0, x1, y0, y1, -6, 4, 'mid', BL);
    for (let k = 0; k < 9; k++) q += K.line([[x0 + 14 + k * 28, y0 - 0.1, -5], [x0 + 14 + k * 28, y0 - 0.1, 3]], lw('mid', 0.6, 0.6));    // bulkhead seams
    for (let k = 0; k < 5; k++) q += K.line([[x0 + 3 + k * 0, y0 - 0.1, -4 + k * 1.6], [x0 + 6, y0 - 0.1, -4 + k * 1.6]], lw('hi', 0.6, 0.7));      // draft marks
    for (const y of [-14, 14]) q += S.box(x0 + 2, x1 - 30, y - 1.6, y + 1.6, 4, 5.6, 'hi', BL);
    for (let k = 0; k < 6; k++) for (const y of [-24, 24]) q += K.poly([[x1 - 60 - k * 30, y - 3, 4.05], [x1 - 52 - k * 30, y - 3, 4.05], [x1 - 52 - k * 30, y + 3, 4.05], [x1 - 60 - k * 30, y + 3, 4.05]], fillFor('hi', 0.6), lw('mid', 0.7, 0.7));   // hatches
    for (let k = 0; k < 8; k++) for (const y of [y0 + 1.5, y1 - 1.5]) q += S.tube([x0 + 20 + k * 32, y, 4], [x0 + 20 + k * 32, y, 5.6], 0.8, 'hi', false);   // bollards
    // the rocker arm: a long beam on a hinge at the stern, it tips as the jacket slides off
    const rk = 0.25 * jEase((ps.a - 0.05) / 0.5), RL = lit('rocker');
    q += S.box(x0 - 1, x0 + 6, -20, 20, 4, 8, 'hi', RL) + K.line([[x0 + 2, -20, 8], [x0 + 2 - 30 * Math.cos(rk), -20, 8 - 30 * Math.sin(rk)]], RL ? `stroke="${PAL.lit}" stroke-width="2.6" vector-effect="non-scaling-stroke"` : lw('hi', 2)) + K.line([[x0 + 2, 20, 8], [x0 + 2 - 30 * Math.cos(rk), 20, 8 - 30 * Math.sin(rk)]], RL ? `stroke="${PAL.lit}" stroke-width="2.6" vector-effect="non-scaling-stroke"` : lw('hi', 2));
    // the tow bridle at the bow: two wires to a towing plate
    const bp = [x1 + 22, 0, 2.5]; q += K.line([[x1, y0 + 6, 4.5], bp, [x1, y1 - 6, 4.5]], lw('hi', 1)) + S.box(bp[0] - 1.5, bp[0] + 1.5, -1.5, 1.5, 2, 3.5, 'hi', false);
    const wrap = fade < 1 ? s => `<g opacity="${f(fade)}">${s}</g>` : s => s; under += wrap(K.poly([[x0, y0, -6], [x1, y0, -6], [x1, y1, -6], [x0, y1, -6]], fillFor('mid', 0.9), lw('mid', 1))); above += wrap(q);
    // tugboats towing it out along the coast: a lead tug and two on the quarters, tow lines to the bridle
    if (o.tugs) { const TG = lit('tugs'); for (const [dx, dy] of [[150, 40], [120, -40], [190, 0]]) { const tg = F.tug(x1 + dx, dy, 1, TG); above += F.tow(bp, tg.hook, 4) + tg.a; }
      for (let k = 0; k < 4; k++) { const u = (t * 0.4 + k / 4) % 1; for (const sd of [-1, 1]) above += K.line([[x0 - 10 - u * 120, sd * (34 + u * 30), 0.3], [x0 - 22 - u * 120, sd * (35 + u * 30), 0.3]], `stroke="${PAL.line}" stroke-width="1.1" stroke-opacity="${f(0.7 * (1 - u))}" vector-effect="non-scaling-stroke"`); } }
    // the splash where the base hits the water
    if (ps.a > 0.45 && ps.a < 1) { const sp = (ps.a - 0.45) / 0.55; for (let k = 0; k < 3; k++) { const R = 8 + (sp + k * 0.25) * 60; above += K.line(range(0, 2 * Math.PI, 40).map(qq => [20 + R * Math.cos(qq), R * 0.8 * Math.sin(qq), 0.3]), `stroke="${PAL.line}" stroke-width="1.4" stroke-opacity="${f((1 - sp) * (1 - k * 0.3))}" vector-effect="non-scaling-stroke"`); } } }
  // ---- Thialf: a semi-submersible crane vessel, 202 x 88 m, stern toward the jacket. Two pontoons ride below the waves,
  // four columns each carry the deck; two 7,100 t cranes stand on the stern corners, the quarters and helideck at the bow
  const TH = { cx: 30, y0: 62, y1: 262, z0: -30, d0: 16, d1: 30 };
  const thialfHooks = [];
  if (o.thialf || o.tmplOn || o.fleet) { const TL = lit('thialf'), { cx, y0, y1, z0, d0, d1 } = TH;
    for (const px of [cx + 32, cx - 32]) { farU += F.hull(F.plan(y0 + 4, y1 + 6, px - 11, px + 11, 14).map(([u, v]) => [v, u]), z0, z0 + 13, 'lo', TL);
      for (const py of [y0 + 10, y1 - 4]) farU += S.tube([px, py, z0 + 1], [px, py, z0 - 5], 3.6, 'lo', false);   // thrusters under the pontoons
      for (const py of [y0 + 22, y0 + 74, y0 + 126, y0 + 178]) farU += S.tube([px, py, z0 + 13], [px, py, d0], 9, 'mid', TL); }
    far += S.box(cx - 44, cx + 44, y0, y1, d0, d1, 'mid', TL);
    for (let k = 0; k < 12; k++) far += K.line([[cx - 44.1, y0 + 8 + k * 16, d0 + 1], [cx - 44.1, y0 + 8 + k * 16, d1 - 1]], lw('mid', 0.6, 0.6));
    far += K.line([[cx - 44.1, y0, d1 - 3], [cx - 44.1, y1, d1 - 3]], lw('mid', 0.6, 0.6)) + F.rail([[cx - 44, y0, d1], [cx - 44, y1, d1]], 1.3) + F.rail([[cx - 44, y0, d1], [cx + 44, y0, d1]], 1.3);
    for (let k = 0; k < 4; k++) far += K.poly([[cx - 20, y0 + 40 + k * 26, d1 + 0.05], [cx + 20, y0 + 40 + k * 26, d1 + 0.05], [cx + 20, y0 + 56 + k * 26, d1 + 0.05], [cx - 20, y0 + 56 + k * 26, d1 + 0.05]], fillFor('hi', 0.5), lw('mid', 0.7, 0.7));
    // the bow block: quarters for over 700 people, a bridge on top, the helideck cantilevered over the bow
    const qy0 = y1 - 50; far += S.box(cx - 40, cx + 40, qy0, y1, d1, d1 + 26, 'hi', TL) + S.box(cx - 30, cx + 30, qy0 + 8, y1 - 4, d1 + 26, d1 + 34, 'hi', TL);
    for (let r = 0; r < 4; r++) far += F.win([cx - 40.1, qy0 + 2, d1 + 3 + r * 6], [cx - 40.1, y1 - 2, d1 + 3 + r * 6], 10, 2.2) + F.win([cx - 38, qy0 - 0.1, d1 + 3 + r * 6], [cx + 38, qy0 - 0.1, d1 + 3 + r * 6], 14, 2.2);
    far += F.win([cx - 28, qy0 + 7.9, d1 + 29], [cx + 28, qy0 + 7.9, d1 + 29], 12, 2.4) + S.tube([cx + 24, y1 - 14, d1 + 34], [cx + 24, y1 - 14, d1 + 52], 1, 'hi', false) + F.heli([cx - 22, y1 + 6, d1 + 36], 13);
    far += S.tube([cx + 34, qy0 - 8, d1], [cx + 34, qy0 - 8, d1 + 22], 2.6, 'mid', false) + S.tube([cx - 34, qy0 - 8, d1], [cx - 34, qy0 - 8, d1 + 22], 2.6, 'mid', false);   // exhaust stacks
    // cranes: a revolving house on a pedestal, an A-frame behind, a lattice boom luffed by wires to its tip
    const CL = lit('cranes');
    const busy = J && J.ps.a >= 0.9 && ln < 0.999 && !o.noJacket;
    const mk = mods > 0.001 && mods < 2.999 ? Math.floor(mods) : -1, mp = [[0, 0, 35], [-13, 0, 51], [17, -5, 47]], mdz = mk >= 0 ? (1 - jEase(mods - mk)) * 70 : 0;
    const tm = o.tmplOn ? clamp(o.tdown || 0) : -1;
    for (const [k, hx] of [[0, cx - 30], [1, cx + 30]]) { const hy = y0 + 18, hz = d1;
      far += S.tube([hx, hy, hz], [hx, hy, hz + 6], 11, 'mid', CL) + S.box(hx - 12, hx + 12, hy - 4, hy + 18, hz + 6, hz + 22, 'hi', CL) + F.win([hx - 12.1, hy - 2, hz + 15], [hx - 12.1, hy + 6, hz + 15], 3, 2);
      far += K.line([[hx - 9, hy + 18, hz + 22], [hx, hy + 12, hz + 48], [hx + 9, hy + 18, hz + 22]], lw('hi', 1.4));   // A-frame
      let hook = null; if (busy) hook = k ? J.topB : J.topA; if (mk >= 0 && k === 0) hook = add(mp[mk], [0, 0, mdz]);
      if (tm >= 0 && k === 0) hook = [-20, -10, lerp(30, JSEA + 10, jEase(tm))];
      if (J && J.hammer && k === 1) hook = J.hammer;
      const tip = hook ? [hook[0] + (k ? 10 : -10), hook[1] + 14, Math.max(hook[2] + 40, 96)] : [hx + (k ? 30 : -30), hy - 60, 130];
      const b0 = [hx - 7, hy - 2, hz + 12], b1 = [hx + 7, hy - 2, hz + 12];
      far += F.boom(b0, b1, tip, CL, 14) + K.line([[hx, hy + 12, hz + 48], tip], lw('lo', 0.9, 0.85)) + K.line([[hx + 2, hy + 12, hz + 48], add(tip, [0, 0, -2])], lw('lo', 0.7, 0.7));
      if (hook) thialfHooks.push([tip, hook]); else { const hp = add(tip, [0, 0, -40]); far += F.hoist(tip, hp, false); } }
    for (const [tip, hook] of thialfHooks) { const st = `stroke="${PAL.line}" stroke-width="1.1" vector-effect="non-scaling-stroke"`;
      if (hook[2] >= 0) above += K.line([tip, hook], st) + S.box(hook[0] - 1.6, hook[0] + 1.6, hook[1] - 1.2, hook[1] + 1.2, hook[2] + 2, hook[2] + 5, 'hi', false);
      else { const u = tip[2] / (tip[2] - hook[2]), m = add(tip, scl(sub(hook, tip), u)); above += K.line([tip, m], st); under += K.line([m, hook], lw('mid', 1)); } }
    // the drilling template, 2015: a 280 t frame with eight well slots, lowered to the seabed on one crane
    if (tm >= 0) { const z = lerp(30, JSEA + 10, jEase(tm)) - 10, L = lit('template'), cx0 = -20, cy0 = -10; let q = '';
      q += S.box(cx0 - 16, cx0 + 16, cy0 - 5, cy0 + 5, z, z + 3, 'mid', L) + S.box(cx0 - 16, cx0 + 16, cy0 - 5, cy0 + 5, z + 7, z + 9, 'mid', L);
      for (let k = 0; k < 4; k++) for (const sy of [-1, 1]) q += S.tube([cx0 - 12 + k * 8, cy0 + sy * 2.4, z + 3], [cx0 - 12 + k * 8, cy0 + sy * 2.4, z + 7], 1.4, 'hi', L);
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) q += K.line([[cx0 + sx * 16, cy0 + sy * 5, z + 9], [cx0, cy0, z + 10]], lw('hi', 0.8, 0.8));
      if (z + 10 < 0) under += q; else above += q; } }
  // ---- a platform supply vessel standing by
  if (o.psv) above += F.psv(-120, -150, 1, lit('psv'), 'pipe').a;
  // ---- the riser deck lifted on in modules (mods 0..3); each comes down on a hook from the crane
  let topsd = '';
  if (mods > 0.001) { const L = lit('deck'), DZ = 25, parts = [[-30, 30, -24, 24, 0, 10], [-28, 2, -20, 20, 10, 26], [6, 28, -18, 8, 10, 22]];
    for (let k = 0; k < 3; k++) { const a = clamp(mods - k); if (a <= 0.001) continue; const dz = (1 - jEase(a)) * 70, [x0, x1, y0, y1, z0, z1] = parts[k];
      topsd += S.box(x0, x1, y0, y1, DZ + z0 + dz, DZ + z1 + dz, k ? 'mid' : 'mid', L);
      if (k === 0) for (let r = 0; r < 4; r++) topsd += K.line([[x0, y0 - 0.1, DZ + 1.5 + r * 2.2 + dz], [x1, y0 - 0.1, DZ + 1.5 + r * 2.2 + dz]], lw('hi', 0.8, 0.6));
    } }
  // ---- a heavy transport ship: open deck, the bridge block on one bow corner, buoyancy casings at the stern.
  // It can sink its deck (sink 0..1) so a barge floats on, then rise again with the barge on top.
  const htv = (x, y, sink, SL) => { const L = 275, B = 70, xb = x - 140, xs = x + 135, dz = -16 * sink, z0 = -10 + dz, z1 = 8 + dz; let u = '', a = '';
    const hullS = F.hull(F.plan(xs, xb, y - B / 2, y + B / 2, 10), z0, z1, 'mid', SL); if (z1 < 0.5) u += hullS; else a += hullS;
    if (z1 >= 0.5) { for (let k = 0; k < 10; k++) a += K.line([[xb + 20 + k * 26, y - B / 2 - 0.1, z0 + 11], [xb + 20 + k * 26, y - B / 2 - 0.1, z1 - 0.5]], lw('mid', 0.6, 0.6));
      a += F.rail([[xb + 10, y - B / 2, z1], [xs, y - B / 2, z1]], 1.2); }
    // bridge block: decks of windows, a funnel and a mast; it stays above water when the deck is down
    const bx0 = xb + 6, bx1 = xb + 36, by0 = y + 6, by1 = y + B / 2 - 2; a += S.box(bx0, bx1, by0, by1, z1, 32, 'hi', SL) + S.box(bx0 + 4, bx1 - 4, by0 + 4, by1 - 2, 32, 38, 'hi', SL);
    for (let r = 0; r < 3; r++) a += F.win([bx0 - 0.1, by0 + 2, Math.max(z1, 0) + 3 + r * 7], [bx0 - 0.1, by1 - 2, Math.max(z1, 0) + 3 + r * 7], 8, 2) + F.win([bx0 + 1, by0 - 0.1, Math.max(z1, 0) + 3 + r * 7], [bx1 - 1, by0 - 0.1, Math.max(z1, 0) + 3 + r * 7], 8, 2);
    a += F.win([bx0 + 4.9, by0 + 6, 35], [bx0 + 4.9, by1 - 4, 35], 7, 2) + S.tube([bx1 - 8, by1 - 8, 38], [bx1 - 8, by1 - 8, 46], 2.4, 'mid', SL) + K.line([[bx0 + 14, by0 + 14, 38], [bx0 + 14, by0 + 14, 52]], F.thin()) + K.line([[bx0 + 14, by0 + 10, 49], [bx0 + 14, by0 + 18, 49]], F.thin());
    // buoyancy casings on the stern corners (they keep her stable with the deck under water)
    for (const yy of [y - B / 2 + 2, y + B / 2 - 14]) a += S.box(xs - 22, xs - 2, yy, yy + 12, z1, 26, 'mid', SL);
    return { u, a, deck: z1 }; };
  let ship = '';
  if (o.shipOn) { const SL = lit('ship'), x = lerp(520, -20, jEase(haul)), y = -10, h = htv(x, y, 0, SL); under += K.poly([[x - 140, y - 35, -10], [x + 135, y - 35, -10], [x + 135, y + 35, -10], [x - 140, y + 35, -10]], fillFor('mid', 0.9), lw('mid', 1));
    ship += h.a; const z1 = h.deck, TL = lit('topside'), tz = z1 + 4;
    ship += S.box(x - 70, x + 90, y - 26, y + 26, z1, tz, 'lo', false);
    for (let k = 0; k < 9; k++) ship += K.line([[x - 66 + k * 19, y - 26, tz], [x - 60 + k * 19, y - 30, z1]], lw('hi', 0.8, 0.8));    // sea-fastening struts
    ship += S.box(x - 60, x + 80, y - 24, y + 24, tz, tz + 10, 'mid', TL) + S.box(x - 56, x + 10, y - 20, y + 20, tz + 10, tz + 28, 'mid', TL) + S.box(x + 16, x + 76, y - 18, y + 8, tz + 10, tz + 24, 'mid', TL) + S.box(x - 40, x - 10, y - 12, y + 12, tz + 28, tz + 36, 'hi', TL);
    for (let k = 0; k < 4; k++) ship += K.line([[x - 60, y - 24.1, tz + 1.5 + k * 2], [x + 80, y - 24.1, tz + 1.5 + k * 2]], lw('hi', 0.8, 0.6));
    ship += F.wake([x + 135, y, 0], -1, 70, 80); }
  // ---- float-on (fo 0..1): Boka Vanguard sinks her deck, a barge with the processing deck floats over it, she rises
  if (o.foOn) { const fo = clamp(o.fo || 0), SL = lit('ship'), x = 40, y = -10, sink = fo < 0.3 ? jEase(fo / 0.3) : fo < 0.7 ? 1 : 1 - jEase((fo - 0.7) / 0.3), h = htv(x, y, sink, SL);
    under += h.u; ship += h.a;
    const bxc = lerp(420, x - 5, jEase((fo - 0.25) / 0.42)), bz = Math.max(0, h.deck + 6) - 6, BL = lit('barge'), TL = lit('topside');
    let q = S.box(bxc - 75, bxc + 75, y - 25, y + 25, bz - 4, bz + 6, 'mid', BL); const tz = bz + 6;
    q += S.box(bxc - 62, bxc + 62, y - 23, y + 23, tz, tz + 10, 'mid', TL) + S.box(bxc - 58, bxc + 4, y - 20, y + 20, tz + 10, tz + 30, 'mid', TL) + S.box(bxc + 10, bxc + 58, y - 18, y + 10, tz + 10, tz + 26, 'mid', TL) + S.box(bxc - 40, bxc - 14, y - 10, y + 10, tz + 30, tz + 40, 'hi', TL);
    for (let k = 0; k < 4; k++) q += K.line([[bxc - 62, y - 23.1, tz + 1.5 + k * 2], [bxc + 62, y - 23.1, tz + 1.5 + k * 2]], lw('hi', 0.8, 0.6));
    if (fo > 0.2 && fo < 0.75) for (const [dx, dy] of [[40, -40], [40, 40]]) { const tg = F.tug(bxc + dx, y + dy, -1, false, true); q += F.tow([bxc + dx - 30, y + dy * 0.62, 6], tg.hook, 2) + tg.a; }
    ship += q; }
  // ---- the fleet together: Thialf, a heavy transport ship, tugs and a supply ship (shown on its own)
  if (o.fleet) { const h = htv(330, -150, 0, lit('ship')); ship += h.a; ship += F.psv(-120, -150, 1, lit('psv'), 'containers').a;
    for (const [x, y] of [[120, -40], [170, -70]]) ship += F.tug(x, y, 1, lit('tugs')).a; }
  const sea = K.poly([[-300, -260, 0], [560, -260, 0], [560, 260, 0], [-300, 260, 0]], SEA, `fill-opacity="0.42" ${lw('lo', 1, 0.6)}`);
  let waves = ''; for (let k = 0; k < 40; k++) { const x = -290 + hash(k * 1.7) * 740, y = -250 + hash(k * 5.1) * 500, d = 5 * Math.sin(t * 0.8 + k); waves += K.line([[x + d, y, 0.2], [x + d + 12, y, 0.2]], lw('lo', 1, 0.6)); }
  // far (Thialf, behind the jacket) first; then the jacket's underwater part, the sea, the parts above water
  return farU + under + P.u + sea + waves + yard + far + above + P.a + topsd + ship + front;
}

const api = { viewD, KD, DP, DW, CAM_D, lattice, viewW, KW, WP, CAM_W, WELL, wPath, WEND, viewB, KB, BPT, CAM_B, viewP, KP, PPT, CAM_P, PX, PSEA, viewG, KG, GPT, CAM_G, GB, viewS, KS, SPT, CAM_S, viewR, KR, RPT, CAM_R, RX, rSea, viewI, KI, IPT, CAM_I, viewT, KT, TPT, CAM_T, viewJ, KJ, JPT, CAM_J, jPose, JSEA };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Rig = api;
})(typeof window !== 'undefined' ? window : globalThis);
