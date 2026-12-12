// Inline-4 gasoline engine, blueprint palette. Runs in the browser (window.Engine) or Node.
// World units are millimetres: x along the crankshaft (front at x = 0, flywheel at the back),
// y across the engine (intake side +y), z up from the crank axis.
// Model: bore 86, stroke 86 (crank radius 43), rod 145, compression height 30, ~10:1 compression,
// DOHC with two valves of each kind per cylinder, firing order 1-3-4-2, cams at half crank speed.
// Two views: A = the whole engine cut in half along the crank (plane y = 0);
//            B = a section across cylinder 1 (plane x = 60), drawn as a schematic with the valves in the plane.
(function (root) {
const PAL = { ground: '#1c4286', line: '#f5ecc2', dim: '#a7d4e4', lit: '#f3a257' };
const deg = Math.PI / 180;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = v => { const n = Math.hypot(...v); return v.map(c => c / n); };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
function camera(a, e) {
  a *= deg; e *= deg;
  const d = [Math.sin(a) * Math.cos(e), -Math.cos(a) * Math.cos(e), Math.sin(e)], r = [Math.cos(a), Math.sin(a), 0], u = cross(d, r);
  return { d, r, u, P: p => [dot(p, r), -dot(p, u)], D: p => dot(p, d) };
}
const CAM = { A: camera(-28, 22), B: camera(-76, 14) };
const LV = norm([-0.45, -0.55, 0.8]);
const f = n => (Math.round(n * 100) / 100).toString();
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join(''); };
const TONE = { deep: [PAL.dim, 0.03], lo: [PAL.dim, 0.07], mid: [PAL.line, 0.10], hi: [PAL.line, 0.15], lit: [PAL.lit, 0.30] };
const SC = { deep: [PAL.dim, 0.45], lo: [PAL.dim, 0.75], mid: [PAL.line, 0.75], hi: [PAL.line, 1], lit: [PAL.lit, 1] };
const fillFor = (tone, light) => { const [c, w] = TONE[tone]; return mix(PAL.ground, c, w * (0.3 + 0.7 * light)); };
const ST = (tone, sw = 1.3, op = 1) => { const [c, o] = SC[tone]; return `stroke="${c}" stroke-opacity="${f(o * op)}" stroke-width="${sw}" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"`; };
const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const circ = (cx, cy, r, n = 40, a0 = 0, a1 = 2 * Math.PI) => range(a0, a1, n).map(a => [cx + r * Math.cos(a), cy + r * Math.sin(a)]);
function hull(P) {
  const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
const lam = n => Math.max(0, dot(n, LV));

// ---- drawing primitives, bound to a camera ------------------------------------------------
function kit(C) {
  const pts = a => a.map(p => { const q = C.P(p); return f(q[0]) + ',' + f(q[1]); }).join(' ');
  const poly = (q3, fill, st = '') => `<polygon points="${pts(q3)}" fill="${fill}" ${st}/>`;
  const line = (q3, st) => `<polyline points="${pts(q3)}" fill="none" ${st}/>`;
  const faceN = q => norm(cross(sub(q[1], q[0]), sub(q[2], q[0])));
  // a flat face, shaded by its facing; drawn only when it faces the camera
  const face = (q, tone, { sw = 1.1, op = 1, stroke = true, both = false } = {}) => {
    let n = faceN(q); if (dot(n, C.d) < 0) { if (!both) return ''; n = n.map(c => -c); }
    const fl = fillFor(tone, lam(n)); return poly(q, fl, stroke ? ST(tone, sw, op) : `stroke="${fl}" stroke-width="0.5" vector-effect="non-scaling-stroke"`);
  };
  // a cut face: ground, hatch and a strong outline
  const cut = (q, tone = 'hi', sw = 1.5) => poly(q, PAL.ground) + poly(q, 'url(#hatch)') + poly(q, 'none', ST(tone, sw));
  // extrude a 2D profile: M(u, v, w) gives world points; w0 is the face nearest the camera
  function prism(prof, M, w0, w1, tone, { cutFace = false, sw = 1.2, frontTone } = {}) {
    let n = prof.length, s = 0; for (let i = 0; i < n; i++) { const a = prof[i], b = prof[(i + 1) % n]; s += a[0] * b[1] - b[0] * a[1]; }
    const P = s < 0 ? prof.slice().reverse() : prof, sides = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      const q = [M(a[0], a[1], w0), M(b[0], b[1], w0), M(b[0], b[1], w1), M(a[0], a[1], w1)];
      const nn = faceN(q), cen = M((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (w0 + w1) / 2), mid = M(0, 0, (w0 + w1) / 2);
      sides.push({ q, d: C.D(cen) });
    }
    sides.sort((x, y) => x.d - y.d);
    let out = '';
    for (const sd of sides) out += face(sd.q, tone, { sw: sw * 0.8 }) || face(sd.q.slice().reverse(), tone, { sw: sw * 0.8 });
    const front = P.map(p => M(p[0], p[1], w0));
    out += cutFace ? cut(front, frontTone || 'hi', sw + 0.3) : (face(front, frontTone || tone, { sw, both: true }));
    return out;
  }
  // a solid cylinder between two centres, any axis: hull band then the cap that faces the camera
  function cyl(c0, c1, r, tone, { n = 40, sw = 1.2, ribs = 0, capTone } = {}) {
    const ax = norm(sub(c1, c0)), t1 = norm(Math.abs(ax[2]) < 0.9 ? cross(ax, [0, 0, 1]) : cross(ax, [1, 0, 0])), t2 = cross(ax, t1);
    const ring = c => range(0, 2 * Math.PI, n).slice(0, n).map(a => [c[0] + r * (Math.cos(a) * t1[0] + Math.sin(a) * t2[0]), c[1] + r * (Math.cos(a) * t1[1] + Math.sin(a) * t2[1]), c[2] + r * (Math.cos(a) * t1[2] + Math.sin(a) * t2[2])]);
    const R0 = ring(c0), R1 = ring(c1);
    const all = R0.concat(R1), sp = all.map(p => C.P(p)), h = hull(sp.map((p, i) => [p[0], p[1], i]));
    // band shading: lit by the side that faces the light
    const sideN = norm(sub(C.d, ax.map(c => c * dot(C.d, ax))));
    const band = `<polygon points="${h.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="${fillFor(tone, 0.35 + 0.65 * lam(sideN))}" ${ST(tone, sw)}/>`;
    const capFront = dot(ax, C.d) < 0 ? R0 : R1, capN = dot(ax, C.d) < 0 ? ax.map(c => -c) : ax;
    let ribsSvg = '';
    if (ribs) for (let k = 1; k < ribs; k++) { const c = c0.map((v, i) => v + (c1[i] - v) * k / ribs); ribsSvg += line(ring(c).filter(p => dot(sub(p, c), C.d) > -0.2 * r).concat([]), ST(tone, 0.8, 0.5)); }
    return band + ribsSvg + poly(capFront, fillFor(capTone || tone, lam(capN)), ST(capTone || tone, sw));
  }
  // helix (coil spring) along an axis, front turns drawn stronger
  function coil(c0, c1, r, turns, tone) {
    const ax = norm(sub(c1, c0)), t1 = norm(Math.abs(ax[2]) < 0.9 ? cross(ax, [0, 0, 1]) : cross(ax, [1, 0, 0])), t2 = cross(ax, t1), L = Math.hypot(...sub(c1, c0));
    const N = Math.round(turns * 24), P = [];
    for (let i = 0; i <= N; i++) { const a = i / 24 * 2 * Math.PI, s = i / N * L; P.push([0, 1, 2].map(k => c0[k] + ax[k] * s + r * (Math.cos(a) * t1[k] + Math.sin(a) * t2[k]))); }
    let back = '', front = '';
    for (let i = 0; i < N; i++) { const m = P[i].map((v, k) => (v + P[i + 1][k]) / 2), c = c0.map((v, k) => v + ax[k] * (i + 0.5) / N * L); const seg = line([P[i], P[i + 1]], ST(tone, dot(sub(m, c), C.d) > 0 ? 2.2 : 1.1, dot(sub(m, c), C.d) > 0 ? 1 : 0.5)); if (dot(sub(m, c), C.d) > 0) front += seg; else back += seg; }
    return { back, front };
  }
  return { pts, poly, line, face, cut, prism, cyl, coil, P: C.P, D: C.D };
}
const KA = kit(CAM.A), KB = kit(CAM.B);

// ---- the model -------------------------------------------------------------------------------
const M = { r: 43, l: 145, ch: 31, bore: 43, deck: 219, cx: [60, 156, 252, 348], len: 408, gasket: 221, headTop: 300, cover: 368 };
const OFF = [0, 540, 180, 360];                     // cycle offset per cylinder (1-3-4-2)
const crankAng = (th, i) => (i === 0 || i === 3) ? th : th + 180;   // pin angle from top dead centre
const pinPos = a => [M.r * Math.sin(a * deg), M.r * Math.cos(a * deg)];
const pistonZ = a => { const [y, z] = pinPos(a); return z + Math.sqrt(M.l * M.l - y * y); };
const phase = (th, i) => (((th - OFF[i]) % 720) + 720) % 720;     // 0 = top, firing
const strokeOf = ph => ph < 180 ? 'POWER' : ph < 360 ? 'EXHAUST' : ph < 540 ? 'INTAKE' : 'COMPRESSION';
// valve lift 0..1 from cycle phase: intake 350..580, exhaust 140..370 (overlap around 360)
const bump = (ph, a, b) => { let x = ph; if (x < a - 360) x += 720; if (x < a || x > b) return 0; const s = Math.sin(Math.PI * (x - a) / (b - a)); return s * s; };
const liftIn = ph => bump(ph, 350, 580) + bump(ph + 720, 350, 580), liftEx = ph => bump(ph, 140, 370) + bump(ph - 720 + 720, 860, 1090) ;
const VL = 11;                                       // max valve lift, mm

// ---- view A: the whole engine, cut along y = 0 --------------------------------------------------
const XA = (u, v, w) => [u, w, v];                    // profile in (x, z), extruded in y
const XB = (u, v, w) => [w, u, v];                    // profile in (y, z), extruded in x
const XZ = (u, v, w) => [u, v, w];
function rect(x0, z0, x1, z1) { return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; }
function staticBackA(o = {}) {
  const K = KA; let s = '';
  // crankcase back wall, cam valley back wall, bore back walls (concave, shaded in strips)
  s += K.face([[0, 90, -60], [M.len, 90, -60], [M.len, 90, 100], [0, 90, 100]].reverse(), 'deep', { both: true });
  s += K.face([[0, 70, M.headTop - 25], [M.len, 70, M.headTop - 25], [M.len, 70, M.cover - 8], [0, 70, M.cover - 8]], 'deep', { both: true });
  for (const c of M.cx) {
    const n = 14; for (let k = 0; k < n; k++) {
      const a0 = k / n * Math.PI, a1 = (k + 1) / n * Math.PI, xa = c - M.bore * Math.cos(a0), xb = c - M.bore * Math.cos(a1), ya = M.bore * Math.sin(a0), yb = M.bore * Math.sin(a1);
      const nrm = [Math.cos((a0 + a1) / 2), -Math.sin((a0 + a1) / 2), 0];
      const fl = fillFor('lo', 0.15 + 0.85 * lam(nrm));
      s += K.poly([[xa, ya, 100], [xb, yb, 100], [xb, yb, M.deck], [xa, ya, M.deck]], fl, `stroke="${fl}" stroke-width="0.6" vector-effect="non-scaling-stroke"`);
    }
    s += K.line(circ(c, 0, M.bore, 30, Math.PI, 2 * Math.PI).map(([x, y]) => [x, -y, M.deck]), ST('lo', 1));
    // combustion chamber roof seen through the cut (pent roof, back half)
    s += K.face([[c - 40, 0, M.gasket], [c + 40, 0, M.gasket], [c + 40, 40, M.gasket], [c - 40, 40, M.gasket]], 'deep', { both: true, stroke: false });
    s += K.face([[c - 40, 0, 243], [c + 40, 0, 243], [c + 40, 40, M.gasket + 2], [c - 40, 40, M.gasket + 2]], 'lo', { both: true, sw: 0.8 });
  }
  // cam bearing towers behind the cut (between cylinders and at the ends)
  for (const x of [8, 108, 204, 300, 400]) s += K.prism(rect(-14, 300, 14, 334), (u, v, w) => [x + w, 48 + u, v], -5, 5, 'lo');
  return s;
}
function staticCutA(o = {}) {
  const K = KA, cx = M.cx; let s = '';
  const block = [], add = p => block.push(p);
  // bore walls (webs between bores, front and rear walls) down to the bulkheads, bulkheads with main bearing slots
  const webs = [[0, 17], [103, 113], [199, 209], [295, 305], [391, 408]];
  webs.forEach(([a, b], i) => {
    add([[a, 30], [b, 30], [b, M.deck], [a, M.deck]]);           // web and bulkhead above the main bearing
    add([[a - (i === 0 ? 0 : 4), -60], [b + (i === 4 ? 0 : 4), -60], [b, -30], [a, -30]]);  // main bearing cap
  });
  // deck strip and the crankcase skirt under the rear and front walls
  for (const p of block) s += K.prism(p, XA, 0, 90, 'mid', { cutFace: true, frontTone: o.block ? 'lit' : 'hi' });
  // head: pieces between the chambers and plug wells; gasket strip
  s += K.prism([[0, M.deck], [M.len, M.deck], [M.len, M.gasket], [0, M.gasket]], XA, 0, 90, o.gasket ? 'lit' : 'mid', { cutFace: true, frontTone: o.gasket ? 'lit' : 'hi' });
  const H = [[[0, M.gasket], [cx[0] - 40, M.gasket], [cx[0] - 40, 243], [cx[0] - 10, 243], [cx[0] - 10, 275], [0, 275]]];
  for (let i = 0; i < 3; i++) { const a = cx[i], b = cx[i + 1];
    H.push([[a + 10, 275], [a + 10, 243], [a + 40, 243], [a + 40, M.gasket], [b - 40, M.gasket], [b - 40, 243], [b - 10, 243], [b - 10, 275]]); }
  H.push([[cx[3] + 10, 275], [cx[3] + 10, 243], [cx[3] + 40, 243], [cx[3] + 40, M.gasket], [M.len, M.gasket], [M.len, 275]]);
  for (const p of H) s += K.prism(p, XA, 0, 70, 'mid', { cutFace: true, frontTone: o.head ? 'lit' : 'hi' });
  // head walls up to the cam cover, cover
  s += K.prism([[0, 275], [12, 275], [12, M.cover], [0, M.cover]], XA, 0, 70, 'mid', { cutFace: true });
  s += K.prism([[M.len - 12, 275], [M.len, 275], [M.len, M.cover], [M.len - 12, M.cover]], XA, 0, 70, 'mid', { cutFace: true });
  s += K.prism([[0, M.cover - 8], [M.len, M.cover - 8], [M.len, M.cover], [0, M.cover]], XA, 0, 70, 'mid', { cutFace: true });
  // oil pan: walls and the oil itself
  const pan = [[6, -60], [12, -60], [20, -150], [M.len - 20, -150], [M.len - 12, -60], [M.len - 6, -60], [M.len - 14, -156], [14, -156]];
  s += K.face([[18, 85, -60], [M.len - 18, 85, -60], [M.len - 18, 85, -150], [18, 85, -150]].reverse(), 'deep', { both: true });
  const oilTone = o.oil ? 'lit' : 'lo';
  s += K.prism([[16, -118], [M.len - 16, -118], [M.len - 20, -150], [20, -150]], XA, 0.5, 85, oilTone, { frontTone: oilTone });
  s += K.prism(pan, XA, 0, 90, 'mid', { cutFace: true });
  return s;
}
// moving parts behind the cut: intake camshaft and intake valves
function backMovingA(th, o = {}) {
  const K = KA; let s = '';
  const cy = 48, cz = 322;
  s += K.cyl([-28, cy, cz], [M.len - 4, cy, cz], 11, o.cams ? 'lit' : 'mid', { n: 28 });
  M.cx.forEach((c, i) => {
    const ph = phase(th, i), L = liftIn(ph) * VL;
    for (const dx of [-17, 17]) {
      // valve axis from the seat (y 16, z 236) towards the cam, tilted 22 degrees
      const ax = norm([0, 24, 60]), seat = [c + dx, 16, 236];
      const at = k => seat.map((v, j) => v + ax[j] * k - ax[j] * L);
      const tone = o.valves ? 'lit' : 'mid';
      const sp = K.coil(at(28), at(52), 10, 5, tone);
      s += K.cyl(at(4), at(66), 3, tone, { n: 12 }) + sp.back + sp.front;
      s += K.cyl(at(54), at(70), 14, tone, { n: 24 });           // bucket tappet
      // cam lobe above this valve
      const lobe = 360 * 0 + (th / 2) - OFF[i] / 2;               // lobe turns at half speed
      const ang = (lobe + 180 - 115) * deg;
      const prof = hull(circ(0, 0, 14, 24).concat([[Math.cos(ang) * 23, Math.sin(ang) * 23]]).concat(circ(Math.cos(ang) * 17, Math.sin(ang) * 17, 6, 12)));
      s += K.prism(prof, (u, v, w) => [c + dx + w, cy + u, cz + v], -7, 7, o.cams ? 'lit' : 'hi');
    }
  });
  return s;
}
function frontMovingA(th, o = {}) {
  const K = KA; let s = '';
  // crankshaft: main journals, webs with counterweights, pins
  const lit = o.crank ? 'lit' : 'hi';
  const mains = [[-46, 17], [103, 113], [199, 209], [295, 305], [391, 408]];
  for (let i = 0; i < 4; i++) {
    const c = M.cx[i], a = crankAng(th, i), [py, pz] = pinPos(a);
    const prof = hull(circ(0, 0, 32, 24).concat(circ(py, pz, 28, 24)).concat(range(-55, 55, 8).map(t => { const b = (a + 180 + t) * deg; return [62 * Math.sin(b), 62 * Math.cos(b)]; })));
    const web = x0 => K.prism(prof, (u, v, w) => [x0 + w, u, v], 0, 14, lit);
    const mainJ = i === 0 ? [-30, c - 25] : [M.cx[i - 1] + 25, c - 25];
    s += K.cyl([mainJ[0], 0, 0], [mainJ[1], 0, 0], 26, lit, { n: 28 });
    s += web(c - 25);
  }
  return s;
}
// each cylinder: rear web, pin, rod, piston (drawn from the back so nearer parts land on top)
function cylinderA(th, i, o = {}) {
  const K = KA; let s = '';
  const c = M.cx[i], a = crankAng(th, i), [py, pz] = pinPos(a), zp = pistonZ(a), crown = zp + M.ch;
  const ph = phase(th, i), lit = o.crank ? 'lit' : 'hi', rl = o.rods ? 'lit' : 'hi', pl = (o.pistons || (o.power && ph < 180) || (o.pair && (i === 0 || i === 3))) ? 'lit' : 'hi';
  const prof = hull(circ(0, 0, 32, 24).concat(circ(py, pz, 28, 24)).concat(range(-55, 55, 8).map(t => { const b = (a + 180 + t) * deg; return [62 * Math.sin(b), 62 * Math.cos(b)]; })));
  s += K.prism(prof, (u, v, w) => [c + 11 + w, u, v], 0, 14, lit);
  s += K.cyl([c - 11, py, pz], [c + 11, py, pz], 24, lit, { n: 24 });
  // rod: big end round the pin, small end round the wrist pin, as a plate 20 thick
  const rp = hull(circ(py, pz, 31, 28).concat(circ(0, zp, 16, 20)));
  s += K.prism(rp, (u, v, w) => [c + w, u, v], -10, 10, rl);
  s += KA.cyl([c - 11, py, pz], [c - 10.5, py, pz], 13, rl, { n: 20 });
  // piston with ring grooves
  s += K.cyl([c, 0, crown - 56], [c, 0, crown], 42.4, pl, { n: 44 });
  for (const dz of [-7, -12, -17]) s += K.line(circ(c, 0, 42.4, 22, 0.15 * Math.PI, 1.0 * Math.PI).map(([x, y]) => [x, -y, crown + dz]), ST(pl, 1, 0.7));
  return s;
}
function plugsA(th, o = {}) {
  const K = KA; let s = '';
  M.cx.forEach((c, i) => {
    const t = o.plugs ? 'lit' : 'hi';
    s += K.cyl([c, 0, 240], [c, 0, 258], 6, t, { n: 16 }) + K.cyl([c, 0, 258], [c, 0, 272], 10, t, { n: 6 }) + K.cyl([c, 0, 272], [c, 0, 300], 6, 'hi', { n: 16 }) + K.cyl([c, 0, 300], [c, 0, 330], 9, 'mid', { n: 20 });
  });
  return s;
}
// timing belt and pulleys at the front (plane x = -38), flywheel at the back
function frontEndA(th, o = {}) {
  const K = KA; let s = '';
  const X = -38, P = [[0, 0, 26], [-62, 150, 17], [48, 322, 52], [-48, 322, 52], [76, 120, 14]];
  const tb = o.belt ? 'lit' : 'mid';
  // belt as the hull round the pulleys, with teeth ticks that travel with the crank
  const hp = hull(P.flatMap(([y, z, r]) => circ(y, z, r + 4, 60)));
  const toW = ([y, z]) => [X, y, z];
  s += K.prism(hp, (u, v, w) => [X + w, u, v], -12, 12, tb);
  // hide the inside of the belt loop with the timing cover's back face
  const inner = hull(P.flatMap(([y, z, r]) => circ(y, z, r, 60)));
  s += K.face(inner.map(([y, z]) => [X - 12, y, z]), 'deep', { both: true });
  let per = 0; const segs = []; for (let k = 0; k < hp.length; k++) { const a = hp[k], b = hp[(k + 1) % hp.length]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push([a, b, per, L]); per += L; }
  const step = 9.5, shift = ((th * deg * 26) % step + step) % step;
  let teeth = '';
  for (let d = shift; d < per; d += step) { const sg = segs.find(g => d >= g[2] && d < g[2] + g[3]); if (!sg) continue; const t = (d - sg[2]) / sg[3]; const p = [sg[0][0] + (sg[1][0] - sg[0][0]) * t, sg[0][1] + (sg[1][1] - sg[0][1]) * t]; teeth += K.line([toW(p).map((v, j) => j === 0 ? X - 12 : v), toW(p).map((v, j) => j === 0 ? X + 4 : v)], ST(tb, 0.8, 0.6)); }
  s += teeth;
  P.forEach(([y, z, r], k) => {
    const rot = k === 0 ? th : k >= 2 && k <= 3 ? th / 2 : th * 26 / r;
    const t = (k >= 2 && k <= 3 && o.cams) ? 'lit' : (k === 0 && o.crank) ? 'lit' : 'hi';
    s += K.cyl([X - 14, y, z], [X + 10, y, z], r, t, { n: 36 });
    // spokes on the visible face turn with the pulley
    for (let j = 0; j < (k >= 2 && k <= 3 ? 5 : 3); j++) { const b = (rot + j * 360 / (k >= 2 && k <= 3 ? 5 : 3)) * deg; s += K.line([[X - 14.2, y, z], [X - 14.2, y + r * 0.8 * Math.sin(b), z + r * 0.8 * Math.cos(b)]], ST(t, 1.4, 0.8)); }
    s += K.cyl([X - 16, y, z], [X - 14, y, z], r * 0.25, t, { n: 16 });
  });
  return s;
}
function flywheelA(th, o = {}) {
  const K = KA, t = o.flywheel ? 'lit' : 'hi', X0 = M.len + 4, X1 = M.len + 26; let s = '';
  s += K.cyl([X0, 0, 0], [X1, 0, 0], 140, t, { n: 72 });
  s += K.line(circ(0, 0, 132, 72).map(([y, z]) => [X0 - 0.2, y, z]), ST(t, 0.9, 0.5));
  for (let j = 0; j < 6; j++) { const b = (th + j * 60) * deg; s += K.line(circ(70 * Math.sin(b), 70 * Math.cos(b), 9, 16).map(([y, z]) => [X0 - 0.3, y, z]), ST(t, 1, 0.8)); }
  return s;
}
// gas inside each bore (back wall tint) and the spark
function gasA(th, o = {}) {
  const K = KA; let s = '';
  M.cx.forEach((c, i) => {
    const ph = phase(th, i), crown = pistonZ(crankAng(th, i)) + M.ch, g = gasState(ph);
    if (g.a <= 0.01) return;
    const q = [[c - 42, 0, crown], [c + 42, 0, crown], [c + 42, 0, M.deck], [c - 42, 0, M.deck]].map(p => [p[0], 30, p[2]]);
    s += K.poly(q, g.col, `fill-opacity="${f(g.a)}"`);
    if (g.flame > 0.02) { const p = K.P([c, 0, M.deck - 4]), r = 20 + 60 * g.flame; s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r)}" fill="url(#flameG)" opacity="${f(Math.min(1, g.flame * 1.6))}"/>`; }
    if (g.spark > 0) { const p = K.P([c, 0, 238]); s += spark(p, g.spark); }
  });
  return s;
}
function spark(p, a) {
  let s = ''; for (let k = 0; k < 8; k++) { const b = k * Math.PI / 4 + 0.3, r = k % 2 ? 9 : 16; s += `<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(p[0] + r * Math.cos(b))}" y2="${f(p[1] + r * Math.sin(b))}" stroke="#fff3d6" stroke-width="2.2" stroke-opacity="${f(a)}" vector-effect="non-scaling-stroke"/>`; }
  return s + `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="4" fill="#fff3d6" opacity="${f(a)}"/>`;
}
// colour of the charge through the cycle
function gasState(ph) {
  const blue = '#a7d4e4', orange = '#f3a257', grey = '#8c96a8';
  const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  if (ph >= 360 && ph < 540) return { col: blue, a: 0.10 + 0.08 * sm((ph - 360) / 120), flame: 0, spark: 0 };
  if (ph >= 540 && ph < 700) return { col: blue, a: 0.18 + 0.17 * sm((ph - 540) / 160), flame: 0, spark: 0 };
  if (ph >= 700) { const k = (ph - 700) / 20; return { col: mix(blue, orange, k), a: 0.35, flame: 0.6 * k, spark: ph < 712 ? 1 : 0 }; }
  if (ph < 180) { const k = ph / 180; return { col: mix(orange, grey, sm(k * 1.2)), a: 0.45 - 0.2 * k, flame: Math.max(0, 0.9 - 1.6 * k), spark: 0 }; }
  return { col: grey, a: 0.22 - 0.12 * sm((ph - 180) / 180), flame: 0, spark: 0 };
}


// ---- the rest of the car, built round view A's engine in the same world -------------------------
// A front-engine, rear-wheel-drive layout so the power path reads left to right: flywheel, clutch,
// gearbox, driveshaft, differential, rear wheels. Ground at z = -450, wheels r 320, wheelbase 2700.
const CAR = { ground: -450, wz: -130, wr: 320, fx: 150, rx: 2850, ty: 770, side: 820 };
const BODY = [[-950, -300], [-960, 0], [-900, 140], [-400, 210], [560, 300], [1350, 730], [2550, 760], [3150, 470], [3560, 420], [3660, 120], [3640, -300],
  [3260, -300], [3220, -60], [3000, 70], [2700, 70], [2480, -60], [2440, -300], [560, -300], [520, -60], [300, 70], [0, 70], [-220, -60], [-260, -300]];
const GLASS = [[640, 320], [1360, 700], [2480, 720], [3020, 470], [2700, 420], [640, 320]];
function tube(K, pts, r, tone) { let s = ''; for (let i = 0; i < pts.length - 1; i++) s += K.cyl(pts[i], pts[i + 1], r, tone, { n: 16 }) + (i < pts.length - 2 ? K.cyl(pts[i + 1], pts[i + 1].map((v, j) => v + (pts[i + 2][j] - pts[i + 1][j]) * 0.001), r, tone, { n: 16 }) : ''); return s; }
function boxA(K, x0, x1, y0, y1, z0, z1, tone) { return K.prism([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], XA, y0, y1, tone); }
function wheelA(K, x, side, th, tone) {
  const y0 = side * (CAR.ty + 100), y1 = side * (CAR.ty - 100), z = CAR.wz; let s = '';
  const near = side < 0, outer = near ? y0 : y1;
  s += K.cyl([x, y0, z], [x, y1, z], CAR.wr, tone, { n: 56, ribs: 5 });
  s += K.cyl([x, outer, z], [x, outer + side * 6, z], 205, tone, { n: 44 });
  for (let j = 0; j < 5; j++) { const b = (th * 0.5 + j * 72) * deg; s += K.line([[x, outer - side * 1, z], [x + 190 * Math.sin(b), outer - side * 1, z + 190 * Math.cos(b)]], ST(tone, 1.6, 0.8)); }
  return s + K.cyl([x, outer, z], [x, outer - side * 4, z], 40, tone, { n: 16 });
}
function bodySide(K, y, op) {
  const P = BODY.map(([x, z]) => [x, y, z]); const G = GLASS.map(([x, z]) => [x, y, z]);
  return `<g opacity="${f(op)}">` + K.line(P.concat([P[0]]), ST('lo', 1.6)) + K.line(G, ST('lo', 1.2, 0.8)) + K.line([[600, y, 300], [600, y, -60]], ST('lo', 1, 0.5)) + K.line([[1900, y, 730], [1900, y, -60]], ST('lo', 1, 0.5)) + `</g>`;
}
function carA(th, o) {
  const K = KA, a = o.car; const L = k => o[k] ? 'lit' : 'mid';
  let back = '', front = '';
  // ground outline and the far body side, with cross lines over the top
  const G = CAR.ground, S = CAR.side;
  back += `<g opacity="${f(a * 0.7)}">` + K.line([[-950, -S, G], [3650, -S, G], [3650, S, G], [-950, S, G], [-950, -S, G]], ST('deep', 1.2) + ' stroke-dasharray="6 8"') + `</g>`;
  back += bodySide(K, S, a * 0.8);
  back += `<g opacity="${f(a * 0.6)}">` + [[-960, 0], [-900, 140], [560, 300], [1350, 730], [2550, 760], [3150, 470], [3560, 420], [3660, 120]].map(([x, z]) => K.line([[x, S, z], [x, -S, z]], ST('lo', 1, 0.7))).join('') + `</g>`;
  let mid = '';
  mid += wheelA(K, CAR.rx, 1, th, L('wheels')) + wheelA(K, CAR.fx, 1, th, 'mid');
  // fuel tank and line
  mid += boxA(K, 2350, 2750, -450, 450, -330, -130, L('tank'));
  mid += K.line([[2350, 260, -300], [700, 260, -330], [120, 230, -320], [60, 140, 300], [200, 60, 340], [400, 60, 340]], ST(L('fuel'), 2.2));
  if (o.fuel) mid += `<polyline points="${K.pts([[2350, 260, -300], [700, 260, -330], [120, 230, -320], [60, 140, 300], [200, 60, 340], [400, 60, 340]])}" fill="none" stroke="#fff3d6" stroke-width="3" stroke-dasharray="4 18" stroke-dashoffset="${f(-th * 0.4)}" vector-effect="non-scaling-stroke"/>`;
  // rear axle: half shafts and differential
  mid += K.cyl([CAR.rx, 680, CAR.wz], [CAR.rx, -680, CAR.wz], 26, L('axle'), { n: 16 });
  mid += K.cyl([CAR.rx - 90, 0, CAR.wz], [CAR.rx + 90, 0, CAR.wz], 120, L('axle'), { n: 36, ribs: 3 });
  // driveshaft with marks that turn
  mid += K.cyl([820, 0, -40], [CAR.rx - 90, 0, CAR.wz], 34, L('driveshaft'), { n: 20 });
  for (let k = 1; k < 8; k++) { const x = 820 + (CAR.rx - 910) * k / 8, z = -40 + (CAR.wz + 40) * k / 8, b = (th * 2 + k * 40) * deg; mid += K.line([[x, 34 * Math.sin(b), z + 34 * Math.cos(b)], [x + 40, 34 * Math.sin(b), z + 34 * Math.cos(b) - 1.7]], ST(L('driveshaft'), 1.4, Math.cos(b) > -0.2 ? 0.9 : 0)); }
  // ECU in the cowl, pedal, air box and throttle body
  mid += boxA(K, 900, 1080, 380, 520, 230, 290, L('ecu')) + K.line([[920, 380, 291], [1060, 380, 291]], ST(L('ecu'), 1, 0.6));
  mid += K.cyl([1380, 300, -260], [1380, 300, -170], 8, L('pedal'), { n: 10 }) + boxA(K, 1350, 1440, 260, 340, -270, -260, L('pedal'));
  mid += boxA(K, -620, -360, 220, 440, 200, 330, L('throttle')) + tube(K, [[-360, 330, 270], [0, 240, 300], [150, 180, 330]], 30, L('throttle')) + K.cyl([150, 210, 330], [150, 150, 330], 40, L('throttle'), { n: 20 });
  // gearbox and clutch housing behind the flywheel, starter beside it
  mid += K.cyl([560, 0, 0], [820, 0, -30], 105, L('gearbox'), { n: 36, ribs: 4 });
  mid += K.cyl([432, 0, 0], [560, 0, 0], 160, L('clutch'), { n: 48 });
  mid += K.cyl([470, -170, -80], [640, -170, -80], 46, L('starter'), { n: 20 });
  back += `<g opacity="${f(a)}">${mid}</g>`;
  // front: radiator and hoses, accessory belt with alternator, battery, exhaust, near wheels and body
  let fr = '';
  fr += boxA(K, -760, -720, -330, 330, -250, 230, L('radiator'));
  for (let k = 1; k < 12; k++) { const y = -330 + 660 * k / 12; fr += K.line([[-760.5, y, -240], [-760.5, y, 220]], ST(L('radiator'), 0.8, 0.5)); }
  fr += tube(K, [[-720, 200, 180], [-300, 160, 200], [-30, 60, 190]], 18, L('radiator')) + tube(K, [[-720, -200, -180], [-300, -150, -150], [-30, -40, -90]], 18, L('radiator'));
  const AX = -78, alt = [-140, 210, 52], cp = [0, 0, 38];
  const bh = hull(circ(cp[0], cp[1], cp[2] + 4, 40).concat(circ(alt[0], alt[1], 30, 40)).concat(circ(120, 120, 26, 30)));
  fr += K.prism(bh, (u, v, w) => [AX + w, u, v], -6, 6, L('alternator'));
  fr += K.face(hull(circ(cp[0], cp[1], cp[2], 40).concat(circ(alt[0], alt[1], 26, 40)).concat(circ(120, 120, 22, 30))).map(([y, z]) => [AX - 6, y, z]), 'deep', { both: true });
  fr += K.cyl([AX - 8, cp[0], cp[1]], [AX + 8, cp[0], cp[1]], cp[2], L('alternator'), { n: 28 }) + K.cyl([AX - 8, 120, 120], [AX + 8, 120, 120], 22, 'mid', { n: 20 });
  fr += K.cyl([AX - 60, alt[0], alt[1]], [AX + 40, alt[0], alt[1]], alt[2], L('alternator'), { n: 28, ribs: 4 }) + K.cyl([AX - 8, alt[0], alt[1]], [AX + 8, alt[0], alt[1]], 26, L('alternator'), { n: 20 });
  fr += boxA(K, -560, -380, -560, -380, -80, 120, L('battery'));
  fr += K.cyl([-520, -470, 120], [-520, -470, 140], 12, L('battery'), { n: 12 }) + K.cyl([-420, -470, 120], [-420, -470, 140], 12, L('battery'), { n: 12 });
  fr += K.line([[-420, -470, 140], [-200, -330, 160], [-130, -200, 200]], ST(L('battery'), 2)) + K.line([[-520, -470, 140], [-300, -420, -120], [400, -260, -120], [470, -190, -80]], ST(L('battery'), 2));
  const EX = [[220, -130, -150], [320, -150, -380], [1000, -150, -390], [1300, -150, -390], [3100, -150, -390], [3500, -150, -390], [3720, -150, -380]];
  fr += tube(K, [EX[0], EX[1], EX[2]], 26, L('exhaust')) + K.cyl(EX[2], EX[3], 70, L('cat'), { n: 28 }) + tube(K, [EX[3], EX[4]], 26, L('exhaust')) + K.cyl(EX[4], EX[5], 115, L('muffler'), { n: 36, ribs: 3 }) + tube(K, [EX[5], EX[6]], 22, L('exhaust'));
  fr += K.cyl([900, -150, -362], [900, -150, -320], 9, L('sensors'), { n: 10 });
  fr += `<g opacity="0.62">` + wheelA(K, CAR.fx, -1, th, L('wheelsF')) + wheelA(K, CAR.rx, -1, th, L('wheels')) + `</g>`;
  fr += bodySide(K, -S, a);
  front += `<g opacity="${f(a)}">${fr}</g>`;
  // signal wires from the ECU to the sensors, injectors, spark plugs and the pedal
  let wires = '';
  if (o.wires) {
    const E0 = [990, 450, 260], W = [[[1380, 300, -170]], [[150, 180, 330]], [[420, -110, -60]], [[900, -150, -320]], [[200, 40, 350]], [[156, 0, 345]]];
    W.forEach(([to], i) => {
      const pth = [E0, [E0[0] - 100, E0[1] - 40 * i, E0[2] + 40], to];
      wires += K.line(pth, ST('lo', 1.4, o.wires)) + `<polyline points="${K.pts(pth)}" fill="none" stroke="#f3a257" stroke-width="3" stroke-dasharray="3 22" stroke-dashoffset="${f(-th * 0.6 - i * 7)}" stroke-opacity="${f(o.wires)}" vector-effect="non-scaling-stroke"/>`;
      const q = K.P(to); wires += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="6" fill="#f3a257" opacity="${f(o.wires)}"/>`;
    });
  }
  return { back, front, wires };
}

// ---- Toyota Camry (XV20, 1997-2001), FWD, engine mounted sideways ----------------------------
// The car's length runs along world y (front at -y), so the crank lies across the car, as in the real one.
// 4785 long, 1785 wide, 1420 tall, wheelbase 2670, 205/65 R15 tyres (r 324). Car's right side is -x.
const CAM_ = { yF: -650, xc: 380, hw: 892, ground: -450, fy: 300, ry: 2970, wx: [-395, 1155], wz: -126, wr: 324 };
const NR = 240; // plan-view radius of the nose corners
const CPROF = [[60 + NR, 200], [0 + NR, 330], [8 + NR, 520], [70 + NR, 700], [600, 800], [1200, 875], [1700, 935], [2450, 1390], [2700, 1415], [3100, 1420], [3400, 1400], [3950, 1065], [4200, 1065], [4500, 1050], [4580, 1010], [4585, 960], [4590, 700], [4580, 520], [4540, 230], [4100, 190]]
  .concat(range(-20, 200, 22).map(a => [3620 + 390 * Math.cos(a * deg), 324 + 390 * Math.sin(a * deg)]))
  .concat(range(-20, 200, 22).map(a => [950 + 390 * Math.cos(a * deg), 324 + 390 * Math.sin(a * deg)])).concat([[200, 190]]);
const NRr = 200; // plan-view radius of the rear corners
const chaikin = (P, n = 3, closed = true) => { let Q = P; for (let k = 0; k < n; k++) { const R = []; const m = closed ? Q.length : Q.length - 1; if (!closed) R.push(Q[0]);
  for (let i = 0; i < m; i++) { const a = Q[i], b = Q[(i + 1) % Q.length]; R.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]); }
  if (!closed) R.push(Q[Q.length - 1]); Q = R; } return Q; };
const CDLO = chaikin([[1790, 965], [2380, 1330], [2560, 1376], [3250, 1376], [3480, 1318], [3890, 1080]]);
const REARDOOR = [[3890, 1080], [3760, 800], [3600, 745]].concat(range(87, 145, 6).map(a => [3620 + 420 * Math.cos(a * deg), 324 + 420 * Math.sin(a * deg)])).concat([[3250, 215], [2825, 215]]);
function camryA(th, o) {
  const K = KA, Y = CAM_, L = k => o[k] ? 'lit' : 'mid';
  const inset = h => (h > 950 ? 170 * Math.min(1, (h - 950) / 400) : 0) + (h < 300 ? 40 * (300 - h) / 300 : 0);
  const at = (side, [sv, h]) => [Y.xc + side * (Y.hw - inset(h)), Y.yF + sv, Y.ground + h];
  const items = []; 
  const D = c => CAM.A.D(c), put = (svg, c) => items.push({ svg, d: D(c) });
  // body: both sides, cross lines, glass, doors, front and rear faces
  for (const side of [1, -1]) {
    const op = side > 0 ? 0.32 : 1, sx = Y.xc + side * Y.hw; // far side (+x) drawn faint so the near side reads
    const near = side < 0, out = (q, d) => { const p = at(side, q); p[0] += side * d; return p; };
    const poly = (Q, fill, fo, st) => `<polygon points="${K.pts(Q)}" fill="${fill}" fill-opacity="${fo}" ${st || ''}/>`;
    let b = poly(CDLO.map(q => at(side, q)), PAL.dim, near ? 0.14 : 0.03);                            // side glass
    b += poly([[2790, 1376], [2862, 1376], [2862, 990], [2790, 986]].map(q => at(side, q)), '#12306a', near ? 0.9 : 0.25); // B-pillar
    b += K.line(CPROF.concat([CPROF[0]]).map(q => at(side, q)), ST('lo', 1.6, op)) + K.line(CDLO.concat([CDLO[0]]).map(q => at(side, q)), ST('lo', 1.3, 0.9 * op));
    b += K.line([at(side, [3625, 1300]), at(side, [3625, 1068])], ST('lo', 1.1, 0.8 * op));           // fixed quarter glass
    b += K.line([[1740, 958], [1740, 230], [2825, 215], [2825, 1000]].map(q => at(side, q)), ST('lo', 1, 0.65 * op)); // front door
    b += K.line(REARDOOR.map(q => at(side, q)), ST('lo', 1, 0.65 * op));                             // rear door around the arch
    for (const h of [545, 578]) b += K.line([out([1370, h], 6), out([3215, h], 6)], ST('lo', 1, 0.5 * op)); // side moulding
    for (const s0 of [2600, 3560]) b += K.line([out([s0, 905], 5), out([s0 + 90, 905], 5)], ST('mid', 2, 0.7 * op)); // door handles
    b += poly([out([1800, 975], 0), out([1835, 1055], 115), out([1985, 1040], 120), out([1960, 975], 10)], PAL.ground, 0.8, ST('lo', 1.2, 0.8 * op)); // mirror
    put(b, [sx, 1800, 300]);
  }
  let x = '';
  for (const q of [[1700, 935], [2450, 1390], [3400, 1400], [3950, 1065], [4500, 1050]]) x += K.line([at(1, q), at(-1, q)], ST('lo', 1, 0.25)); // roof and deck lines, faint
  // windshield and rear window: tinted glass set in from the pillars
  const pane = (q0, q1, din) => [at(1, q0), at(1, q1), at(-1, q1), at(-1, q0)].map((p, i) => { p[0] -= (i < 2 ? 1 : -1) * din; return p; });
  for (const [q0, q1] of [[[1730, 945], [2420, 1378]], [[3430, 1390], [3930, 1078]]]) { const P = pane(q0, q1, 70); x += `<polygon points="${K.pts(P)}" fill="${PAL.dim}" fill-opacity="0.08"/>` + K.line(P.concat([P[0]]), ST('lo', 1.2, 0.8)); }
  put(x, [Y.xc, 4500, 300]);
  // the nose, rounded in plan: contour lines across it, lights and grille drawn on its surface
  const S0 = h => { const T = [[200, 60], [330, 0], [520, 8], [700, 70], [760, 160]]; for (let k = 0; k < T.length - 1; k++) if (h <= T[k + 1][0]) return T[k][1] + (T[k + 1][1] - T[k][1]) * (h - T[k][0]) / (T[k + 1][0] - T[k][0]); return 160; };
  // u: 0 at the centre of the nose, 1 where the corner meets the side
  const nose = (side, u, h) => { const w = Y.hw - inset(h), s0 = S0(h), st = w - NR, L1 = st + Math.PI * NR / 2, d = u * L1;
    let X, Sv; if (d <= st) { X = d; Sv = s0 - 35 * (1 - (d / st) ** 2); } else { const ph = (d - st) / NR; X = st + NR * Math.sin(ph); Sv = s0 + NR - NR * Math.cos(ph); }
    return [Y.xc + side * X, Y.yF + Sv, Y.ground + h]; };
  const across = (h, u0 = 0, u1 = 1) => range(-u1, u1, 40).filter(u => Math.abs(u) >= u0).map(u => nose(Math.sign(u) || 1, Math.abs(u), h));
  const patch = (side, u0, u1, h0, h1) => range(u0, u1, 12).map(u => nose(side, u, h0)).concat(range(u1, u0, 12).map(u => nose(side, u, h1))).concat([nose(side, u0, h0)]);
  const fillP = (q3, fill, op) => `<polygon points="${K.pts(q3)}" fill="${fill}" fill-opacity="${op}"/>`;
  let fr = fillP(across(200).concat(across(700).reverse()), PAL.ground, 0.55);                 // bumper and nose skin
  for (const sd of [1, -1]) fr += fillP(patch(sd, 0.50, 0.95, 548, 650), PAL.dim, 0.22);        // headlight glass
  fr += fillP(patch(1, 0, 0.45, 565, 668).concat(patch(-1, 0, 0.45, 565, 668).reverse()), '#12306a', 0.95); // grille opening
  fr += fillP(patch(1, 0, 0.58, 270, 360).concat(patch(-1, 0, 0.58, 270, 360).reverse()), '#12306a', 0.8);  // lower intake
  for (const h of [200, 330, 520]) fr += K.line(across(h), ST('lo', 1.3, 0.8));
  fr += K.line(across(700), ST('mid', 1.6, 0.9));                                   // hood front edge
  for (const sd of [1, -1]) {
    fr += K.line(patch(sd, 0.50, 0.95, 548, 650), ST('hi', 2, 1));            // headlight, wrapping the corner
    fr += K.line(range(0.52, 0.86, 8).map(u => nose(sd, u, 600)), ST('mid', 0.9, 0.5));
    fr += K.line(patch(sd, 0.955, 0.995, 552, 645), ST('mid', 1.1, 0.7));            // side marker on the corner
    fr += K.line(patch(sd, 0.70, 0.88, 395, 445), ST('lo', 1.1, 0.7));              // fog lamp in the bumper
    const g0 = nose(sd, 0.44, 700), c0 = [Y.xc + sd * 300, Y.yF + 1700, Y.ground + 930];
    fr += K.line([g0, [(g0[0] * 2 + c0[0]) / 3, (g0[1] * 2 + c0[1]) / 3, (g0[2] * 2 + c0[2]) / 3 + 18], c0], ST('lo', 1, 0.45)); // hood creases
  }
  fr += K.line(patch(1, 0, 0.45, 565, 668).concat(patch(-1, 0, 0.45, 565, 668).reverse()), ST('hi', 1.8, 1)); // grille surround
  for (const h of [588, 611, 634]) fr += K.line(across(h, 0, 0.43), ST('lo', 0.9, 0.6));
  { const c = nose(1, 0, 618); fr += K.line(circ(0, 0, 1, 24).map(([a, b]) => [c[0] + 60 * a, c[1] - 6, c[2] + 34 * b]), ST('mid', 1.1, 0.8)); }
  fr += K.line(patch(1, 0, 0.58, 270, 360).concat(patch(-1, 0, 0.58, 270, 360).reverse()), ST('lo', 1.2, 0.75)); // lower intake
  fr += K.line(across(315, 0, 0.56), ST('lo', 0.8, 0.45));
  items.push({ svg: fr, d: 2e9 }); // the nose is the nearest thing to the camera: drawn last
  // the tail, rounded in plan like the nose: taillights wrap the corners, trunk lid and plate between them
  const S0r = h => { const T = [[230, 4740], [520, 4780], [700, 4790], [960, 4785], [1010, 4760], [1050, 4700]]; for (let k = 0; k < T.length - 1; k++) if (h <= T[k + 1][0]) return T[k][1] + (T[k + 1][1] - T[k][1]) * (h - T[k][0]) / (T[k + 1][0] - T[k][0]); return 4700; };
  const tail = (side, u, h) => { const w = Y.hw - inset(h), s0 = S0r(h), st = w - NRr, d = u * (st + Math.PI * NRr / 2);
    let X, Sv; if (d <= st) { X = d; Sv = s0 + 25 * (1 - (d / st) ** 2); } else { const ph = (d - st) / NRr; X = st + NRr * Math.sin(ph); Sv = s0 - NRr + NRr * Math.cos(ph); }
    return [Y.xc + side * X, Y.yF + Sv, Y.ground + h]; };
  const tAcross = (h, u1 = 1) => range(-u1, u1, 40).map(u => tail(Math.sign(u) || 1, Math.abs(u), h));
  const tPatch = (side, u0, u1, h0, h1) => range(u0, u1, 12).map(u => tail(side, u, h0)).concat(range(u1, u0, 12).map(u => tail(side, u, h1))).concat([tail(side, u0, h0)]);
  let rr = '';
  for (const h of [230, 520, 640, 1010]) rr += K.line(tAcross(h), ST('lo', 1.2, 0.75));
  for (const sd of [1, -1]) { const k = sd > 0 ? 0.32 : 1; // far taillight faint, like the far side
    rr += `<polygon points="${K.pts(tPatch(sd, 0.56, 1, 740, 905))}" fill="${PAL.dim}" fill-opacity="${f(0.16 * k)}"/>` + K.line(tPatch(sd, 0.56, 1, 740, 905), ST('mid', 1.5, 0.85 * k));
    rr += K.line([tail(sd, 0.64, 740), tail(sd, 0.64, 905)], ST('lo', 1, 0.6 * k)); }
  rr += K.line([tail(1, 0.555, 1010), tail(1, 0.555, 725)].concat(tAcross(725, 0.555)).concat([tail(-1, 0.555, 725), tail(-1, 0.555, 1010)]), ST('lo', 1.1, 0.7)); // trunk lid shut line
  rr += K.line(tPatch(1, 0, 0.2, 765, 880).concat(tPatch(-1, 0, 0.2, 765, 880).reverse()), ST('lo', 1.1, 0.7));  // plate recess
  put(rr, [Y.xc, Y.yF + 4700, 300]);
  // wheels: axles across the car, spokes on the outer face of the near ones
  for (const wx of Y.wx) for (const wy of [Y.fy, Y.ry]) {
    const near = wx < Y.xc, out = near ? wx - 102 : wx + 102, inn = near ? wx + 102 : wx - 102, sd = near ? -1 : 1;
    let w = K.cyl([inn, wy, Y.wz], [out, wy, Y.wz], Y.wr, near ? L('wheelsF') : 'mid', { n: 56, ribs: 5 });
    if (near) { w += K.cyl([out, wy, Y.wz], [out + sd * 5, wy, Y.wz], 205, 'mid', { n: 44 });
      for (let j = 0; j < 5; j++) { const b = (th * 0.5 + j * 72) * deg; w += K.line([[out + sd * 6, wy, Y.wz], [out + sd * 6, wy + 190 * Math.sin(b), Y.wz + 190 * Math.cos(b)]], ST('mid', 1.6, 0.8)); }
      w += K.cyl([out + sd * 6, wy, Y.wz], [out + sd * 10, wy, Y.wz], 40, 'mid', { n: 16 }); }
    put(near ? `<g opacity="0.7">${w}</g>` : w, [wx, wy, Y.wz]);
  }
  // transaxle on the left end of the engine: clutch bell, gear case, differential on the axle line
  put(K.cyl([432, 0, 0], [560, 0, 0], 165, L('clutch'), { n: 48 }), [500, 60, 0]);
  put(boxA(K, 560, 800, -60, 360, -240, 120, L('gearbox')) + K.cyl([560, Y.fy, Y.wz], [790, Y.fy, Y.wz], 130, L('gearbox'), { n: 36, ribs: 3 }), [680, 150, -60]);
  put(K.cyl([470, 200, -60], [640, 200, -60], 46, L('starter'), { n: 20 }), [550, 200, -60]);
  // drive shafts to the front wheels, with CV boots at each end
  const shaft = (x0, x1) => K.cyl([x0, Y.fy, Y.wz], [x1, Y.fy, Y.wz], 24, L('axle'), { n: 16 }) + K.cyl([x0 + Math.sign(x1 - x0) * 10, Y.fy, Y.wz], [x0 + Math.sign(x1 - x0) * 90, Y.fy, Y.wz], 48, L('axle'), { n: 20, ribs: 3 }) + K.cyl([x1 - Math.sign(x1 - x0) * 90, Y.fy, Y.wz], [x1 - Math.sign(x1 - x0) * 10, Y.fy, Y.wz], 48, L('axle'), { n: 20, ribs: 3 });
  put(shaft(560, -290), [100, Y.fy, Y.wz]); put(shaft(790, 1050), [920, Y.fy, Y.wz]);
  // radiator and fan in the nose, hoses to the engine
  // radiator drawn open (frame and fins) so the engine behind it stays readable
  let rad = K.line([[-200, -540, -190], [950, -540, -190], [950, -540, 180], [-200, -540, 180], [-200, -540, -190]], ST(L('radiator'), 1.6));
  for (let k = 1; k < 24; k++) { const xx = -200 + 1150 * k / 24; rad += K.line([[xx, -540, -182], [xx, -540, 172]], ST(L('radiator'), 0.7, 0.35)); }
  rad += K.line(circ(0, 0, 160, 40).map(([u, v]) => [375 + u, -520, -5 + v]), ST(L('radiator'), 1.2, 0.6));
  put(rad, [375, -570, -50]);
  put(tube(K, [[60, -525, 160], [40, -300, 190], [30, -30, 190]], 18, L('radiator')) + tube(K, [[700, -525, -170], [500, -300, -170], [380, -40, -110]], 18, L('radiator')), [200, -300, 100]);
  // battery and air box, front left; intake duct to the throttle
  put(boxA(K, 850, 1100, -460, -260, -60, 140, L('battery')) + K.cyl([900, -420, 140], [900, -420, 160], 12, L('battery'), { n: 12 }) + K.cyl([1050, -420, 140], [1050, -420, 160], 12, L('battery'), { n: 12 }), [975, -360, 40]);
  put(K.line([[900, -420, 160], [700, -100, 120], [560, 180, -40]], ST(L('battery'), 2)), [700, 0, 100]);
  put(boxA(K, 620, 900, -360, -130, 150, 300, L('throttle')) + tube(K, [[620, -200, 260], [400, 60, 300], [180, 180, 330]], 30, L('throttle')) + K.cyl([150, 210, 330], [150, 150, 330], 40, L('throttle'), { n: 20 }), [500, -100, 280]);
  // alternator on the front accessory belt (right end of the engine)
  { const AX = -78, alt = [-140, 210, 52], cp = [0, 0, 38];
    let a = K.prism(hull(circ(cp[0], cp[1], cp[2] + 4, 40).concat(circ(alt[0], alt[1], 30, 40)).concat(circ(120, 120, 26, 30))), (u, v, w) => [AX + w, u, v], -6, 6, L('alternator'));
    a += K.cyl([AX - 60, alt[0], alt[1]], [AX + 40, alt[0], alt[1]], alt[2], L('alternator'), { n: 28, ribs: 4 }) + K.cyl([AX - 8, cp[0], cp[1]], [AX + 8, cp[0], cp[1]], cp[2], L('alternator'), { n: 28 });
    items.push({ svg: a, d: 1e9 }); }
  // exhaust: down from the manifold at the front, back along the tunnel, cat, centre and rear mufflers
  const EX = [[230, -60, -150], [280, -200, -390], [380, 300, -400], [380, 520, -400], [380, 950, -400], [380, 1700, -400], [380, 2250, -400], [420, 3100, -400], [700, 3250, -390]];
  put(tube(K, [EX[0], EX[1], EX[2], EX[3]], 26, L('exhaust')), [300, 0, -300]);
  put(K.cyl(EX[3], EX[4], 70, L('cat'), { n: 28 }), [380, 735, -400]);
  put(tube(K, [EX[4], EX[5]], 26, L('exhaust')) + K.cyl(EX[5], EX[6], 90, L('muffler'), { n: 32, ribs: 3 }) + tube(K, [EX[6], EX[7]], 24, L('exhaust')), [380, 2000, -400]);
  put(boxA(K, 450, 1050, 3150, 3400, -390, -250, L('muffler')) + tube(K, [[980, 3400, -330], [1000, 4150, -340]], 22, L('exhaust')), [750, 3400, -320]);
  // fuel tank under the rear seat, fuel line along the floor to the rail
  put(boxA(K, -250, 1000, 2330, 2800, -390, -170, L('tank')), [375, 2560, -280]);
  put(K.line([[-120, 2330, -330], [-120, 600, -340], [-80, 320, -260], [60, 220, 300], [200, 60, 340]], ST(L('fuel'), 2.2)), [-100, 1400, -300]);
  // rear crossmember, pedal, ECU behind the dash, steering wheel on the driver's side (left-hand drive)
  put(boxA(K, -300, 1060, Y.ry - 30, Y.ry + 30, -240, -200, 'lo'), [380, Y.ry, -220]);
  put(K.cyl([860, 1280, -330], [860, 1240, -170], 8, L('pedal'), { n: 10 }) + boxA(K, 830, 890, 1290, 1330, -340, -330, L('pedal')), [860, 1280, -250]);
  if (o.pedal) items[items.length - 1].d = 2e9;   // x-ray: show the lit pedal through the engine
  put(boxA(K, 560, 760, 1150, 1260, 240, 320, L('ecu')), [660, 1200, 280]);
  put(K.cyl([760, 1260, 330], [760, 1700, 520], 18, 'lo', { n: 12 }) + K.cyl([760, 1700, 520], [760, 1722, 532], 185, 'mid', { n: 48 }), [760, 1700, 520]);
  // split into what sits behind and in front of the engine
  const dE = D([215, 120, 150]); items.sort((p, q) => p.d - q.d);
  // signal wires from the ECU behind the dash to the pedal, sensors, injectors and spark plugs
  let wires = '';
  if (o.wires) {
    const E0 = [660, 1150, 260], W = [[860, 1280, -170], [150, 180, 330], [420, -110, -60], [260, -190, -330], [200, 40, 350], [156, 0, 345]];
    W.forEach((to, i) => {
      const pth = i === 0 ? [E0, [760, 1230, 100], to] : [E0, [560 - 30 * i, 700, 300], [to[0], 260, to[2] + 30], to];
      wires += K.line(pth, ST('lo', 1.4, o.wires)) + `<polyline points="${K.pts(pth)}" fill="none" stroke="#f3a257" stroke-width="3" stroke-dasharray="3 22" stroke-dashoffset="${f(-th * 0.6 - i * 7)}" stroke-opacity="${f(o.wires)}" vector-effect="non-scaling-stroke"/>`;
      const q = K.P(to); wires += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="6" fill="#f3a257" opacity="${f(o.wires)}"/>`;
    });
  }
  return { back: items.filter(i => i.d <= dE).map(i => i.svg).join(''), front: items.filter(i => i.d > dE).map(i => i.svg).join(''), wires };
}

let cacheA = {}, cacheB = {};
function viewA(th, o = {}) {
  const key = JSON.stringify([!!o.gasket, !!o.oil, !!o.block, !!o.head]);
  if (!cacheA.back) cacheA.back = staticBackA();
  if (!cacheA[key]) cacheA[key] = staticCutA(o);
  let C = o.car ? (o.camry ? camryA(th, o) : carA(th, o)) : null;
  if (C && o.camry && o.car < 1) { const g = x => x ? `<g opacity="${f(o.car)}">${x}</g>` : ''; C = { back: g(C.back), front: g(C.front), wires: g(C.wires) }; }
  let s = (C ? C.back : '') + flywheelA(th, o) + cacheA.back + backMovingA(th, o) + gasA(th, o) + cacheA[key];
  s += frontMovingA(th, o);
  for (let i = 3; i >= 0; i--) s += cylinderA(th, i, o);
  s += plugsA(th, o) + frontEndA(th, o);
  if (o.oil) s += oilFlowA(th, o.oil);
  if (C) s += C.front + C.wires;
  return s;
}
// oil: pickup in the sump, pump at the front, gallery along the back, feeds to each main bearing
const OILPATH = [[200, 30, -140], [200, 30, -100], [40, 30, -100], [40, 30, -40], [40, 60, 60], [400, 60, 60]];
function oilFlowA(th, a) {
  const K = KA; let s = K.line(OILPATH, ST('lit', 2.4, 0.9 * a));
  for (const x of [8, 108, 204, 300, 400]) s += K.line([[x, 60, 60], [x, 20, 30]], ST('lit', 2, 0.9 * a));
  // moving dashes along the path
  return s + `<polyline points="${K.pts(OILPATH)}" fill="none" stroke="#fff3d6" stroke-width="3" stroke-dasharray="4 18" stroke-dashoffset="${f(-th * 0.3)}" stroke-opacity="${f(a)}" vector-effect="non-scaling-stroke"/>`;
}

// ---- view B: a slice across cylinder 1 ------------------------------------------------------------
// The slice is SL thick, cut at x = X1. Cut faces are hatched; the hollows (bore, crankcase, chamber,
// ports, jackets, guides, valley) are painted over them as dark openings, and the parts behind the
// plane are clipped to those openings. The valves are drawn in the plane, as in a textbook section.
const X1 = 60, SL = 64;
const YZ = (u, v, w) => [X1 + w, u, v];
const VAX = { in: norm([24, 60]), ex: norm([-24, 60]) };
const SEAT = { in: [17, 236], ex: [-17, 236] };
const ROOF = [[43, 221], [42, 226], [0, 243], [-42, 226], [-43, 221]];
const mirror = p => p.map(([y, z]) => [-y, z]).reverse();
const tubeOf = (pth, w) => { // a 2D band round a polyline
  const L = [], R = [];
  for (let i = 0; i < pth.length; i++) { const a = pth[Math.max(0, i - 1)], b = pth[Math.min(pth.length - 1, i + 1)]; const t = norm([b[0] - a[0], b[1] - a[1], 0]); const n = [-t[1], t[0]]; L.push([pth[i][0] + n[0] * w, pth[i][1] + n[1] * w]); R.push([pth[i][0] - n[0] * w, pth[i][1] - n[1] * w]); }
  return L.concat(R.reverse());
};
const PORT_IN = [[16, 238], [30, 252], [52, 264], [78, 270], [104, 272], [150, 282], [180, 312], [196, 352]];
const PORT_EX = [[-16, 238], [-30, 252], [-52, 262], [-78, 266], [-104, 266], [-150, 262], [-182, 236], [-196, 196]];
const vAt = (kind, k) => [SEAT[kind][0] + VAX[kind][0] * k, SEAT[kind][1] + VAX[kind][1] * k];
const vOff = (kind, p, d) => { const a = VAX[kind]; return [p[0] + a[1] * d, p[1] - a[0] * d]; };
const along = (kind, k0, k1, hw) => [vOff(kind, vAt(kind, k0), hw), vOff(kind, vAt(kind, k1), hw), vOff(kind, vAt(kind, k1), -hw), vOff(kind, vAt(kind, k0), -hw)];
const HOLES = {
  crank: [[-86, 100], [86, 100], [96, -60], [-96, -60]],
  bore: [[-43, 100], [43, 100], [43, 221], [-43, 221]],
  chamber: [[43, 221], ...ROOF.slice(1, -1), [-43, 221]],
  portIn: tubeOf(PORT_IN.slice(0, 5), 13), portEx: tubeOf(PORT_EX.slice(0, 5), 13),
  guideIn: along('in', 10, 50, 4), guideEx: along('ex', 10, 50, 4),
  pocketIn: along('in', 44, 64, 15), pocketEx: along('ex', 44, 64, 15),
  well: [[-9, 241], [9, 241], [9, 300], [-9, 300]],
  valley: [[-92, 300], [92, 300], [92, 360], [-92, 360]],
  jL: [[48, 112], [60, 112], [60, 208], [48, 208]], jR: [[-60, 112], [-48, 112], [-48, 208], [-60, 208]],
  hjL: [[16, 262], [26, 258], [30, 290], [16, 292]], hjR: [[-30, 290], [-26, 258], [-16, 262], [-16, 292]],
  hjL2: [[70, 282], [96, 284], [96, 294], [70, 294]], hjR2: [[-96, 280], [-70, 280], [-70, 294], [-96, 294]],
  pan: [[-96, -60], [96, -60], [88, -150], [-88, -150]],
  runIn: tubeOf(PORT_IN.slice(4), 13), runEx: tubeOf(PORT_EX.slice(4), 13),
};
function castB(o = {}) {
  const K = KB; let s = '';
  // back face of the slice openings: the far side of the hollows
  const blk = [[-100, 219], [100, 219], [100, 100], [112, -60], [-112, -60], [-100, 100]];
  s += K.prism(blk, YZ, 0, SL, 'mid', { cutFace: true });
  s += K.prism([[-100, 219], [100, 219], [100, 221], [-100, 221]], YZ, 0, SL, o.gasket ? 'lit' : 'mid', { cutFace: true, frontTone: o.gasket ? 'lit' : 'hi' });
  s += K.prism([[-100, 221], [100, 221], [100, 360], [-100, 360]], YZ, 0, SL, 'mid', { cutFace: true });
  s += K.prism([[-100, 360], [100, 360], [100, 368], [-100, 368]], YZ, 0, SL, 'mid', { cutFace: true });
  s += K.prism([[-112, -60], [112, -60], [100, -158], [-100, -158]], YZ, 0, SL, 'mid', { cutFace: true });
  // manifolds: intake runner up to the plenum, exhaust down to the pipe
  s += K.prism(tubeOf(PORT_IN.slice(4), 19), YZ, 0, SL, o.intake ? 'lit' : 'mid', { cutFace: true, frontTone: o.intake ? 'lit' : 'hi' });
  s += K.prism(tubeOf(PORT_EX.slice(4), 19), YZ, 0, SL, o.exhaust ? 'lit' : 'mid', { cutFace: true, frontTone: o.exhaust ? 'lit' : 'hi' });
  s += K.prism([[166, 352], [228, 352], [228, 400], [166, 400]], YZ, 0, SL, o.intake ? 'lit' : 'mid', { cutFace: true, frontTone: o.intake ? 'lit' : 'hi' });
  return s;
}
const holeFill = '#12306a';
function holesB(o = {}) {
  const K = KB, P2 = p => p.map(([y, z]) => [X1 - 0.1, y, z]); let s = '';
  for (const [k, h] of Object.entries(HOLES)) {
    let fill = holeFill;
    if ((k[0] === 'j' || k.startsWith('hj')) && o.coolant) fill = mix(PAL.ground, PAL.dim, 0.2 + 0.3 * o.coolant);
    s += K.poly(P2(h), fill, ST('hi', 1.3));
  }
  // oil in the pan
  s += K.poly(P2([[-92, -112], [92, -112], [88, -150], [-88, -150]]), o.oil ? mix(PAL.ground, PAL.lit, 0.35) : mix(PAL.ground, PAL.dim, 0.12), ST(o.oil ? 'lit' : 'lo', 1));
  return s;
}
function clipB() { const K = KB; const pp = h => h.map(([y, z]) => { const q = K.P([X1, y, z]); return f(q[0]) + ',' + f(q[1]); }).join(' ');
  return `<clipPath id="clipB"><polygon points="${pp(HOLES.crank)}"/><polygon points="${pp(HOLES.bore)}"/><polygon points="${pp(HOLES.chamber)}"/></clipPath>`; }
function behindB(th, o = {}) {
  const K = KB; let s = '';
  const a = crankAng(th, 0), [py, pz] = pinPos(a), crown = pistonZ(a) + M.ch;
  const lit = o.crank ? 'lit' : 'hi', pl = o.pistons ? 'lit' : 'hi';
  // far face of the slice inside the crankcase: the next bulkhead, with the main bearing
  s += K.face([[X1 + 43, -100, -60], [X1 + 43, 100, -60], [X1 + 43, 100, 100], [X1 + 43, -100, 100]], 'deep', { both: true });
  s += K.cyl([X1 + 25, 0, 0], [X1 + 44, 0, 0], 26, lit, { n: 28 });
  const prof = hull(circ(0, 0, 32, 24).concat(circ(py, pz, 28, 24)).concat(range(-55, 55, 8).map(t => { const b = (a + 180 + t) * deg; return [62 * Math.sin(b), 62 * Math.cos(b)]; })));
  s += K.prism(prof, YZ, 11, 25, lit);
  s += K.cyl([X1, py, pz], [X1 + 11, py, pz], 24, lit, { n: 24 });
  // bore back wall (concave) above the piston, piston crown back half
  const n = 12;
  for (let k = 0; k < n; k++) {
    const a0 = k / n * Math.PI, a1 = (k + 1) / n * Math.PI;
    const ya = 43 * Math.cos(a0), yb = 43 * Math.cos(a1), xa = 43 * Math.sin(a0), xb = 43 * Math.sin(a1);
    const nrm = [-Math.sin((a0 + a1) / 2), -Math.cos((a0 + a1) / 2), 0], fl = fillFor('lo', 0.15 + 0.85 * lam(nrm));
    s += K.poly([[X1 + xa, ya, crown], [X1 + xb, yb, crown], [X1 + xb, yb, 221], [X1 + xa, ya, 221]], fl, `stroke="${fl}" stroke-width="0.6" vector-effect="non-scaling-stroke"`);
  }
  s += K.poly(circ(0, 0, 42.4, 24, -Math.PI / 2, Math.PI / 2).map(([x, y]) => [X1 + x, y, crown]), fillFor(pl, 0.9), ST(pl, 1.2));
  return `<g clip-path="url(#clipB)">${s}</g>`;
}
function inPlaneB(th, o = {}) {
  const K = KB; let s = '';
  const ph = o.camPh != null ? o.camPh : phase(th, 0), a = crankAng(th, 0), [py, pz] = pinPos(a), zp = pistonZ(a), crown = zp + M.ch;
  const rl = o.rods ? 'lit' : 'hi', pl = o.pistons ? 'lit' : 'hi', lit = o.crank ? 'lit' : 'hi';
  const P2 = p => p.map(([y, z]) => [X1 - 0.3, y, z]);
  const cutP = (p, t) => K.poly(P2(p), PAL.ground) + K.poly(P2(p), 'url(#hatch)') + K.poly(P2(p), 'none', ST(t, 1.6));
  const solid = (p, t, l = 0.8) => K.poly(P2(p), fillFor(t, l), ST(t, 1.4));
  // rod, crank pin, wrist pin
  s += cutP(hull(circ(py, pz, 31, 28).concat(circ(0, zp, 16, 20))), rl);
  s += cutP(circ(py, pz, 22, 24), lit);
  // piston: crown, ring lands, skirts, pin boss
  s += cutP([[-42.4, crown], [42.4, crown], [42.4, crown - 56], [37, crown - 56], [37, crown - 15], [-37, crown - 15], [-37, crown - 56], [-42.4, crown - 56]], pl);
  s += cutP([[-15, crown - 15], [15, crown - 15], [15, zp - 12], [-15, zp - 12]], pl);
  s += cutP(circ(0, zp, 10, 16), pl);
  for (const dz of [-5, -9.5, -14]) for (const sd of [1, -1]) s += K.line(P2([[sd * 42.6, crown + dz], [sd * 38.5, crown + dz]]), ST(pl, 1.6));
  // valves, springs, buckets, cams
  for (const kind of ['in', 'ex']) {
    const L = (kind === 'in' ? liftIn(ph) : liftEx(ph)) * VL, t = o.valves ? 'lit' : 'hi';
    const at = k => vAt(kind, k - L), off = (p, d) => vOff(kind, p, d);
    s += solid([off(at(4), 3), off(at(70), 3), off(at(70), -3), off(at(4), -3)], t);
    s += solid([off(at(0), 16), off(at(0), -16), off(at(2.5), -15), off(at(7), -3.2), off(at(7), 3.2), off(at(2.5), 15)], t, 0.95);
    const zz = []; for (let k = 0; k <= 14; k++) zz.push(off(vAt(kind, 46 + (60 - L - 46) * k / 14), k % 2 ? 12 : -12));
    s += K.line(P2(zz), ST(t, 2));
    s += cutP([off(at(60), 15), off(at(60), -15), off(at(72), -15), off(at(72), 15)], t);
    // the cam sits on the bucket; lobe peak points down the axis at full lift
    const cc = vAt(kind, 72 + 14), mid = kind === 'in' ? 465 : 255;
    const dir = Math.atan2(-VAX[kind][1], -VAX[kind][0]) + (ph - mid) / 2 * deg * (kind === 'in' ? 1 : 1);
    const prof = hull(circ(cc[0], cc[1], 14, 28).concat(circ(cc[0] + Math.cos(dir) * 17, cc[1] + Math.sin(dir) * 17, 6, 14)).concat([[cc[0] + Math.cos(dir) * 23, cc[1] + Math.sin(dir) * 23]]));
    s += solid(prof, o.cams ? 'lit' : 'hi', 0.85) + cutP(circ(cc[0], cc[1], 10, 20), o.cams ? 'lit' : 'hi');
  }
  // spark plug, coil, injector
  const pt = o.plugs ? 'lit' : 'hi';
  s += solid([[-4, 243], [4, 243], [4, 258], [-4, 258]], pt) + solid([[-8, 258], [8, 258], [8, 274], [-8, 274]], pt, 0.6) + solid([[-5, 274], [5, 274], [5, 318], [-5, 318]], 'hi', 0.95) + solid([[-11, 318], [11, 318], [11, 362], [-11, 362]], 'mid', 0.5);
  s += K.line(P2([[0, 243], [0, 240]]), ST(pt, 2));
  const it = o.injector ? 'lit' : 'hi';
  s += solid([[120, 296], [128, 288], [100, 268], [94, 274]], it) + solid([[118, 298], [134, 314], [142, 306], [128, 290]], it, 0.5);
  return s;
}
function gasB(th, o = {}) {
  const K = KB; let s = '';
  const ph = phase(th, 0), crown = pistonZ(crankAng(th, 0)) + M.ch, g = gasState(ph);
  const P2 = p => p.map(([y, z]) => [X1 - 0.2, y, z]);
  const region = [[-43, crown], [43, crown], ...ROOF];
  s += K.poly(P2(region), g.col, `fill-opacity="${f(Math.min(0.85, g.a * 1.5))}"`);
  const n = 46, top = 240, h = top - crown;
  const dotCol = ph >= 180 && ph < 360 ? '#c4ccd8' : '#a7d4e4';
  const showDots = !(ph < 40 || ph > 708);
  if (showDots) for (let k = 0; k < n; k++) {
    const r1 = Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1, r2 = Math.abs(Math.sin(k * 78.233) * 12543.2341) % 1;
    const y = (r1 * 2 - 1) * 38, v = Math.min(1, Math.max(0, r2 + Math.sin(th * deg * 0.7 + k) * 0.05));
    const z = crown + 4 + v * Math.max(2, h - 6 - Math.abs(y) * 0.3);
    const p = K.P([X1 - 0.3, y, z]);
    s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="2.4" fill="${dotCol}" opacity="0.8"/>`;
  }
  const sIn = liftIn(ph), sEx = liftEx(ph);
  const dash = (pth, col, a) => `<polyline points="${K.pts(P2(pth))}" fill="none" stroke="${col}" stroke-width="5" stroke-dasharray="3 12" stroke-dashoffset="${f(-th * 0.5)}" stroke-opacity="${f(a)}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
  if (sIn > 0.03) s += dash(PORT_IN.slice().reverse().concat([[10, 228]]), '#a7d4e4', Math.min(1, sIn * 2));
  if (sEx > 0.03) s += dash([[-10, 228]].concat(PORT_EX), '#c4ccd8', Math.min(1, sEx * 2));
  if (ph > 370 && ph < 470) { const k = Math.sin(Math.PI * (ph - 370) / 100); const p0 = K.P([X1 - 0.3, 96, 270]); for (let j = 0; j < 7; j++) { const p1 = K.P([X1 - 0.3, 52 - j * 3, 252 - j * 2.5]); s += `<line x1="${f(p0[0])}" y1="${f(p0[1])}" x2="${f(p0[0] + (p1[0] - p0[0]) * k)}" y2="${f(p0[1] + (p1[1] - p0[1]) * k)}" stroke="#fff3d6" stroke-opacity="${f(0.7 * k)}" stroke-width="1.6" stroke-dasharray="2 5" vector-effect="non-scaling-stroke"/>`; } }
  const fl = o.knock ? Math.max(g.flame, 0.5) : g.flame;
  if (fl > 0.02) { const c = K.P([X1 - 0.3, 0, 240]); s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(25 + 60 * fl)}" fill="url(#flameG)" opacity="${f(Math.min(1, fl * 1.5))}"/>`; }
  if (o.knock) { const c = K.P([X1 - 0.3, -34, 226]); s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(16 + 30 * o.knock)}" fill="url(#flameG)" opacity="${f(o.knock)}"/>` + spark(c, o.knock); }
  if (g.spark > 0) s += spark(K.P([X1 - 0.3, 0, 241]), g.spark);
  return s;
}
let cachedCast = {};
function viewB(th, o = {}) {
  const key = JSON.stringify([!!o.gasket, !!o.intake, !!o.exhaust, o.coolant || 0, !!o.oil]);
  if (!cachedCast[key]) cachedCast[key] = clipB() + castB(o) + holesB(o);
  let s = cachedCast[key] + behindB(th, o) + gasB(th, o) + inPlaneB(th, o);
  if (o.coolant) s += coolantFlowB(th, o.coolant);
  if (o.oil) s += oilFlowB(th, o.oil);
  return s;
}
function coolantFlowB(th, a) {
  const K = KB; let s = '';
  const P2 = p => p.map(([y, z]) => [X1 - 0.4, y, z]);
  for (const pth of [[[54, 116], [54, 204]], [[-54, 116], [-54, 204]], [[22, 264], [23, 288]], [[-22, 264], [-23, 288]], [[74, 288], [94, 288]], [[-74, 287], [-94, 287]]])
    s += `<polyline points="${K.pts(P2(pth))}" fill="none" stroke="#e8f6fb" stroke-width="3.5" stroke-dasharray="4 9" stroke-dashoffset="${f(-th * 0.2)}" stroke-opacity="${f(a)}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
  return s;
}
function oilFlowB(th, a) {
  const K = KB, P2 = p => p.map(([y, z]) => [X1 - 0.4, y, z]);
  const pth = [[0, -140], [0, -96], [70, -96], [70, -20], [30, -6]];
  return `<polyline points="${K.pts(P2(pth))}" fill="none" stroke="#f3a257" stroke-width="4" stroke-opacity="${f(0.8 * a)}" vector-effect="non-scaling-stroke"/>` +
    `<polyline points="${K.pts(P2(pth))}" fill="none" stroke="#fff3d6" stroke-width="4" stroke-dasharray="4 16" stroke-dashoffset="${f(-th * 0.3)}" stroke-opacity="${f(a)}" vector-effect="non-scaling-stroke"/>`;
}

const api = { PAL, M, CAM, KA, KB, viewA, viewB, phase, strokeOf, liftIn, liftEx, pistonZ, crankAng, X1 };
if (typeof module !== 'undefined') module.exports = api; else root.Engine = api;
})(typeof window !== 'undefined' ? window : globalThis);
