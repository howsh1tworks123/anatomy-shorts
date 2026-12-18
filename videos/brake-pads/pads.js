// Changing front brake pads, blueprint style. Millimetres, z up. Browser (window.Pads) or Node.
// A single-piston floating caliper on a 280 x 26 mm vented disc. Calliper local frame: x axial (+x outboard), r radial
// from the hub centre (through the middle of the pads), t tangential. Five views:
//  W  the front-left wheel corner seen from outboard and behind: body side with its wheel arch, strut and spring, dust
//     shield, disc and hat with five studs, carrier, caliper (slider bolts, hose, bleed screw), pads with clips, the
//     wheel (tyre, five-spoke rim, nuts), ground, trolley jack and axle stand. The car lifts, the wheel comes off, the
//     bolts back out, the caliper lifts off and hangs on a wire, the pads slide out of the carrier and new ones go in.
//  K  the caliper off the car, hanging on its wire: piston in its bore with the dust boot, a G-clamp through the
//     finger window pressing an old pad onto the piston to push it home.
//  P  a cut through the pads and disc at the middle of the pads: piston, backing plates, lining, the wear tab, the
//     disc's two plates and vanes, the lip at the outer edge; a thickness dimension; grease; bedding layer; sparks.
//  R  the master cylinder's fluid reservoir with MIN and MAX: the level rises as the piston is pushed back.
//  D  the driver's view: steering wheel, instrument binnacle with the brake warning light and speedo, brake pedal.
(function (root) {
const Pl = root.Plane || require('../plane-brakes/plane.js');
const Pr = root.Press || require('../hydraulic-press/press.js');
const Ev = root.Everyday || require('../everyday-hydraulics/everyday.js');
const { kit, camera, ST, PAL, mix, range, lerp, clamp, f, deg, lam, norm, dot, sub, add, scl, cross, fillFor } = Pl.lib;
const { solids, section } = Pr, { plane } = Ev;
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const HI = PAL.lit, STEEL = mix(PAL.ground, PAL.line, 0.42), RUB = mix(PAL.ground, PAL.dim, 0.3), LINING = mix(PAL.ground, PAL.line, 0.3);
const LITS = `stroke="${PAL.ground}" stroke-width="1.3" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
const pt = p => f(p[0]) + ',' + f(p[1]);

// ---- shared helpers ---------------------------------------------------------------------------------------------
function fillet(P, rf) {
  if (P.length < 3) return P.slice(); const out = [P[0]];
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i - 1], b = P[i], c = P[i + 1], da = sub(a, b), dc = sub(c, b), la = Math.hypot(...da), lc = Math.hypot(...dc);
    const r = Math.min(rf, la / 2.05, lc / 2.05), p0 = add(b, scl(da, r / la)), p1 = add(b, scl(dc, r / lc));
    for (let k = 0; k <= 8; k++) { const t = k / 8; out.push([0, 1, 2].map(j => (1 - t) * (1 - t) * p0[j] + 2 * (1 - t) * t * b[j] + t * t * p1[j])); }
  }
  out.push(P[P.length - 1]); return out;
}
// a round hose or wire along a 3D polyline, drawn as its projected outline with a shine line; r in screen units
function wire(K, P3, r, fill, { lit = false, rf = 30, op = 1 } = {}) {
  const Q = fillet(P3, rf).map(p => K.P(p)), L = [], R = [];
  for (let i = 0; i < Q.length; i++) {
    const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
    L.push([Q[i][0] - dy * r, Q[i][1] + dx * r]); R.push([Q[i][0] + dy * r, Q[i][1] - dx * r]);
  }
  const cap = (c, d) => { const a0 = Math.atan2(d[1], d[0]) - Math.PI / 2; return range(a0, a0 + Math.PI, 8).map(a => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); };
  const nrm = d => { const n = Math.hypot(...d) || 1; return [d[0] / n, d[1] / n]; };
  const n = Q.length, c1 = cap(Q[n - 1], nrm([Q[n - 1][0] - Q[n - 2][0], Q[n - 1][1] - Q[n - 2][1]])), c0 = cap(Q[0], nrm([Q[0][0] - Q[1][0], Q[0][1] - Q[1][1]]));
  const outline = L.concat(c1, R.slice().reverse(), c0);
  let s = `<polygon points="${outline.map(pt).join(' ')}" fill="${lit ? HI : fill}" ${lit ? LITS : ST('hi', 1.1, 0.85 * op)}/>`;
  const sh = L.map((p, i) => [lerp(p[0], Q[i][0], 0.45), lerp(p[1], Q[i][1], 0.45)]);
  s += `<polyline points="${sh.map(pt).join(' ')}" fill="none" stroke="${lit ? '#ffffff' : PAL.line}" stroke-opacity="${lit ? 0.5 : 0.28}" stroke-width="${f(r * 0.35)}" stroke-linecap="round"/>`;
  return s;
}
function faceText(K, M, u, v, size, txt, { fill = PAL.ground, anchor = 'middle', w = 700, op = 1 } = {}) {
  const o = K.P(M(u, v)), a = K.P(M(u + 1, v)), b = K.P(M(u, v + 1));
  return `<text transform="matrix(${f(a[0] - o[0])} ${f(a[1] - o[1])} ${f(o[0] - b[0])} ${f(o[1] - b[1])} ${f(o[0])} ${f(o[1])})" font-family="Barlow Condensed" font-weight="${w}" font-size="${size}" text-anchor="${anchor}" fill="${fill}" fill-opacity="${op}">${txt}</text>`; }
// a closed outline of 3D points as a polygon, or two outlines as a ring (evenodd)
const ringPath = (K, A, B, fill, st = '') => `<path d="M${A.map(p => pt(K.P(p))).join('L')}Z M${B.map(p => pt(K.P(p))).join('L')}Z" fill-rule="evenodd" fill="${fill}" ${st}/>`;
const circYZ = (x, r, n = 72, cy = 0, cz = 0, a0 = 0, a1 = 2 * Math.PI) => range(a0, a1, n).map(a => [x, cy + r * Math.cos(a), cz + r * Math.sin(a)]);
const hexPts = (c, ax, r) => { const t1 = norm(Math.abs(ax[2]) < 0.9 ? cross(ax, [0, 0, 1]) : cross(ax, [1, 0, 0])), t2 = cross(ax, t1); return range(0, 2 * Math.PI, 7).slice(0, 6).map(a => add(c, add(scl(t1, r * Math.cos(a + 0.3)), scl(t2, r * Math.sin(a + 0.3))))); };
// an annular sector in (r, t), half angle ph (rad), as a profile
const sector = (r0, r1, ph, n = 10) => range(-ph, ph, n).map(a => [r1 * Math.cos(a), r1 * Math.sin(a)]).concat(range(ph, -ph, n).map(a => [r0 * Math.cos(a), r0 * Math.sin(a)]));

// ---- the caliper, carrier and pads in the caliper's local frame --------------------------------------------------
const DISC = { R: 140, h: 13, plate: 9, hat: 82, hatX: 40, r0: 94 };
const CA = 150 * deg;                        // the caliper sits behind the axle, a little above it
const PAD = { r0: 94, r1: 136, ph: 0.34, new: 11, old: 2.5, bp: 5.5 };
const NEW = PAD.new;
// carrier: fixed to the knuckle inboard, arms over the disc's rim at both pad ends
function carrierItems(T, o) {
  const lit = !!(o.lit && o.lit.carrier), I = [];
  const blk = (prof, x0, x1, tone, l, key) => ({ c: T([(x0 + x1) / 2, prof.reduce((s, p) => s + p[0], 0) / prof.length, prof.reduce((s, p) => s + p[1], 0) / prof.length]), side: x1 < -DISC.h ? 'back' : 'front', key,
    draw: (S) => S.ext(prof, ([r, t], x) => T([x, r, t]), x0, x1, tone, l) });
  I.push(blk([[66, -84], [104, -84], [104, 84], [66, 84]], -44, -26, 'lo', lit, 'base'));
  for (const sg of [1, -1]) {
    const tt = (a, b) => sg > 0 ? [a, b] : [-b, -a];
    const [ta, tb] = tt(60, 80);
    I.push(blk([[96, ta], [150, ta], [150, tb], [96, tb]], -44, -26, 'lo', lit, 'armI' + sg));
    I.push(blk([[146, ta], [156, ta], [156, tb], [146, tb]], -26, 30, 'lo', lit, 'bridge' + sg));
    I.push(blk([[100, ta], [156, ta], [156, tb], [100, tb]], 16, 30, 'lo', lit, 'armO' + sg));
    // slider-pin boss with its rubber boot
    I.push({ c: T([-46, 160, sg * 90]), side: 'back', key: 'boss' + sg, draw: S => S.tube(T([-58, 160, sg * 90]), T([-30, 160, sg * 90]), 11, 'mid', lit) + S.tube(T([-66, 160, sg * 90]), T([-58, 160, sg * 90]), 8, 'lo', false) });
  }
  return I;
}
// the pads: lining L thick, pushed out radially by dr (sliding out of the carrier), opacity op
function padItems(T, o, L, dr, op, tag) {
  const lit = !!(o.lit && o.lit.pads), I = [], prof = sector(PAD.r0 + dr, PAD.r1 + dr, PAD.ph), back = sector(PAD.r0 - 4 + dr, PAD.r1 + 4 + dr, PAD.ph + 0.05);
  const ears = sg => [[112 + dr, sg * 52], [128 + dr, sg * 52], [128 + dr, sg * 70], [112 + dr, sg * 70]];
  const g = (svg) => op < 0.999 ? `<g opacity="${f(op)}">${svg}</g>` : svg;
  const linTone = lit ? null : 'mid';
  const lining = (S, x0, x1) => S.ext(prof, ([r, t], x) => T([x, r, t]), x0, x1, 'mid', lit);
  const plate = (S, x0, x1) => S.ext(back, ([r, t], x) => T([x, r, t]), x0, x1, 'hi', false) + [1, -1].map(sg => S.ext(ears(sg), ([r, t], x) => T([x, r, t]), x0, x1, 'hi', false)).join('');
  const grease = (K, x) => o.grease ? [[118, 61], [118, -61], [100, 20], [100, -24], [126, 0]].map(([r, t]) => { const q = K.P(T([x, r + dr, t])); return `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(5.5)}" ry="${f(3.2)}" fill="${HI}" fill-opacity="${f(0.9 * clamp(o.grease))}" ${LITS}/>`; }).join('') : '';
  // inboard pad (lining against the disc's inboard face)
  I.push({ c: T([-DISC.h - L, 115 + dr, 0]), side: 'back', key: tag + 'in', draw: (S, K) => g(plate(S, -DISC.h - L - PAD.bp, -DISC.h - L) + lining(S, -DISC.h - L, -DISC.h - 0.4) + grease(K, -DISC.h - L - PAD.bp - 0.5)) });
  I.push({ c: T([DISC.h + L, 115 + dr, 0]), side: 'front', key: tag + 'out', draw: (S, K) => g(lining(S, DISC.h + 0.4, DISC.h + L) + plate(S, DISC.h + L, DISC.h + L + PAD.bp) + grease(K, DISC.h + L + PAD.bp + 0.5)) });
  return I;
}
// abutment clips: thin bright steel in the carrier's slots
function clipItems(T, o, op) {
  const lit = !!(o.lit && o.lit.clips), I = [];
  for (const sg of [1, -1]) for (const [x0, x1, side] of [[-40, -14, 'back'], [14, 30, 'front']])
    I.push({ c: T([(x0 + x1) / 2, 120, sg * 60]), side, key: 'clip' + sg + side, draw: S => { const s = S.ext([[110, sg * 57.5], [130, sg * 57.5], [130, sg * 60], [110, sg * 60]], ([r, t], x) => T([x, r, t]), x0, x1, 'hi', lit); return op < 0.999 ? `<g opacity="${f(op)}">${s}</g>` : s; } });
  return I;
}
// the caliper body: floating, so it sits where the outboard pad puts it. X0 = how far outboard the fingers' face is.
// prot = how far the piston stands out of its bore. bolt = how far the slider bolts have backed out (mm).
function caliperItems(T, o, { X0, prot, bolt = 0, hoseEnd = null, K: Kc }) {
  const lit = k => !!(o.lit && o.lit[k]), L = lit('caliper'), I = [];
  const HF = X0 - 2 * PAD.bp - 2 * NEW - 2 * DISC.h + 0;      // housing face (inner) when the piston is flush: the gap fits two new pads and the disc
  const hb = HF - 54;                                          // back of the housing
  const blk = (prof, x0, x1, tone, l, key, side) => ({ c: T([(x0 + x1) / 2, prof.reduce((s, p) => s + p[0], 0) / prof.length, prof.reduce((s, p) => s + p[1], 0) / prof.length]), side, key,
    draw: S => S.ext(prof, ([r, t], x) => T([x, r, t]), x0, x1, tone, l) });
  // piston housing: a block with the bore's boss behind
  I.push(blk([[84, -44], [150, -44], [150, 44], [84, 44]], hb + 6, HF, 'mid', L, 'housing', 'back'));
  I.push({ c: T([hb + 3, 116, 0]), side: 'back', key: 'boss', draw: S => S.tube(T([hb, 116, 0]), T([hb + 7, 116, 0]), 34, 'mid', L) });
  // piston: a cup standing out of the bore by prot, with its dust boot
  I.push({ c: T([HF + prot / 2, 116, 0]), side: 'back', key: 'piston', draw: S => S.tube(T([HF - 1, 116, 0]), T([HF + Math.max(prot, 0.5), 116, 0]), 27, 'hi', lit('piston')) + S.tube(T([HF - 1, 116, 0]), T([HF + 2.5, 116, 0]), 31, 'lo', false) });
  // bridge over the disc's rim
  I.push(blk([[142, -44], [168, -44], [168, 44], [142, 44]], hb + 6, X0 + 12, 'mid', L, 'bridge', 'front'));
  // fingers: a U with a window in the middle
  I.push(blk([[96, 14], [142, 14], [142, 44], [100, 44], [96, 38]], X0, X0 + 12, 'mid', L, 'fingerA', 'front'));
  I.push(blk([[96, -38], [100, -44], [142, -44], [142, -14], [96, -14]], X0, X0 + 12, 'mid', L, 'fingerB', 'front'));
  I.push(blk([[128, -14], [142, -14], [142, 14], [128, 14]], X0, X0 + 12, 'mid', L, 'fingerC', 'front'));
  // ears that carry the slider bolts, and the bolts (hex heads inboard)
  for (const sg of [1, -1]) {
    const ta = sg > 0 ? 44 : -100, tb = sg > 0 ? 100 : -44;
    I.push(blk([[148, ta], [172, ta], [172, tb], [148, tb]], -80, -66, 'mid', L, 'ear' + sg, 'back'));
    const bl = lit('bolts');
    I.push({ c: T([-90 - bolt, 160, sg * 90]), side: 'back', key: 'bolt' + sg, draw: (S, K) => {
      let s = S.tube(T([-66 - bolt + 40, 160, sg * 90]), T([-80 - bolt, 160, sg * 90]), 5.5, 'hi', bl) + S.tube(T([-80 - bolt, 160, sg * 90]), T([-90 - bolt, 160, sg * 90]), 9, 'hi', bl, { n: 6 });
      return s; } });
  }
  // bleed screw and hose banjo on the back of the housing
  I.push({ c: T([hb + 18, 156, 26]), side: 'back', key: 'bleed', draw: S => S.tube(T([hb + 18, 150, 26]), T([hb + 18, 166, 26]), 5, 'hi', false) + S.tube(T([hb + 18, 166, 26]), T([hb + 18, 170, 26]), 3, 'lo', false) });
  I.push({ c: T([hb + 2, 140, -22]), side: 'back', key: 'banjo', draw: S => S.tube(T([hb + 6, 140, -22]), T([hb - 10, 140, -22]), 10, 'hi', false) });
  return { I, HF, hb };
}
const sortDraw = (items, S, K, C) => items.slice().sort((a, b) => C.D(a.c) - C.D(b.c)).map(it => it.draw(S, K)).join('');

// ==== W: the wheel corner =========================================================================================
const CAM_W = camera(58, 18), KW = kit(CAM_W);
const BODY = { x: 150, arch: 365, sill: -150, y0: -820, y1: 720, top: 520 }, GROUND = -315, LIFT = 160;
const JACKY = -560; let HANGOFF = [40, 200, 60]; const setHang = v => { HANGOFF = v; };
const calT = (lift, hang, off = HANGOFF) => p => {
  // the caliper (and only the caliper) lifts off and hangs up in the arch: lift 0..1 moves it, hang 0..1 tilts it
  const [x, r, t] = p, w = [x, r * Math.cos(CA) - t * Math.sin(CA), r * Math.sin(CA) + t * Math.cos(CA)];
  const c = [-10, 150 * Math.cos(CA), 150 * Math.sin(CA)], a = -0.5 * hang, d = sub(w, c);
  const rot = [d[0] * Math.cos(a) - d[2] * Math.sin(a), d[1], d[0] * Math.sin(a) + d[2] * Math.cos(a)];
  return add(add(c, rot), scl(off, lift));
};
const fixT = p => { const [x, r, t] = p; return [x, r * Math.cos(CA) - t * Math.sin(CA), r * Math.sin(CA) + t * Math.cos(CA)]; };
function viewW(t, o = {}) {
  const K = KW, C = CAM_W, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const lift = LIFT * sm(clamp(o.lift || 0)), up = p => [p[0], p[1], p[2] + lift], Ku = { P: p => K.P(up(p)) };
  const Su = solids({ ...K, P: p => K.P(up(p)), poly: (q, fl, st) => K.poly(q.map(up), fl, st), line: (q, st) => K.line(q.map(up), st), face: (q, ...a) => K.face(q.map(up), ...a), cut: (q, ...a) => K.cut(q.map(up), ...a) }, { ...C, P: p => C.P(up(p)), D: p => C.D(up(p)) });
  const wheelOn = clamp(o.wheel === undefined ? 1 : o.wheel), wout = 1 - wheelOn;
  const L = o.L === undefined ? NEW : o.L, cal = clamp(o.cal || 0), bolts = clamp(o.bolts || 0);
  const spin = (o.th || 0) * deg;
  let s = '';
  // ground with a grid; it stays put while the car rises
  { const QG = plane(K, (u, v) => [u, v, GROUND]);
    s += QG.poly(QG.rect(-420, 640, -900, 760), mix(PAL.ground, PAL.dim, 0.05), ST('lo', 1, 0.6));
    for (let u = -400; u <= 640; u += 80) s += QG.line([[u, -900], [u, 760]], PAL.dim, 0.7, 'stroke-opacity="0.22"');
    for (let v = -880; v <= 760; v += 80) s += QG.line([[-420, v], [640, v]], PAL.dim, 0.7, 'stroke-opacity="0.22"');
    // the tyre's contact shadow while it's on the ground
    if (wheelOn > 0.01 && lift < 5) s += QG.poly(QG.rect(-50, 150, -90, 90), mix(PAL.ground, '#000000', 0.25), 'opacity="0.5"'); }
  // trolley jack (on the ground, its saddle under the jacking point) and the axle stand
  const jack = clamp(o.jack || 0), stand = clamp(o.stand || 0), sill = BODY.sill + lift;
  if (jack > 0.01) { let q = '';
    q += S.box(140, 470, JACKY - 70, JACKY + 70, GROUND, GROUND + 70, 'lo', lit('jack'));
    for (const [x, y] of [[170, JACKY - 70], [170, JACKY + 70], [440, JACKY - 70], [440, JACKY + 70]]) q += S.tube([x, y - 6 * Math.sign(y - JACKY), GROUND + 24], [x, y + 8 * Math.sign(y - JACKY), GROUND + 24], 24, 'mid', false);
    q += wire(K, [[300, JACKY, GROUND + 70], [180, JACKY, sill - 40]], 9, STEEL, { lit: lit('jack') });
    q += S.box(60, 200, JACKY - 30, JACKY + 30, sill - 44, sill - 30, 'mid', lit('jack'));
    q += S.box(118, 142, JACKY - 30, JACKY + 30, sill - 30, sill, 'mid', lit('jack'));
    q += wire(K, [[460, JACKY, GROUND + 60], [700, JACKY, GROUND + 330]], 5, STEEL, { rf: 2 });
    s += `<g opacity="${f(jack)}">${q}</g>`; }
  if (stand > 0.01) { let q = ''; const SX = 40, SY = JACKY - 190, top = sill;
    for (const a of [0, 120, 240]) { const c = [SX + 110 * Math.cos(a * deg), SY + 110 * Math.sin(a * deg), GROUND]; q += wire(K, [c, [SX, SY, GROUND + 120]], 5, STEEL, { lit: lit('stand'), rf: 2 }); }
    q += S.tube([SX, SY, GROUND + 100], [SX, SY, top - 70], 17, 'mid', lit('stand')) + S.tube([SX, SY, top - 70], [SX, SY, top - 16], 12, 'hi', lit('stand'));
    q += S.box(SX - 26, SX + 26, SY - 26, SY + 26, top - 16, top, 'hi', lit('stand'));
    s += `<g opacity="${f(stand)}">${q}</g>`; }
  // inside the arch: the liner (seen through the hole), the strut and spring, the dust shield
  { const A = range(12 * deg, 168 * deg, 40).map(a => [BODY.x, BODY.arch * Math.cos(a), BODY.arch * Math.sin(a) - 30]), B = A.map(p => [-160, p[1] * 0.97, p[2] * 0.97 - 10]);
    s += K.poly(A.concat(B.slice().reverse()).map(up), mix(PAL.ground, '#000000', 0.18), ST('lo', 1));
    for (let k = 1; k < 6; k++) { const x = lerp(BODY.x, -160, k / 6); s += K.line(A.map(p => up([x, p[1] * (1 - 0.03 * k / 6), p[2] * (1 - 0.03 * k / 6) - 10 * k / 6])), ST('lo', 0.8, 0.5)); }
    // strut: body down to the knuckle, coil spring around its top half
    s += Su.tube([-95, 30, 380], [-80, 10, 120], 26, 'lo', false) + Su.tube([-80, 10, 120], [-70, 5, 40], 34, 'lo', false);
    const coil = range(0, 1, 140).map(u => { const a = u * 2 * Math.PI * 6.5, c = [lerp(-98, -86, u), lerp(32, 18, u), lerp(400, 190, u)]; return [c[0] + 62 * Math.cos(a), c[1] + 62 * Math.sin(a), c[2]]; });
    s += `<polyline points="${coil.map(p => pt(K.P(up(p)))).join(' ')}" fill="none" stroke="${mix(PAL.ground, PAL.line, 0.45)}" stroke-width="7" stroke-linejoin="round"/>`;
    s += `<polyline points="${coil.map(p => pt(K.P(up(p)))).join(' ')}" fill="none" stroke="${PAL.ground}" stroke-width="1.2" stroke-opacity="0.5"/>`;
    // lower arm and the knuckle behind the hub
    s += Su.box(-150, -60, -40, 40, -120, -80, 'lo') + Su.tube([-90, 0, 0], [-40, 0, 0], 66, 'lo', false);
    s += ringPath(K, circYZ(-30, 152).map(up), circYZ(-30, 70).map(up), fillFor('lo', 0.5), ST('lo', 1)); }
  // ---- the brake: things behind the disc, the disc, things in front of it -----------------------------------------
  const X0 = DISC.h + L + PAD.bp, Lc = cal > 0 ? (o.Lcal === undefined ? L : o.Lcal) : L;
  const calX0 = cal > 0 ? DISC.h + Lc + PAD.bp : X0;
  const prot = 2 * (NEW - Lc);
  const lift1 = sm(clamp(cal * 2)), hang = sm(clamp(cal * 2 - 1));
  // CT0/FT0 place parts on the car; the items are drawn with Su, which adds the lift itself. CT adds it for raw K.
  const CT0 = calT(lift1, hang, o.hangOff || HANGOFF), FT0 = fixT, CT = p => up(CT0(p));
  // the carrier (with its clips and any pads in it) can come off: out past the disc's edge, then away, fading
  const carOff = clamp(o.carOff || 0), cOff = add(scl([0, Math.cos(CA), Math.sin(CA)], 150 * sm(clamp(carOff * 1.6))), [180 * sm(clamp(carOff * 1.6 - 0.6)), 0, 0]);
  const FTc = carOff > 0 ? p => add(fixT(p), cOff) : FT0, cOp = 1 - sm(clamp(carOff * 2 - 1));
  const fade = (arr, op) => op > 0.999 ? arr : arr.map(i => ({ ...i, draw: (S, K) => `<g opacity="${f(op)}">${i.draw(S, K)}</g>` }));
  const items = fade(carrierItems(FTc, o), cOp);
  const padsOut = clamp(o.padsOut || 0), padsIn = o.padsIn === undefined ? 1 : clamp(o.padsIn);
  if (padsOut < 0.999) items.push(...padItems(FTc, o, o.Lold === undefined ? L : o.Lold, 190 * sm(padsOut), 1 - sm(clamp(padsOut * 1.6 - 0.6)), 'old'));
  if (o.newPads && padsIn > 0.001) items.push(...padItems(FTc, o, NEW, 190 * (1 - sm(padsIn)), sm(clamp(padsIn * 1.6)), 'new'));
  items.push(...fade(clipItems(FTc, o, 1), cOp));
  // the two carrier bolts, through the carrier's base into the knuckle from behind; they back out inboard
  const cb = clamp(o.cbolts || 0); if (cOp > 0.01) for (const sg of [1, -1]) {
    const bx = -48 * sm(cb), bop = 1 - sm(clamp(cb * 2 - 1)), BL = lit('cbolts');
    items.push({ c: fixT([-60, 85, sg * 70]), side: 'back', key: 'cbolt' + sg, draw: S => `<g opacity="${f(bop * cOp)}">` + S.tube(add(fixT([-26 + bx, 85, sg * 70]), cOff), add(fixT([-62 + bx, 85, sg * 70]), cOff), 7, 'hi', BL) + S.tube(add(fixT([-62 + bx, 85, sg * 70]), cOff), add(fixT([-76 + bx, 85, sg * 70]), cOff), 13, 'hi', BL, { n: 6 }) + '</g>' }); }
  const calp = caliperItems(CT0, o, { X0: calX0, prot, bolt: 34 * sm(bolts) });
  const calItems = calp.I;
  const backs = items.filter(i => i.side === 'back'), fronts = items.filter(i => i.side === 'front');
  if (cal < 0.01) { backs.push(...calItems.filter(i => i.side === 'back')); fronts.push(...calItems.filter(i => i.side === 'front')); }
  s += sortDraw(backs, Su, Ku, { ...C, D: p => C.D(p) });
  // the disc: rim band with its vents, the outboard friction face, the hat, the studs
  // the hub behind the disc: flange face (rusty until cleaned) and the five studs; drawn before the disc's hat
  const dOff = clamp(o.discOff || 0), ddx = 300 * sm(dOff), dOp = (1 - sm(clamp(dOff * 2 - 1))) * (1 - 0.72 * clamp(o.ghost || 0));
  if (dOff > 0.01 || o.hub) { const HL = lit('hub'), hx = DISC.hatX - 1;
    s += Su.tube([hx - 14, 0, 0], [hx, 0, 0], 74, 'mid', HL, { n: 72 });
    { const ring = r => Array.from({ length: 61 }, (_, k) => up([hx + 0.4, r * Math.cos(k * Math.PI / 30), r * Math.sin(k * Math.PI / 30)])); s += K.line(ring(30), ST(HL ? 'lo' : 'hi', 1.4)) + K.line(ring(66), ST(HL ? 'lo' : 'mid', 1)); }
    const rust = clamp(o.rust || 0) * (1 - clamp(o.clean || 0));
    if (rust > 0.01) for (let k = 0; k < 70; k++) { const a = k * 2.399, r = 34 + 38 * ((k * 0.618) % 1), q = K.P(up([hx + 0.3, r * Math.cos(a), r * Math.sin(a)]));
      s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(1.2 + 2.2 * ((k * 0.37) % 1))}" fill="#b0623a" fill-opacity="${f(0.85 * rust)}"/>`; }
    if (o.brush > 0.01) { const w = Math.sin((t || 0) * 18) * 18, c = [hx + 4, 40 + w, 30], op = clamp(o.brush * 2), BL2 = lit('brush');
      let q = Su.box(c[0], c[0] + 10, c[1] - 26, c[1] + 26, c[2] - 6, c[2] + 6, 'hi', BL2) + Su.box(c[0] + 10, c[0] + 22, c[1] - 30, c[1] + 30, c[2] - 8, c[2] + 8, 'mid', BL2) + Su.tube([c[0] + 18, c[1] + 30, c[2]], [c[0] + 70, c[1] + 120, c[2] + 40], 6, 'mid', BL2);
      for (let k = -5; k <= 5; k++) q += K.line([up([c[0], c[1] + k * 4.6, c[2] - 5]), up([c[0] - 3, c[1] + k * 4.6, c[2] + 5])], ST('hi', 0.8));
      s += `<g opacity="${f(op)}">${q}</g>`; } }
  let discG = '';
  { const Kd = { P: p => K.P(up([p[0] + ddx, p[1], p[2]])) }, Sd = solids({ ...K, P: Kd.P, poly: (q, fl, st) => K.poly(q.map(p => up([p[0] + ddx, p[1], p[2]])), fl, st), line: (q, st) => K.line(q.map(p => up([p[0] + ddx, p[1], p[2]])), st), face: (q, ...a) => K.face(q.map(p => up([p[0] + ddx, p[1], p[2]])), ...a), cut: (q, ...a) => K.cut(q.map(p => up([p[0] + ddx, p[1], p[2]])), ...a) }, { ...C, P: p => C.P(up([p[0] + ddx, p[1], p[2]])), D: p => C.D(up([p[0] + ddx, p[1], p[2]])) });
    const U = p => up([p[0] + ddx, p[1], p[2]]); let d = '';
    const DL = lit('disc'), dcol = k => DL ? mix(PAL.lit, PAL.ground, 0.25 * (1 - k)) : fillFor('mid', k);
    d += Sd.tube([-DISC.h, 0, 0], [DISC.h, 0, 0], DISC.R, 'mid', DL, { n: 72 });
    for (let k = 0; k < 36; k++) { const a = spin + k * 10 * deg, n = [0, Math.cos(a), Math.sin(a)]; if (dot(n, C.d) < 0.08) continue;
      const q = [[-4, a - 0.05], [4, a - 0.05], [4, a + 0.05], [-4, a + 0.05]].map(([x, b]) => U([x, (DISC.R + 0.5) * Math.cos(b), (DISC.R + 0.5) * Math.sin(b)]));
      d += K.poly(q, mix(PAL.ground, '#000000', 0.25), ''); }
    d += ringPath(K, circYZ(DISC.h + 0.2, DISC.R - 0.5).map(U), circYZ(DISC.h + 0.2, DISC.hat + 1).map(U), dcol(0.75), DL ? LITS : ST('hi', 1));
    for (let r = 98; r < 136; r += 5) d += K.line(circYZ(DISC.h + 0.3, r).map(U), `stroke="${DL ? PAL.ground : PAL.line}" stroke-width="0.6" stroke-opacity="${DL ? 0.25 : 0.14}" fill="none"`);
    // a worn disc: deep grooves, blue heat marks and cracks (each fades in with its option)
    const sc = clamp(o.scored || 0), ht = clamp(o.heat || 0), cr = clamp(o.cracks || 0), LS = lit('scores');
    if (sc > 0.01) for (const r of [101, 106.5, 113, 119.5, 124, 130]) d += K.line(circYZ(DISC.h + 0.35, r).map(U), `stroke="${LS ? PAL.lit : PAL.line}" stroke-width="${LS ? 2.6 : 1.6}" stroke-opacity="${f(0.8 * sc)}" fill="none"`);
    if (ht > 0.01) for (const [a0, r] of [[0.6, 112], [2.4, 120], [4.1, 108], [5.3, 124]]) { const pts = range(0, 2 * Math.PI, 24).map(b => U([DISC.h + 0.4, (r + 9 * Math.cos(b)) * Math.cos(spin + a0 + 0.16 * Math.sin(b)), (r + 9 * Math.cos(b)) * Math.sin(spin + a0 + 0.16 * Math.sin(b))]));
      d += K.poly(pts, PAL.dim, `fill-opacity="${f(0.55 * ht)}" stroke="${lit('heat') ? PAL.lit : PAL.dim}" stroke-width="${lit('heat') ? 2 : 1}" stroke-opacity="${f(ht)}"`); }
    if (cr > 0.01) for (const a0 of [1.2, 3.3, 5.0]) { const a = spin + a0; d += K.line([U([DISC.h + 0.4, 138 * Math.cos(a), 138 * Math.sin(a)]), U([DISC.h + 0.4, 124 * Math.cos(a + 0.03), 124 * Math.sin(a + 0.03)]), U([DISC.h + 0.4, 116 * Math.cos(a - 0.02), 116 * Math.sin(a - 0.02)])], `stroke="${lit('cracks') ? PAL.lit : PAL.line}" stroke-width="2.2" stroke-opacity="${f(cr)}" fill="none"`); }
    // a new disc's anti-rust oil: a sheen of diagonal strokes until it's sprayed off
    const oil = clamp(o.oil || 0); if (oil > 0.01) for (let k = -7; k <= 7; k++) { const pts = range(-1, 1, 40).map(u => [k * 20 + 40 * u, 140 * u]);
      let seg = []; const flush = () => { if (seg.length > 1) d += K.line(seg.map(([y, z]) => U([DISC.h + 0.45, y, z])), `stroke="${PAL.dim}" stroke-width="5" stroke-opacity="${f(0.25 * oil)}" stroke-linecap="round" fill="none"`); seg = []; };
      for (const q of pts) { const r = Math.hypot(q[0], q[1]); if (r > DISC.hat + 4 && r < DISC.R - 4) seg.push(q); else flush(); } flush(); }
    const lipL = lit('lip'); d += K.line(circYZ(DISC.h + 0.4, 136.5).map(U), lipL ? `stroke="${PAL.lit}" stroke-width="4" fill="none" stroke-opacity="0.95"` : `stroke="${PAL.line}" stroke-width="${1 + 2 * clamp(o.biglip || 0)}" fill="none" stroke-opacity="0.35"`);
    d += Sd.tube([DISC.h, 0, 0], [DISC.hatX, 0, 0], DISC.hat, 'mid', DL, { n: 72 });
    d += K.poly(circYZ(DISC.hatX + 0.2, 35, 48).map(U), mix(PAL.ground, '#000000', 0.3), ST('lo', 1));
    const am = spin + 54 * deg, Tn = [Math.sin(am), -Math.cos(am)], Rn = [Math.cos(am), Math.sin(am)];
    d += faceText({ P: p => K.P(U(p)) }, (u, v) => [DISC.hatX + 0.3, u * Tn[0] + v * Rn[0], u * Tn[1] + v * Rn[1]], 0, 64, 8.5, 'MIN TH 24', { fill: lit('min') ? PAL.lit : PAL.line, op: lit('min') ? 1 : 0.55, w: 700 });
    for (let k = 0; k < 5; k++) { const a = spin + (90 + 72 * k) * deg; d += K.poly(circYZ(DISC.hatX + 0.25, 8, 20).map(p => U([p[0], p[1] + 57 * Math.cos(a), p[2] + 57 * Math.sin(a)])), mix(PAL.ground, '#000000', 0.3), ST('lo', 0.8)); }
    discG = `<g opacity="${f(dOp)}">${d}</g>`; }
  // studs and the hub nub (on the hub, so they stay when the disc comes off): in front of the disc while it's on them
  let studG = Su.tube([DISC.hatX, 0, 0], [DISC.hatX + 16, 0, 0], 31, 'lo', false);
  for (let k = 0; k < 5; k++) { const a = spin + (90 + 72 * k) * deg; studG += Su.tube([DISC.hatX - 14, 57 * Math.cos(a), 57 * Math.sin(a)], [DISC.hatX + 38 * (1 - 0.6 * wheelOn), 57 * Math.cos(a), 57 * Math.sin(a)], 6.5, 'hi', false); }
  s += ddx > 30 ? studG + discG : discG + studG;
  // tools at the hub: retaining-screw driver, mallet on the hat, brake-cleaner spray
  s += toolsSvg(Su, K, up, o, t, lit, spin, ddx);
  s += sortDraw(fronts, Su, Ku, C);
  // the caliper once it's lifted off: hose, hanging wire, then the caliper itself
  const hoseA = CT([calp.hb - 10, 140, -22]), hoseB = up([-110, -70, 250]);
  const hoseSvg = wire(K, [hoseA, lerp3(hoseA, hoseB, 0.35, [-60, 0, 60]), hoseB], 6, RUB, { lit: lit('hose'), rf: 60 });
  if (cal >= 0.01) {
    s += hoseSvg + sortDraw(calItems, Su, Ku, C);
    if (hang > 0.05) { const h0 = CT([-30, 172, 0]), h1 = up([-90, 85, 280]); s += `<polyline points="${[h0, lerp3(h0, h1, 0.5, [0, 0, 25]), h1].map(p => pt(K.P(p))).join(' ')}" fill="none" stroke="${lit('hook') ? PAL.lit : STEEL}" stroke-width="${lit('hook') ? 4 : 2.6}" stroke-linecap="round" stroke-linejoin="round" opacity="${f(clamp(hang * 3))}"/>`; }
  } else s += hoseSvg;
  // the body side: a panel with the arch cut out of it, a lip round the arch, the door gap and the sill
  { const a0 = Math.asin((BODY.sill - (-30)) / BODY.arch), arc = range(Math.PI - a0, a0, 60).map(a => [BODY.x, BODY.arch * Math.cos(a), BODY.arch * Math.sin(a) - 30]);
    const panel = [[BODY.x, BODY.y0, BODY.sill]].concat(arc, [[BODY.x, BODY.y1, BODY.sill], [BODY.x, BODY.y1, BODY.top], [BODY.x, BODY.y0, BODY.top]]).map(up);
    s += K.poly(panel, fillFor('lo', 0.62), ST('mid', 1.4));
    const lip = range(Math.PI - a0, a0, 60).map(a => [BODY.x + 2, (BODY.arch + 26) * Math.cos(a), (BODY.arch + 26) * Math.sin(a) - 30]).map(up);
    s += K.line(lip, ST('mid', 1.2, 0.7));
    s += K.line([[BODY.x + 1, -590, BODY.sill + 10], [BODY.x + 1, -600, BODY.top]].map(up), ST('mid', 1.3, 0.8));
    s += K.line([[BODY.x + 1, BODY.y0, BODY.sill + 46], [BODY.x + 1, -BODY.arch - 40, BODY.sill + 46]].map(up), ST('mid', 1, 0.5));
    s += K.line([[BODY.x + 1, BODY.arch + 40, 300], [BODY.x + 1, BODY.y1, 300]].map(up), ST('mid', 1, 0.5));
    s += K.line([[BODY.x + 1, BODY.y0, 300], [BODY.x + 1, -BODY.arch - 40, 300]].map(up), ST('mid', 1, 0.5));
    // jacking point: a notch in the sill
    s += K.poly([[BODY.x - 40, JACKY - 30, BODY.sill], [BODY.x - 40, JACKY + 30, BODY.sill], [BODY.x - 40, JACKY + 30, BODY.sill - 12], [BODY.x - 40, JACKY - 30, BODY.sill - 12]].map(up), lit('jackpt') ? PAL.lit : fillFor('mid', 0.5), lit('jackpt') ? LITS : ST('mid', 1)); }
  // the wheel: tread, sidewall, rim lip, barrel, five spokes, hub and nuts; slides off outboard and fades
  if (wheelOn > 0.005) {
    const dx = 300 * sm(wout), sp = spin, X = x => x + dx, op = clamp(wheelOn * 1.8);
    const Wp = p => up([p[0] + dx, p[1], p[2]]);
    const TA = circYZ(X(150), 312, 96), TB = circYZ(X(-55), 312, 96), all = TA.concat(TB).map(Wp).map(p => K.P(p));
    const hull = Pl.lib.hull ? Pl.lib.hull(all.map((p, i) => [p[0], p[1], i])) : all;
    let q = `<path d="M${hull.map(pt).join('L')}Z M${TA.map(p => pt(K.P(Wp(p)))).join('L')}Z" fill-rule="evenodd" fill="${fillFor('lo', 0.45)}" ${ST('lo', 1.3)}/>`;
    // tread blocks on the visible part of the tread
    for (let k = 0; k < 64; k++) { const a = sp + k * 5.625 * deg, n = [0, Math.cos(a), Math.sin(a)]; if (dot(n, C.d) < 0.1) continue;
      q += K.line([[X(140), 313 * Math.cos(a), 313 * Math.sin(a)], [X(-45), 313 * Math.cos(a + 0.03), 313 * Math.sin(a + 0.03)]].map(Wp), ST('lo', 0.8, 0.5)); }
    const sideA = circYZ(X(150), 312, 96).map(Wp), sideB = circYZ(X(150), 206, 96).map(Wp);
    q += ringPath(K, sideA, sideB, fillFor('lo', 0.7), ST('lo', 1.2));
    q += K.line(circYZ(X(151), 262, 96).map(Wp), ST('lo', 0.8, 0.4));
    q += faceText({ P: p => K.P(Wp(p)) }, (u, v) => [X(150.5), u, v], 0, 270, 15, '205/55 R16', { fill: PAL.line, op: 0.35, w: 600 });
    q += ringPath(K, circYZ(X(151), 206, 96).map(Wp), circYZ(X(151), 192, 96).map(Wp), fillFor('hi', 0.5), ST('hi', 1.2));
    q += ringPath(K, circYZ(X(151), 192, 96).map(Wp), circYZ(X(108), 186, 96).map(Wp), mix(PAL.ground, '#000000', 0.2), '');
    // spokes: each a tapered blade from the hub to the rim
    for (let k = 0; k < 5; k++) { const a = sp + (18 + 72 * k) * deg, w0 = 0.32, w1 = 0.16;
      const blade = [[X(122), 66 * Math.cos(a - w0), 66 * Math.sin(a - w0)], [X(112), 188 * Math.cos(a - w1), 188 * Math.sin(a - w1)], [X(112), 188 * Math.cos(a + w1), 188 * Math.sin(a + w1)], [X(122), 66 * Math.cos(a + w0), 66 * Math.sin(a + w0)]];
      q += K.poly(blade.map(Wp), fillFor('hi', 0.62), ST('hi', 1.2)); }
    q += Su.tube([X(112), 0, 0].map((v, i) => v), [X(124), 0, 0], 72, 'hi', false);
    // nuts in a star pattern: lit in order when o.star says so
    const nl = lit('nuts');
    for (let k = 0; k < 5; k++) { const a = sp + (90 + 72 * k) * deg, c = [X(124), 57 * Math.cos(a), 57 * Math.sin(a)], on = nl || (o.star > 0.01 && o.star > [0, 2, 4, 1, 3].indexOf(k) + 0.5);
      q += S.tube(Wp(c), Wp([c[0] + 14, c[1], c[2]]), 10, 'hi', on, { n: 6 });
      if (o.star > 0.01) { const qq = K.P(Wp([c[0] + 16, c[1] * 1.55, c[2] * 1.55])); q += `<text x="${f(qq[0])}" y="${f(qq[1] + 4)}" font-family="Barlow Condensed" font-weight="700" font-size="15" text-anchor="middle" fill="${on ? PAL.lit : PAL.line}" fill-opacity="${on ? 1 : 0.5}">${[0, 2, 4, 1, 3].indexOf(k) + 1}</text>`; } }
    q += Su.tube([X(124), 0, 0], [X(130), 0, 0], 28, 'mid', false);
    s += `<g opacity="${f(op)}">${q}</g>`;
  }
  if (o.dbg) o.dbg.forEach((p, i) => { const q = K.P(p); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="6" fill="red"/><text x="${f(q[0] + 8)}" y="${f(q[1])}" fill="red" font-size="20">${i}</text>`; });
  return s;
}
// tools for the disc job, all off by default: the disc's retaining screw (+ impact driver), a mallet on the hat,
// a can of brake cleaner spraying the face. ddx is how far the disc has slid off the studs.
function toolsSvg(S, K, up, o, t, lit, spin, ddx) {
  let s = ''; t = t || 0;
  const sa = spin + 126 * deg, sp = [DISC.hatX + ddx, 40 * Math.cos(sa), 40 * Math.sin(sa)];
  if (o.hasScrew) { const out = sm(clamp(o.screw || 0)), op = 1 - sm(clamp((o.screw || 0) * 2 - 1)), sx = sp[0] + 50 * out, L = lit('screw');
    if (op > 0.01) s += `<g opacity="${f(op)}">` + S.tube([sx - 14, sp[1], sp[2]], [sx, sp[1], sp[2]], 3.5, 'mid', L) + S.tube([sx, sp[1], sp[2]], [sx + 3, sp[1], sp[2]], 8, 'hi', L) + '</g>';
    const dr = clamp(o.driver || 0);
    if (dr > 0.01) { const x0 = sx + 3 + 4 * (1 - dr), DLt = lit('driver'), jig = 1.5 * Math.sin(t * 60) * (o.screw > 0.02 && o.screw < 0.98 ? 1 : 0);
      let q = S.tube([x0, sp[1], sp[2]], [x0 + 34, sp[1], sp[2]], 3, 'hi', DLt) + S.tube([x0 + 34, sp[1] + jig, sp[2]], [x0 + 130, sp[1] + jig, sp[2]], 17, 'mid', DLt, { n: 24 });
      q += S.tube([x0 + 130, sp[1] + jig, sp[2]], [x0 + 150, sp[1] + jig, sp[2]], 13, 'lo', false) + S.tube([x0 + 110, sp[1] + jig, sp[2] - 14], [x0 + 110, sp[1] + jig + 20, sp[2] - 120], 11, 'lo', DLt);
      s += `<g opacity="${f(dr)}">${q}</g>`; } }
  const ml = clamp(o.mallet || 0);
  if (ml > 0.01) { const a = spin + 126 * deg, n = [0, Math.cos(a), Math.sin(a)], xm = (DISC.h + DISC.hatX) / 2 + ddx, b = 30 * Math.pow(Math.max(0, Math.sin(t * 7)), 0.6);
    const rim = add([xm, 0, 0], scl(n, DISC.hat)), h0 = add(rim, scl(n, 2 + b)), h1 = add(rim, scl(n, 74 + b)), mid = scl(add(h0, h1), 0.5), ML = lit('mallet');
    let q = S.tube(add(mid, [8, 0, 0]), add(mid, [210, 0, 40]), 7, 'mid', false) + S.tube(h1, h0, 24, 'lo', ML, { n: 28 });
    s += `<g opacity="${f(ml)}">${q}</g>`; }
  const mc = clamp(o.micro || 0);
  if (mc > 0.01) { const a = spin + (o.microA === undefined ? -118 : o.microA) * deg, Pq = (x, r) => [x + ddx, r * Math.cos(a), r * Math.sin(a)], h = DISC.h, ML = lit('micro'), gap = 30 * (1 - sm(clamp(mc * 1.5)));
    let q = S.tube(Pq(-h - 16, 124), Pq(-h - 16, 205), 6, 'mid', ML) + S.tube(Pq(-h - 16, 205), Pq(h + 36, 205), 6, 'mid', ML) + S.tube(Pq(h + 36, 205), Pq(h + 36, 140), 6, 'mid', ML);
    q += S.tube(Pq(-h - 16, 124), Pq(-h - gap * 0.3, 124), 4.5, 'hi', ML) + S.tube(Pq(h + gap, 124), Pq(h + 100, 124), 4, 'hi', ML) + S.tube(Pq(h + 36, 124), Pq(h + 70, 124), 9, 'mid', ML, { n: 24 }) + S.tube(Pq(h + 70, 124), Pq(h + 104, 124), 12, 'lo', ML, { n: 24 });
    const tp = K.P(up(Pq(0, 232))), txt = o.microText || '';
    if (txt) q += `<rect x="${f(tp[0] - 34)}" y="${f(tp[1] - 12)}" width="68" height="22" rx="3" fill="${PAL.ground}" stroke="${ML ? PAL.lit : PAL.line}" stroke-width="1.6"/><text x="${f(tp[0])}" y="${f(tp[1] + 5)}" font-family="Barlow Condensed" font-weight="700" font-size="15" text-anchor="middle" fill="${ML ? PAL.lit : PAL.line}">${txt}</text>`;
    s += `<g opacity="${f(mc)}">${q}</g>`; }
  const sy = clamp(o.spray || 0);
  if (sy > 0.01) { const nz = [DISC.h + 190, -20, 160], tgt = [DISC.h + 2, 30, 90], SL = lit('spray');
    let q = S.tube([nz[0] + 8, nz[1], nz[2]], [nz[0] + 130, nz[1] + 26, nz[2] + 50], 26, 'mid', SL, { n: 28 }) + S.tube([nz[0], nz[1], nz[2]], [nz[0] + 10, nz[1] + 2, nz[2] + 4], 8, 'hi', false);
    for (let k = 0; k < 60; k++) { const u = ((k * 0.618 + t * 1.7) % 1), ang = k * 2.4, w = 6 + 60 * u, p = [lerp(nz[0], tgt[0], u), lerp(nz[1], tgt[1], u) + w * Math.cos(ang), lerp(nz[2], tgt[2], u) + w * Math.sin(ang)];
      const qq = K.P(up(p)); q += `<circle cx="${f(qq[0])}" cy="${f(qq[1])}" r="${f(1 + 2 * u)}" fill="${PAL.dim}" fill-opacity="${f(0.7 * (1 - u * 0.6))}"/>`; }
    s += `<g opacity="${f(sy)}">${q}</g>`; }
  return s;
}
function lerp3(a, b, u, off = [0, 0, 0]) { return [0, 1, 2].map(i => lerp(a[i], b[i], u) + off[i]); }
// world points for callouts (car on the ground; the story adds the lift)
const WP = {
  caliper: fixT([20, 160, 0]), pads: fixT([DISC.h + 6, 120, 30]), disc: [DISC.h, 0, -110], lip: [DISC.h, 136 * Math.cos(-40 * deg), 136 * Math.sin(-40 * deg)],
  hat: [DISC.hatX, 40, 52], bolts: fixT([-90, 160, 90]), boltsB: fixT([-90, 160, -90]), carrier: fixT([22, 150, -70]), clips: fixT([22, 120, 60]),
  hose: [-60, -120, 280], hookAt: lerp3(calT(1, 1)([-30, 172, 0]), [-90, 85, 280], 0.55), hoseAt: lerp3(calT(1, 1)([-40, 140, -22]), [-110, -70, 250], 0.6),
  calHung: calT(1, 1)([0, 120, 0]), jackpt: [BODY.x - 40, JACKY, BODY.sill], stand: [40, JACKY - 190, -200], nuts: [124, 57, 0], wheel: [150, 0, -150], strut: [-90, 20, 300]
};

// ==== K: the caliper off the car, cut in half, the piston pushed home with a G-clamp ==============================
// Section plane y = 0: x axial (+x toward the fingers), z radial (up). The back half (y >= 0) is drawn solid.
// HF = 0 is the mouth of the bore; the fingers' inner face sits 59 mm away (room for two new pads and the disc).
const CAM_K = camera(-24, 14), KK = kit(CAM_K);
const KG = { HF: 0, XF: 2 * PAD.bp + 2 * NEW + 2 * DISC.h, ZP: 116, RB: 27, hb: -56 };
function viewK(t, o = {}) {
  const K = KK, C = CAM_K, S = solids(K, C), Q = section(K, C), lit = k => !!(o.lit && o.lit[k]);
  const { HF, XF, ZP, RB, hb } = KG, push = clamp(o.push || 0), prot = 2 * (NEW - PAD.old) * (1 - sm(push)), pf = HF + prot;
  const CL = lit('caliper'), PLt = lit('piston'), FLd = lit('fluid') || o.flowBack;
  let s = '';
  // the back half: body blocks and the round bore
  s += S.ext([[hb, 82], [HF, 82], [HF, 150], [hb, 150]], ([u, v], w) => [u, w, v], 0, 46, 'mid', CL);
  s += S.ext([[hb, 150], [XF + 12, 150], [XF + 12, 170], [hb, 170]], ([u, v], w) => [u, w, v], 0, 46, 'mid', CL);
  s += S.ext([[XF, 96], [XF + 12, 96], [XF + 12, 150], [XF, 150]], ([u, v], w) => [u, w, v], 14, 46, 'mid', CL);
  s += S.half([HF + 0.5, 0, ZP], [hb + 10, 0, ZP], RB, 'lo', { cap: false });
  // the hose up out of the back of the housing
  s += wire(K, [[hb + 14, 0, 168], [hb + 14, 0, 220], [hb - 30, 20, 300]], 6, RUB, { lit: lit('hose'), rf: 40 });
  // fluid: the bore behind the piston and the drilling up to the hose
  const fc = FLd ? PAL.lit : mix(PAL.ground, PAL.lit, 0.45);
  s += Q.poly(Q.rect(hb + 10, pf - 40, ZP - RB, ZP + RB), fc, '') + Q.poly(Q.rect(hb + 10, hb + 18, ZP + RB - 2, 170), fc, '');
  // piston: a cup open toward the pad, walls cut, standing out of the bore by prot
  s += Q.round(pf - 40, pf, ZP - RB, ZP + RB, PLt) + Q.poly(Q.rect(pf - 26, pf, ZP - RB + 6, ZP + RB - 6), mix(PAL.ground, PAL.dim, 0.1), ST('mid', 1));
  // body cut faces: housing round the bore (with the seal groove), bridge, fingers (cut through the window)
  s += Q.cut([[hb, 82], [HF, 82], [HF, ZP - RB], [hb + 10, ZP - RB], [hb + 10, ZP + RB], [HF, ZP + RB], [HF, 150], [XF + 12, 150], [XF + 12, 170], [hb, 170], [hb, 82]].concat([]));
  s += Q.cutR(hb + 10, hb + 18, ZP + RB, 150).replace(/fill="url\(#hatch\)"/, 'fill="none"');
  s += Q.cutR(XF, XF + 12, 128, 150);
  s += Q.poly(Q.rect(hb + 10, hb + 18, ZP + RB, 170), fc, '');
  if (CL) s += Q.poly([[hb, 82], [HF, 82], [HF, 150], [XF + 12, 150], [XF + 12, 170], [hb, 170]], 'none', `stroke="${PAL.lit}" stroke-width="3" vector-effect="non-scaling-stroke"`);
  // square seal in its groove near the mouth, and the dust boot from the mouth to the piston
  for (const sg of [1, -1]) { const zw = ZP + sg * RB, zo = ZP + sg * (RB + 6), tw = 1.2 * (1 - push);
    s += Q.poly([[-12, zo], [-4, zo], [-4 - tw, zw], [-12 - tw, zw]], lit('seal') ? PAL.lit : mix(PAL.ground, PAL.line, 0.55), ST('hi', 1));
    s += `<polyline points="${Q.pts([[HF, ZP + sg * (RB + 6)], [HF + 4, ZP + sg * (RB + 5)], [Math.max(pf - 4, HF + 5), ZP + sg * (RB + 0.6)]])}" fill="none" stroke="${mix(PAL.ground, PAL.dim, 0.55)}" stroke-width="2.4"/>`; }
  // the old pad lying on the piston (cut)
  const cl = clamp(o.clamp || 0);
  if (cl > 0.01) { let q = ''; const lc = lit('clamp');
    q += S.ext([[pf, 92], [pf + PAD.bp, 92], [pf + PAD.bp, 140], [pf, 140]], ([u, v], w) => [u, w, v], 0, 40, 'hi') + Q.cut(Q.rect(pf, pf + PAD.bp, 92, 140));
    q += S.ext([[pf + PAD.bp, 96], [pf + PAD.bp + PAD.old, 96], [pf + PAD.bp + PAD.old, 136], [pf + PAD.bp, 136]], ([u, v], w) => [u, w, v], 0, 40, 'mid') + Q.poly(Q.rect(pf + PAD.bp, pf + PAD.bp + PAD.old, 96, 136), LINING, ST('hi', 1.2));
    // G-clamp: swivel pad on the old pad, screw out through the finger window, frame over the top to an anvil on the housing's back
    const sx = pf + PAD.bp + PAD.old, fb = XF + 34, top = 236;
    q += S.tube([sx, 0, ZP], [sx + 5, 0, ZP], 12, 'hi', lc) + S.tube([sx + 5, 0, ZP], [fb + 60, 0, ZP], 5, 'hi', lc);
    for (let x = sx + 10; x < fb + 56; x += 3) q += `<line x1="${f(K.P([x, -5, ZP - 4])[0])}" y1="${f(K.P([x, -5, ZP - 4])[1])}" x2="${f(K.P([x + 1.5, -5, ZP + 4])[0])}" y2="${f(K.P([x + 1.5, -5, ZP + 4])[1])}" stroke="${lc ? PAL.ground : PAL.line}" stroke-opacity="0.35" stroke-width="0.8"/>`;
    q += S.tube([fb + 60, 0, ZP - 34], [fb + 60, 0, ZP + 34], 4, 'hi', lc);
    const frame = [[fb, ZP - 12], [fb + 16, ZP - 12], [fb + 16, top], [hb - 26, top], [hb - 26, ZP - 12], [hb - 10, ZP - 12], [hb - 10, top - 16], [fb, top - 16]];
    q += S.ext(frame, ([u, v], w) => [u, w, v], -9, 9, 'mid', lc);
    q += S.tube([hb - 10, 0, ZP], [hb, 0, ZP], 11, 'hi', lc);
    s += `<g opacity="${f(cl)}">${q}</g>`;
    // the screw's turn arrow
    if (o.turn) { const c = K.P([fb + 60, 0, ZP]), r = 46, a0 = (t * 160) % 360;
      s += `<path d="M${f(c[0] + r * Math.cos(a0 * deg))},${f(c[1] + r * 0.45 * Math.sin(a0 * deg))} A${r},${f(r * 0.45)} 0 0 1 ${f(c[0] + r * Math.cos((a0 + 120) * deg))},${f(c[1] + r * 0.45 * Math.sin((a0 + 120) * deg))}" fill="none" stroke="${PAL.lit}" stroke-width="4" stroke-linecap="round" stroke-opacity="${f(clamp(o.turn))}"/>`; } }
  // fluid pushed back up the hose
  if (o.flowBack) for (let k = 0; k < 4; k++) { const ph = ((t * 0.9 + k / 4) % 1); const p = K.P(ph < 0.5 ? lerp3([hb + 14, 0, 150], [hb + 14, 0, 220], ph * 2) : lerp3([hb + 14, 0, 220], [hb - 30, 20, 300], ph * 2 - 1)); s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="5" fill="${PAL.lit}" ${LITS} fill-opacity="${f(Math.sin(Math.PI * ph))}"/>`; }
  if (push > 0.01 && push < 0.99 && o.arrow !== 0) s += S.arrow([pf + 30, -2, ZP + 50], [pf - 6, -2, ZP + 50], PAL.lit, 3, 11);
  return s;
}
const KPt = { piston: [-20, 0, 140], clamp: [40, 0, 236], hose: [-60, 0, 250], fingers: [KG.XF + 6, 0, 160], seal: [-8, 0, 149], fluid: [-40, 0, 116], oldpad: [10, 0, 92] };

// ==== P: a cut through the pads and disc ==========================================================================
// Section plane y = 0 holds x (axial, +x outboard) and z (radial, up from the hub centre); solids run back to y = 70.
const CAM_P = camera(-18, 12), KPv = kit(CAM_P);
function viewP(t, o = {}) {
  const K = KPv, C = CAM_P, S = solids(K, C), Q = section(K, C), lit = k => !!(o.lit && o.lit[k]);
  const L = o.L === undefined ? NEW : o.L, dw = o.dwear || 0, D = 36;
  const EX = (prof, x0, x1) => ({ prof, x0, x1 });
  const ext = (prof, tone, l = false) => S.ext(prof, ([u, v], w) => [u, w, v], 0, D, tone, l);
  let s = '';
  // the disc segment: plates with the friction band worn by dw a side, leaving the lip at the outer edge
  const DL = lit('disc'), bed = clamp(o.bed || 0);
  const plateProf = sg => { const xo = sg * DISC.h, xi = sg * (DISC.h - DISC.plate), xw = sg * (DISC.h - dw);
    return sg > 0 ? [[xi, 80], [xo, 80], [xo, 95], [xw, 96], [xw, 135], [xo, 136], [xo, 140], [xi, 140]] : [[xo, 80], [xi, 80], [xi, 140], [xo, 140], [xo, 136], [xw, 135], [xw, 96], [xo, 95]]; };
  s += ext([[-DISC.h, 80], [DISC.h, 80], [DISC.h, 140], [-DISC.h, 140]], 'mid', DL);
  s += Q.poly(Q.rect(-DISC.h + DISC.plate, DISC.h - DISC.plate, 80, 140), mix(PAL.ground, '#000000', 0.2), '');
  for (let k = 0; k < 3; k++) { const z0 = 86 + 18 * k; s += Q.poly(Q.rect(-DISC.h + DISC.plate, DISC.h - DISC.plate, z0, z0 + 6), fillFor('mid', 0.4), ''); }
  for (const sg of [1, -1]) s += DL ? Q.poly(plateProf(sg), PAL.lit, LITS) : Q.cut(plateProf(sg));
  // the bedding layer: a thin, even film of pad material on both faces
  if (bed > 0.01) for (const sg of [1, -1]) { const x = sg * (DISC.h - dw); s += Q.poly(Q.rect(Math.min(x, x + sg * 0.9 * bed), Math.max(x, x + sg * 0.9 * bed), 96, 135), PAL.lit, `fill-opacity="${f(bed)}"`); }
  // scoring grooves when metal has been grinding on the disc
  if (o.score) for (const sg of [1, -1]) for (let z = 99; z < 134; z += 5) s += Q.poly([[sg * DISC.h, z], [sg * (DISC.h - 0.9 * o.score), z + 1.2], [sg * DISC.h, z + 2.4]], PAL.ground, '');
  // pads (lining L) on both sides; backing plate; the wear tab on the inboard pad
  const PL = lit('pads'), LT = lit('lining');
  const xin = -DISC.h + dw - 0.4, xout = DISC.h - dw + 0.4;
  const pad = sg => { const x0 = sg > 0 ? xout : xin, x1 = x0 + sg * L, x2 = x1 + sg * PAD.bp; let q = '';
    if (L > 0.05) q += ext([[Math.min(x0, x1), 96], [Math.max(x0, x1), 96], [Math.max(x0, x1), 134], [Math.min(x0, x1), 134]], 'mid', PL || LT) +
      Q.poly(Q.rect(Math.min(x0, x1), Math.max(x0, x1), 96, 134), PL || LT ? PAL.lit : LINING, PL || LT ? LITS : ST('hi', 1.3));
    if (L > 0.05) for (let z = 99; z < 133; z += 4) for (let u = 0.5; u < L - 0.3; u += 2.2) { const q2 = K.P(Q.P2(x0 + sg * u, z + (u * 7 % 3))); q += `<circle cx="${f(q2[0])}" cy="${f(q2[1])}" r="0.9" fill="${PL || LT ? PAL.ground : PAL.line}" fill-opacity="0.4"/>`; }
    q += ext([[Math.min(x1, x2), 90], [Math.max(x1, x2), 90], [Math.max(x1, x2), 142], [Math.min(x1, x2), 142]], 'hi', PL) + Q.cut(Q.rect(Math.min(x1, x2), Math.max(x1, x2), 90, 142));
    return { q, x1, x2 }; };
  const pi = pad(-1), po = pad(1);
  // wear tab: spring steel from the top of the inboard backing plate, bent over to hang 2.5 mm short of the plate's face
  { const xb = pi.x1, tip = xb + 2.5, TL = lit('tab'), path = [[pi.x2 + 1, 142], [pi.x2 + 1, 150], [tip - 1.5, 150], [tip, 146], [tip, 134.5]];
    const contact = L <= 2.6;
    s += `<polyline points="${Q.pts(path)}" fill="none" stroke="${TL ? PAL.lit : STEEL}" stroke-width="${TL ? 3.2 : 2.4}" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (contact && o.squeal) for (let k = 0; k < 4; k++) { const ph = (t * 1.6 + k / 4) % 1, c = K.P(Q.P2(tip, 140)), r = 3 + 14 * ph;
      s += `<path d="M${f(c[0] - r * 0.7)},${f(c[1] - r * 0.7)} A${f(r)},${f(r)} 0 0 0 ${f(c[0] - r * 0.7)},${f(c[1] + r * 0.7)}" fill="none" stroke="${PAL.lit}" stroke-width="1.2" stroke-opacity="${f(clamp(o.squeal) * (1 - ph))}" stroke-linecap="round"/>`; } }
  s += pi.q + po.q;
  // sparks off a backing plate grinding the disc
  if (o.sparks) for (let k = 0; k < 14; k++) { const ph = (t * 2.3 + k * 0.137) % 1, a = (-60 - 50 * ((k * 0.61) % 1)) * deg, z0 = 96 + 36 * ((k * 0.37) % 1), c = K.P(Q.P2(xin, z0)), len = 8 + 10 * ph, d = 22 * ph;
    s += `<line x1="${f(c[0] - d * Math.cos(a))}" y1="${f(c[1] + d * Math.sin(a) + 6 * ph * ph)}" x2="${f(c[0] - (d + len * 0.3) * Math.cos(a))}" y2="${f(c[1] + (d + len * 0.3) * Math.sin(a) + 6 * ph * ph)}" stroke="${PAL.lit}" stroke-width="1" stroke-opacity="${f(clamp(o.sparks) * (1 - ph))}" stroke-linecap="round"/>`; }
  // piston behind the inboard plate, fingers behind the outboard plate (both cut), the bridge over the top (cut)
  { const pf = pi.x2, fx = po.x2;
    s += Q.round(pf - 40, pf, 88, 144, lit('piston')) + Q.cutR(pf - 64, pf - 40, 80, 150) + Q.cutR(fx, fx + 14, 92, 150) + Q.cutR(pf - 64, fx + 14, 150, 170); }
  // grease on the back of the plates (fine) and a cross on the lining (never)
  if (o.grease) for (const x of [pi.x2 - 0.8, po.x2 + 0.8]) for (const z of [97, 116, 135]) { const q = K.P(Q.P2(x, z)); s += `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="1.3" ry="2.6" fill="${PAL.lit}" fill-opacity="${f(clamp(o.grease))}" ${LITS}/>`; }
  if (o.never) { const a = K.P(Q.P2(xout + L / 2, 104)), b = K.P(Q.P2(xout + L / 2, 128)), r = Math.abs(b[1] - a[1]) / 2, c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], op = clamp(o.never);
    s += `<g opacity="${f(op)}" stroke="${PAL.lit}" stroke-width="5" stroke-linecap="round"><line x1="${f(c[0] - r)}" y1="${f(c[1] - r)}" x2="${f(c[0] + r)}" y2="${f(c[1] + r)}"/><line x1="${f(c[0] + r)}" y1="${f(c[1] - r)}" x2="${f(c[0] - r)}" y2="${f(c[1] + r)}"/></g>`; }
  // dimension of the lining: ticks at the plate face and the disc face, below the pad
  if (o.dim) { const op = clamp(o.dim), z = 84, a = K.P(Q.P2(po.x1, z)), b = K.P(Q.P2(xout, z)), col = PAL.lit;
    s += `<g opacity="${f(op)}"><line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${col}" stroke-width="1"/>`;
    for (const p of [[po.x1, z], [xout, z]]) { const u = K.P(Q.P2(p[0], z - 4)), v = K.P(Q.P2(p[0], 92)); s += `<line x1="${f(u[0])}" y1="${f(u[1])}" x2="${f(v[0])}" y2="${f(v[1])}" stroke="${col}" stroke-width="0.8"/>`; }
    const m = K.P(Q.P2((po.x1 + xout) / 2, z - 9)); s += `<text x="${f(m[0])}" y="${f(m[1])}" font-family="Barlow Condensed" font-weight="700" font-size="7" text-anchor="middle" fill="${col}">${o.dimText || (L.toFixed(L < 5 ? 1 : 0) + ' MM')}</text></g>`; }
  // disc thickness gauge jaws across the lip and the worn band
  if (o.gauge) { const op = clamp(o.gauge), z = 118, xl = -DISC.h + dw, xr = DISC.h - dw;
    const jaw = (x, sg) => Q.poly([[x, z - 6], [x + sg * 6, z - 6], [x + sg * 6, 196], [x, 196]], fillFor('hi', 0.6), ST('hi', 1.2));
    s += `<g opacity="${f(op)}">${jaw(xl - 0.2, -1)}${jaw(xr + 0.2, 1)}${Q.poly(Q.rect(xl - 30, xr + 60, 196, 208), fillFor('hi', 0.5), ST('hi', 1.2))}</g>`; }
  return s;
}
const PP = { tab: [-DISC.h - 3, 0, 150], lining: [DISC.h + 6, 0, 116], disc: [0, 0, 120], lip: [DISC.h, 0, 138], piston: [-46, 0, 120], plate: [-DISC.h - 13, 0, 142] };

// ==== R: the fluid reservoir on the master cylinder ===============================================================
const CAM_R = camera(-30, 22), KR = kit(CAM_R);
function viewR(t, o = {}) {
  const K = KR, C = CAM_R, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const lvl = o.level === undefined ? 0.35 : clamp(o.level);
  let s = '';
  // booster drum behind, master cylinder body along y, two pipes out
  s += S.tube([0, 260, 0], [0, 150, 0], 150, 'lo', false);
  s += S.tube([0, 150, 0], [0, -150, 0], 34, 'mid', false) + S.tube([0, -150, 0], [0, -160, 0], 30, 'mid', false);
  for (const y of [-60, -120]) s += wire(K, [[34, y, -6], [80, y, -10], [110, y - 60, -90]], 5, STEEL, { lit: lit('pipe'), rf: 20 });
  // reservoir: a translucent tank on the cylinder, fluid inside, MIN and MAX marks, cap
  const X0 = -55, X1 = 55, Y0 = -140, Y1 = 60, Z0 = 32, Z1 = 132, zf = lerp(Z0 + 18, Z1 - 12, lvl);
  s += S.box(-14, 14, -110, -90, 24, Z0, 'mid') + S.box(-14, 14, 20, 40, 24, Z0, 'mid');
  s += S.box(X0, X1, Y0, Y1, Z0, Z1, 'lo').replace(/fill="([^"]*)"/g, `fill="${mix(PAL.ground, PAL.dim, 0.12)}" fill-opacity="0.85"`);
  const FL = lit('fluid') || o.flowBack; const fc = o.fluidCol || (FL ? mix(PAL.lit, PAL.ground, 0.15) : mix(PAL.ground, PAL.lit, 0.45));
  s += S.box(X0 + 2, X1 - 2, Y0 + 2, Y1 - 2, Z0 + 2, zf, 'mid').replace(/fill="([^"]*)"/g, `fill="${fc}" fill-opacity="0.8"`);
  const QF = plane(K, (u, v) => [u, Y0 - 0.5, v]);
  for (const [z, txt] of [[Z1 - 20, 'MAX'], [Z0 + 26, 'MIN']]) s += QF.line([[X0 + 6, z], [X1 - 30, z]], lit('marks') ? PAL.lit : PAL.line, lit('marks') ? 2.6 : 1.6) + faceText(K, (u, v) => [u, Y0 - 0.6, v], X1 - 26, z - 4, 13, txt, { fill: lit('marks') ? PAL.lit : PAL.line, anchor: 'start' });
  // the fluid's top surface line on the front face
  s += QF.line([[X0 + 2, zf], [X1 - 2, zf]], PAL.lit, 2);
  { const co = clamp(o.capOff || 0), cz = Z1 + 90 * sm(co), cx = -120 * sm(co); if (co > 0.01) s += S.tube([0, -60, Z1 - 2], [0, -60, Z1 + 8], 22, 'lo', false);
    s += `<g opacity="${f(1 - 0.85 * sm(clamp(co * 1.5 - 0.5)))}">` + S.tube([cx, -60, cz], [cx, -60, cz + 22], 34, 'hi', lit('cap')) + faceText(K, (u, v) => [u, v, cz + 22.3], cx, -64, 11, 'DOT 4', { fill: PAL.ground }).replace('font-size="11"', 'font-size="11"') + '</g>'; }
  if (o.flowBack) for (let k = 0; k < 4; k++) { const ph = ((t * 0.8 + k / 4) % 1), p = K.P(lerp3([0, -150, 10], [0, -40, zf - 8], ph)); s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="4.5" fill="${PAL.lit}" fill-opacity="${f(Math.sin(Math.PI * ph))}"/>`; }
  return s;
}
const RP = { tank: [55, -140, 100], max: [0, -140, 112], min: [0, -140, 58], cap: [0, -60, 154] };

// ==== D: the driver's view ========================================================================================
// x right, y forward, z up. The wheel's centre at the origin, its face tilted back 25 degrees.
const CAM_D = camera(-14, 22), KD = kit(CAM_D);
const PIV = [70, 420, -230];
function viewD(t, o = {}) {
  const K = KD, C = CAM_D, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]);
  const shake = (o.shake || 0) * (Math.sin(t * 41) * 0.6 + Math.sin(t * 67) * 0.4);
  const steer = (o.steer || 0) * deg + 1.2 * deg * shake;
  let s = '';
  // floor and firewall
  { const QF = plane(K, (u, v) => [u, v, -640]); s += QF.poly(QF.rect(-520, 520, -200, 560), mix(PAL.ground, PAL.dim, 0.06), ST('lo', 1));
    for (let u = -480; u <= 480; u += 60) s += QF.line([[u, -180], [u, 540]], PAL.dim, 0.6, 'stroke-opacity="0.2"');
    s += S.box(-520, 520, 560, 590, -640, -60, 'lo'); }
  // brake pedal: arm from the pivot, pad at the bottom; press swings it forward
  { const pumpP = o.pump > 0.01 ? o.pump * 0.9 * (0.5 - 0.5 * Math.cos(2 * Math.PI * t * 0.75)) : 0, press = Math.max(clamp(o.press || 0), pumpP), a = (26 - 32 * press) * deg + 0.6 * deg * shake, arm = 380;
    const pad = [PIV[0], PIV[1] - arm * Math.sin(a), PIV[2] - arm * Math.cos(a)];
    const PLd = lit('pedal');
    s += S.box(PIV[0] - 30, PIV[0] + 30, PIV[1] - 10, PIV[1] + 140, PIV[2] - 40, PIV[2] + 40, 'lo');
    s += wire(K, [PIV, [PIV[0], lerp(PIV[1], pad[1], 0.5) + 30, lerp(PIV[2], pad[2], 0.55)], pad], 9, STEEL, { lit: PLd, rf: 80 });
    s += S.box(pad[0] - 45, pad[0] + 45, pad[1] - 6, pad[1] + 6, pad[2] - 38, pad[2] + 38, 'mid', PLd);
    for (let z = -28; z <= 28; z += 9) s += K.line([[pad[0] - 40, pad[1] - 6.5, pad[2] + z], [pad[0] + 40, pad[1] - 6.5, pad[2] + z]], ST('lo', 1, 0.6));
    // travel marks on the floor: how far the pedal went
    if (o.travel) { const z = -638, y0 = 120, y1 = y0 + 240 * clamp(o.travel); s += `<polyline points="${[[pad[0] - 70, y0, z], [pad[0] - 70, y1, z]].map(p => pt(K.P(p))).join(' ')}" fill="none" stroke="${PAL.lit}" stroke-width="5" stroke-linecap="round"/>`; } }
  // dashboard with the binnacle: speedo, rev counter, the brake warning light between them
  { s += S.box(-520, 520, 260, 560, -80, 120, 'lo');
    s += S.box(-210, 210, 200, 300, 20, 190, 'mid');
    const QB = plane(K, (u, v) => [u, 199.5, v]);
    s += QB.poly(QB.rect(-196, 196, 32, 178), mix(PAL.ground, '#000000', 0.22), ST('mid', 1));
    for (const [cx, lab] of [[-100, 'KM/H'], [100, 'RPM']]) { s += QB.poly(QB.circ(cx, 105, 62, 48), mix(PAL.ground, PAL.dim, 0.1), ST('hi', 1.2));
      for (let k = 0; k <= 10; k++) { const a = (225 - 27 * k) * deg; s += QB.line([[cx + 52 * Math.cos(a), 105 + 52 * Math.sin(a)], [cx + 60 * Math.cos(a), 105 + 60 * Math.sin(a)]], PAL.line, 1.4); }
      s += faceText(K, (u, v) => [u, 199, v], cx, 70, 11, lab, { fill: PAL.dim });
      const val = cx < 0 ? clamp((o.speed || 0) / 200) : clamp(0.12 + 0.2 * clamp((o.speed || 0) / 60)), a = (225 - 270 * val) * deg;
      s += QB.line([[cx, 105], [cx + 50 * Math.cos(a), 105 + 50 * Math.sin(a)]], PAL.lit, 2.6) + QB.dotAt(cx, 105, 4, PAL.line); }
    // warning light: a circle with ( ! ) in it
    const on = clamp(o.light || 0), wc = on > 0.5 ? PAL.lit : mix(PAL.ground, PAL.line, 0.25);
    if (on > 0.01) { const c = K.P([0, 199, 150]); s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="40" fill="${PAL.lit}" fill-opacity="${f(0.25 * on)}"/>`; }
    s += QB.poly(QB.circ(0, 150, 13, 30), 'none', `stroke="${wc}" stroke-width="2.4"`);
    for (const sg of [1, -1]) s += QB.line(range(-0.9, 0.9, 10).map(a => [sg * 19 * Math.cos(a), 150 + 19 * Math.sin(a)]), wc, 2.4);
    s += QB.line([[0, 144], [0, 157]], wc, 3) + QB.dotAt(0, 140, 1.8, wc); }
  // steering column and wheel
  { const tilt = 25 * deg, e1 = [1, 0, 0], e2 = [0, Math.sin(tilt), Math.cos(tilt)], nn = [0, -Math.cos(tilt), Math.sin(tilt)];
    const E1 = add(scl(e1, Math.cos(steer)), scl(e2, Math.sin(steer))), E2 = add(scl(e1, -Math.sin(steer)), scl(e2, Math.cos(steer)));
    const W = (r, a, h = 0) => add(add(scl(E1, r * Math.cos(a)), scl(E2, r * Math.sin(a))), scl(nn, h));
    s += S.tube([0, 40, -18], [0, 260, -110], 34, 'lo', false);
    const SL = lit('wheel');
    const outer = range(0, 2 * Math.PI, 80).map(a => W(195, a)), inner = range(0, 2 * Math.PI, 80).map(a => W(166, a));
    // spokes then rim
    for (const a of [0, Math.PI, -Math.PI / 2]) { const w = 0.16; s += K.poly([W(58, a - w * 2), W(170, a - w), W(170, a + w), W(58, a + w * 2)], SL ? PAL.lit : fillFor('mid', 0.5), SL ? LITS : ST('mid', 1.1)); }
    s += S.tube(W(0, 0, 12), W(0, 0, -30), 62, 'mid', SL);
    s += ringPath(K, outer, inner, SL ? PAL.lit : fillFor('hi', 0.45), SL ? LITS : ST('hi', 1.4));
    s += K.line(range(0, 2 * Math.PI, 80).map(a => W(181, a)), `stroke="${SL ? PAL.ground : PAL.line}" stroke-opacity="0.3" stroke-width="2" fill="none"`);
    // a mark at the top of the rim shows the steering angle
    s += K.line([W(166, Math.PI / 2), W(195, Math.PI / 2)], `stroke="${PAL.lit}" stroke-width="5"`);
    if (o.pullArrow) { const op = clamp(o.pullArrow), sg = Math.sign(o.steer || 1), arc = range(Math.PI / 2 + sg * 0.15, Math.PI / 2 + sg * 0.95, 20).map(a => W(232, a)), P2 = arc.map(p => K.P(p)), e = P2[P2.length - 1], d = [e[0] - P2[P2.length - 3][0], e[1] - P2[P2.length - 3][1]], n = Math.hypot(...d);
      s += `<g opacity="${f(op)}"><polyline points="${P2.map(pt).join(' ')}" fill="none" stroke="${PAL.lit}" stroke-width="6" stroke-linecap="round"/><polygon points="${pt([e[0] + d[0] / n * 16, e[1] + d[1] / n * 16])} ${pt([e[0] - d[1] / n * 10, e[1] + d[0] / n * 10])} ${pt([e[0] + d[1] / n * 10, e[1] - d[0] / n * 10])}" fill="${PAL.lit}"/></g>`; }
    if (o.shake) { const op = clamp(o.shake); for (const sg of [1, -1]) for (let k = 0; k < 3; k++) { const c = K.P(W(220 + 14 * k, sg > 0 ? 0 : Math.PI)); s += `<line x1="${f(c[0] + sg * 6)}" y1="${f(c[1] - 14)}" x2="${f(c[0] + sg * 6)}" y2="${f(c[1] + 14)}" stroke="${PAL.lit}" stroke-width="3" stroke-opacity="${f(op * (1 - k * 0.3))}" stroke-linecap="round"/>`; } } }
  return s;
}
const DP = { wheel: [195, 0, 0], light: [0, 199, 150], pedal: [70, 300, -600], speedo: [-100, 199, 105] };

const api = { setHang, viewW, viewK, viewP, viewR, viewD, KW, KK, KP: KPv, KR, KD, CAM_W, CAM_K, CAM_P, CAM_R, CAM_D, WP, KPt, PP, RP, DP, LIFT, NEW, PAD, DISC };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Pads = api;
})(typeof window !== 'undefined' ? window : globalThis);
