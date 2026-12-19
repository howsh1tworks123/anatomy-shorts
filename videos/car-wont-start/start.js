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
  s += S.tube([272, 171, 234], [272, 171, 0], 3, 'hi', lit('hold'), { n: 8 });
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
      if (sulf > 0.01) for (let j = 0; j < 7; j++) { const z = 30 + ((k * 37 + j * 53) % 130), y = 18; if ((k + j) % 3 === 0) c += dotAt(K, [px + th / 2, y - 0.5, z], 1.6 + 2.8 * sulf, PAL.line, `fill-opacity="${f(0.85 * sulf)}"`); }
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
  // hold-down bar across the top at the back, with J-bolts down to the tray (the far bolt was drawn first)
  s += S.box(-20, 280, 160, 182, 226, 234, 'hi', lit('hold'));
  s += S.tube([-12, 171, 234], [-12, 171, 0], 3, 'hi', lit('hold'), { n: 8 });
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
  { const pa = (pull > 0.95 ? -ang : 0) * deg; const prof = gearProf(14.5, 19.5, 9, pa);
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


// ==== A: the alternator, cut in half along its axis, with the belt from the crank pulley =================================
// Axis along x at the origin. Pulley x -46..-22 (6 ribs, r 31), drive-end frame x -14..26 (r 64), stator x 18..56
// (outer r 64, bore r 47), claw-pole rotor x 20..54 (r 46) round the field coil, rear frame x 56..96, slip rings x 72..86,
// brushes and regulator above them, rectifier plate with six diodes at the back, B+ stud. The belt runs in the plane
// x = -34 to the crank pulley (r 72, centre z -300, y 40) and an idler/tensioner (r 30, centre z -150, y -70).
const CAM_A = camera(34, 18), KA = kit(CAM_A);
const AP = { pulley: [-34, 0, 34], belt: [-34, -100, -100], crank: [-34, 40, -300], tens: [-34, -92, -150], stator: [37, 0, 58], rotor: [37, 0, 30],
  coil: [37, 0, 18], rings: [79, 0, 12], brush: [79, 0, 26], reg: [79, 0, 56], diodes: [102, 0, 40], bplus: [118, 0, 34], fan: [-6, 0, 50], frame: [0, 0, 64] };
function viewA(t, o = {}) {
  const K = KA, C = CAM_A, S = solids(K, C), Q = section(K, C), lit = k => !!(o.lit && o.lit[k]);
  const ang = o.spin || 0, flow = clamp(o.flow || 0), field = clamp(o.field || 0);
  let s = '';
  // belt plane: crank pulley, tensioner and the alternator pulley, the ribbed belt wrapped round them
  const QP = plane(K, (u, v) => [-34, u, v]), BX0 = -46, BX1 = -22;
  const crank = { c: [40, -300], r: 72 }, ten = { c: [-70, -150], r: 30 }, alt = { c: [0, 0], r: 31 };
  // crank pulley (part of the engine, drawn first: it is farthest down)
  s += S.tube([BX0 - 10, 40, -300], [BX1 + 4, 40, -300], 74, 'mid', lit('crank'), { n: 48 });
  for (let k = 0; k < 6; k++) { const a = (ang / 2.9 + k * 60) * deg; s += K.line([[BX0 - 10.4, 40 + 58 * Math.cos(a), -300 + 58 * Math.sin(a)], [BX0 - 10.4, 40 + 24 * Math.cos(a), -300 + 24 * Math.sin(a)]], ST('lo', 1.2, 0.7)); }
  s += S.tube([BX0 - 10, 40, -300], [BX0 - 16, 40, -300], 18, 'hi', false, { n: 6 });
  s += S.tube([BX0, -92, -150], [BX1, -92, -150], 30, 'mid', lit('tens'), { n: 32 }) + S.tube([BX1, -92, -150], [BX1 + 4, -92, -150], 10, 'hi', false, { n: 6 });
  // tensioner arm to its spring-loaded pivot on the block
  s += S.ext([[-96, -156], [-88, -144], [-40, -100], [-48, -88]], ([u, v], w) => [w, u, v], BX1 + 6, BX1 + 12, 'mid', lit('tens'));
  // belt: outer tangents between the three pulleys, as a thick dark strap with rib lines along it
  // the belt is the convex hull of the three pulley rims (it wraps all three on the outside)
  const rim = (c, r) => range(0, 2 * Math.PI, 48).slice(0, 48).map(a => [c[0] + (r + 5) * Math.cos(a), c[1] + (r + 5) * Math.sin(a)]);
  const path = hull(rim(alt.c, alt.r).concat(rim(crank.c, crank.r)).concat(rim(ten.c, ten.r)));
  { const BL = lit('belt'), P3 = path.map(([u, v]) => [(BX0 + BX1) / 2 - 12, u, v]), P2 = P3.map(p => K.P(p)).map(pt).join(' ');
    s += `<polygon points="${P2}" fill="none" stroke="${BL ? PAL.lit : PAL.line}" stroke-width="15" stroke-linejoin="round"/><polygon points="${P2}" fill="none" stroke="${BL ? mix(PAL.lit, PAL.ground, 0.3) : mix(PAL.ground, '#000000', 0.3)}" stroke-width="11" stroke-linejoin="round"/>`;
    s += `<polygon points="${P2}" fill="none" stroke="${PAL.line}" stroke-opacity="0.5" stroke-width="2" stroke-dasharray="4 9" stroke-dashoffset="${f(-ang * 0.9)}" stroke-linejoin="round"/>`; }
  // back halves of the frames
  s += S.half([-14, 0, 0], [26, 0, 0], 64, 'lo', { lit: lit('frame'), cap: false }) + S.half([56, 0, 0], [96, 0, 0], 62, 'lo', { lit: lit('frame'), cap: false });
  // mounting ears top and bottom with their bolts
  for (const sg of [1, -1]) { s += S.box(-10, 22, 0, 18, sg * 62, sg * 90, 'mid', false) ; s += S.tube([-14, 9, sg * 80], [26, 9, sg * 80], 7, 'hi', false, { n: 10 }); }
  // the back half of the stator: laminations as rings, windings showing between the frames
  s += S.half([18, 0, 0], [56, 0, 0], 64, 'mid', { lit: lit('stator'), cap: false });
  { const SL = lit('stator'); for (let x = 20; x < 56; x += 3) s += K.line(ringAt([x, 0, 0], [1, 0, 0], 64.3, 48).filter(p => p[1] >= 0), SL ? LITS : ST('lo', 0.6, 0.6)); }
  // cut walls of the frames and the stator core in the y = 0 plane
  for (const sg of [1, -1]) {
    s += Q.cut([[-14, sg * 58], [26, sg * 58], [26, sg * 64], [-14, sg * 64]]) + Q.cutR(-14, -8, sg > 0 ? 14 : -58, sg > 0 ? 58 : -14);
    s += Q.cut([[56, sg * 56], [96, sg * 56], [96, sg * 62], [56, sg * 62]]) + Q.cutR(90, 96, sg > 0 ? 12 : -56, sg > 0 ? 56 : -12);
    // stator core with its slots and the copper windings in them, end turns bulging out both sides
    s += Q.cutR(18, 56, sg > 0 ? 54 : -64, sg > 0 ? 64 : -54);
    const WL = lit('stator') || flow > 0.5;
    s += Q.poly(Q.rect(10, 64, sg > 0 ? 47 : -54, sg > 0 ? 54 : -47), WL ? PAL.lit : COPPER, ST(WL ? 'lit' : 'mid', 1));
    for (let x = 12; x < 64; x += 4) s += Q.poly([[x, sg * 47], [x, sg * 54]], 'none', `stroke="${PAL.ground}" stroke-opacity="0.35" stroke-width="0.7" vector-effect="non-scaling-stroke"`);
  }
  // bearings
  for (const x of [-12, 92]) s += Q.cutR(x - 4, x + 4, 8, 14) + Q.cutR(x - 4, x + 4, -14, -8);
  // shaft, rotor: two claw-pole halves round the field coil, their fingers interleaved, turning
  const RL = lit('rotor');
  s += S.tube([-56, 0, 0], [100, 0, 0], 8, 'hi', false, { n: 16 });
  s += S.tube([20, 0, 0], [24, 0, 0], 44, 'mid', RL, { n: 40 }) + S.tube([50, 0, 0], [54, 0, 0], 44, 'mid', RL, { n: 40 });
  // claw fingers: 12 tapered tabs, alternate from each end; only the front-facing ones are drawn
  for (let k = 0; k < 12; k++) { const a = (ang + k * 30) * deg, ca = Math.cos(a), sa = Math.sin(a); if (sa > 0.25) continue;
    const fromL = k % 2 === 0, x0 = fromL ? 20 : 54, x1 = fromL ? 50 : 24, w0 = 13 * deg, w1 = 5 * deg;
    const P = [[x0, a - w0], [x1, a - w1], [x1, a + w1], [x0, a + w0]].map(([x, b]) => [x, 45 * Math.sin(b), 45 * Math.cos(b)]);
    s += K.poly(P, RL ? PAL.lit : fillFor(fromL ? 'hi' : 'mid', 0.4 + 0.6 * Math.max(0, -sa)), RL ? LITS : ST('mid', 0.9)); }
  // field coil inside the claws: shown in the cut plane, glowing when the regulator feeds it
  const FL2 = lit('coil') || field > 0.5;
  for (const sg of [1, -1]) s += Q.poly(Q.rect(26, 48, sg > 0 ? 18 : -36, sg > 0 ? 36 : -18), FL2 ? PAL.lit : COPPER, ST(FL2 ? 'lit' : 'mid', 1));
  // internal fans on both ends of the rotor
  for (const x of [14, 60]) for (let k = 0; k < 10; k++) { const a = (ang + k * 36) * deg; if (Math.sin(a) > 0.2) continue; s += K.line([[x, 18 * Math.sin(a), 18 * Math.cos(a)], [x, 40 * Math.sin(a + 0.3), 40 * Math.cos(a + 0.3)]], ST('mid', 1.6, 0.8)); }
  // slip rings and the two brushes pressed on them, the regulator above
  const BRL = lit('brush');
  s += S.tube([72, 0, 0], [78, 0, 0], 11, 'hi', lit('rings'), { n: 24 }) + S.tube([80, 0, 0], [86, 0, 0], 11, 'hi', lit('rings'), { n: 24 });
  for (const x of [75, 83]) { s += Q.poly(Q.rect(x - 2.6, x + 2.6, 11, 24), BRL ? PAL.lit : mix(PAL.ground, '#000000', 0.15), ST(BRL ? 'lit' : 'hi', 1.1)); const sp = K.coil([x, 0, 24], [x, 0, 34], 2.2, 3, 'mid'); s += sp.back + sp.front; }
  s += Q.cutR(70, 88, 34, 38);
  s += S.box(66, 92, -2, 22, 40, 56, 'mid', lit('reg')) + faceText(K, (u, v) => [u, -2.4, v], 79, 45, 6, 'IC REG', { fill: PAL.line, w: 600, op: 0.7 });
  // rectifier at the back: a horseshoe plate with six diodes, the B+ stud out through the cover
  const DL = lit('diodes'), rp = range(-150, 150, 30).map(a => [96, 60 * Math.cos(a * deg) * 0, 0]);
  s += S.ext([[-52, 20], [52, 20], [52, 60], [-52, 60]], ([u, v], w) => [w, u * 0.0 + 0, v], 0, 0, 'mid', false).slice(0, 0);
  s += S.box(98, 106, -50, 50, 8, 62, 'mid', DL);
  for (let k = 0; k < 6; k++) { const y = -40 + k * 16; s += S.tube([97, y, 50], [93, y, 50], 5, 'hi', DL, { n: 12 }); }
  s += S.tube([106, 0, 34], [126, 0, 34], 5, 'hi', lit('bplus'), { n: 12 }) + S.tube([114, 0, 34], [118, 0, 34], 9, 'mid', lit('bplus'), { n: 6 });
  // pulley and nut, ribs turning (front of everything)
  { const PL = lit('pulley'); s += S.tube([-22, 0, 0], [-46, 0, 0], 31, 'mid', PL, { n: 40 });
    for (let k = 1; k < 6; k++) s += K.line(ringAt([-22 - 4 * k, 0, 0], [1, 0, 0], 31.3, 40).filter(p => dot(sub(p, [-22 - 4 * k, 0, 0]), C.d) > -4), PL ? LITS : ST('lo', 0.8, 0.7));
    s += S.tube([-46, 0, 0], [-52, 0, 0], 12, 'hi', false, { n: 6 }); }
  // output: current pulses from the stator, smoothed by the diodes, out to the battery
  if (flow > 0.01) s += S.flow([[37, 0, 50], [70, 0, 46], [96, 0, 50], [110, 0, 34], [130, 0, 34]], PAL.lit, t, 3, flow, 50);
  s += cable(K, [[126, 0, 34], [150, -10, 40], [200, -40, 90], [250, -70, 160]], 7, DARK, { flow, t, speed: 50 });
  return s;
}

// ==== P: the fuel tank cut open, with the pump module =================================================================
// Steel tank x -380..380, y -230..230, z 0..230 (saddle hump in the middle underneath for the exhaust and driveline
// tunnel). The pump module drops in through a flange on top at x 120: a bucket with the electric pump inside, the
// strainer sock at the bottom, a float arm for the gauge, the outlet and the wiring plug on the flange.
const CAM_P = camera(-30, 26), KP = kit(CAM_P);
const PP = { tank: [-200, -230, 120], pump: [120, 0, 120], sock: [120, 0, 18], float: [-20, 0, 120], flange: [120, 0, 240], outlet: [150, 0, 262], plug: [96, 0, 262], fuel: [-150, -230, 60] };
function viewP(t, o = {}) {
  const K = KP, C = CAM_P, S = solids(K, C), Q = section(K, C), lit = k => !!(o.lit && o.lit[k]);
  const lvl = o.level === undefined ? 0.45 : clamp(o.level), hum = clamp(o.hum || 0), flow = clamp(o.flow || 0);
  let s = '';
  // tank profile across x (the saddle hump under the middle), extruded along y; the front half is cut away
  const prof = [[-380, 20], [-360, 0], [-80, 0], [-50, 60], [50, 60], [80, 0], [360, 0], [380, 20], [380, 210], [360, 230], [-360, 230], [-380, 210]];
  const TL = lit('tank');
  s += S.ext(prof, ([x, z], y) => [x, y, z], 0, 230, 'lo', TL);                                  // back half
  // fuel: dark liquid filling to the level, sloshing gently; surface line
  const zl = 10 + 200 * lvl, sl = (x) => zl + 3 * Math.sin(t * 2 + x / 120);
  if (lvl > 0.01) { const F = prof.filter(([, z]) => z <= zl).map(([x, z]) => [x, Math.min(z, zl)]);
    const top = range(-370, 370, 30).map(x => [x, sl(x)]), poly = [[-380, 20], [-360, 0], [-80, 0], [-50, 60], [50, 60], [80, 0], [360, 0], [380, 20], [380, Math.max(20, sl(380))]].concat(top.slice().reverse()).concat([[-380, Math.max(20, sl(-380))]]);
    const clipped = poly.map(([x, z]) => [x, Math.max(z, (x > -80 && x < 80) ? (Math.abs(x) < 50 ? 60 : 60 * (80 - Math.abs(x)) / 30) : 0)]);
    s += Q.poly(clipped.map(([x, z]) => [x, Math.min(z, Math.max(sl(x), z))]), mix(PAL.lit, PAL.ground, 0.62), '');
    s += Q.poly(top, 'none', `stroke="${PAL.lit}" stroke-opacity="0.8" stroke-width="2" vector-effect="non-scaling-stroke"`); }
  // the cut wall of the tank all round the section
  { const outer = prof, inner = [[-372, 22], [-354, 6], [-84, 6], [-54, 66], [54, 66], [84, 6], [354, 6], [372, 22], [372, 208], [354, 224], [-354, 224], [-372, 208]];
    for (let i = 0; i < outer.length; i++) { const a = outer[i], b = outer[(i + 1) % outer.length], c = inner[(i + 1) % inner.length], d = inner[i]; s += Q.cut([a, b, c, d]); } }
  // baffle inside, with holes
  s += S.box(-150, -146, 0, 230, 6, 200, 'deep', false);
  // pump module: bucket (cut), the pump body inside (motor + impeller), the strainer sock under it, hoses
  const ML = lit('pump') || hum > 0.5;
  s += S.half([120, 0, 8], [120, 0, 150], 52, 'lo', { cap: false });
  s += Q.cutR(64, 68, 8, 150) + Q.cutR(172, 176, 8, 150) + Q.cutR(64, 176, 8, 12);
  s += S.tube([120, -10, 40], [120, -10, 190], 22, 'mid', ML, { n: 32 });
  for (let k = 0; k < 6; k++) s += K.line(ringAt([120, -10, 60 + k * 22], [0, 0, 1], 22.3, 32).filter(p => p[1] - (-10) < 4), ML ? LITS : ST('lo', 0.7, 0.6));
  s += faceText(K, (u, v) => [u, -32.5, v], 120, 110, 8, 'PUMP', { fill: ML ? PAL.ground : PAL.line, w: 700, op: 0.8 });
  // strainer sock: a soft mesh bag on the tank floor
  { const SKL = lit('sock'); s += S.ext([[60, 6], [180, 6], [190, 16], [180, 30], [60, 30], [50, 16]], ([x, z], y) => [x, y, z], -40, 40, 'mid', SKL);
    for (let x = 64; x < 180; x += 8) s += K.line([[x, -40.5, 8], [x + 6, -40.5, 28]], ST('lo', 0.6, 0.5)); }
  s += S.tube([120, -10, 30], [120, -10, 40], 9, 'hi', false, { n: 12 });
  // float arm and float for the fuel gauge sender, the float riding the surface
  { const piv = [70, -50, 160], fz = Math.max(20, sl(-20)), fp = [-40, -50, fz], FLt = lit('float');
    s += K.line([piv, fp], `stroke="${FLt ? PAL.lit : PAL.line}" stroke-width="3" vector-effect="non-scaling-stroke"`);
    s += S.box(fp[0] - 30, fp[0] + 30, -66, -34, fp[2] - 10, fp[2] + 10, 'hi', FLt); s += S.box(62, 78, -60, -40, 150, 172, 'mid', FLt); }
  // the module flange on top, the outlet pipe and the wiring plug
  s += S.tube([120, 0, 230], [120, 0, 242], 70, 'mid', lit('flange'), { n: 48 });
  for (let k = 0; k < 8; k++) { const a = k * 45 * deg; s += S.tube([120 + 62 * Math.cos(a), 62 * Math.sin(a), 242], [120 + 62 * Math.cos(a), 62 * Math.sin(a), 246], 4, 'hi', false, { n: 6 }); }
  s += S.tube([150, 0, 242], [150, 0, 270], 7, 'hi', lit('outlet'), { n: 14 });
  s += S.box(82, 110, -14, 14, 242, 266, 'mid', lit('plug'));
  // internal hose from pump to flange
  s += cable(K, [[120, -10, 190], [130, -10, 210], [150, 0, 230]], 5, DARK);
  // fuel line out, along the floor toward the engine, and the pump wire
  s += cable(K, [[150, 0, 270], [170, -20, 300], [320, -120, 310], [520, -260, 300]], 6, DARK, { flow, t, speed: 60 });
  s += cable(K, [[96, 0, 266], [80, -40, 300], [40, -200, 320]], 4, DARK, { flow: hum, t, speed: 40 });
  // fuel being drawn up through the sock and the pump
  if (flow > 0.01) s += S.flow([[120, -10, 18], [120, -10, 190], [140, -5, 215], [150, 0, 250]], PAL.lit, t, 3, flow, 50);
  // the hum: sound rings spreading from the pump
  if (hum > 0.01) for (let k = 0; k < 3; k++) { const ph = (t * 1.6 + k / 3) % 1, r = 40 + 120 * ph, c = K.P([120, -10, 130]);
    s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}" fill="none" stroke="${PAL.lit}" stroke-width="3" stroke-opacity="${f(hum * 0.8 * (1 - ph))}"/>`; }
  // the front half of the tank faded in when closed
  const cut = clamp(o.cut === undefined ? 1 : o.cut);
  if (cut < 0.999) s += `<g opacity="${f(1 - cut)}">${S.ext(prof, ([x, z], y) => [x, y, z], -230, 0, 'lo', TL)}${S.ext(prof, ([x, z], y) => [x, y, z], -230, 230, 'lo', TL)}</g>`;
  return s;
}

// ==== I: the ignition coil and a spark plug, both cut in half ============================================================
// Coil: a laminated iron core up the middle (x 0, z 140..300), primary winding (a few hundred turns of thick wire)
// close round it, secondary (thousands of turns of fine wire) outside, in a resin-filled case; low-voltage plug on the
// side, the high-voltage tower at the bottom with a rubber boot onto the plug. Plug: terminal, ceramic insulator with
// ribs, steel shell with hex and thread, centre electrode, ground strap, the gap (1.1 mm, drawn enlarged).
const CAM_I = camera(-28, 14), KI = kit(CAM_I);
const IP = { core: [0, 0, 230], primary: [-18, 0, 230], secondary: [-34, 0, 230], plug: [0, 0, -20], gap: [0, -6, -96], tip: [0, 0, -86], insul: [0, 0, 20], shell: [0, 0, -40], conn: [56, 0, 260], boot: [0, 0, 105] };
function viewI(t, o = {}) {
  const K = KI, C = CAM_I, S = solids(K, C), Q = section(K, C), lit = k => !!(o.lit && o.lit[k]);
  const spark = clamp(o.spark || 0), worn = clamp(o.worn || 0), flow = clamp(o.flow || 0);
  let s = '';
  // the cylinder head around the plug: a cut block with the plug well and the combustion chamber roof
  s += S.box(-110, 110, 0, 80, -130, 40, 'deep', false);
  for (const sg of [1, -1]) s += Q.cut([[sg * 22, 40], [sg * 110, 40], [sg * 110, -96], [sg * 60, -96], [sg * 9, -82], [sg * 9, -40], [sg * 22, -40]].map(([x, z]) => [x, z]));
  s += Q.poly(Q.rect(-110, 110, -132, -96), mix(PAL.ground, '#000000', 0.25), '');               // chamber below
  // coil case: back half, then the cut walls
  const CL = lit('coil');
  s += S.half([0, 0, 120], [0, 0, 320], 52, 'lo', { lit: CL, cap: false });
  s += Q.cutR(-52, -46, 120, 320) + Q.cutR(46, 52, 120, 320) + Q.cutR(-52, 52, 314, 320);
  // core laminations
  s += Q.poly(Q.rect(-9, 9, 136, 306), mix(PAL.ground, PAL.line, 0.35), ST('hi', 1));
  for (let z = 140; z < 306; z += 6) s += Q.poly([[-9, z], [9, z]], 'none', `stroke="${PAL.ground}" stroke-width="0.6" vector-effect="non-scaling-stroke"`);
  // primary: few thick turns; secondary: many fine turns
  const PL = lit('primary') || flow > 0.5, SL = lit('secondary') || spark > 0.5;
  for (const sg of [1, -1]) {
    s += Q.poly(Q.rect(sg * 11, sg * 22, 150, 296).map(([x, z]) => [x, z]), PL ? PAL.lit : COPPER, ST(PL ? 'lit' : 'mid', 1));
    for (let z = 152; z < 296; z += 9) s += Q.poly([[sg * 11, z], [sg * 22, z]], 'none', `stroke="${PAL.ground}" stroke-width="1" stroke-opacity="0.5" vector-effect="non-scaling-stroke"`);
    s += Q.poly(Q.rect(sg * 25, sg * 43, 146, 300), SL ? PAL.lit : mix(COPPER, PAL.ground, 0.25), ST(SL ? 'lit' : 'mid', 1));
    for (let z = 148; z < 300; z += 3) s += Q.poly([[sg * 25, z], [sg * 43, z]], 'none', `stroke="${PAL.ground}" stroke-width="0.4" stroke-opacity="0.45" vector-effect="non-scaling-stroke"`); }
  // low-voltage connector on the side and its wire
  s += S.box(52, 82, -14, 14, 240, 278, 'mid', lit('conn'));
  s += cable(K, [[82, 0, 260], [130, -10, 270], [200, -40, 300]], 5, DARK, { flow, t, speed: 50 });
  // high-voltage tower and rubber boot down the plug well, with the spring contact
  s += S.half([0, 0, 40], [0, 0, 120], 20, 'mid', { lit: lit('boot'), cap: false });
  s += Q.cutR(-20, -14, 40, 120) + Q.cutR(14, 20, 40, 120);
  { const sp = K.coil([0, 0, 118], [0, 0, 56], 6, 7, SL ? 'lit' : 'mid'); s += sp.back + sp.front; }
  // the spark plug, cut in half
  const IL = lit('insul'), SH = lit('shell'), EL = lit('tip');
  s += S.half([0, 0, -10], [0, 0, 52], 9, 'hi', { lit: IL, cap: false });                       // insulator above the shell
  s += Q.poly(Q.rect(-9, 9, -10, 52).concat([]), 'none', '');
  for (let z = 6; z < 50; z += 9) s += K.line(ringAt([0, 0, z], [0, 0, 1], 9.3, 24).filter(p => p[1] <= 2), IL ? LITS : ST('lo', 0.7, 0.6));
  s += S.tube([0, 0, 52], [0, 0, 60], 4, 'hi', false, { n: 12 });                                  // terminal nut
  // steel shell: hex (cut), gasket, thread down into the head, ceramic nose inside
  s += Q.cut([[-11, -20], [-16, -20], [-16, -2], [-11, -2]]) + Q.cut([[11, -20], [16, -20], [16, -2], [11, -2]]);
  s += Q.cut([[-7, -82], [-11, -82], [-11, -22], [-7, -22]]) + Q.cut([[7, -82], [11, -82], [11, -22], [7, -22]]);
  for (let z = -80; z < -24; z += 3) for (const sg of [1, -1]) s += Q.poly([[sg * 11, z], [sg * 12.5, z + 1.5]], 'none', ST('hi', 0.8));
  s += Q.poly([[-5, -10], [5, -10], [3.5, -78], [-3.5, -78]], fillFor('hi', 0.9), ST(IL ? 'lit' : 'hi', 1));        // ceramic in section
  // centre electrode and the ground strap; worn plugs have a rounded tip and a wider gap
  const g = 4 + 5 * worn;
  s += Q.poly(Q.rect(-1.4, 1.4, -86, -12), EL ? PAL.lit : mix(PAL.line, PAL.ground, 0.2), ST(EL ? 'lit' : 'hi', 0.9));
  s += Q.poly([[9, -82], [9, -86 - g - 3], [-3, -86 - g - 3], [-3, -86 - g], [6, -86 - g], [6, -82]], EL ? PAL.lit : mix(PAL.line, PAL.ground, 0.2), ST(EL ? 'lit' : 'hi', 0.9));
  if (worn > 0.3) s += Q.poly([[-1.4, -86], [0, -87.5], [1.4, -86]], DARK, '');
  // the spark: a jagged arc across the gap with a glow
  if (spark > 0.01) { const a = K.P([0, -2, -86]), b = K.P([0, -2, -86 - g]), c = K.P([0, -2, -86 - g / 2]);
    s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(12 + 14 * spark)}" fill="url(#arcG)" opacity="${f(spark)}"/>`;
    s += `<polyline points="${pt(a)} ${f(c[0] + 2)},${f(lerp(a[1], c[1], 0.5))} ${f(c[0] - 2)},${f(c[1])} ${f(c[0] + 1.5)},${f(lerp(c[1], b[1], 0.5))} ${pt(b)}" fill="none" stroke="#ffffff" stroke-width="2" stroke-opacity="${f(spark)}"/>`; }
  if (flow > 0.01) s += S.flow([[200, -40, 300], [82, 0, 260], [16, 0, 260], [16, 0, 160]], PAL.lit, t, 3, flow, 50);
  return s;
}

// ==== K: the key, the lock and the immobiliser =====================================================================
// The lock cylinder in the steering column shroud, face toward -y at y 0 (x 0, z 0); positions LOCK, ACC, ON, START
// round it; an antenna coil ring just behind the face. The key: a plastic head with the transponder chip (a glass
// capsule 12 mm long) inside, the blade in the barrel. Turning swings the head about y. The immobiliser box behind
// talks to the engine computer.
const CAM_K = camera(-62, 16), KK = kit(CAM_K);
const KP_ = { chip: [0, -78, 17], coil: [0, -2, 0], lock: [0, 0, 0], head: [0, -78, 0], ecu: [170, 200, -40], light: [0, -4, 0], start: [36, -2, 36] };
function viewK(t, o = {}) {
  const K = KK, C = CAM_K, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const turn = (o.turn || 0) * deg, talk = clamp(o.talk || 0), ins = clamp(o.ins === undefined ? 1 : o.ins), bad = !!o.bad;
  let s = '';
  // column shroud: a box with a rounded face round the lock
  s += S.box(-90, 90, 0, 240, -70, 70, 'lo', false);
  const QF = plane(K, (u, v) => [u, -0.3, v]);
  // antenna coil ring, the lock face, the four positions
  const AL = lit('coil') || talk > 0.5;
  s += S.tube([0, 0, 0], [0, -8, 0], 34, 'mid', AL, { n: 48 });
  for (let k = 0; k < 4; k++) s += K.line(ringAt([0, -8.3, 0], [0, -1, 0], 34 - 3 - k * 2.5, 48), AL ? LITS : ST('lo', 0.8, 0.6));
  s += S.tube([0, -8, 0], [0, -14, 0], 22, 'hi', lit('lock'), { n: 40 });
  const POSN = [['LOCK', 0], ['ACC', 30], ['ON', 60], ['START', 90]];
  for (const [lab, a] of POSN) { const b = (130 - a * 1.1) * deg, p = [50 * Math.cos(b), 50 * Math.sin(b)];
    s += faceText(K, (u, v) => [u, -8.6, v], p[0], p[1] - 4, 10, lab, { fill: Math.abs(turn / deg - a) < 8 ? PAL.lit : PAL.line, w: 700 });
    s += plane(K, (u, v) => [u, -8.6, v]).line([[36 * Math.cos(b), 36 * Math.sin(b)], [40 * Math.cos(b), 40 * Math.sin(b)]], PAL.line, 1.4); }
  // the key slot in the barrel, turning with the key
  { const u = [Math.cos(-turn), Math.sin(-turn)], v = [-u[1], u[0]], Qs = plane(K, (a, b) => [a, -14.3, b]);
    s += Qs.poly([[-2.5, -11], [2.5, -11], [2.5, 11], [-2.5, 11]].map(([a, b]) => [a * u[0] + b * v[0], a * u[1] + b * v[1]]), DARK, ''); }
  // the key: blade from the barrel out to the head, head with a cut window showing the chip
  if (ins > 0.01) { const out = (1 - ins) * 140, R = p => { const [x, y, z] = p, c = Math.cos(-turn), sn = Math.sin(-turn); return [x * c - z * sn, y - out, x * sn + z * c]; };
    let q = '';
    const blade = [[-2, -14, -9], [2, -14, -9], [2, -14, 9], [-2, -14, 9]];
    q += S.ext([[-9, -14], [9, -14], [9, -48], [-9, -48]].map(([z, y]) => [y, z]), ([y, z], w) => R([w, y, z]), -2, 2, 'hi', lit('key'));
    // head: rounded plastic, with the transponder chip shown through a cut window
    const head = range(0, 2 * Math.PI, 30).slice(0, 30).map(a => [-48 - 30 - 30 * Math.sin(a), 30 * Math.cos(a) * 1.2]);
    q += S.ext(head.map(([y, z]) => [y, z]), ([y, z], w) => R([w, y, z]), -7, 7, 'mid', lit('head'));
    const Qw = plane(K, (a, b) => R([-7.3, a, b]));
    q += Qw.poly([[-62, 8], [-94, 8], [-94, 26], [-62, 26]], mix(PAL.ground, '#000000', 0.2), ST('lo', 0.8));
    const CHL = lit('chip') || talk > 0.5;
    q += Qw.poly([[-68, 13], [-88, 13], [-88, 21], [-68, 21]], CHL ? PAL.lit : mix(PAL.dim, PAL.line, 0.4), ST(CHL ? 'lit' : 'hi', 1));
    for (let k = 0; k < 6; k++) q += Qw.line([[-70 - k * 3, 13.5], [-70 - k * 3, 20.5]], CHL ? PAL.ground : COPPER, 0.8);
    q += Qw.line([[-80, -18], [-80, -18]], PAL.line, 1);
    s += `<g opacity="${f(Math.min(1, ins * 2))}">${q}</g>`; }
  // the conversation: rings out from the coil, a reply from the chip (or no reply, for an unknown key)
  if (talk > 0.01) for (let k = 0; k < 3; k++) { const ph = (t * 1.4 + k / 3) % 1, c = K.P([0, -12, 0]), r = 40 + 70 * ph;
    s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}" fill="none" stroke="${PAL.lit}" stroke-width="2.5" stroke-opacity="${f(talk * 0.8 * (1 - ph))}"/>`;
    if (!bad) { const c2 = K.P([0, -95, 30]), r2 = 10 + 30 * ((ph + 0.5) % 1); s += `<circle cx="${f(c2[0])}" cy="${f(c2[1])}" r="${f(r2)}" fill="none" stroke="${PAL.line}" stroke-width="2" stroke-opacity="${f(talk * 0.7 * (1 - (ph + 0.5) % 1))}"/>`; } }
  // immobiliser box and the wire to the engine computer
  s += S.box(120, 220, 200, 260, -90, -40, 'mid', lit('ecu')) + faceText(K, (u, v) => [u, 199.6, v], 170, -72, 10, 'IMMOBILISER', { fill: PAL.line, w: 700, op: 0.8 });
  s += cable(K, [[30, 20, -20], [60, 120, -60], [120, 230, -66]], 4, DARK, { flow: talk, t, speed: 40 });
  s += cable(K, [[220, 230, -66], [300, 250, -80], [380, 260, -40]], 4, DARK, { flow: bad ? 0 : talk, t, speed: 40 });
  return s;
}

// ==== J: jump starting: two batteries side by side, an engine bracket for the last clamp ================================
// Flat battery at x 0..260 (posts + x 34, - x 226), good battery at x 520..780. A bare steel lifting eye on the flat
// car's engine at x -120. Cables: red pair, black pair, each with copper-jawed clamps. o.step: how many clamps are on.
const CAM_J = camera(-26, 30), KJ = kit(CAM_J);
const JP = { flatPos: [34, 120, 245], goodPos: [554, 120, 245], goodNeg: [746, 120, 245], ground: [-150, 60, 250], flat: [130, 0, 120], good: [650, 0, 120], gas: [130, 80, 300] };
function battBox(K, S, x0, label, o) {
  let s = S.box(x0, x0 + 260, 0, 175, 0, 225, 'mid', false);
  const QF = plane(K, (u, v) => [u, -0.3, v]); s += QF.poly(QF.rect(x0 + 30, x0 + 230, 70, 150), mix(PAL.ground, PAL.line, 0.08), ST('lo', 1));
  s += faceText(K, (u, v) => [u, -0.6, v], x0 + 130, 100, 26, label, { fill: PAL.line, w: 800 });
  for (const x of [x0 + 34, x0 + 226]) s += S.tube([x, 120, 225], [x, 120, 243], 9.5, 'hi', false, { n: 24 });
  s += faceText(K, (u, v) => [u, v, 225.3], x0 + 34, 84, 22, '+', { fill: PAL.lit }) + faceText(K, (u, v) => [u, v, 225.3], x0 + 226, 84, 24, '−', { fill: PAL.line });
  return s; }
function clampAt(K, S, p, col, on) {
  // an alligator clamp biting the post from the front, jaws open when off
  const op = on ? 0 : 14; let s = '';
  s += S.box(p[0] - 9, p[0] + 9, p[1] - 70, p[1] - 6, p[2] + 2, p[2] + 12 + op * 0.4, 'mid', false);
  s += S.box(p[0] - 9, p[0] + 9, p[1] - 70, p[1] - 6, p[2] - 10 - op * 0.4, p[2] + 0, 'mid', false);
  s += S.box(p[0] - 11, p[0] + 11, p[1] - 92, p[1] - 60, p[2] - 14, p[2] + 16, 'hi', false);
  s += K.poly([[p[0] - 11, p[1] - 92.3, p[2] - 14], [p[0] + 11, p[1] - 92.3, p[2] - 14], [p[0] + 11, p[1] - 92.3, p[2] + 16], [p[0] - 11, p[1] - 92.3, p[2] + 16]], col, ST('hi', 1));
  return s; }
function viewJ(t, o = {}) {
  const K = KJ, C = CAM_J, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const step = o.step || 0, spark = clamp(o.spark || 0), gas = clamp(o.gas || 0), flow = clamp(o.flow || 0);
  let s = '';
  // floor of the two engine bays, faint
  { const QG = plane(K, (u, v) => [u, v, -4]); s += QG.poly(QG.rect(-320, 900, -360, 260), mix(PAL.ground, PAL.dim, 0.05), ST('lo', 1, 0.5)); }
  // the flat car's engine: a block corner with a bare lifting eye bolted on
  s += S.box(-330, -90, 0, 240, -4, 300, 'lo', lit('engine'));
  s += S.ext([[-40, 0], [40, 0], [30, 60], [-30, 60]], ([u, v], w) => [-150 + u, w, 300 + v], 40, 80, 'hi', lit('ground'));
  s += S.tube([-150, 40, 330], [-150, 80, 330], 14, 'lo', false, { n: 24 });
  s += battBox(K, S, 0, 'FLAT', o) + battBox(K, S, 520, 'GOOD', o);
  // hydrogen: small bubbles rising from the flat battery's vents
  if (gas > 0.01) for (let k = 0; k < 14; k++) { const ph = (t * 0.5 + k / 14) % 1, x = 50 + (k * 47) % 170, y = 60 + (k * 31) % 90; s += dotAt(K, [x, y, 228 + 160 * ph], 2 + 3 * ph, PAL.dim, `fill-opacity="${f(gas * (1 - ph) * 0.8)}" ${ST('lo', 0.6)}`); }
  // cables: hang in a curve from clamp to clamp
  const RED = PAL.lit, BLK = mix(PAL.ground, '#000000', 0.3);
  const hang = (a, b, sag, col, fl) => cable(K, [add(a, [0, -90, 8]), add(lerp3(a, b, 0.3), [0, -200, -sag]), add(lerp3(a, b, 0.7), [0, -200, -sag]), add(b, [0, -90, 8])], 10, col, { flow: fl, t, speed: 70, fcol: PAL.line });
  const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  const G = [-150, 0, 335];
  // red: flat + then good +; black: good - then the bare metal on the flat car's engine
  if (step > 0) s += hang(JP.flatPos, JP.goodPos, 140, RED, flow);
  if (step > 2) s += hang(JP.goodNeg, G, 200, BLK, flow);
  s += clampAt(K, S, JP.flatPos, RED, step >= 1) + clampAt(K, S, JP.goodPos, RED, step >= 2) + clampAt(K, S, JP.goodNeg, BLK, step >= 3);
  // the last clamp: off to the side until step 4, then on the lifting eye
  if (step > 2) { const p = step >= 4 ? G : add(G, [40, -160, 60]); s += clampAt(K, S, p, BLK, step >= 4); }
  if (spark > 0.01) { const c = K.P(add(G, [0, -70, 0])); s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(18 + 16 * spark)}" fill="url(#arcG)" opacity="${f(spark)}"/>`; }
  return s;
}

// ==== D: the driver's view with this video's warning lights (battery, security, check engine) ==========================
function viewD(t, o = {}) {
  const Pd = root.Pads || require('../brake-pads/pads.js'), K = Pd.KD;
  let s = Pd.viewD(t, Object.assign({}, o, { light: 0 }));
  const QB = plane(K, (u, v) => [u, 199.3, v]);
  s += QB.poly(QB.rect(-34, 34, 126, 176), mix(PAL.ground, '#000000', 0.22), '');
  const glow = (u, v, on) => { if (on < 0.01) return ''; const c = K.P([u, 199, v]); return `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="34" fill="${PAL.lit}" fill-opacity="${f(0.3 * on)}"/>`; };
  const col = on => on > 0.5 ? PAL.lit : mix(PAL.ground, PAL.line, 0.25), W = `stroke-width="2.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
  // battery light (centre)
  { const on = clamp(o.batLight || 0), c = col(on); s += glow(0, 152, on);
    s += QB.poly(QB.rect(-16, 16, 142, 162), 'none', `stroke="${c}" ${W}`) + QB.line([[-11, 162], [-11, 166]], c, 2.4) + QB.line([[11, 162], [11, 166]], c, 2.4);
    s += QB.line([[-12, 152], [-6, 152]], c, 2) + QB.line([[6, 152], [12, 152]], c, 2) + QB.line([[9, 149], [9, 155]], c, 2); }
  // security light (a car with a key), left of it, flashing when on
  { const fl = clamp(o.secLight || 0) * (o.secFlash ? (Math.sin(t * 2 * Math.PI * 1.2) > 0 ? 1 : 0.15) : 1), c = col(fl); s += glow(-150, 186, fl);
    s += QB.poly([[-164, 180], [-136, 180], [-136, 188], [-141, 193], [-159, 193], [-164, 188]], 'none', `stroke="${c}" ${W}`) + QB.dotAt(-158, 179, 2.4, c) + QB.dotAt(-142, 179, 2.4, c);
    s += QB.line([[-150, 196], [-150, 202]], c, 2) + QB.poly(QB.circ(-150, 204, 2.6, 12), 'none', `stroke="${c}" stroke-width="1.6"`); }
  // check engine light, right
  { const on = clamp(o.cel || 0), c = col(on); s += glow(150, 186, on);
    s += QB.poly([[136, 180], [160, 180], [164, 186], [164, 194], [140, 194], [136, 190]], 'none', `stroke="${c}" ${W}`) + QB.line([[144, 194], [144, 198]], c, 2) + QB.line([[140, 198], [150, 198]], c, 2); }
  return s;
}

// ==== O: the whole Camry (from the engine video), with this video's circuit drawn on top =================================
// Engine view A in car mode. World points (engine video units): battery top (975, -420, 160), starter on the bell
// housing (550, 200, -60), alternator at the front (-78, -140, 210), key in the column (720, 1450, 430), ECU behind the
// dash (660, 1200, 280), fuel pump in the tank (375, 2560, -170), coil on the engine top (200, 0, 380).
const OP = { battery: [975, -360, 150], starter: [555, 200, -20], alternator: [-78, -140, 262], key: [720, 1450, 430], ecu: [660, 1200, 320], pump: [375, 2560, -170],
  coil: [200, 0, 390], engine: [215, 120, 300], flywheel: [500, 60, 160], tank: [375, 2560, -170], relay: [820, -200, 200] };
function viewO(t, o = {}) {
  const En = root.Engine || require('../car-engine/engine.js'), K = En.KA;
  const E = Object.assign({ car: 1, camry: 1 }, o.E || {});
  let s = En.viewA(o.spin || 0, E);
  const run = (P, w, col, fl, sp = 70) => cable(K, P, w * 2.6, col, { flow: fl, t, speed: sp, op: clamp(o.wires === undefined ? 1 : o.wires) });
  if ((o.wires === undefined ? 1 : o.wires) > 0.01) {
    const BLK = DARK, B = [900, -420, 160], Bn = [1050, -420, 160];
    s += run([B, [860, -300, 120], [760, -80, 40], [640, 120, -10], [600, 200, -20]], 9, BLK, clamp(o.fStart || 0));                 // battery + to the starter
    s += run([B, [880, -380, 200], [840, 0, 300], [760, 900, 400], [720, 1450, 430]], 4, BLK, clamp(o.fKey || 0), 90);              // battery to the key
    s += run([[720, 1450, 430], [700, 1000, 300], [640, 500, 120], [600, 240, 0]], 4, BLK, clamp(o.fS || 0), 90);                   // key to the starter's S terminal (via the relay)
    s += run([[-78, -100, 262], [100, -300, 280], [500, -420, 240], [880, -430, 180], B], 6, BLK, clamp(o.fAlt || 0));              // alternator to the battery
    s += run([[660, 1200, 280], [500, 1600, -200], [400, 2300, -200], [375, 2500, -170]], 4, BLK, clamp(o.fFuel || 0), 90);         // ECU to the fuel pump
    s += run([[660, 1150, 300], [500, 700, 380], [250, 100, 400]], 4, BLK, clamp(o.fSpark || 0), 90);                               // ECU to the coil
    s += run([Bn, [1080, -300, 100], [1000, -100, 0], [800, 0, -60]], 8, BLK, clamp(o.fGnd || 0));                                     // battery - to the body / engine
  }
  return s;
}

const api = { viewO, KO: (root.Engine || require('../car-engine/engine.js')).KA, OP, viewB, viewS, viewA, viewP, viewI, viewK, viewJ, viewD, KB, KS, KA, KP, KI, KK, KJ, BP, SP, AP, PP, IP, KP_, JP, txt, faceText, cable, gearProf, ringAt, frame, dotAt, spline, sm };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Start = api;
})(typeof window !== 'undefined' ? window : globalThis);
