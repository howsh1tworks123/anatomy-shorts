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

const api = { viewD, KD, DP, DW, CAM_D, lattice };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Rig = api;
})(typeof window !== 'undefined' ? window : globalThis);
