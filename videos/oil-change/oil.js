// Changing engine oil and the oil filter, blueprint style. Millimetres, z up. Browser (window.Oil) or Node.
// Reuses the car engine half-section (Engine A), and the brake pads' wheel corner with jack and axle stand (Pads W)
// and driver's view (Pads D, here with an oil-pressure light). New drawings:
//  U  under the engine: the bottom of the block, the sump with its drain plug (ring spanner, new washer), oil running
//     out into a drain pan on the floor; the spin-on filter on the side of the block with a band wrench.
//  F  the oil filter cut in half: can, base plate with inlet holes and threaded centre, rubber seal, anti-drain-back
//     valve, pleated paper round a perforated centre tube, bypass valve; oil and dirt flowing; the paper clogging.
//  T  the top of the engine: rocker cover, coil packs, filler cap, dipstick; funnel and a jug pouring new oil.
//  J  the oil jug on its own, with its grade label (5W-30).
//  K  the dipstick tip close up: MIN, MAX, the hatch between them, the oil film on it (new amber or old black, grit).
//  M  a crank journal in its bearing, end on: the oil film between them (exaggerated), dirt in the oil.
(function (root) {
const Pl = root.Plane || require('../plane-brakes/plane.js');
const Pr = root.Press || require('../hydraulic-press/press.js');
const Ev = root.Everyday || require('../everyday-hydraulics/everyday.js');
const En = root.Engine || require('../car-engine/engine.js');
const Pd = root.Pads || require('../brake-pads/pads.js');
const { kit, camera, ST, PAL, mix, range, lerp, clamp, f, deg, fillFor, norm, cross, add, scl, sub, hull, dot } = Pl.lib;
const { solids, section } = Pr, { plane } = Ev;
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const LITS = `stroke="${PAL.ground}" stroke-width="1.3" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
const pt = p => f(p[0]) + ',' + f(p[1]);
// oil colours: new is clear amber, old is near black
const NEWO = mix(PAL.lit, PAL.line, 0.3), OLDO = mix(mix(PAL.ground, '#000000', 0.55), PAL.lit, 0.22);
const oilCol = old => mix(NEWO, OLDO, clamp(old));
const txt = (q, size, s, { fill = PAL.line, anchor = 'middle', w = 700, op = 1 } = {}) =>
  `<text x="${f(q[0])}" y="${f(q[1])}" font-family="Barlow Condensed" font-weight="${w}" font-size="${f(size)}" text-anchor="${anchor}" fill="${fill}" fill-opacity="${f(op)}">${s}</text>`;
// text lying in a plane: M(u, v) gives world points, u to the right of the text and v up
function faceText(K, M, u, v, size, s, { fill = PAL.ground, anchor = 'middle', w = 800, op = 1 } = {}) {
  const o = K.P(M(u, v)), a = K.P(M(u + 1, v)), b = K.P(M(u, v + 1));
  return `<text transform="matrix(${f(a[0] - o[0])} ${f(a[1] - o[1])} ${f(o[0] - b[0])} ${f(o[1] - b[1])} ${f(o[0])} ${f(o[1])})" font-family="Barlow Condensed" font-weight="${w}" font-size="${size}" text-anchor="${anchor}" fill="${fill}" fill-opacity="${op}">${s}</text>`; }
// a frame round an axis: t1, t2 perpendicular to ax
const frame = ax => { const a = norm(ax), t1 = norm(Math.abs(a[2]) < 0.9 ? cross(a, [0, 0, 1]) : cross(a, [1, 0, 0])), t2 = cross(a, t1); return [a, t1, t2]; };
const ringAt = (c, ax, r, n = 48) => { const [, t1, t2] = frame(ax); return range(0, 2 * Math.PI, n).slice(0, n).map(a => add(c, add(scl(t1, r * Math.cos(a)), scl(t2, r * Math.sin(a))))); };
const along = (P, u) => { const L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(d); tot += d; }
  let r = clamp(u) * tot; for (let i = 0; i < L.length; i++) { if (r <= L[i] || i === L.length - 1) { const k = L[i] ? r / L[i] : 0; return [lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k)]; } r -= L[i]; }
  return P[P.length - 1]; };
const drop = (p, r, fill, op) => `<path d="M${f(p[0])} ${f(p[1] - r * 1.6)}q${f(r)} ${f(r * 1.3)} 0 ${f(r * 2.1)}q${f(-r)} ${f(-r * 0.8)} 0 ${f(-r * 2.1)}z" fill="${fill}" fill-opacity="${f(op)}"/>`;
// an arrow round an axis: a turn of `sweep` degrees from a0, radius R, on the plane at c
function turnArrow(K, c, ax, R, a0, sweep, op, w = 6) {
  const [, t1, t2] = frame(ax), A = range(0, 1, 30).map(k => { const a = (a0 + sweep * k) * deg; return K.P(add(c, add(scl(t1, R * Math.cos(a)), scl(t2, R * Math.sin(a))))); });
  const e = A[A.length - 1], d = [e[0] - A[A.length - 3][0], e[1] - A[A.length - 3][1]], n = Math.hypot(d[0], d[1]) || 1;
  return `<g opacity="${f(op)}"><polyline points="${A.map(pt).join(' ')}" fill="none" stroke="${PAL.lit}" stroke-width="${w}" stroke-linecap="round" vector-effect="non-scaling-stroke"/><polygon points="${pt([e[0] + d[0] / n * 18, e[1] + d[1] / n * 18])} ${pt([e[0] - d[1] / n * 11, e[1] + d[0] / n * 11])} ${pt([e[0] + d[1] / n * 11, e[1] - d[0] / n * 11])}" fill="${PAL.lit}"/></g>`; }

// ==== U: under the engine ==========================================================================================
// Block bottom x -260..260, y -120..120, z 0..230. Sump flange z -12..0; the pan: deep well x -240..120 down to z -160,
// a shallow shelf to x 250 at z -70, sides drawn in the y = -116 plane and extruded back. Drain plug in the front wall
// of the well at (-60, -116, -128), axis -y. Filter on the front of the block at (150, -120, 120), axis down and out.
// Drain pan on the floor (z = -560), round, centre (30, -330), r 220, 60 deep.
const CAM_U = camera(-34, 20), KU = kit(CAM_U);
const PLUG = [-60, -116, -128], FIL = { c: [150, -120, 120], ax: norm([0, -1, -0.45]), L: 110, r: 40 }, FLOOR = -560, PAN = { c: [30, -330], r: 220, h: 60 };
const filAt = (d, u = 0) => add(FIL.c, scl(FIL.ax, d + u));
function viewU(t, o = {}) {
  const K = KU, C = CAM_U, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  let s = '';
  // floor with a grid
  { const QF = plane(K, (u, v) => [u, v, FLOOR]); s += QF.poly(QF.rect(-420, 520, -620, 160), mix(PAL.ground, PAL.dim, 0.05), ST('lo', 1, 0.6));
    for (let u = -400; u <= 520; u += 80) s += QF.line([[u, -610], [u, 150]], PAL.dim, 0.7, 'stroke-opacity="0.22"');
    for (let v = -600; v <= 150; v += 80) s += QF.line([[-420, v], [520, v]], PAL.dim, 0.7, 'stroke-opacity="0.22"'); }
  // drain pan on the floor: outer wall, the dark inside, the oil in it (clipped to the opening), the front rim
  const pan = clamp(o.pan === undefined ? 1 : o.pan), panX = (1 - sm(pan)) * -380;
  const PC = [PAN.c[0] + panX, PAN.c[1]], z0 = FLOOR, z1 = FLOOR + PAN.h, panLvl = clamp(o.panLvl || 0), zo = lerp(z0 + 6, z1 - 8, panLvl);
  const panSvg = () => { const PL = lit('pan'), ring = z => range(0, 2 * Math.PI, 64).slice(0, 64).map(a => [PC[0] + PAN.r * Math.cos(a), PC[1] + PAN.r * Math.sin(a), z]);
    let q = `<polygon points="${hull(ring(z0).concat(ring(z1)).map(p => K.P(p))).map(pt).join(' ')}" fill="${PL ? PAL.lit : fillFor('mid', 0.55)}" ${PL ? LITS : ST('mid', 1.3)}/>`;
    const open = ring(z1).map(p => K.P(p)), cid = 'panclip' + Math.round(PC[0]);
    q += `<defs><clipPath id="${cid}"><polygon points="${open.map(pt).join(' ')}"/></clipPath></defs>`;
    q += `<polygon points="${open.map(pt).join(' ')}" fill="${mix(PAL.ground, '#000000', 0.2)}" ${ST('hi', 1.2)}/>`;
    if (panLvl > 0.01) q += `<g clip-path="url(#${cid})"><polygon points="${range(0, 2 * Math.PI, 64).slice(0, 64).map(a => K.P([PC[0] + (PAN.r - 3) * Math.cos(a), PC[1] + (PAN.r - 3) * Math.sin(a), zo])).map(pt).join(' ')}" fill="${oilCol(o.panOld === undefined ? 1 : o.panOld)}"/></g>`;
    // a lip round the rim, and a pouring spout at the back
    q += `<polygon points="${open.map(pt).join(' ')}" fill="none" ${ST('hi', 2)}/>`;
    return q; };
  if (pan > 0.01) s += `<g opacity="${f(Math.min(1, pan * 3))}">${panSvg()}</g>`;
  // the old filter lying in the pan at the end
  if (o.oldInPan) { const q = [PC[0] + 70, PC[1] + 40, z0 + 40]; s += `<g opacity="${f(clamp(o.oldInPan))}">` + S.tube(q, add(q, [90, -40, 0]), 38, 'mid', false) + S.tube(add(q, [90, -40, 0]), add(q, [96, -43, 0]), 30, 'lo', false) + `</g>`; }
  // the block: crankcase skirt, a strip of bolts along the sump flange, the oil filter boss
  const BL = lit('block');
  s += S.box(-260, 260, -120, 120, 0, 230, 'lo', BL);
  { const QB = plane(K, (u, v) => [u, -120.5, v]); for (let x = -230; x <= 230; x += 92) s += QB.line([[x, 30], [x, 220]], PAL.dim, 0.8, 'stroke-opacity="0.3"');
    s += QB.line([[-260, 160], [260, 160]], PAL.dim, 0.8, 'stroke-opacity="0.3"'); }
  // sump: flange, then the pan with the deep well
  s += S.box(-264, 264, -124, 124, -12, 0, 'mid', false);
  for (let x = -240; x <= 240; x += 60) { const q = K.P([x, -124.5, -6]); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3.2" fill="${mix(PAL.ground, PAL.line, 0.5)}" ${ST('hi', 1)}/>`; }
  const SL = lit('sump'), prof = [[-250, -12], [250, -12], [250, -64], [236, -74], [140, -74], [120, -150], [110, -160], [-224, -160], [-238, -150], [-250, -120]];
  s += S.ext(prof, ([x, z], y) => [x, y, z], -116, 116, 'mid', SL);
  // ribs on the front of the well
  { const QS = plane(K, (u, v) => [u, -116.5, v]); for (const x of [-190, -130, 10, 70]) s += QS.line([[x, -20], [x, -150]], SL ? PAL.ground : PAL.line, 1, 'stroke-opacity="0.35"'); }
  // drain plug boss, and the hole when the plug is out
  const out = clamp(o.plugOut || 0), PLL = lit('plug');
  s += S.tube(PLUG, add(PLUG, [0, -8, 0]), 22, 'mid', SL);
  const hole = add(PLUG, [0, -8.2, 0]);
  if (out > 0.05) s += K.poly(ringAt(hole, [0, -1, 0], 9, 24), mix(PAL.ground, '#000000', 0.5), ST('hi', 1));
  // the plug: thread shank, washer, hex head. Undone along -y by up to 22 mm on its threads, then pulled away and down.
  const pd = 22 * sm(Math.min(1, out / 0.5)), pull = sm((out - 0.5) / 0.5), pp = add(PLUG, [-120 * pull, -8 - pd - 150 * pull, -90 * pull]);
  const plugOp = 1 - sm((out - 0.7) / 0.25);
  if (plugOp > 0.01) { let q = '';
    if (pd > 2 || pull > 0) q += S.tube(add(pp, [0, 2, 0]), add(pp, [0, Math.min(16, 2 + pd + 150 * pull), 0]), 8, 'hi', false, { n: 16 });
    q += S.tube(pp, add(pp, [0, -3, 0]), 15, 'hi', lit('washer'), { n: 24 });
    q += S.tube(add(pp, [0, -3, 0]), add(pp, [0, -15, 0]), 12, 'hi', PLL, { n: 6 });
    s += `<g opacity="${f(plugOp)}">${q}</g>`; }
  // ring spanner on the hex: the handle points to the left and down, swinging a little as it undoes
  const sp = clamp(o.spanner || 0);
  if (sp > 0.01) { const ang = (200 + 40 * sm(clamp(o.spin || 0))) * deg, c = add(pp, [0, -9, 0]), u = [Math.cos(ang), 0, Math.sin(ang)], v = [-Math.sin(ang), 0, Math.cos(ang)];
    const at = (a, b, y) => [c[0] + u[0] * a + v[0] * b, y, c[2] + u[2] * a + v[2] * b];
    const prof2 = [[20, -9], [200, -8], [206, -5], [206, 5], [200, 8], [20, 9]], SPL = lit('spanner');
    let q = S.ext(prof2, ([a, b], y) => at(a, b, y), c[1] + 4, c[1] - 4, 'hi', SPL) + S.tube(add(c, [0, 4, 0]), add(c, [0, -4, 0]), 22, 'hi', SPL, { n: 12 }) + S.tube(add(c, [0, -3.5, 0]), add(c, [0, -4.5, 0]), 12, 'lo', false, { n: 6 });
    s += `<g opacity="${f(sp)}">${q}</g>`; }
  // the stream: out of the hole along -y, falling in a parabola into the pan; flow sets its width and reach
  const flow = clamp(o.flow || 0);
  if (flow > 0.01 && out > 0.3) { const v0 = 70 + 150 * flow, P = []; for (let k = 0; k <= 30; k++) { const tt = k / 30 * 1.1, p = [hole[0], hole[1] - v0 * tt, hole[2] - 360 * tt * tt]; if (p[2] < zo) { P.push([p[0], p[1], zo]); break; } P.push(p); }
    const P2 = P.map(p => K.P(p)), col = oilCol(o.old === undefined ? 1 : o.old), w = 4 + 13 * flow;
    s += `<polyline points="${P2.map(pt).join(' ')}" fill="none" stroke="${lit('stream') ? PAL.lit : PAL.line}" stroke-width="${f(w + 4)}" stroke-linecap="round" stroke-linejoin="round" opacity="${f(Math.min(1, flow * 2))}"/>`;
    s += `<polyline points="${P2.map(pt).join(' ')}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<polyline points="${P2.map(pt).join(' ')}" fill="none" stroke="${mix(col, PAL.line, 0.4)}" stroke-width="${f(w * 0.3)}" stroke-dasharray="10 22" stroke-dashoffset="${f(-t * 220)}" stroke-linecap="round"/>`;
    // ripples where it lands
    const e = P[P.length - 1]; for (let k = 0; k < 3; k++) { const ph = (t * 1.3 + k / 3) % 1, r = 10 + 50 * ph; s += K.line(range(0, 2 * Math.PI, 30).map(a => [e[0] + r * Math.cos(a), e[1] + r * Math.sin(a), zo + 0.5]), `stroke="${PAL.line}" stroke-opacity="${f(0.6 * (1 - ph) * flow)}" stroke-width="1.4" fill="none" vector-effect="non-scaling-stroke"`); } }
  // the filter: mounting boss and threaded stud always; the can moves out along its axis as it comes off
  const off = clamp(o.filterOff || 0), FL = lit('filter'), d = 160 * sm(off);
  s += S.tube(filAt(0, -2), filAt(0, 6), 46, 'mid', BL);
  s += S.tube(filAt(6), filAt(26), 9, 'hi', false, { n: 16 });
  if (o.sealStuck) s += S.tube(filAt(5), filAt(10), 36, 'lo', true);
  const fop = clamp(o.filter === undefined ? 1 : o.filter);
  if (fop > 0.01) { let q = '';
    // seal, base, can, dome
    q += S.tube(filAt(6, d), filAt(12, d), 37, 'lo', lit('seal'), { n: 40 });
    q += S.tube(filAt(12, d), filAt(18, d), FIL.r, 'mid', FL, { n: 40 });
    q += S.tube(filAt(18, d), filAt(FIL.L, d), FIL.r, 'mid', FL, { n: 40 });
    q += S.tube(filAt(FIL.L, d), filAt(FIL.L + 8, d), FIL.r - 10, 'mid', FL, { n: 40 });
    // a band round the can and a label stripe
    if (!FL) for (const dd of [40, 86]) q += K.line(ringAt(filAt(dd, d), FIL.ax, FIL.r + 0.5, 48).filter(p => dot(sub(p, filAt(dd, d)), C.d) > -6), `stroke="${PAL.line}" stroke-opacity="0.45" stroke-width="1.2" fill="none" vector-effect="non-scaling-stroke"`);
    // grip flutes on the dome
    s += `<g opacity="${f(fop)}">${q}</g>`; }
  // band wrench round the can, handle out to the right
  const wr = clamp(o.wrench || 0);
  if (wr > 0.01 && fop > 0.01) { const c = filAt(70, d), WL = lit('wrench');
    let q = S.tube(add(c, scl(FIL.ax, -7)), add(c, scl(FIL.ax, 7)), FIL.r + 3, 'hi', WL, { n: 40 });
    const [, t1] = frame(FIL.ax), hd = scl(t1, -1), hand = add(c, scl(hd, FIL.r + 190));
    q += S.ext([[-7, -9], [7, -9], [7, 9], [-7, 9]], ([a, b], w) => add(add(add(c, scl(hd, w)), scl(FIL.ax, a)), [0, 0, b]), FIL.r, FIL.r + 190, 'hi', WL);
    q += S.tube(add(hand, scl(hd, -60)), add(hand, scl(hd, 10)), 14, 'lo', WL, { n: 16 });
    s += `<g opacity="${f(wr)}">${q}</g>`; }
  // a 3/4 turn arrow round the filter
  if (o.arrow) s += turnArrow(K, filAt(FIL.L + 14, d), FIL.ax, FIL.r + 24, 120, (o.arrowDir || 1) * 270, clamp(o.arrow));
  // drips from the filter once it is off its stud, from the mount when it's away
  if (o.drip) { const dp = clamp(o.drip), src = off > 0.3 ? add(filAt(60, d), [0, 0, -FIL.r]) : add(filAt(4), [0, 0, -46]);
    for (let k = 0; k < 4; k++) { const ph = (t * 0.9 + k / 4) % 1, z = lerp(src[2], zo, ph * ph), p = K.P([src[0] + (k % 2) * 8, src[1], z]); s += drop(p, 8, oilCol(o.old === undefined ? 1 : o.old), dp * Math.min(1, 6 * (1 - ph))).replace("/>", ` stroke="${PAL.line}" stroke-width="1.2" stroke-opacity="${f(dp)}"/>`); } }
  // a drip at the plug when it is back in: the leak check (none)
  return s;
}
const UP = { plug: add(PLUG, [0, -16, 0]), hole: add(PLUG, [0, -8, 0]), filter: filAt(60), filterOff: filAt(220), mount: filAt(6), seal: filAt(9), sealOff: filAt(169), pan: [PAN.c[0], PAN.c[1], FLOOR + PAN.h], sump: [-100, -116, -100], block: [0, -120, 180], washer: add(PLUG, [0, -10, 0]) };

// ==== F: the oil filter cut in half ================================================================================
// Axis vertical, the base plate at the top (it screws on under the block). x across, z up, cut at y = 0.
// Can r 50 (wall 1.4), z -120..0; base plate z -10..0 with inlet holes at |x| 30..38 and the threaded centre |x| < 12;
// seal ring on top at |x| 38..48, z 0..7. Paper |x| 22..42, z -108..-16, end caps; centre tube |x| < 20.
// Bypass valve in the bottom end cap: a plate on a spring at z -112..-104.
const CAM_F = camera(-22, 14), KF = kit(CAM_F);
function viewF(t, o = {}) {
  const K = KF, C = CAM_F, S = solids(K, C), Q = section(K, C), lit = k => !!(o.lit && o.lit[k]);
  const clog = clamp(o.clog || 0), byp = clamp(o.bypass || 0), flow = clamp(o.flowF === undefined ? 1 : o.flowF), oil = oilCol(o.old || 0);
  let s = '';
  // the block it screws onto: a slab cut through, with the outlet up the middle and the feed into the ring above the holes
  s += Q.poly(Q.rect(-80, 80, 8, 60), mix(PAL.ground, PAL.dim, 0.08), ST('lo', 1));
  s += Q.cutR(-80, -60, 8, 60) + Q.cutR(-46, -14, 8, 60) + Q.cutR(14, 46, 8, 60) + Q.cutR(60, 80, 8, 60);
  // oil in the block's passages
  s += Q.poly(Q.rect(-60, -46, 8, 60), oil, '') + Q.poly(Q.rect(-14, 14, 8, 60), oil, '') + Q.poly(Q.rect(46, 60, 8, 60), oil, '');
  // the inside: oil filling the can, the far wall of the can (banded), the far half of the paper ring
  s += Q.bore(-48.6, 48.6, -118.6, -10, oil);
  // the far half of the paper: pleats seen from inside the centre tube and between them
  const paperFar = (x0, x1) => { let q = Q.poly(Q.rect(x0, x1, -108, -16), mix(PAL.ground, PAL.line, 0.3), ST('mid', 1)); for (let x = x0 + 3; x < x1; x += 3) q += `<polyline points="${Q.pts([[x, -106], [x, -18]])}" fill="none" stroke="${PAL.ground}" stroke-opacity="0.35" stroke-width="1" vector-effect="non-scaling-stroke"/>`; return q; };
  s += paperFar(-20, 20);
  // centre tube's far wall with its holes
  s += Q.bore(-19, 19, -104, -16, oil);
  for (let z = -98; z <= -24; z += 12) for (let x = -14; x <= 14; x += 9) { const q = K.P([x, 8, z]); s += `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="2.6" ry="3.2" fill="${mix(PAL.ground, '#000000', 0.25)}"/>`; }
  // dirt caked on the outside of the paper as it clogs: a dark layer growing on both cut faces
  const PL = lit('paper');
  const pleats = (x0, x1) => { let q = Q.poly(Q.rect(x0, x1, -108, -16), PL ? PAL.lit : mix(PAL.ground, PAL.line, 0.55), PL ? LITS : ST('hi', 1.2));
    const n = 7; let P = []; for (let k = 0; k <= 40; k++) { const z = lerp(-106, -18, k / 40); P.push([k % 2 ? x0 + 2 : x1 - 2, z]); }
    q += `<polyline points="${Q.pts(P)}" fill="none" stroke="${PL ? PAL.ground : PAL.ground}" stroke-opacity="0.55" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`; return q; };
  s += pleats(-42, -22) + pleats(22, 42);
  if (clog > 0.01) { const w = 1 + 5 * clog, dc = mix(OLDO, '#000000', 0.2);
    s += Q.poly(Q.rect(-42 - w, -42, -108, -16), dc, '') + Q.poly(Q.rect(42, 42 + w, -108, -16), dc, '');
    for (let k = 0; k < 26; k++) { const z = lerp(-104, -20, (k * 0.618) % 1), sg = k % 2 ? 1 : -1, x = sg * (42 + w + 1.5 * ((k * 0.37) % 1)); const q = K.P(Q.P2(x, z)); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(1.6 + clog)}" fill="${dc}"/>`; } }
  // end caps of the paper element, cut
  for (const sg of [-1, 1]) { s += Q.cutR(sg > 0 ? 20 : -44, sg > 0 ? 44 : -20, -16, -12) + Q.cutR(sg > 0 ? 20 : -44, sg > 0 ? 44 : -20, -112, -108); }
  // centre tube walls, cut
  s += Q.cutR(-21, -19, -108, -12) + Q.cutR(19, 21, -108, -12);
  // bypass valve: a plate on a spring under the bottom cap; byp pushes the plate down and opens a gap
  { const BL = lit('bypass'), dz = 8 * sm(byp);
    s += Q.cutR(-19, 19, -116 - dz, -112 - dz).replace(/fill="[^"]*"/, `fill="${BL ? PAL.lit : 'url(#hatch)'}"`);
    // spring: zigzag from the plate down to the can's bottom
    const zt = -116 - dz, zb = -118.6; let P = []; for (let k = 0; k <= 8; k++) P.push([k % 2 ? 10 : -10, lerp(zt, zb, k / 8)]);
    s += `<polyline points="${Q.pts(P)}" fill="none" stroke="${BL ? PAL.lit : PAL.line}" stroke-width="2" vector-effect="non-scaling-stroke"/>`; }
  // can walls and bottom, cut
  s += Q.cutR(-50, -48.6, -120, -6) + Q.cutR(48.6, 50, -120, -6) + Q.cutR(-50, 50, -121.4, -118.6);
  // base plate: cut, with the inlet holes and the threaded centre left open
  s += Q.cutR(-48.6, -38, -10, -4) + Q.cutR(-30, -12, -10, -2) + Q.cutR(12, 30, -10, -2) + Q.cutR(38, 48.6, -10, -4);
  for (const sg of [-1, 1]) { let P = []; for (let k = 0; k <= 10; k++) P.push([sg * (k % 2 ? 12 : 14.5), lerp(-10, -2, k / 10)]); s += `<polyline points="${Q.pts(P)}" fill="none" stroke="${PAL.line}" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`; }
  // the can's rolled lip over the base plate
  s += Q.cutR(-50, -40, -6, -2) + Q.cutR(40, 50, -6, -2);
  // anti-drain-back valve: a rubber flap under each inlet hole, pushed open by the flow
  { const op = flow; for (const sg of [-1, 1]) { const a = 0.8 * op; const P = [[sg * 24, -12], [sg * (24 + 16 * Math.cos(a)), -12 - 16 * Math.sin(a)]];
      s += `<polyline points="${Q.pts(P)}" fill="none" stroke="${lit('valve') ? PAL.lit : PAL.dim}" stroke-width="4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`; } }
  // the rubber seal on top, cut
  { const SE = lit('seal'); for (const [x0, x1] of [[-48, -38], [38, 48]]) s += Q.poly(Q.rect(x0, x1, -2, 6), SE ? PAL.lit : mix(PAL.ground, '#000000', 0.35), SE ? LITS : ST('hi', 1.2)); }
  // flow: in at the holes, down the outside of the paper, in through it, up the centre and out. Dashes move; the
  // bypass path (down under the paper and up through the open valve) takes over as the paper clogs.
  const through = flow * (1 - byp), round = flow * byp;
  const dash = (P, op, col = '#fff3d6') => op > 0.01 ? `<polyline points="${Q.pts(P)}" fill="none" stroke="${col}" stroke-width="3.2" stroke-dasharray="5 11" stroke-dashoffset="${f(-t * 40)}" stroke-opacity="${f(op)}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` : '';
  for (const sg of [-1, 1]) {
    s += dash([[sg * 52, 34], [sg * 34, 34], [sg * 34, -6], [sg * 45, -16], [sg * 45, -60]], flow);
    s += dash([[sg * 45, -40], [sg * 30, -40], [sg * 10, -40], [sg * 6, -20], [0, 0], [0, 50]], through);
    s += dash([[sg * 45, -60], [sg * 45, -104], [sg * 30, -114], [sg * 6, -110], [0, -90], [0, 50]], round, PAL.lit);
  }
  // dirt particles carried in with the oil, stopped on the paper's outer face
  if (o.dirt !== 0) for (let k = 0; k < 12; k++) { const ph = (t * 0.25 + k / 12) % 1, sg = k % 2 ? 1 : -1, z = lerp(-8, -100, ((k * 0.37) % 1) * Math.min(1, ph * 3)), x = sg * lerp(46, 43, sm((ph - 0.33) / 0.2));
    const q = K.P(Q.P2(x, z)); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="2.4" fill="${mix(OLDO, '#000000', 0.3)}" stroke="${PAL.line}" stroke-width="0.8" opacity="${f(flow)}"/>`; }
  return s;
}
const FP = { paper: [42, 0, -60], bypass: [0, 0, -114], seal: [43, 0, 4], valve: [32, 0, -14], centre: [0, 0, -50], holes: [34, 0, -6], can: [50, 0, -80], dirt: [45, 0, -40] };

// ==== T: the top of the engine ======================================================================================
// Rocker cover x -260..260, y -90..90, z 0..64 on the head (z -80..0) and block (z -330..-80). Filler neck at (-150, 0)
// on top; dipstick tube up the front of the block at (180, -118), handle at z 70.
const CAM_T = camera(-30, 30), KT = kit(CAM_T);
const FILL = [-150, 0, 64], DIP = [180, -122, 70];
// the jug: x -70..70 across, y -40..40, z 0..260 local; spout at the top left. place(p) puts a local point in the world.
function jugSvg(K, C, place, o, lit) {
  const S = solids({ ...K, P: p => K.P(place(p)), poly: (q, fl, st) => K.poly(q.map(place), fl, st), line: (q, st) => K.line(q.map(place), st) }, { ...C, P: p => C.P(place(p)), D: p => C.D(place(p)) });
  const JL = lit;
  let s = S.ext([[-70, 0], [70, 0], [70, 210], [40, 250], [-40, 250], [-70, 210]], ([x, z], y) => [x, y, z], -40, 40, 'mid', JL);
  // handle: a loop on the right shoulder
  s += S.ext([[44, 200], [70, 200], [78, 240], [52, 254]], ([x, z], y) => [x, y, z], -12, 12, 'mid', JL);
  // spout and cap
  s += S.tube([-30, 0, 250], [-30, 0, 270], 16, 'hi', false) + S.tube([-30, 0, 270], [-30, 0, 284], 19, o.cap === 0 ? 'lo' : 'hi', false);
  // label on the front face
  const M = (u, v) => place([u, -40.6, v]);
  s += K.poly([M(-58, 40), M(58, 40), M(58, 180), M(-58, 180)], mix(PAL.ground, PAL.line, 0.75), ST('hi', 1));
  const lw = !!(o.lit && o.lit.w5), ln = !!(o.lit && o.lit.n30);
  s += faceText(K, M, -5, 100, 46, '5W', { fill: lw ? PAL.lit : PAL.ground, anchor: 'end' }) + faceText(K, M, -2, 100, 46, '-', { fill: PAL.ground, anchor: 'middle' }) + faceText(K, M, 2, 100, 46, '30', { fill: ln ? PAL.lit : PAL.ground, anchor: 'start' });
  s += faceText(K, M, 0, 62, 14, 'ENGINE OIL  4 L', { fill: PAL.ground });
  s += faceText(K, M, 0, 150, 13, 'FULLY SYNTHETIC', { fill: PAL.ground, w: 600 });
  // see-through level strip on the side
  return s;
}
function viewT(t, o = {}) {
  const K = KT, C = CAM_T, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  let s = '';
  // block and head, cut off at the bottom by a fade; exhaust side behind, intake runners in front
  s += S.box(-280, 280, -110, 110, -330, -80, 'lo', false) + S.box(-270, 270, -100, 100, -80, 0, 'mid', false);
  for (let k = 0; k < 4; k++) { const x = -195 + 130 * k; s += S.ext([[-118, -40], [-100, -40], [-100, -20], [-118, -20]], ([y, z], xx) => [xx, y, z - 30 - (k % 1)], x - 24, x + 24, 'lo', false); }
  s += S.box(-280, 280, -150, -118, -120, -60, 'lo', false);
  // the timing cover and belt pulley at the front end (x = 280)
  s += S.box(280, 300, -100, 100, -310, 40, 'lo', false) + S.tube([300, -20, -250], [318, -20, -250], 70, 'mid', false) + S.tube([318, -20, -250], [322, -20, -250], 30, 'hi', false);
  // rocker cover with a soft top, ribs, four coil packs
  const RL = lit('cover');
  s += S.ext([[-90, 0], [90, 0], [90, 44], [72, 64], [-72, 64], [-90, 44]], ([y, z], x) => [x, y, z], -260, 260, 'mid', RL);
  for (let k = 0; k < 4; k++) { const x = -195 + 130 * k + 60; if (Math.abs(x - FILL[0]) < 60) continue; s += S.box(x - 26, x + 26, -24, 24, 64, 92, 'lo', false) + S.box(x - 10, x + 10, -24, -40, 76, 90, 'lo', false); }
  { const QT = plane(K, (u, v) => [u, v, 64.4]); for (const y of [-56, 56]) s += QT.line([[-250, y], [250, y]], PAL.dim, 1, 'stroke-opacity="0.35"'); }
  // filler: neck always; the cap comes off and lies on the cover
  const co = clamp(o.capOff || 0), CL = lit('cap');
  s += S.tube(FILL, add(FILL, [0, 0, 8]), 30, 'mid', false);
  if (co > 0.02) s += K.poly(ringAt(add(FILL, [0, 0, 8.2]), [0, 0, 1], 20, 32), mix(PAL.ground, '#000000', 0.5), ST('hi', 1));
  { const cc = add(FILL, [-80 * sm(co), -10 * sm(co), 8 + 60 * Math.sin(Math.PI * sm(co)) - 4 * sm(co)]);
    s += S.tube(cc, add(cc, [0, 0, 20]), 38, 'hi', CL, { n: 40 });
    // the oil-can symbol on top of the cap
    const QC = plane(K, (u, v) => [cc[0] + u, cc[1] + v, cc[2] + 20.4]); const g = CL ? PAL.ground : PAL.lit;
    s += QC.poly([[-16, -6], [10, -6], [10, 6], [-4, 6], [-8, 10], [-16, 6]], g, '') + QC.line([[10, 2], [22, 8]], g, 2.4) + QC.poly([[22, 8], [26, 4], [24, 0]], g, ''); }
  // dipstick: its tube up the front of the block, the handle; it lifts up out of the tube
  const du = clamp(o.dipUp || 0), DL = lit('dip');
  s += S.tube([DIP[0], DIP[1], -300], [DIP[0], DIP[1], DIP[2] - 10], 7, 'lo', false, { n: 16 }) + S.tube([DIP[0], DIP[1], DIP[2] - 10], [DIP[0], DIP[1], DIP[2]], 11, 'mid', false, { n: 16 });
  { const z = DIP[2] + 200 * sm(du);
    if (du > 0.02) s += K.line([[DIP[0], DIP[1], DIP[2]], [DIP[0], DIP[1], z]], `stroke="${PAL.line}" stroke-width="3" vector-effect="non-scaling-stroke"`);
    const QH = plane(K, (u, v) => [DIP[0] + u, DIP[1], z + v]);
    s += `<path d="M${range(0, 2 * Math.PI, 30).map(a => pt(K.P([DIP[0] + 26 * Math.cos(a), DIP[1], z + 30 + 22 * Math.sin(a)]))).join('L')}Z M${range(0, 2 * Math.PI, 30).map(a => pt(K.P([DIP[0] + 14 * Math.cos(a), DIP[1], z + 30 + 11 * Math.sin(a)]))).join('L')}Z" fill-rule="evenodd" fill="${DL ? PAL.lit : mix(PAL.lit, PAL.ground, 0.25)}" ${DL ? LITS : ST('hi', 1.2)}/>`;
    s += QH.line([[0, 0], [0, 8]], PAL.lit, 6); }
  // funnel in the neck, jug pouring into it
  const fu = clamp(o.funnel || 0), pour = clamp(o.pour || 0);
  if (fu > 0.01) { const FUL = lit('funnel');
    let q = S.tube(add(FILL, [0, 0, 8]), add(FILL, [0, 0, 70]), 12, 'mid', FUL, { n: 24 });
    q += Pl.lib.cone(K, C, add(FILL, [0, 0, 70]), add(FILL, [0, 0, 170]), 14, 70, 'mid', { n: 40, solid: FUL ? PAL.lit : undefined });
    // the funnel's open top shows oil inside when pouring
    q += K.poly(ringAt(add(FILL, [0, 0, 170]), [0, 0, 1], 68, 48), pour > 0.5 ? oilCol(0) : mix(PAL.ground, '#000000', 0.3), ST('hi', 1.2));
    s += `<g opacity="${f(fu)}">${q}</g>`; }
  if (pour > 0.01) { const a = 105 * sm(pour) * deg, piv = add(FILL, [-260, 0, 330]);
    const place = p => { const x = p[0] + 30, z = p[2] - 260; return [piv[0] + x * Math.cos(a) + z * Math.sin(a), piv[1] + p[1], piv[2] - x * Math.sin(a) + z * Math.cos(a)]; };
    s += `<g opacity="${f(Math.min(1, pour * 3))}">${jugSvg(K, C, place, { cap: 0, lit: o.lit }, lit('jug'))}</g>`;
    if (pour > 0.55) { const sp = place([-30, 0, 270]), tip = add(FILL, [0, 0, 160]), op = sm((pour - 0.55) / 0.3);
      const P = range(0, 1, 16).map(k => [lerp(sp[0], tip[0], k), lerp(sp[1], tip[1], k), lerp(sp[2], tip[2], k) - 60 * Math.sin(Math.PI * k) * 0 - 80 * k * k + 80 * k]).map(p => K.P(p));
      s += `<polyline points="${P.map(pt).join(' ')}" fill="none" stroke="${NEWO}" stroke-width="10" stroke-linecap="round" opacity="${f(op)}"/>`; } }
  // a standing jug beside the engine for the grade beats
  if (o.jug) { const place = p => [p[0] + 430, p[1] - 60, p[2] - 330]; s += `<g opacity="${f(clamp(o.jug))}">${jugSvg(K, C, place, { lit: o.lit }, lit('jug'))}</g>`; }
  return s;
}
const TP = { cap: add(FILL, [0, 0, 30]), neck: FILL, dip: [DIP[0], DIP[1], DIP[2] + 30], dipUp: [DIP[0], DIP[1], DIP[2] + 230], funnel: add(FILL, [0, 0, 150]), cover: [0, -90, 40], jug: [430, -100, -200], label: [430, -100, -220] };

// ==== J: the jug alone ==============================================================================================
const CAM_J = camera(-24, 14), KJ = kit(CAM_J);
function viewJ(t, o = {}) {
  const K = KJ, C = CAM_J, lit = k => !!(o.lit && o.lit[k]);
  let s = '';
  { const QF = plane(K, (u, v) => [u, v, 0]); s += QF.poly(QF.rect(-220, 220, -160, 160), mix(PAL.ground, PAL.dim, 0.05), ST('lo', 1, 0.6));
    for (let u = -200; u <= 200; u += 40) s += QF.line([[u, -150], [u, 150]], PAL.dim, 0.7, 'stroke-opacity="0.22"'); }
  s += jugSvg(K, C, p => p, o, lit('jug'));
  return s;
}
const JP = { label: [0, -41, 108], w5: [-30, -41, 120], n30: [30, -41, 120], cap: [-30, 0, 284] };

// ==== K: the dipstick tip ==========================================================================================
// The blade lies along x (tip at x = 300), 26 wide in y, 3 thick. MIN mark at x = 250, MAX at 170, a hatched zone
// between. The oil film covers from the tip back to the level: level 0 at the tip, 0.5 at MIN, 1 at MAX.
const CAM_K = camera(-8, 52), KK = kit(CAM_K);
const DXT = 300, DMIN = 250, DMAX = 170;
function viewK(t, o = {}) {
  const K = KK, C = CAM_K, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  let s = '';
  // a rag under it
  { const QF = plane(K, (u, v) => [u, v, -40]); s += QF.poly(QF.rect(-140, 380, -90, 90), mix(PAL.ground, PAL.dim, 0.05), ST('lo', 1, 0.5));
    for (let u = -120; u <= 380; u += 40) s += QF.line([[u, -80], [u, 80]], PAL.dim, 0.7, 'stroke-opacity="0.2"'); }
  // blade
  s += S.box(-120, DXT, -20, 20, -1.5, 1.5, 'hi', false);
  // rounded tip
  { const QB = plane(K, (u, v) => [u, v, 1.6]); s += QB.poly(range(-Math.PI / 2, Math.PI / 2, 12).map(a => [DXT + 20 * Math.cos(a), 20 * Math.sin(a)]), fillFor('hi', 0.8), ST('hi', 1.2));
    // hatch between the marks, the marks, their words
    const ML = lit('marks');
    for (let x = DMAX + 4; x < DMIN; x += 9) s += QB.line([[x, -19], [x + 14, 19]], PAL.ground, 1.3, 'stroke-opacity="0.6"');
    for (const [x, lab] of [[DMIN, 'MIN'], [DMAX, 'MAX']]) { s += QB.line([[x, -20], [x, 20]], ML ? PAL.lit : PAL.ground, ML ? 4 : 2.4);
      s += faceText(K, (u, v) => [u, v, 1.7], x, -38, 16, lab, { fill: ML ? PAL.lit : PAL.line }); }
    // the oil film from the tip back to the level, with grit in old oil
    const lv = clamp(o.dipLvl === undefined ? 0.8 : o.dipLvl), xl = lv < 0.5 ? lerp(DXT, DMIN, lv / 0.5) : lerp(DMIN, DMAX, (lv - 0.5) / 0.5);
    if (o.film !== 0 && xl < DXT - 2) { const col = oilCol(o.old || 0);
      s += QB.poly([[xl, -20.4]].concat(range(0, 1, 10).map(k => [lerp(xl, xl - 6, Math.sin(Math.PI * k)), lerp(-20.4, 20.4, k)]).slice(1), [[DXT, 20.4]], range(Math.PI / 2, -Math.PI / 2, 12).map(a => [DXT + 20.4 * Math.cos(a), 20.4 * Math.sin(a)])), col, `fill-opacity="0.82" stroke="${lit('film') ? PAL.lit : mix(col, PAL.line, 0.3)}" stroke-width="${lit('film') ? 3 : 1.4}" vector-effect="non-scaling-stroke"`);
      if (o.grit) for (let k = 0; k < 18; k++) { const x = lerp(xl + 4, DXT - 4, (k * 0.618) % 1), y = lerp(-17, 17, (k * 0.382) % 1); s += QB.dotAt(x, y, 1.3 + (k % 3) * 0.5, mix(PAL.line, PAL.dim, 0.5), 'opacity="0.9"'); } } }
  // the handle end disappears into a fade on the left
  return s;
}
const KP = { min: [DMIN, -20, 2], max: [DMAX, -20, 2], film: [280, 0, 2], tip: [DXT, 0, 2] };

// ==== M: a crank journal in its bearing, end on ====================================================================
// The journal (r 100) turns in a bearing shell (r 104..116) in the con-rod's big end (r 116..170), seen along the
// crank (x toward the viewer). The film between them is drawn about 30 times too thick, thinnest at the bottom.
const CAM_M = camera(-76, 12), KM = kit(CAM_M);
function viewM(t, o = {}) {
  const K = KM, lit = k => !!(o.lit && o.lit[k]), th = (o.th || 0) * deg;
  const P = (y, z, x = 0) => K.P([x, y, z]), poly = (pts2, fill, st = '', x = 0) => `<polygon points="${pts2.map(([y, z]) => pt(P(y, z, x))).join(' ')}" fill="${fill}" ${st}/>`;
  const circ2 = (cy, cz, r, n = 90) => range(0, 2 * Math.PI, n).slice(0, n).map(a => [cy + r * Math.cos(a), cz + r * Math.sin(a)]);
  const ringPath = (A, B, x = 0) => `M${A.map(([y, z]) => pt(P(y, z, x))).join('L')}Z M${B.map(([y, z]) => pt(P(y, z, x))).join('L')}Z`;
  let s = '';
  // big end with its cap and bolts, depth drawn as a back copy
  const D = 60;
  const rodOut = [[-60, 420], [60, 420], [80, 160], [175, 70], [175, -70], [150, -150], [-150, -150], [-175, -70], [-175, 70], [-80, 160]];
  s += poly(rodOut, fillFor('lo', 0.4), ST('lo', 1.2), D);
  // side faces between back and front outlines
  s += `<polygon points="${hull(rodOut.map(([y, z]) => P(y, z, D)).concat(rodOut.map(([y, z]) => P(y, z, 0)))).map(pt).join(' ')}" fill="${fillFor('mid', 0.35)}" ${ST('mid', 1.2)}/>`;
  s += `<path d="${ringPath(rodOut, circ2(0, 0, 116))}" fill-rule="evenodd" fill="${fillFor('mid', 0.75)}" ${ST('hi', 1.4)}/>`;
  // cap split line and bolts
  s += `<polyline points="${[[-175, -20], [-116, -20]].map(([y, z]) => pt(P(y, z))).join(' ')}" ${ST('hi', 1.2)} fill="none"/><polyline points="${[[116, -20], [175, -20]].map(([y, z]) => pt(P(y, z))).join(' ')}" ${ST('hi', 1.2)} fill="none"/>`;
  for (const y of [-145, 145]) s += `<circle cx="${f(P(y, -90)[0])}" cy="${f(P(y, -90)[1])}" r="13" fill="${fillFor('hi', 0.8)}" ${ST('hi', 1.2)}/>`;
  // bearing shell
  s += `<path d="${ringPath(circ2(0, 0, 116), circ2(0, 0, 106))}" fill-rule="evenodd" fill="${lit('shell') ? PAL.lit : mix(PAL.ground, PAL.lit, 0.35)}" ${lit('shell') ? LITS : ST('hi', 1.2)}/>`;
  // oil film: the gap between the shell (r 106) and the journal (r 100, pushed down by 4.5): thin at the bottom
  const old = clamp(o.old || 0), col = oilCol(old), FL = lit('film');
  s += `<path d="${ringPath(circ2(0, 0, 106), circ2(0, -4.5, 100))}" fill-rule="evenodd" fill="${FL ? mix(PAL.lit, '#ffffff', 0.15) : col}" ${FL ? LITS : ''}/>`;
  // oil swept round by the turning journal
  s += `<polyline points="${circ2(0, -2.2, 103).concat([circ2(0, -2.2, 103)[0]]).map(([y, z]) => pt(P(y, z))).join(' ')}" fill="none" stroke="#fff3d6" stroke-opacity="${f(0.7)}" stroke-width="2" stroke-dasharray="6 14" stroke-dashoffset="${f(t * 60)}" vector-effect="non-scaling-stroke"/>`;
  // dirt in the oil: bits of metal and soot riding round in the film
  const dirt = clamp(o.dirt || 0);
  if (dirt > 0.01) for (let k = 0; k < 16; k++) { const a = -t * 0.9 + k * 0.393, r = 103 + 2 * Math.sin(k * 3.1); const p = P(r * Math.cos(a), -2.2 + r * Math.sin(a)); s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(2.2 + (k % 3) * 0.8)}" fill="${k % 3 ? mix(PAL.line, PAL.dim, 0.4) : '#000000'}" opacity="${f(dirt)}"/>`; }
  // the journal: shaded disc, turning, with an oil hole
  const JL = lit('journal');
  s += `<path d="M${circ2(0, -4.5, 100).map(([y, z]) => pt(P(y, z))).join('L')}Z" fill="${JL ? PAL.lit : fillFor('hi', 0.85)}" ${JL ? LITS : ST('hi', 1.4)}/>`;
  for (let k = 0; k < 3; k++) { const a = th + k * 2.094; s += `<polyline points="${[[30 * Math.cos(a), -4.5 + 30 * Math.sin(a)], [86 * Math.cos(a), -4.5 + 86 * Math.sin(a)]].map(([y, z]) => pt(P(y, z))).join(' ')}" fill="none" ${ST('mid', 1.2, 0.6)}/>`; }
  { const a = th + 1.0, c = P(70 * Math.cos(a), -4.5 + 70 * Math.sin(a)); s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="7" fill="${col}" ${ST('hi', 1)}/>`; }
  s += `<circle cx="${f(P(0, -4.5)[0])}" cy="${f(P(0, -4.5)[1])}" r="20" fill="${fillFor('mid', 0.6)}" ${ST('hi', 1.2)}/>`;
  // turning arrow
  return s;
}
const MP = { film: [0, 0, -103], shell: [0, 80, 80], journal: [0, 0, 40], rod: [0, 0, 300] };

// ==== D: driver's view with the oil-pressure light ==================================================================
function viewD(t, o = {}) {
  const K = Pd.KD; let s = Pd.viewD(t, Object.assign({}, o, { light: 0 }));
  // cover the brake symbol, then draw the oil can in its place
  const QB = plane(K, (u, v) => [u, 199.3, v]), on = clamp(o.oilLight || 0), wc = on > 0.5 ? PAL.lit : mix(PAL.ground, PAL.line, 0.25);
  s += QB.poly(QB.rect(-30, 30, 128, 174), mix(PAL.ground, '#000000', 0.22), '');
  if (on > 0.01) { const c = K.P([0, 199, 150]); s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="44" fill="${PAL.lit}" fill-opacity="${f(0.3 * on)}"/>`; }
  s += QB.poly([[-22, 143], [6, 143], [6, 155], [-8, 155], [-12, 159], [-22, 155]], on > 0.5 ? wc : 'none', `stroke="${wc}" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linejoin="round"`);
  s += QB.line([[6, 151], [20, 158]], wc, 2.4) + QB.line([[-12, 159], [-12, 164], [-6, 164]], wc, 2.4) + QB.dotAt(22, 152, 2, wc);
  return s;
}

// ==== E: the engine half-section ====================================================================================
const viewE = (t, o = {}) => En.viewA(o.th || 0, o);

const api = { viewU, viewF, viewT, viewJ, viewK, viewM, viewD, viewE, viewW: Pd.viewW,
  KU, KF, KT, KJ, KK, KM, KD: Pd.KD, KE: En.KA, KW: Pd.KW, UP, FP, TP, JP, KP, MP, DP: Pd.DP, WP: Pd.WP, oilCol };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Oil = api;
})(typeof window !== 'undefined' ? window : globalThis);
