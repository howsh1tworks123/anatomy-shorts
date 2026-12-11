// Turbofan in half-section, isometric, blueprint palette. Runs in the browser (window.Engine) or Node.
// Proportions follow a CFM56-7B class engine: fan 1.55 m across with 24 blades, 3-stage booster,
// 9-stage high-pressure compressor, annular combustor, 1-stage HP turbine, 4-stage LP turbine.
// World units are centimetres. The engine axis runs along -y; s is distance aft of the intake lip.
(function (root) {
const PAL = { ground: '#1c4286', line: '#f5ecc2', dim: '#a7d4e4', lit: '#f3a257' };
const AZ = 45 * Math.PI / 180, EL = 30 * Math.PI / 180;
const ca = Math.cos(AZ), sa = Math.sin(AZ), se = Math.sin(EL), ce = Math.cos(EL);
const proj = (x, y, z) => [x * ca - y * sa, (x * sa + y * ca) * se - z * ce];
const depthOf = (x, y, z) => x + y + 0.816 * z;               // along the view vector (1, 1, 0.816)
const W = (s, r, p) => [r * Math.cos(p), -s, r * Math.sin(p)];
const P = (s, r, p) => proj(...W(s, r, p));
const D = (s, r, p) => depthOf(...W(s, r, p));
const deg = Math.PI / 180;
const SIL_UP = 129.2 * deg, SIL_DN = -50.8 * deg;           // silhouette angles of a body of revolution
const LV = (() => { const v = [-0.35, 0.45, 0.82], n = Math.hypot(...v); return v.map(c => c / n); })();
const f = n => (Math.round(n * 100) / 100).toString();
const pts = a => a.map(p => f(p[0]) + ',' + f(p[1])).join(' ');
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

// ---- the model -------------------------------------------------------------------------
const tab = T => s => { if (s <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (s <= T[i][0]) { const [a, ra] = T[i - 1], [b, rb] = T[i]; return ra + (rb - ra) * (s - a) / (b - a); } return T[T.length - 1][1]; };
const R = {
  nacIn: tab([[0, 85], [2, 82.5], [8, 80.5], [60, 80], [110, 78], [160, 74.5], [200, 70]]),
  nacOut: tab([[0, 85], [1.5, 88.5], [8, 92], [40, 95], [110, 93], [165, 85], [200, 72]]),
  coreOut: tab([[54, 43], [57, 46], [82, 50.5], [130, 52], [200, 48], [236, 45.5], [250, 39.5]]),
  flowOut: tab([[54, 43], [57, 41.5], [70, 40.5], [84, 37], [89, 34.5], [150, 27.5], [153, 31], [158, 40], [178, 40], [182, 34], [190, 35], [196, 36.5], [236, 44], [250, 37.5]]),
  flowIn: tab([[54, 24.5], [84, 26], [89, 19], [150, 23.5], [153, 22], [158, 15.5], [178, 15.5], [182, 24.5], [192, 25.5], [236, 24]]),
  plug: tab([[236, 24], [250, 22], [270, 14], [286, 4], [289, 0]]),
  spinner: s => s < 6 ? 0 : s < 40 ? 22 * Math.pow((s - 6) / 34, 0.6) : 22 + (s - 40) / 14 * 2.5,
};
const S = { lip: 0, fan: 38, split: 54, nacEnd: 200, comb: [154, 180], hpt: 186, lpt: [198, 208, 218, 228], end: 250 };
// blade rows: rotating rows ride a spool, vanes are static
const ROWS = [];
const row = o => ROWS.push(Object.assign({ beta: 45, tw: 0 }, o));
row({ id: 'fan', s: 38, c: 12, rh: 22.5, rt: 78.5, n: 24, spool: 'lp', beta: 52, group: 'fan' });
row({ id: 'ogv', s: 70, c: 6, rh: 50.5, rt: 79, n: 40, spool: 0, beta: -20, group: 'ogv' });
[60, 68, 76].forEach((s, i) => { row({ id: 'b' + i, s, c: 3.6, n: 40, spool: 'lp', group: 'comp' }); row({ id: 'bv' + i, s: s + 4, c: 3, n: 36, spool: 0, beta: -40, group: 'compv' }); });
for (let i = 0; i < 9; i++) { const s = 93 + i * 6.6; row({ id: 'h' + i, s, c: 3.4 - i * 0.12, n: 44, spool: 'hp', group: 'comp' }); row({ id: 'hv' + i, s: s + 3.3, c: 2.8 - i * 0.1, n: 40, spool: 0, beta: -40, group: 'compv' }); }
row({ id: 'ngv', s: 182.4, c: 3.4, n: 32, spool: 0, beta: -50, group: 'hptv' });
row({ id: 'hpt', s: 186.4, c: 4.2, n: 40, spool: 'hp', beta: 55, group: 'hpt' });
S.lpt.forEach((s, i) => { row({ id: 'lv' + i, s: s - 4.6, c: 3.6, n: 40, spool: 0, beta: -45, group: 'lptv' }); row({ id: 'l' + i, s, c: 4.6, n: 44, spool: 'lp', beta: 50, group: 'lpt' }); });
for (const r of ROWS) { const g = 0.7; if (r.rh === undefined) r.rh = R.flowIn(r.s) + (r.spool ? 0 : 2.2); if (r.rt === undefined) r.rt = R.flowOut(r.s) - (r.spool ? g : 0); if (!r.spool && r.group !== 'ogv') r.rt = R.flowOut(r.s); }

// ---- drawing helpers -----------------------------------------------------------------------
const TONES = { lo: [PAL.dim, 0.75, 0.07], mid: [PAL.line, 0.75, 0.10], hi: [PAL.line, 1, 0.15], lit: [PAL.lit, 1, 0.30] };
const lam = n => Math.max(0, n[0] * LV[0] + n[1] * LV[1] + n[2] * LV[2]);
function fillFor(tone, light) { const [c, , w] = TONES[tone]; return mix(PAL.ground, tone === 'lit' ? PAL.lit : PAL.line, w * (0.25 + 0.75 * light)); }
const ST = (tone, sw = 1.3, op = 1) => { const [c, o] = TONES[tone]; return `stroke="${c}" stroke-opacity="${f(o * op)}" stroke-width="${sw}" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"`; };
const poly = (q, fill, st = '') => `<polygon points="${pts(q)}" fill="${fill}" ${st}/>`;
const pline = (q, st) => `<polyline points="${pts(q)}" fill="none" ${st}/>`;
const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

// surface of revolution patches between s0..s1 over angles p0..p1, inner (concave) or outer (convex)
function revolve(rf, s0, s1, p0, p1, tone, { inner = false, ns = 24, np = 36 } = {}) {
  const ss = range(s0, s1, ns), ps = range(p0, p1, np), items = [];
  for (let i = 0; i < ns; i++) for (let j = 0; j < np; j++) {
    const a = ss[i], b = ss[i + 1], u = ps[j], v = ps[j + 1], pm = (u + v) / 2, sm = (a + b) / 2;
    const nrm = inner ? [-Math.cos(pm), 0, -Math.sin(pm)] : [Math.cos(pm), 0, Math.sin(pm)];
    const q = [P(a, rf(a), u), P(b, rf(b), u), P(b, rf(b), v), P(a, rf(a), v)];
    const fl = fillFor(tone, lam(nrm));
    items.push({ d: D(sm, rf(sm), pm), svg: poly(q, fl, `stroke="${fl}" stroke-width="0.6" vector-effect="non-scaling-stroke"`) });
  }
  items.sort((x, y) => x.d - y.d);
  return items.map(i => i.svg).join('');
}
const curve = (rf, s0, s1, p, n = 40) => range(s0, s1, n).map(s => P(s, rf(s), p));
const ring = (s, r, p0, p1, n = 48) => range(p0, p1, n).map(p => P(s, r, p));

// cut face in the plane x = 0: top (p = 90°) and bottom (p = 270°) strips between two profiles
function section(rIn, rOut, s0, s1, tone = 'hi', n = 60, extra = {}) {
  let out = '';
  for (const p of [90 * deg, 270 * deg]) {
    const q = [...curve(rOut, s0, s1, p, n), ...curve(rIn, s1, s0, p, n)];
    out += poly(q, PAL.ground) + poly(q, 'url(#hatch)') + poly(q, 'none', ST(tone, 1.5));
  }
  return out;
}

// a convex drum between s0..s1, full body, visible half shaded; optional front cap at s0
function drum(rf, s0, s1, tone, { cap = false, ns = 8 } = {}) {
  let o = revolve(rf, s0, s1, SIL_DN, SIL_UP, tone, { ns, np: 30 });
  o += pline(curve(rf, s0, s1, SIL_UP, ns), ST(tone, 1.2)) + pline(curve(rf, s0, s1, SIL_DN, ns), ST(tone, 1.2));
  if (cap) { const r = rf(s0); const q = ring(s0, r, 0, 2 * Math.PI, 60); o += poly(q, fillFor(tone, 0.8), ST(tone, 1.2)); }
  return o;
}

// one blade or vane as a twisted quad
function blade(r, p, tone) {
  const tb = Math.tan(r.beta * deg), h = r.c / 2;
  const a1 = h * tb / r.rh, a2 = h * tb / r.rt * 1.15;
  const q = [P(r.s - h, r.rh, p + a1), P(r.s - h * 0.85, r.rt, p + a2), P(r.s + h * 0.85, r.rt, p - a2), P(r.s + h, r.rh, p - a1)];
  const ct = Math.cos(r.beta * deg), st = Math.sin(r.beta * deg);
  const nrm = [-Math.sin(p) * ct, st, Math.cos(p) * ct];
  const light = Math.abs(lam(nrm) - 0.15) * 1.1;
  return poly(q, fillFor(tone, Math.min(1, light)), ST(tone, r.group === 'fan' ? 1.1 : 0.7, 0.9));
}
function rowSvg(r, phase, tone, side) {
  const items = [];
  for (let k = 0; k < r.n; k++) {
    const p = phase + k * 2 * Math.PI / r.n, x = Math.cos(p);
    if (side === 'far' ? x >= 0 : x < 0) continue;
    items.push({ d: D(r.s, (r.rh + r.rt) / 2, p), svg: blade(r, p, tone) });
  }
  items.sort((a, b) => a.d - b.d);
  return items.map(i => i.svg).join('');
}

// ---- static far layer: shells and cut faces ---------------------------------------------
function farLayer() {
  let o = '';
  const FAR = [90 * deg, 270 * deg];
  // nacelle: far half seen from inside, then the silhouette and end rims
  o += revolve(R.nacIn, S.lip, S.nacEnd, FAR[0], FAR[1], 'mid', { inner: true, ns: 30, np: 40 });
  o += pline(curve(R.nacIn, S.lip, S.nacEnd, SIL_UP), ST('mid', 1.3));
  o += pline(ring(S.lip, R.nacIn(0), FAR[0], FAR[1]), ST('mid', 1.3)) + pline(ring(S.nacEnd, R.nacIn(S.nacEnd), FAR[0], FAR[1]), ST('mid', 1.1, 0.8));
  o += revolve(R.nacOut, S.lip, S.nacEnd, 90 * deg, SIL_UP, 'mid', { ns: 30, np: 8 }) + pline(curve(R.nacOut, S.lip, S.nacEnd, SIL_UP), ST('hi', 1.5));
  // fan case acoustic liner panels and the containment ring
  for (const s of [20, 56, 86, 120, 160]) o += pline(ring(s, R.nacIn(s), FAR[0], FAR[1], 40), ST('lo', 1, 0.6));
  for (const p of [112, 135, 158, 181, 204, 227, 250]) o += pline(curve(R.nacIn, 56, 160, p * deg, 4), ST('lo', 0.8, 0.35));
  // core flow path: far half inside
  o += revolve(R.flowOut, S.split, S.end, FAR[0], FAR[1], 'mid', { inner: true, ns: 70, np: 36 });
  o += pline(curve(R.flowOut, S.split + 3, S.end, SIL_UP, 70), ST('mid', 1.2));
  o += pline(ring(S.end, R.flowOut(S.end), FAR[0], FAR[1]), ST('mid', 1.1, 0.8));
  for (const r of ROWS) if (r.spool) o += pline(ring(r.s, R.flowOut(r.s) - 0.2, FAR[0], FAR[1], 30), ST('lo', 0.8, 0.45));
  o += revolve(R.coreOut, S.split + 2, S.end, 90 * deg, SIL_UP, 'mid', { ns: 60, np: 8 }) + pline(curve(R.coreOut, S.split + 2, S.end, SIL_UP, 60), ST('hi', 1.4));
  // combustor: outer liner far half, cooling rings, fuel nozzle stems
  o += revolve(s => 37, 157, 179, FAR[0], FAR[1], 'mid', { inner: true, ns: 8, np: 30 });
  for (const s of [161, 165, 169, 173, 177]) o += pline(ring(s, 37, FAR[0], FAR[1], 30), ST('lo', 0.8, 0.5));
  for (let k = 0; k < 20; k++) { const p = k * 18 * deg; if (Math.cos(p) > -0.05) continue;
    o += pline([P(151, 46, p), P(152, 36, p), P(156.5, 28, p)], ST('mid', 1.1)) + `<circle cx="${f(P(156.5, 28, p)[0])}" cy="${f(P(156.5, 28, p)[1])}" r="0.9" fill="${PAL.line}"/>`; }
  return o;
}
function cutLayer() {
  let o = '';
  // nacelle wall with its rounded lip
  o += section(R.nacIn, R.nacOut, S.lip, S.nacEnd, 'hi', 80);
  // core cowl + casing, splitter lip at the front
  o += section(R.flowOut, R.coreOut, S.split, S.end, 'hi', 90);
  return o;
}
function combustorCut(tone) {
  let o = section(s => 11, R.flowIn, 153, 181, 'mid', 20);
  o += section(s => 36, s => 37.6, 157, 179, tone, 6) + section(s => 18.4, s => 20, 157, 179, tone, 6);
  o += section(s => 18.4, s => 37.6, 155, 157, tone, 2);
  for (const p of [90 * deg, 270 * deg]) o += pline([P(151, 46, p), P(152, 38.5, p), P(156, 28, p)], ST(tone, 2.4));
  return o;
}

// ---- rotors in half-section, drawn far to near ---------------------------------------------
// each slice: rotating blades of the far half, then the cut face of its discs, rim and shaft
const rim = (s0, s1, off = 0.4, t = 2.2) => ({ rin: s => R.flowIn(s) - off - t, rout: s => R.flowIn(s) - off, s0, s1 });
const SLICES = [
  { s0: 236, s1: 289, spool: 0, rows: [], parts: [{ rin: s => 0, rout: R.plug, s0: 236, s1: 289 }], roof: [R.plug, 236, 289], group: 'nozzle' },
  { s0: 192, s1: 236, spool: 'lp', rows: ['lv0', 'l0', 'lv1', 'l1', 'lv2', 'l2', 'lv3', 'l3'], group: 'lpt',
    parts: [rim(192, 236), ...[198, 208, 218, 228].map(s => ({ rin: () => 5, rout: q => R.flowIn(q) - 2, s0: s - 1.2, s1: s + 1.2 }))], roof: [s => R.flowIn(s) - 0.4, 192, 236] },
  { s0: 181, s1: 192, spool: 'hp', rows: ['ngv', 'hpt'], group: 'hpt',
    parts: [{ rin: () => 8, rout: () => 24, s0: 184.3, s1: 188.5 }, { rin: () => 6, rout: () => 8, s0: 181, s1: 190 }], roof: [() => 24, 184.3, 188.5] },
  { s0: 151, s1: 181, spool: 'hp', rows: [], group: 'shaft', parts: [{ rin: () => 6, rout: () => 8, s0: 151, s1: 181 }] },
  { s0: 89, s1: 151, spool: 'hp', group: 'comp', rows: Array.from({ length: 9 }, (_, i) => ['h' + i, 'hv' + i]).flat(),
    parts: [rim(89, 151), ...Array.from({ length: 9 }, (_, i) => { const s = 93 + i * 6.6; return { rin: () => 7, rout: q => R.flowIn(q) - 2, s0: s - 0.9, s1: s + 0.9 }; }), { rin: () => 6, rout: () => 8, s0: 89, s1: 151 }], roof: [s => R.flowIn(s) - 0.4, 89, 151] },
  { s0: 40, s1: 236, spool: 'lp', rows: [], group: 'shaft', parts: [{ rin: () => 0, rout: () => 4, s0: 40, s1: 236 }], under: true },
  { s0: 54, s1: 89, spool: 'lp', group: 'comp', rows: ['b0', 'bv0', 'b1', 'bv1', 'b2', 'bv2', 'ogv'],
    parts: [rim(54, 84), ...[60, 68, 76].map(s => ({ rin: () => 4, rout: q => R.flowIn(q) - 2, s0: s - 0.9, s1: s + 0.9 }))], roof: [s => R.flowIn(s) - 0.4, 54, 84] },
  { s0: 30, s1: 54, spool: 'lp', group: 'fan', rows: ['fan'], parts: [{ rin: () => 4, rout: () => 22, s0: 35, s1: 43 }, { rin: () => 19.5, rout: s => R.spinner(s), s0: 40, s1: 54 }] },
];
const rowById = Object.fromEntries(ROWS.map(r => [r.id, r]));
// a blade row's profile in the cut plane, top and bottom
function rowProfile(r, tone) {
  const h = r.c / 2; let o = '';
  for (const p of [90 * deg, 270 * deg]) { const q = [P(r.s - h, r.rh, p), P(r.s - h * 0.8, r.rt, p), P(r.s + h * 0.8, r.rt, p), P(r.s + h, r.rh, p)];
    o += poly(q, fillFor(tone, 0.9), ST(tone, r.group === 'fan' ? 1.6 : 1.1)); }
  return o;
}
const cutCache = new Map();
function sliceCut(sl, tone) {
  const k = sl.s0 + ':' + sl.s1 + tone; if (cutCache.has(k)) return cutCache.get(k);
  let o = '';
  if (sl.roof) { const [rf, a, b] = sl.roof; o += revolve(rf, a, b, 90 * deg, SIL_UP, tone, { ns: 12, np: 8 }) + pline(curve(rf, a, b, SIL_UP, 12), ST(tone, 1.2)); }
  for (const pt of sl.parts) o += section(pt.rin, pt.rout, pt.s0, pt.s1, tone, 16);
  cutCache.set(k, o); return o;
}
// ---- air ---------------------------------------------------------------------------------
// lanes are spaced by area, so the share of dots that bypass the core matches the share of air
function makeParticles(n = 150, seed = 7) {
  let x = seed; const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647;
  const out = [];
  for (let i = 0; i < n; i++) {
    const F = (i + 0.5) / n, p = rnd() < 0.5 ? 90 * deg : 270 * deg;
    const r56 = Math.sqrt(R.flowIn(S.split) ** 2 + F * (R.nacIn(S.split) ** 2 - R.flowIn(S.split) ** 2));
    const core = r56 < 43.2;
    const fl = core ? (r56 - R.flowIn(S.split)) / (43.2 - R.flowIn(S.split)) : (r56 - 43.2) / (R.nacIn(S.split) - 43.2);
    out.push({ F, p, core, fl: Math.min(0.92, Math.max(0.08, fl)), off: rnd(), len: core ? 360 : 330 });
  }
  return out;
}
// radius of a particle at axial station s
function laneR(q, s) {
  if (s < S.split) { const hub = Math.max(R.spinner(Math.max(s, 0)), s < 6 ? 0 : 0), out = R.nacIn(Math.max(0, s));
    const h = s < 0 ? 0 : hub; const rr = Math.sqrt(h * h + q.F * (out * out - h * h)); return rr; }
  if (q.core) { if (s > S.end) { const r0 = R.flowIn(236) * 0 + R.plug(Math.min(s, 289)), r1 = R.flowOut(S.end) + (s - S.end) * 0.05; return r0 + q.fl * (r1 - r0); }
    const inn = s > 236 ? R.plug(s) : R.flowIn(s), out = s >= 153 && s <= 182 ? (s < 157 || s > 179 ? R.flowOut(s) : 36) : R.flowOut(s);
    const inn2 = s >= 157 && s <= 179 ? 20 : inn; return inn2 + q.fl * (out - inn2); }
  if (s > S.nacEnd) { const inn = R.coreOut(Math.min(s, 250)), out = R.nacIn(S.nacEnd) + (s - S.nacEnd) * 0.04; return inn + q.fl * (out - inn); }
  return R.coreOut(s) + q.fl * (R.nacIn(s) - R.coreOut(s));
}
// axial speed (cm per second of video) along the path: slows in the compressor, fast once burnt
const speed = (q, s) => q.core ? (s < 84 ? 90 : s < 152 ? 62 : s < 182 ? 70 : s < 250 ? 150 : 210) : (s < 54 ? 90 : 95);
const S0 = -90;
function timeTable(core) { const ds = 1, T = [0]; for (let s = S0; s < 360; s += ds) T.push(T[T.length - 1] + ds / speed({ core }, s + 0.5)); return T; }
const TT = { true: timeTable(true), false: timeTable(false) };
function posAt(q, t) { const T = TT[q.core], end = q.core ? 360 : 320; const tot = T[Math.min(T.length - 1, end - S0)];
  let u = ((t * 0.55 + q.off * tot) % tot); let lo = 0, hi = end - S0; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (T[m] < u) lo = m; else hi = m; } return S0 + lo; }

const PARTS = makeParticles(170);
function airLayer(t, opt) {
  let o = '';
  for (const q of PARTS) {
    const s = posAt(q, t), r = laneR(q, s), r2 = laneR(q, s + 2.5 * speed(q, s) / 60);
    const hot = q.core && s > 181;
    const fadeIn = Math.min(1, (s - S0) / 40), fadeOut = Math.max(0, Math.min(1, ((q.core ? 345 : 300) - s) / 45));
    let op = fadeIn * fadeOut * (q.core ? opt.coreOp : opt.bypassOp);
    if (op < 0.03) continue;
    const a = P(s, r, q.p), b = P(s + 2.5 * speed(q, s) / 60, r2, q.p);
    const col = hot ? PAL.lit : q.core ? PAL.line : (opt.hotBypass > 0.5 ? PAL.lit : PAL.dim);
    o += `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${col}" stroke-opacity="${f(op)}" stroke-width="${(hot ? 4.2 : 3.4) * (opt.dash || 1)}" vector-effect="non-scaling-stroke" stroke-linecap="round"/>`;
  }
  return o;
}
// flame inside the combustor liner, in the cut plane: soft blobs that flicker
function flameLayer(t, k) {
  if (k < 0.02) return '';
  let o = '';
  const rot = Math.atan2(P(1, 0, 0)[1] - P(0, 0, 0)[1], P(1, 0, 0)[0] - P(0, 0, 0)[0]) * 180 / Math.PI;
  const sc = Math.hypot(P(1, 0, 0)[0] - P(0, 0, 0)[0], P(1, 0, 0)[1] - P(0, 0, 0)[1]);
  for (const p of [90 * deg, 270 * deg]) for (let i = 0; i < 6; i++) {
    const w = 0.5 + 0.5 * Math.sin(t * 8.3 + i * 1.9 + p * 3), w2 = 0.5 + 0.5 * Math.sin(t * 5.1 + i * 2.7);
    const s = 159 + i * 3.4 + w2 * 0.8, r = 28 + 2.5 * Math.sin(t * 6 + i * 1.3);
    const c = P(s, r, p), rx = (4.2 + 1.6 * w) * sc, ry = (6.5 + 2 * w2) * ce;
    o += `<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(${f(rot)} ${f(c[0])} ${f(c[1])})" fill="url(#flameG)" opacity="${f(k * (0.55 + 0.45 * w) * (1 - i * 0.09))}"/>`;
  }
  for (const p of [90 * deg, 270 * deg]) for (let j = 0; j < 9; j++) {
    const u = ((t * 1.8 + j / 9) % 1), s = 156.5 + u * 6, rr = 28 + (j - 4) * u * 1.3;
    const a = P(s, rr, p); o += `<circle cx="${f(a[0])}" cy="${f(a[1])}" r="0.55" fill="${PAL.lit}" fill-opacity="${f(k * (1 - u))}"/>`;
  }
  return o;
}

// ---- frame ---------------------------------------------------------------------------------
let FAR = null, CUT = null;
function staticLayer() { if (!FAR) { FAR = farLayer(); CUT = cutLayer(); } return FAR + CUT; }
function render(t, opt) {
  if (!FAR) { FAR = farLayer(); CUT = cutLayer(); }
  const lit = opt.lit || {};
  const ang = { lp: t * 2.1, hp: t * 1.45, 0: 0 };
  const toneOf = r => lit[r.group] ? 'lit' : r.spool ? 'hi' : 'lo';
  let o = opt.noStatic ? '' : `<g id="far">${FAR}</g><g id="cut">${CUT}</g>`;
  for (const sl of SLICES) {
    if (sl.s0 === 151) o += combustorCut(lit.comb ? 'lit' : 'hi') + flameLayer(t, opt.flame ?? 0.35);
    const rows = sl.rows.map(id => rowById[id]);
    for (const r of rows) { const tn = toneOf(r); o += rowSvg(r, ang[r.spool], tn === 'hi' ? 'mid' : tn, 'far'); }
    if (sl.s0 === 181 && opt.cooling) o += coolingDots(ang.hp, rowById.hpt, opt.cooling);
    const ct = lit[sl.group] || (lit.shaft && sl.spool) ? 'lit' : 'hi';
    o += sliceCut(sl, ct);
    for (const r of rows) o += rowProfile(r, toneOf(r));
  }
  o += spinner(ang.lp, lit.fan ? 'lit' : 'hi');
  o += airLayer(t, opt);
  return o;
}
function spinner(a, tone) { if (!spinner.c) spinner.c = {}; if (!spinner.c[tone]) spinner.c[tone] = drum(R.spinner, 6, 40, tone, { ns: 30 }); return spinner.c[tone] + spiral(a); }
// the painted spiral on the spinner, visible half only
function spiral(a) {
  let o = '', seg = [];
  for (let s = 6.5; s <= 39; s += 0.6) { const p = a * 1 + (s - 6) * 0.11; const vis = Math.cos(p) + 0.816 * Math.sin(p) > 0.05;
    if (vis) seg.push(P(s, R.spinner(s) + 0.2, p)); else if (seg.length) { if (seg.length > 1) o += pline(seg, ST('hi', 2.4)); seg = []; } }
  if (seg.length > 1) o += pline(seg, ST('hi', 2.4));
  return o;
}
function coolingDots(phase, r, k) {
  let o = '';
  for (let j = 0; j < r.n; j++) { const p = phase + j * 2 * Math.PI / r.n; if (Math.cos(p) > -0.1) continue;
    for (let i = 0; i < 4; i++) { const rr = r.rh + (r.rt - r.rh) * (0.2 + i * 0.2); const a = P(r.s - r.c * 0.42, rr, p + (r.c / 2) * Math.tan(r.beta * deg) / rr * 0.85);
      o += `<circle cx="${f(a[0])}" cy="${f(a[1])}" r="0.35" fill="${PAL.dim}" fill-opacity="${f(k)}"/>`; } }
  return o;
}
const Engine = { PAL, P, R, S, ROWS, render, staticLayer, proj, W, deg, laneR };
if (typeof module !== 'undefined') module.exports = Engine; else root.Engine = Engine;
})(typeof window !== 'undefined' ? window : globalThis);
