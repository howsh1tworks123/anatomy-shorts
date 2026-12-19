// Why won't my car start? Blueprint drawings, millimetres, z up. Browser (window.Start) or Node.
// Truth model: Toyota Camry XV20 (1997-2001), 2.2 L 5S-FE inline-4, engine sideways, turned key.
//  B  the 12 V battery (group 24/35 size, 260 x 175 x 225): case cut open to show six cells, each a stack of
//     positive and negative lead plates in separators, straps and intercell connectors over the partitions, the
//     electrolyte, the lid with vent caps, posts with cable clamps, hold-down bar and tray. Options: sulphate
//     crystals on the plates, corrosion crust on the positive post, current flow, and a multimeter on the posts.
//  S  the starter cut in half along its axis: nose housing, yoke with permanent magnets, armature with windings,
//     commutator and four carbon brushes on springs, end cap; on top the solenoid (pull-in and hold-in coils,
//     plunger, return spring, contact disc, B and M studs, S terminal); shift fork, overrunning clutch and pinion;
//     a segment of the flywheel ring gear. The solenoid pull slides the pinion into the ring gear and closes the
//     contacts; the armature spins on the current.
(function (root) {
const Pl = root.Plane || require('../plane-brakes/plane.js');
const Pr = root.Press || require('../hydraulic-press/press.js');
const Ev = root.Everyday || require('../everyday-hydraulics/everyday.js');
const { kit, camera, ST, PAL, mix, range, lerp, clamp, f, deg, fillFor, norm, cross, add, scl, sub, hull, dot, lam } = Pl.lib;
const { solids, section } = Pr, { plane } = Ev;
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const LITS = `stroke="${PAL.ground}" stroke-width="1.3" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
const pt = p => f(p[0]) + ',' + f(p[1]);
const DARK = mix(PAL.ground, '#000000', 0.35), COPPER = mix(PAL.lit, PAL.line, 0.15);
const txt = (q, size, s, { fill = PAL.line, anchor = 'middle', w = 700, op = 1 } = {}) =>
  `<text x="${f(q[0])}" y="${f(q[1])}" font-family="Barlow Condensed" font-weight="${w}" font-size="${f(size)}" text-anchor="${anchor}" fill="${fill}" fill-opacity="${f(op)}">${s}</text>`;
function faceText(K, M, u, v, size, s, { fill = PAL.ground, anchor = 'middle', w = 800, op = 1 } = {}) {
  const o = K.P(M(u, v)), a = K.P(M(u + 1, v)), b = K.P(M(u, v + 1));
  return `<text transform="matrix(${f(a[0] - o[0])} ${f(a[1] - o[1])} ${f(o[0] - b[0])} ${f(o[1] - b[1])} ${f(o[0])} ${f(o[1])})" font-family="Barlow Condensed" font-weight="${w}" font-size="${size}" text-anchor="${anchor}" fill="${fill}" fill-opacity="${op}">${s}</text>`; }
const frame = ax => { const a = norm(ax), t1 = norm(Math.abs(a[2]) < 0.9 ? cross(a, [0, 0, 1]) : cross(a, [1, 0, 0])), t2 = cross(a, t1); return [a, t1, t2]; };
const ringAt = (c, ax, r, n = 48) => { const [, t1, t2] = frame(ax); return range(0, 2 * Math.PI, n).slice(0, n).map(a => add(c, add(scl(t1, r * Math.cos(a)), scl(t2, r * Math.sin(a))))); };
const dotAt = (K, p, r, fill, st = '') => { const q = K.P(p); return `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(r)}" fill="${fill}" ${st}/>`; };
// a smooth cable through 3D points (Catmull-Rom), drawn as a dark core with a light outline
const spline = (P, n = 10) => { const out = []; for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
  for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } }
  out.push(P[P.length - 1]); return out; };
function cable(K, P, w, col, { edge = PAL.line, op = 1, flow = 0, t = 0, speed = 80, fcol = PAL.lit } = {}) {
  const S = spline(P).map(p => K.P(p)), ps = S.map(pt).join(' ');
  let s = `<polyline points="${ps}" fill="none" stroke="${edge}" stroke-opacity="${f(op)}" stroke-width="${f(w + 3)}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<polyline points="${ps}" fill="none" stroke="${col}" stroke-opacity="${f(op)}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<polyline points="${ps}" fill="none" stroke="${PAL.line}" stroke-opacity="${f(0.25 * op)}" stroke-width="${f(w * 0.25)}" stroke-linecap="round" transform="translate(${f(-w * 0.18)} ${f(-w * 0.18)})"/>`;
  if (flow > 0.01) s += `<polyline points="${ps}" fill="none" stroke="${fcol}" stroke-opacity="${f(flow)}" stroke-width="${f(Math.max(2.5, w * 0.45))}" stroke-dasharray="6 16" stroke-dashoffset="${f(-t * speed)}" stroke-linecap="round"/>`;
  return s; }
// gear outline in a plane: teeth between rr (root) and rt (tip)
const gearProf = (rr, rt, n, a0 = 0, from = null, to = null) => { const P = []; const step = 2 * Math.PI / n;
  for (let i = 0; i < n; i++) { const a = a0 + i * step; if (from !== null && (a < from - step || a > to)) continue;
    for (const [da, r] of [[0, rr], [0.18, rr], [0.32, rt], [0.68, rt], [0.82, rr]]) P.push([r * Math.cos(a + da * step), r * Math.sin(a + da * step)]); }
  return P; };

// ==== B: the battery =================================================================================================
// Case x 0..260, y 0..175, z 0..225 (lid from z 195). Front wall (y 0..5) and the front of the lid are cut away.
// Six cells along x, 41.7 mm each inside 4 mm walls and 2.5 mm partitions. Plates stand across x, 13 per cell
// (6 positive, 7 negative), in separators. Positive post at x 34, negative at x 226, both at y 135.
const CAM_B = camera(-32, 26), KB = kit(CAM_B);
const BW = 4, PART = 2.5, CELL = (260 - 2 * BW - 5 * PART) / 6, LIDZ = 195, POS = [34, 135, 225], NEG = [226, 135, 225];
const cellX = i => BW + i * (CELL + PART);
const BP = { pos: [34, 135, 252], neg: [226, 135, 252], lid: [130, 150, 225], case: [130, 0, 100], plates: [cellX(2) + CELL / 2, 20, 110],
  cell: i => [cellX(i) + CELL / 2, 20, 150], strap: [cellX(1) + CELL, 120, 178], acid: [cellX(3) + CELL / 2, 20, 182], crust: [34, 120, 238],
  meter: [-150, -60, 120], lcd: [-150, -60, 150], tray: [130, 0, -10], hold: [130, 175, 236] };
function viewB(t, o = {}) {
  const K = KB, C = CAM_B, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const cut = clamp(o.cut === undefined ? 1 : o.cut), cells = o.cells || 0, sulf = clamp(o.sulf || 0), flow = clamp(o.flow || 0);
  let s = '';
  // engine-bay tray under the battery: a pressed steel shelf with a lip and two bolts
  s += S.box(-30, 290, -30, 205, -14, 0, 'lo', lit('tray'));
  for (const p of [[-15, -15], [275, -15]]) s += S.tube([p[0], p[1], 0], [p[0], p[1], 6], 7, 'mid', false, { n: 6 });
  // case: back wall, far end wall, bottom (the parts that stay when the front is cut)
  const CL = lit('case');
  s += S.box(0, 260, 175 - BW, 175, 0, LIDZ, 'mid', CL);
  s += S.box(0, 260, 0, 175, 0, 6, 'mid', CL);
  s += S.box(260 - BW, 260, 0, 175, 0, LIDZ, 'mid', CL);
  // cells from the far end (x high) to the near end, so nearer parts cover farther ones
  const cellParts = [];
  for (let i = 5; i >= 0; i--) {
    const x0 = cellX(i), x1 = x0 + CELL, on = clamp(cells - i), litCell = on > 0.5 || lit('cell' + i);
    let c = '';
    // electrolyte behind the plates: dark acid with a pale surface at z 182
    const QA = plane(K, (u, v) => [u, 175 - BW - 0.5, v]);
    c += QA.poly(QA.rect(x0, x1, 6, 182), mix(PAL.ground, PAL.dim, 0.10), '');
    // the plates: 13 thin slabs, alternate positive (darker) and negative; separators as pale sheets between
    const n = 13, pitch = (CELL - 4) / n;
    for (let k = n - 1; k >= 0; k--) {
      const px = x0 + 2 + k * pitch, posP = k % 2 === 1, th = posP ? 1.9 : 1.5, tone = posP ? 'lo' : 'mid';
      const L = litCell || lit(posP ? 'posPlates' : 'negPlates') || lit('plates');
      c += S.box(px, px + th, 18, 162, 22, 166, tone, L, { sw: 0.7 });
      // grid lines on the visible end face of each plate (the cast lead grid), faint
      if (!L) { const Qp = plane(K, (u, v) => [px, u, v]); for (let v = 40; v < 166; v += 24) c += Qp.line([[18, v], [162, v]], PAL.line, 0.5, 'stroke-opacity="0.18"'); }
      // white sulphate crystals on the plate's front edge
      if (sulf > 0.01) for (let j = 0; j < 7; j++) { const z = 30 + ((k * 37 + j * 53) % 130), y = 18; if ((k + j) % 3 === 0) c += dotAt(K, [px + th / 2, y - 0.5, z], 1.2 + 1.4 * sulf, PAL.line, `fill-opacity="${f(0.85 * sulf)}"`); }
      { const Qe = plane(K, (u, v) => [u, 17.8, v]); c += Qe.poly(Qe.rect(px, px + th, 22, 166), L ? PAL.lit : posP ? mix(PAL.ground, '#000000', 0.5) : mix(PAL.line, PAL.ground, 0.3), ''); }
      if (k > 0) { c += S.box(px - 0.4, px, 14, 166, 16, 170, 'deep', false, { sw: 0.4 }); const Qs = plane(K, (u, v) => [u, 13.8, v]); c += Qs.poly(Qs.rect(px - 0.4, px, 16, 170), mix(PAL.ground, PAL.dim, 0.35), ''); }   // separator envelope
      // plate lugs up to the straps: positive lugs at the back (y 130), negative at the front (y 40)
      const ly = posP ? 128 : 38; c += S.box(px, px + th, ly, ly + 12, 166, 176, tone, L, { sw: 0.6 });
    }
    // straps (cast bars) joining the lugs of each polarity
    const SL = litCell || lit('strap');
    c += S.box(x0 + 1, x1 - 1, 126, 142, 176, 184, 'hi', SL, { sw: 0.9 }) + S.box(x0 + 1, x1 - 1, 36, 52, 176, 184, 'hi', SL, { sw: 0.9 });
    // the electrolyte surface line across the front of the cell
    const QF = plane(K, (u, v) => [u, 14, v]);
    c += QF.line([[x0 + 1, 182], [x1 - 1, 182]], PAL.dim, 1.2, 'stroke-opacity="0.7"');
    // the partition on the near side of this cell (none before cell 0: that is the case end wall, drawn last)
    if (i > 0) { c += S.box(x0 - PART, x0, 110, 175 - BW, 6, LIDZ, 'mid', CL, { sw: 0.8 }); const Qp = plane(K, (u, v) => [u, 110, v]); c += Qp.cut(Qp.rect(x0 - PART, x0, 6, LIDZ)); }
    cellParts.push(c);
  }
  s += cellParts.join('');
  // intercell connectors through the partitions: positive strap of one cell to the negative strap of the next
  for (let i = 0; i < 5; i++) { const xa = cellX(i) + CELL - 6, xb = cellX(i + 1) + 6, y = i % 2 ? 44 : 134;
    s += S.box(xa, xb, y - 6, y + 6, 180, 192, 'hi', lit('strap') || cells > i + 1.5, { sw: 0.9 }); }
  // current flow: through the straps and connectors, cell to cell, toward the positive post
  if (flow > 0.01) { const P = [NEG.slice(0, 2).concat([190])]; for (let i = 5; i >= 0; i--) { const xc = cellX(i) + CELL / 2, y1 = i % 2 ? 134 : 44, y0 = i % 2 ? 44 : 134; P.push([xc, y0, 188], [xc, y1, 188]); }
    P.push([34, 135, 190]); s += S.flow(P, PAL.lit, t, 3, flow, 70); }
  // the near end wall, as a cut section where it would hide the cells (cut away above the plates' front)
  s += S.box(0, BW, 0, 175, 0, LIDZ, 'mid', CL);
  // lid: the back strip stays (y 100..175), the front is cut; a cut face shows the lid's double wall
  const LL = lit('lid');
  s += S.box(0, 260, 100, 175, LIDZ, 225, 'mid', LL);
  { const Qc = plane(K, (u, v) => [u, 100, v]); s += Qc.cut(Qc.rect(0, 260, LIDZ, 225)); }
  // vent caps / vent strip on the lid, one per cell, and the moulded handle recesses
  for (let i = 0; i < 6; i++) { const xc = cellX(i) + CELL / 2; if (Math.abs(xc - POS[0]) < 25 || Math.abs(xc - NEG[0]) < 25) continue;
    s += S.tube([xc, 112, 225], [xc, 112, 229], 9, 'hi', LL, { n: 20 }); s += K.line(ringAt([xc, 112, 229.3], [0, 0, 1], 5, 16), ST('lo', 0.8)); }
  { const Qt = plane(K, (u, v) => [u, v, 225.2]); s += Qt.line([[60, 165], [200, 165]], PAL.line, 1, 'stroke-opacity="0.4"'); }
  // posts: lead cones, then the cable clamps (positive red-accent cover, negative plain)
  const post = (p, L) => S.tube(p, add(p, [0, 0, 18]), 9.5, 'hi', L, { n: 24 }) + K.poly(ringAt(add(p, [0, 0, 18.1]), [0, 0, 1], 8, 24), fillFor('hi', 1), ST('hi', 1));
  s += post(POS, lit('pos')) + post(NEG, lit('neg'));
  // corrosion crust: a lumpy pale growth around the positive post
  const crust = clamp(o.crust || 0);
  if (crust > 0.01) for (let k = 0; k < 26; k++) { const a = k * 2.4, r = 12 + (k % 5) * 3.2, z = 225 + (k % 7) * 2.4; s += dotAt(K, [POS[0] + r * Math.cos(a), POS[1] + r * Math.sin(a), z], 2.5 + (k % 3) * 1.6, mix(PAL.line, PAL.dim, (k % 4) / 4), `fill-opacity="${f(0.9 * crust)}" ${ST('lo', 0.6)}`); }
  // clamps and battery cables
  const cl = clamp(o.clamps === undefined ? 1 : o.clamps);
  if (cl > 0.01) { let q = '';
    for (const [p, dir, L, col] of [[POS, -1, lit('posCable'), PAL.lit], [NEG, 1, lit('negCable'), mix(PAL.ground, PAL.line, 0.18)]]) {
      q += S.tube(add(p, [0, 0, 5]), add(p, [0, 0, 16]), 14, 'mid', L, { n: 24 });
      q += S.box(p[0] - 6, p[0] + 6, p[1] - 30, p[1] - 12, p[2] + 6, p[2] + 15, 'mid', L);
      q += S.tube(add(p, [0, -22, 11]), add(p, [0, -22, 26]), 4, 'hi', false, { n: 6 });   // clamp bolt
      q += cable(K, [add(p, [0, -16, 12]), add(p, [0, -60, 30]), add(p, [dir * 30, -140, 60]), add(p, [dir * 60, -230, 70])], 14, col, { flow: flow * 0.9, t, speed: 70 });
    }
    s += `<g opacity="${f(cl)}">${q}</g>`; }
  // hold-down bar across the top at the back, with J-bolts down to the tray
  s += S.box(-20, 280, 160, 182, 226, 234, 'hi', lit('hold'));
  for (const x of [-12, 272]) s += S.tube([x, 171, 234], [x, 171, 0], 3, 'hi', lit('hold'), { n: 8 });
  // closed version: front wall and full lid fade in over the cutaway
  if (cut < 0.999) { let q = S.box(0, 260, 0, 6, 0, LIDZ, 'mid', CL) + S.box(0, 260, 0, 100, LIDZ, 225, 'mid', LL);
    const QF = plane(K, (u, v) => [u, -0.3, v]);
    q += QF.poly(QF.rect(30, 230, 70, 150), mix(PAL.ground, PAL.line, 0.08), ST('lo', 1)) + faceText(K, (u, v) => [u, -0.6, v], 130, 120, 30, '12 V', { fill: PAL.line, w: 800 });
    q += faceText(K, (u, v) => [u, -0.6, v], 130, 88, 16, '550 CCA  ·  60 Ah', { fill: PAL.line, w: 600, op: 0.8 });
    const Qt = plane(K, (u, v) => [u, v, 225.3]); q += faceText(K, (u, v) => [u, v, 225.3], POS[0] + 26, 108, 22, '+', { fill: PAL.lit }) + faceText(K, (u, v) => [u, v, 225.3], NEG[0] - 26, 108, 24, '−', { fill: PAL.line });
    s += `<g opacity="${f(1 - cut)}">${q}</g>`;
    if (crust > 0.01 && cut < 0.5) for (let k = 0; k < 26; k++) { const a = k * 2.4, r = 12 + (k % 5) * 3.2, z = 225 + (k % 7) * 2.4; s += dotAt(K, [POS[0] + r * Math.cos(a), POS[1] + r * Math.sin(a), z], 2.5 + (k % 3) * 1.6, mix(PAL.line, PAL.dim, (k % 4) / 4), `fill-opacity="${f(0.9 * crust * (1 - cut))}" ${ST('lo', 0.6)}`); } }
  // multimeter standing in front of the battery, probes on the posts
  const me = clamp(o.meter || 0);
  if (me > 0.01) s += `<g opacity="${f(me)}">${meter(K, S, t, o)}</g>`;
  return s;
}
// a hand-held multimeter: body with a rubber holster, LCD, rotary dial with ticks, three jacks; leads to the posts
function meter(K, S, t, o) {
  const x0 = -205, x1 = -95, y0 = -70, y1 = -40, z0 = 0, z1 = 190, ML = !!(o.lit && o.lit.meter);
  let s = S.box(x0, x1, y0, y1, z0, z1, 'mid', ML);                                     // holster
  s += S.box(x0 + 7, x1 - 7, y0 - 2, y0, z0 + 7, z1 - 7, 'lo', false);               // face plate
  const QF = plane(K, (u, v) => [u, y0 - 2.2, v]);
  // LCD with the reading
  s += QF.poly(QF.rect(x0 + 16, x1 - 16, 132, 176), mix(PAL.dim, PAL.line, 0.55), ST('hi', 1.2));
  s += faceText(K, (u, v) => [u, y0 - 2.6, v], (x0 + x1) / 2 + 4, 143, 30, o.volts || '12.60', { fill: PAL.ground, w: 700 });
  s += faceText(K, (u, v) => [u, y0 - 2.6, v], x1 - 20, 168, 9, 'DC V', { fill: PAL.ground, w: 700, anchor: 'end' });
  // dial: a ring of ticks, the knob with its pointer on DC volts (20 V range)
  const dc = [(x0 + x1) / 2, 90];
  for (let k = 0; k < 16; k++) { const a = (90 + k * 22.5) * deg, r0 = 30, r1 = k % 4 ? 34 : 37; s += QF.line([[dc[0] + r0 * Math.cos(a), dc[1] + r0 * Math.sin(a)], [dc[0] + r1 * Math.cos(a), dc[1] + r1 * Math.sin(a)]], PAL.line, 1, 'stroke-opacity="0.7"'); }
  s += S.tube([dc[0], y0 - 2, dc[1]], [dc[0], y0 - 10, dc[1]], 22, 'hi', false, { n: 28 });
  { const a = 135 * deg; s += plane(K, (u, v) => [u, y0 - 10.3, v]).line([[dc[0], dc[1]], [dc[0] + 18 * Math.cos(a), dc[1] + 18 * Math.sin(a)]], PAL.ground, 3); }
  s += faceText(K, (u, v) => [u, y0 - 2.6, v], dc[0] - 30, dc[1] + 30, 9, 'V⎓', { fill: PAL.line, w: 700 });
  // jacks: COM (black) and V (red)
  const jack = (u, col) => S.tube([u, y0 - 2, 30], [u, y0 - 6, 30], 6, 'hi', false, { n: 16 }) + dotAt(K, [u, y0 - 6.2, 30], 3, col);
  s += jack(x0 + 30, DARK) + jack(x1 - 30, PAL.lit);
  // leads: from the jacks, down, round and up to the probe tips on the posts
  const probe = (from, to, col) => { const tip = add(to, [0, -2, 1]), back = add(tip, [-14, -55, 38]);
    return cable(K, [from, add(from, [0, -16, -14]), [from[0] + 40, -105, 3], [back[0], -100, 5], [back[0] - 4, back[1] - 14, back[2] - 70], back], 5, col) +
      S.tube(back, add(tip, [-3, -12, 8]), 7, 'mid', false, { n: 14 }) + S.tube(add(tip, [-3, -12, 8]), tip, 2, 'hi', false, { n: 8 }); };
  s += probe([x1 - 30, y0 - 6, 30], add(POS, [0, 0, 18]), PAL.lit) + probe([x0 + 30, y0 - 6, 30], add(NEG, [0, 0, 18]), DARK);
  return s;
}

// ==== S: the starter, cut in half along its axis =====================================================================
// Axis along x, y = 0 plane is the cut (the back half stays). Nose x -110..-8, yoke x 0..120 (r 46), end cap
// x 120..156. Solenoid above on z = 82: x -56..76, r 33. Pinion and clutch slide forward 14 mm on the pull.
// Ring gear (flywheel) centre at z = -157, in the plane x -112..-96: 140 mm pitch radius, 120 teeth shown in part.
const CAM_S = camera(-30, 22), KS = kit(CAM_S);
const SZ = 82, RING = { c: [-96, 0, -159], rr: 137, rt: 143, n: 132, x0: -98, x1: -82 };
const SP = { pinion: [-82, 0, 22], clutch: [-50, 0, 30], arm: [60, 0, 32], comm: [130, 0, 20], brush: [131, 0, 32], magnet: [60, 0, 40],
  sol: [10, 0, SZ + 34], coil: [5, 0, SZ + 22], plunger: [-35, 0, SZ + 16], contacts: [70, 0, SZ + 24], bstud: [96, 0, SZ + 14], mstud: [96, 0, SZ - 12],
  sterm: [80, -24, SZ + 30], fork: [-40, 0, 52], ring: [-104, 0, -18], spring: [-6, 0, SZ + 14], cap: [140, 0, 46] };
function viewS(t, o = {}) {
  const K = KS, C = CAM_S, S = solids(K, C), Q = section(K, C), lit = k => !!(o.lit && o.lit[k]);
  const pull = clamp(o.pull || 0), ang = o.spin || 0, wear = clamp(o.wear || 0), flow = clamp(o.flow || 0), sflow = clamp(o.sflow || 0);
  const shift = -14 * sm(pull), plg = 18 * sm(pull);
  let s = '';
  // back halves of the housings
  const HL = lit('housing');
  s += S.half([-126, 0, 0], [-60, 0, 0], 36, 'lo', { lit: lit('nose'), cap: false }) + S.half([-60, 0, 0], [-8, 0, 0], 46, 'lo', { lit: lit('nose'), cap: false });
  s += S.half([0, 0, 0], [120, 0, 0], 46, 'lo', { lit: HL, cap: false }) + S.half([120, 0, 0], [156, 0, 0], 44, 'lo', { lit: lit('cap'), cap: false });
  s += S.half([-56, 0, SZ], [76, 0, SZ], 33, 'lo', { lit: lit('sol'), cap: false });
  // the back magnet (seen through the cut) and the inner face of the yoke
  s += S.half([14, 0, 0], [106, 0, 0], 40, 'deep', { lit: lit('magnet'), cap: false });
  // cut walls (hatched) in the y = 0 plane: nose, yoke, end cap, solenoid can
  for (const sg of [1, -1]) {
    if (sg > 0) s += Q.cut([[-126, 32], [-60, 32], [-60, 42], [-8, 42], [-8, 50], [0, 50], [0, 46], [-60, 46], [-60, 36], [-126, 36]]);
    else s += Q.cut([[-126, -32], [-104, -32], [-104, -36], [-126, -36]]) + Q.cut([[-76, -32], [-60, -32], [-60, -42], [-8, -42], [-8, -50], [0, -50], [0, -46], [-60, -46], [-60, -36], [-76, -36]]);   // window under the pinion for the ring gear
    s += Q.cutR(0, 120, sg > 0 ? 41 : -46, sg > 0 ? 46 : -41);
    s += Q.cutR(14, 106, sg > 0 ? 33 : -41, sg > 0 ? 41 : -33);                     // permanent magnets
    s += Q.cutR(120, 156, sg > 0 ? 39 : -44, sg > 0 ? 44 : -39);
  }
  s += Q.cutR(150, 156, -39, 39);                                                       // end cap wall
  s += Q.cutR(-126, -118, -32, 32);                                                     // nose bearing boss
  // mounting flange with two bolt ears where the nose meets the bell housing
  s += S.ext([[0, 62], [44, 62], [70, 0], [44, -62], [0, -62]], ([u, v], w) => [w, u, v], -12, -6, 'mid', false) + Q.cutR(-12, -6, -62, 62);
  for (const zz of [50, -50]) s += S.tube([-12, 40, zz], [-15, 40, zz], 8, 'hi', false, { n: 6 });
  // ring gear segment on the flywheel: only the top arc, teeth outward
  { const RL = lit('ring'), a0 = (ang * 0.13) * deg, from = 62 * deg, to = 118 * deg;
    const outer = gearProf(RING.rr, RING.rt, RING.n, a0, from, to).filter(p => Math.atan2(p[1], p[0]) >= from - 0.02 && Math.atan2(p[1], p[0]) <= to + 0.02);
    const inner = range(to, from, 20).map(a => [118 * Math.cos(a), 118 * Math.sin(a)]);
    s += S.ext(outer.concat(inner), ([u, v], w) => [w, RING.c[1] + u, RING.c[2] + v], RING.x0, RING.x1, 'mid', RL); }

  // solenoid can walls and its rear cover
  s += Q.cutR(-56, 76, SZ + 29, SZ + 33) + Q.cutR(-56, 76, SZ - 33, SZ - 29) + Q.cutR(52, 58, SZ - 29, SZ + 29) + Q.cutR(76, 86, SZ - 33, SZ + 33);
  // solenoid windings: pull-in and hold-in coils round the plunger tube (copper, hatched dark in section)
  const CO = lit('coil') || sflow > 0.5;
  for (const sg of [1, -1]) { const z0 = SZ + sg * 13, z1 = SZ + sg * 28;
    s += Q.poly(Q.rect(-30, 50, Math.min(z0, z1), Math.max(z0, z1)), CO ? PAL.lit : COPPER, ST(CO ? 'lit' : 'mid', 1.1));
    for (let x = -26; x < 50; x += 5) s += Q.poly([[x, z0], [x + 2.5, z0], [x + 2.5, z1], [x, z1]].map(([a, b]) => [a, Math.min(b, 999)]), 'none', `stroke="${PAL.ground}" stroke-opacity="0.35" stroke-width="0.6" vector-effect="non-scaling-stroke"`);
    // line between the two windings (pull-in inside, hold-in outside)
    s += Q.poly([[-30, SZ + sg * 20], [50, SZ + sg * 20]], 'none', `stroke="${PAL.ground}" stroke-width="1.2" vector-effect="non-scaling-stroke"`); }
  s += Q.cutR(-30, 50, SZ + 11, SZ + 13) + Q.cutR(-30, 50, SZ - 13, SZ - 11);         // brass tube
  s += Q.cutR(44, 52, SZ - 11, SZ + 11);                                               // fixed core (stop)
  // plunger: slides back toward the core; return spring in front of the core
  const PLL = lit('plunger'), px0 = -68 + plg, px1 = -22 + plg;
  s += S.tube([px0, 0, SZ], [px1, 0, SZ], 10.5, 'hi', PLL, { n: 28 });
  { const sp = K.coil([px1 + 1, 0, SZ], [43, 0, SZ], 7, 6, lit('spring') ? 'lit' : 'mid'); s += sp.back + sp.front; }
  // push rod through the core to the contact disc; the disc closes on the two stud heads when the plunger is in
  const disc = 60 + plg * 0.6, CL = lit('contacts');
  s += S.tube([44, 0, SZ], [disc, 0, SZ], 3.5, 'hi', false, { n: 12 });
  s += S.tube([disc, 0, SZ], [disc + 4, 0, SZ], 22, 'hi', CL, { n: 32 });
  // stud heads inside the cover, studs out through it (B: battery cable, M: to the motor)
  for (const [z, L] of [[SZ + 14, lit('bstud')], [SZ - 14, lit('mstud')]]) {
    s += S.tube([71.5, 0, z], [76, 0, z], 7, 'hi', CL || L, { n: 16 }) + S.tube([76, 0, z], [102, 0, z], 5, 'hi', L, { n: 16 });
    s += S.tube([92, 0, z], [96, 0, z], 9, 'mid', L, { n: 6 }); }
  if (o.burnt) for (let k = 0; k < 6; k++) s += dotAt(K, [71.4, -2 + k, SZ + (k % 2 ? 12 : -12) + (k - 3)], 1.6, DARK);
  // spark at the contacts when they just close and the current rushes in
  if (o.arc) { const c = K.P([70, -6, SZ]); s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(10 + 8 * o.arc)}" fill="url(#arcG)" opacity="${f(o.arc)}"/>`; }
  // S terminal (the small wire from the key) on the cover
  s += S.tube([80, -6, SZ + 26], [80, -26, SZ + 26], 3.5, 'hi', lit('sterm'), { n: 12 }) + S.tube([80, -18, SZ + 26], [80, -22, SZ + 26], 6, 'mid', lit('sterm'), { n: 6 });
  // armature: shaft, laminated core with slot lines that turn, windings at both ends, commutator, bearings
  const AL = lit('arm') || flow > 0.5;
  s += S.tube([-124, 0, 0], [152, 0, 0], 6, 'hi', false, { n: 16 });
  s += S.tube([8, 0, 0], [16, 0, 0], 27, 'mid', AL, { n: 32 }) + S.tube([104, 0, 0], [112, 0, 0], 27, 'mid', AL, { n: 32 });
  s += S.tube([16, 0, 0], [104, 0, 0], 30, 'mid', AL, { n: 40 });
  for (let k = 0; k < 12; k++) { const a = (ang + k * 30) * deg, ca = Math.cos(a), sa = Math.sin(a); if (-sa > 0.05) continue;   // front-facing slots only (y < 0)
    s += K.line([[16, 30.3 * sa, 30.3 * ca], [104, 30.3 * sa, 30.3 * ca]], AL ? LITS : ST('lo', 1, 0.6 + 0.4 * Math.abs(sa))); }
  const CML = lit('comm');
  s += S.tube([116, 0, 0], [142, 0, 0], 17, 'hi', CML, { n: 32 });
  for (let k = 0; k < 16; k++) { const a = (ang + k * 22.5) * deg, ca = Math.cos(a), sa = Math.sin(a); if (-sa > 0.05) continue;
    s += K.line([[116, 17.3 * sa, 17.3 * ca], [142, 17.3 * sa, 17.3 * ca]], CML ? LITS : ST('lo', 0.9, 0.8)); }
  // brushes in their holders above and below the commutator, pressed on by springs; wear shortens them
  const BRL = lit('brush'), blen = 14 - 10 * wear;
  for (const sg of [1, -1]) {
    s += Q.cutR(121, 139, sg > 0 ? 17.5 : -(17.5 + blen + 10), sg > 0 ? 17.5 + blen + 10 : -17.5).replace(/url\(#hatch\)/, 'none');
    s += Q.poly(Q.rect(124, 136, sg > 0 ? 17.3 : -(17.3 + blen), sg > 0 ? 17.3 + blen : -17.3), BRL ? PAL.lit : mix(PAL.ground, '#000000', 0.15), ST(BRL ? 'lit' : 'hi', 1.2));
    const z0 = sg * (17.3 + blen), z1 = sg * 38; const sp = K.coil([130, 0, z0], [130, 0, z1], 4, 3.5, 'mid'); s += sp.back + sp.front;
    // braided lead from each brush
    s += K.line([[136, -1, sg * (17.3 + blen * 0.5)], [146, -1, sg * 26], [146, -1, sg * 36]], ST('mid', 1.4, 0.8)); }
  if (flow > 0.01) s += S.flow([[96, 0, SZ - 14], [104, 0, SZ - 30], [112, 0, 48], [146, 0, 36], [136, 0, 24]], PAL.lit, t, 3, flow, 50);
  // copper strap from the M stud down through the yoke to the brushes
  s += K.line([[100, -3, SZ - 14], [108, -3, SZ - 34], [112, -3, 47]], `stroke="${lit('mstud') ? PAL.lit : COPPER}" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"`);
  // overrunning clutch and pinion: slide forward with the pull; pinion teeth turn with the armature when engaged
  const CLL = lit('clutch'), PNL = lit('pinion');
  s += S.tube([-56 + shift, 0, 0], [-28 + shift, 0, 0], 26, 'mid', CLL, { n: 36 }) + S.tube([-62 + shift, 0, 0], [-56 + shift, 0, 0], 20, 'mid', CLL, { n: 28 });
  { const QC = plane(K, (u, v) => [u, -26.2, v]); for (let k = 0; k < 3; k++) s += QC.line([[-52 + shift + k * 9, -6], [-46 + shift + k * 9, 6]], CLL ? PAL.ground : PAL.line, 0.9, 'stroke-opacity="0.45"'); }
  { const pa = (pull > 0.95 ? -ang * 8 : 0) * deg; const prof = gearProf(14.5, 19.5, 9, pa);
    s += S.ext(prof, ([u, v], w) => [w, u, v], -84 + shift, -64 + shift, 'hi', PNL); }
  // shift fork: pivots on a pin; its top is pinned to the plunger front, its forked foot sits in the clutch collar
  { const piv = [-40, 0, 50], top = [px0 - 2, 0, SZ - 2], foot = [-58 + shift, 0, 18], FL = lit('fork');
    const prof = [[top[0] - 4, top[2]], [top[0] + 4, top[2]], [piv[0] + 5, piv[2]], [foot[0] + 4, foot[2]], [foot[0] - 4, foot[2]], [piv[0] - 5, piv[2]]];
    s += S.ext(prof, ([x, z], y) => [x, y, z], -5, 5, 'hi', FL);
    s += S.tube([piv[0], -8, piv[2]], [piv[0], 8, piv[2]], 3.5, 'mid', false, { n: 12 }); }
  // flow from the key: the small S wire into the coil
  if (sflow > 0.01) s += S.flow([[80, -40, SZ + 26], [80, -6, SZ + 26], [40, 0, SZ + 22], [-20, 0, SZ + 22]], PAL.lit, t, 2.5, sflow, 40);
  // battery cable onto the B stud, key wire onto the S terminal
  s += cable(K, [[102, 0, SZ + 14], [130, -10, SZ + 30], [170, -40, SZ + 80], [220, -60, SZ + 110]], 13, mix(PAL.ground, '#000000', 0.25), { flow, t, speed: 60, op: 1 });
  s += cable(K, [[80, -26, SZ + 26], [90, -60, SZ + 60], [110, -90, SZ + 120]], 4, DARK, { flow: sflow, t, speed: 40 });
  return s;
}

const api = { viewB, viewS, KB, KS, BP, SP, txt, faceText, cable, gearProf, ringAt, frame, dotAt, spline, sm };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Start = api;
})(typeof window !== 'undefined' ? window : globalThis);
