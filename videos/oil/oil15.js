// Crude oil video, light and life: what stands behind the drawings of the other files (rooms, sky, molecules out of focus) and what lies over them (lamps, heat, sparks,
// steam, glints). Loaded after all drawings, before the aliases in oil16.js. Everything is a pure function of t and of the drawing's own switches.
(function (root) {
const N = root.Nuc, U = root.Sub, O = root.Oil, { PAL, mix, range, clamp, f, norm, add, scl, sub, dot, lerp } = root.Plane.lib, { ringAt } = root.Start, { sm, h1, hv, mod, sc, EV } = N.lib, { G, d0 } = U, FX = root.FXL, { views, cams } = root.NucShop, TAU = 2 * Math.PI, { once, D2, RUN, FR, plume, flame, embers, heat, beams, deep, hall, sky, land, tree, soil, can, plant, face, line, thin, bulb, slab } = O, { oval, lamp, sparks, shock, spray } = FX;
const wrap = (v, { before, after, shake }) => { const old = views[v], C = cams[v]; if (!old || !C) throw new Error('oil15: no view ' + v); const X = O.shop(C, 0.05);
  const fn = (t, o = {}) => { const s = (before ? before(X, t, o) : '') + old(t, o) + (after ? after(X, t, o) : ''), a = shake ? shake(t, o) : 0; return a > 0.01 ? `<g transform="translate(${f(a * Math.sin(t * 71))} ${f(a * 0.8 * Math.sin(t * 93 + 1))})">${s}</g>` : s; }; views[v] = fn; if (N['view' + v]) N['view' + v] = fn; };

// ==== benches and tables: the room behind them ====
const room = (v, z, fit, k = {}, after) => wrap(v, { before: (X, t) => hall(X, t, Object.assign({ key: v, z, fit }, k)), after });
room('OMA', -2, [0, 11, 114], { kind: 'lab', floor: 0, back: 0.36 });
room('OHP', -9, [0, 9, 168], { kind: 'lab', floor: 0 });
room('OPH', 0, [0, 13, 112], { kind: 'lab', floor: 0, back: 0.42 });
room('OPD', 0, [10, 25, 116], { kind: 'lab', floor: 0, back: 0.36, lamps: 2 });
room('OPT', -11, [0, 9, 78], { kind: 'lab', floor: 0, col: '#3b4a8a', lamps: 2 });
room('OVO', -34, [0, 2, 150], { kind: 'lab' });
room('OFB', -6, [0, 15, 90], { kind: 'lab' });
room('OAL', -14, [0, 18, 140], { kind: 'shop' });
room('OEN', -34, [0, 0, 62], { kind: 'shop' });
room('OPM', -40, [0, -2, 64], { kind: 'shop' });
room('OHX', -46, [0, 0, 330], { kind: 'shop' });
wrap('OBO', { before: (X, t, o) => { const T = clamp(o.T || 0, -1, 1), k = Math.min(1, Math.abs(T) * 1.6); let s = k < 0.99 ? hall(X, t, { key: 'OBO', z: 0, fit: [0, 27, 126], kind: 'home', floor: 0, back: 0.72, lamps: 2 }) : ''; if (k > 0.01) s += `<g opacity="${f(k)}">` + face(X, [[-300, 90, -40], [300, 90, -40], [300, 90, 200], [-300, 90, 200]], T > 0 ? '#2f68b8' : '#3f66a8') + sky(X, t, { z: 0, y: 90, x: -30, W: 150, H: 44, u: 1.2, clouds: T > 0 ? 3 : 9, birds: T > 0 ? 4 : 0, hcol: T > 0 ? '#8a9a5a' : '#c5dcea', col: T > 0 ? '#8a9a5a' : '#c5dcea', light: 1.4 }) + '</g>'; return s; } });

// ==== outdoors ====
const open = (v, fn, after) => wrap(v, { before: (X, t, o) => land(X, t, Object.assign({ key: v }, typeof fn === 'function' ? fn(t, o) : fn)), after });
const carRun = d => (t, o) => ({ fit: [0, 5, 84], hz: 0.11, cut: -14.9, near: -14.9, run: d * RUN(o, 'v', t, 0.3), trees: 7, tufts: 90 });
open('OCAR', carRun(90));
open('OPV', (t, o) => ({ fit: [-60, 14, 250], hz: 0.16, run: 11 * RUN(o, 'v', t, 1), trees: 0, sun: [0.3, 0.6] }));
open('OML', (t, o) => ({ fit: [50, 20, 300], hz: 0.17, run: 10 * RUN(o, 'v', t, 1), trees: 6, sun: [-0.3, 0.5] }));
open('ODV', { fit: [10, 8, 290], hz: 0.17, trees: 12, sun: [0.25, 0.6] });
open('OCU', { fit: [-8, 18, 150], hz: 0.13, trees: 6, town: 1, sun: [-0.35, 0.6] });
open('OGC', { fit: [-6, 12, 140], hz: 0.14, trees: 8, town: 1, sun: [-0.3, 0.65] });
open('OTC', { fit: [0, 0, 48], hz: 0.19, col: '#3f7f55', trees: 13, fields: 0, sun: [0.3, 0.6] });
// a filling station: a lit shop, a canopy with lamps, the town behind
const station = (X, t, { fit, x = 0, y = 46, old = 0 }) => { let s = land(X, t, { key: 'OPU', fit, hz: 0.16, col: '#3d5f8f', fields: 0, tufts: 0, trees: 4, town: 1, sun: [-0.36, 0.55], back: y + 26 }) + once('station' + old, () => { const w = old ? '#a8503c' : '#c9d9e8', r = old ? '#5a3a34' : '#e8762b', F = (a, b, c, d, col, e = 0) => face(X, [[x + a, y - e, b], [x + c, y - e, b], [x + c, y - e, d], [x + a, y - e, d]], col), L = (a, b, c, d, st) => line(X, [[x + a, y - 0.2, b], [x + c, y - 0.2, d]], st); let q = O.slab(X, x - 74, x + 74, y, y + 22, 0, 26, w, 0.18) + O.slab(X, x - 77, x + 77, y - 3, y + 24, 26, 31, r, 0.1); for (const [a, b] of [[-68, -36], [-33, -12], [4, 34], [38, 68]]) { q += F(a, 4, b, 21, '#ffdf9a', 0.1) + F(a, 14, b, 21, '#fff0c8', 0.12); for (let i = 0; i < (b - a) / 3 - 1; i++) q += F(a + 1.4 + i * 3, 4.4, a + 3.4 + i * 3, 6.5 + 4.5 * h1(i * 7 + a), ['#d0705a', '#6f9fd8', '#7fb08a', '#d8a04a'][Math.floor(4 * h1(i * 3 + a))], 0.14); q += [0, 1, 2, 3].map(i => L(lerp(a, b, i / 3), 4, lerp(a, b, i / 3), 21, thin('#eaf4fb', 1.6, 0.8))).join('') + L(a, 21, b, 21, thin('#eaf4fb', 1.6, 0.8)) + L(a, 4, b, 4, thin('#eaf4fb', 1.6, 0.8)); } q += F(-9, 0, 1, 21, '#24407a', 0.1) + FX.oval(X, [x, y - 8, 0], 80, 12, 0.5, 'hazeG'); for (const a of [-70, 70]) q += line(X, [[x + a, 16, 0], [x + a, 16, 80]], thin('#cfe0ee', 7, 0.9)); return q; });
  for (const [i, a] of [-44, 0, 44].entries()) s += FX.lamp(X, [x + a, 14, 38], 36, 22, t + i * 5, 0.5, { dust: 4 }); return s; };
wrap('OPU', { before: (X, t, o) => station(X, t, { fit: [0, 13, 80], x: 6, old: o.old ? 1 : 0 }) + (o.old ? '' : O.car(X, [-42, 24, 0], t, { ang: 0, col: '#3f7fd0' })) });
open('OBP', (t, o) => ({ z: -12, fit: [0, 0, 200], hz: 0.17, run: (o.x0 || 0) + 13 * RUN(o, 'v', t, 1), trees: 0, sun: [0.3, 0.6] }));
open('OAR', { fit: [0, 14, 200], hz: 0.2, trees: 8, near: 0, cut: 0, sun: [0.28, 0.5] });
const yard = (v, k) => wrap(v, { before: (X, t) => plant(X, t, Object.assign({ key: v }, k)) });
yard('OBE', { z: 0, u: 2.6, y0: 66, x: 24, seed: 81, near: -100 });
yard('OTL', { z: 0, u: 2.2, y0: 56, seed: 91 });
yard('OTK', { z: -1, u: 1.6, y0: 62, seed: 97 });
room('OTY', 0, [-14, 20, 360], { kind: 'shop' });
const flat = (X, x0, y0, x1, y1, z, c) => face(X, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], c);
wrap('OWT', { before: (X, t) => sky(X, t, { z: 0, y: 188, x: -100, W: 260, H: 70, u: 3.3, hills: 0, clouds: 8, birds: 6, sun: [170, 40] }) + flat(X, -700, 60, 700, 190, 0, '#2f7fc9') + flat(X, -700, -400, 700, 62, 0, '#5d8f5e') });
open('OWW', (t, o) => (o.fly || 0) < 0.5 ? { fit: [2, 2, 50], hz: 0.17, trees: 9, sun: [0.3, 0.6] } : { fit: [0, 0, 56], hz: 0.06, col: '#2f6fae', fields: 0, tufts: 0, trees: 0, hills: 0, clouds: 9, v: 9, sun: [0.3, 0.7] });
open('ORV', { fit: [4, 2, 70], hz: 0.17, near: 6, trees: 10, sun: [-0.3, 0.55] });
wrap('ORN', { before: (X, t, o) => sky(X, t, { z: 0, y: 92, x: -50, W: 210, H: 66, u: 2.6, hills: 1, clouds: 9, birds: 0, light: 0.6, col: '#4a6a6a' }) + flat(X, -900, -600, 900, 90, 0, mix('#5d8f5e', '#8a8458', d0(o.k, 1) * 0.8)) });
wrap('OWH', { before: (X, t) => sky(X, t, { z: 0, y: 130, x: -70, W: 180, H: 56, u: 2.2, sun: [92, 36], clouds: 8, birds: 6, light: 1.5 }) + flat(X, -600, -400, 600, 130, 0, '#7a5636') });
wrap('OGH', { before: (X, t) => sky(X, t, { z: 0, y: 62, x: -34, W: 170, H: 52, u: 2.1, sun: [66, 38], clouds: 7, birds: 5 }) });
open('ODI', { fit: [0, 14, 82], hz: 0.1, near: 14, trees: 0, fields: 0, hcol: '#5a7a5a', hills: 3, sun: [-0.18, 0.55], birds: 7 });
wrap('OCV', { before: (X, t) => sky(X, t, { z: 14, y: 70, x: -36, W: 230, H: 70, u: 3, sun: [110, 44], clouds: 8, birds: 5 }) });
wrap('OSE', { before: (X, t) => sky(X, t, { z: 34, y: 46, x: -20, W: 160, H: 52, u: 2, sun: [60, 34], clouds: 7, birds: 4, hills: 2 }) + soil(X, { key: 'OSE', y: 0, z: 0, x: 0, w: 230, col: '#33456f' }) });
open('OEC', carRun(60)); wrap('OCP', { before: (X, t, o) => land(X, t, { key: 'OCP', fit: [0, 5, 84], hz: 0.62, clouds: 0, birds: 0, sun: null, cut: -16.9, near: -16.9, run: 60 * RUN(o, 'v', t, 0.2), trees: 7, tufts: 90 }) });
open('ORH', (t, o) => ({ fit: [8, 28, 226], hz: 0.16, cut: -30, near: -30, run: 63 * RUN(o, 'v', t, 1), trees: 6, sun: [0.34, 0.6] }), (X, t, o) => heat(X, [46, -4, 62], 26, 40, t, 0.9 * d0(o.hot, 1)));
wrap('OJT', { before: (X, t) => sky(X, t, { z: -9, y: 26, x: 0, W: 46, H: 28, u: 0.7, hills: 0, birds: 0, clouds: 12, v: 9, sun: [17, 17] }) });
room('OLP', -34, [0, 16, 110], { kind: 'home', col: '#1d2450', lamps: 0, lit: 0.4, floor: 1, fcol: '#2a2348', back: 0.42 });
wrap('OSB', { before: (X, t) => soil(X, { key: 'OSB', y: 0, z: -56, x: 10, w: 280, col: '#7a6f66' }) + sky(X, t, { z: 0, y: 60, x: -30, W: 220, H: 70, u: 2.8, sun: [-60, 46], clouds: 8, birds: 7, hills: 0 }) });
// the whole refinery: hills and sky behind it, steam over the towers, lamps that blink, the flare's glow
wrap('ORF', { before: (X, t, o) => sky(X, t, { z: 0, y: 178, x: -70, W: 260, H: 80, u: 2.8, sun: (o.night || 0) > 0.5 ? null : [120, 52], clouds: 8, birds: 6, op: 1 - 0.75 * (o.night || 0) }) + flat(X, -900, 60, 900, 178, 0, '#4a7f62'), after: (X, t, o) => [[-14, 40, 59, 5], [8, 48, 41, 6], [92, 50, 36, 6], [40, 80, 28, 4], [36, 50, 57, 4]].map(([x, y, z, r], i) => plume(X, [x, y, z], t + i * 3, 0.8, { n: 11, h: 26, w: 3, r, op: 0.4, dx: 20, seed: i * 9 })).join('') + range(0, 25, 25).map(i => { const p = X.C.P([-120 + 250 * h1(i * 3), 14 + 110 * h1(i * 5), 4 + 3 * h1(i)]), k = (0.35 + 0.6 * (o.night || 0)) * (0.8 + 0.2 * Math.sin(t * 3 + i * 5)); return `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="5" fill="url(#arcG)" opacity="${f(0.7 * k)}"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="0.55" fill="#fff0c0" opacity="${f(k)}"/>`; }).join('') });
// a rubber forest: trunks behind trunks, leaves overhead, light falling through, leaves drifting down
wrap('ORT', { before: (X, t) => once('forest', () => { let s = flat(X, -500, -300, 500, 420, -60, '#3f6f4a'); for (let j = 0; j < 4; j++) { const y = 380 - j * 58, k = 0.75 - 0.16 * j; s += face(X, [[-500, y, -60], [500, y, -60], [500, y, 260], [-500, y, 260]], O.fogged('#1f5a4c', k * 0.7)).replace('/>', ' fill-opacity="0.32"/>'); for (let i = 0; i < 15; i++) s += can(X, [-420 + i * 56 + 34 * h1(i * 3 + j * 17), y - 10, -60], 4 + 3 * h1(i * 5 + j) + j, 300, '#b09468', { fog: k * 0.75, dome: 0, n: 5 }); for (let i = 0; i < 16; i++) { const p = X.C.P([-420 + i * 52 + 20 * h1(i * 7 + j), y - 20, -58]), r = 9 + 8 * h1(i * 9 + j); for (let q = -2; q <= 2; q++) s += `<path d="M${f(p[0])} ${f(p[1])}Q${f(p[0] + q * r * 0.4)} ${f(p[1] - r)} ${f(p[0] + q * r * 0.75)} ${f(p[1] - r * (0.9 - 0.2 * Math.abs(q)))}" fill="none" stroke="${O.fogged(i % 2 ? '#4f9a5a' : '#6fae64', k * 0.7)}" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`; } } return s; }) + beams(X, t, { c: [-20, 60, 20], R: 80, n: 6, op: 0.9, g: 'deepG' }), after: (X, t) => { let s = ''; for (let i = 0; i < 9; i++) { const u = mod(t * 0.07 + h1(i * 3), 1), p = X.C.P([-80 + 160 * h1(i * 5) + 9 * Math.sin(u * 12 + i), -20 - 10 * h1(i), 62 - 120 * u]), a = t * 2 + i; s += `<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="2.6" ry="${f(0.5 + 0.7 * Math.abs(Math.sin(a)))}" fill="${['#8fc46a', '#d9a84a', '#5fae64'][i % 3]}" transform="rotate(${f(40 * Math.sin(a))} ${f(p[0])} ${f(p[1])})" opacity="${f(0.9 * Math.min(1, u * 8, (1 - u) * 8))}"/>`; } return s; } });
// Everest: banks of cloud drifting past the foot, snow blowing off the top, the sun
wrap('OEV', { after: (X, t) => { let s = ''; for (let i = 0; i < 7; i++) { const a = mod(h1(i * 3) * 520 + t * (3 + 2 * h1(i)), 520) - 260, z = 6 + 40 * h1(i * 7); s += oval(X, [a, -30 - 12 * i, z], 74, 17, 0.55, 'puff'); } return s; } });
open('OTT', { fit: [0, 0, 900], hz: 0.36, trees: 12, tufts: 0, birds: 0, sun: null });
wrap('OGS', { after: (X, t) => [[-48, 40], [10, 20], [68, 40]].map(([x, y], i) => FX.lamp(X, [x, y, 63], 58, 34, t + i * 4, 0.55, { dust: 5 })).join('') });
// a street of 1910: people on the pavement, gas lamps
wrap('OFT', { before: (X, t) => '', after: (X, t) => [4, 78].map(x => line(X, [[x, 72, 0], [x, 72, 34]], thin('#2a3350', 5, 1)) + FX.oval(X, [x, 72, 36], 16, 15, 0.7, 'arcG') + bulb(X, [x, 72, 36], 1.6, '#ffe9b0', 1)).join('') });
// ==== among the molecules: more of them out of focus behind, light falling in, specks drifting ====
const micro = (v, c, R, k = {}) => wrap(v, { before: (X, t, o) => deep(X, t, Object.assign({ c, R, r: 0.021 * R, seed: v.charCodeAt(1) + v.charCodeAt(2) }, k)) + beams(X, t, { c, R, n: 5, op: k.beam === undefined ? 0.45 : k.beam, seed: v.charCodeAt(2) }) });
micro('OCH', [0, 0, -2], 52); micro('OTA', [0, 0, 1], 50, { warm: 0.4 }); micro('OSO', [-12, 0, -4], 70, { warm: 0.4 }); micro('OPX', [0, 0, 0], 50); micro('OPL', [0, 0, 10], 54, { warm: 0.5 }); micro('OHS', [0, 0, 6], 50); micro('OET', [0, 0, 0], 15); micro('OVR', [0, 0, 0], 52); micro('ORC', [0, 0, 0], 44); micro('OSR', [0, 0, 0], 40); micro('OCO', [0, 0, 0], 30, { warm: 0.6 }); micro('OGN', [0, 0, 0], 250, { n: 34 }); micro('OSG', [34, 0, 0], 114); micro('OWX', [0, 0, 0], 72, { warm: 0.5 }); micro('ODG', [0, 0, 0], 62, { mol: 0, n: 14 }); micro('OOC', [0, 0, 6], 62);
// ==== machines in the plant ====
yard('OCL', { z: -30, u: 1.7, y0: 26, seed: 121 }); yard('OCY', { z: -36, u: 1.5, y0: 26, seed: 127 }); yard('ODS', { z: -30, u: 1.9, y0: 24, seed: 131 });
wrap('OFU', { before: (X, t) => plant(X, t, { key: 'OFU', z: -2, u: 2.2, y0: 34, seed: 137 }), after: (X, t, o) => { const k = d0(o.pow, 1); return embers(X, [0, 14, 8], t, k, { n: 42, w: 56, h: 74, r: 0.55, v: 0.4, d: 20 }) + FX.oval(X, [0, -26, -2], 80, 22, 0.4 * k * (0.9 + 0.1 * Math.sin(t * 9)), 'hazeG'); } });
wrap('OTR', { before: (X, t) => plant(X, t, { key: 'OTR', z: -44, u: 1.6, y0: 44, seed: 139, truck: 0 }) + [-51, 47].map(x => X.cbox(x, x + 4, 0, 26, -60, 66, '#9fb8d2', 1.3)).join('') });
room('OCC', -17, [0, 0, 94]);
open('OHF', { z: -36, fit: [0, 0, 176], hz: 0.17, trees: 9, sun: [0.3, 0.55] });
// inside the furnace: brick walls in the glow, sparks and wavering heat round the pipe
wrap('OCR', { before: (X, t, o) => { const g = 0.85 + 0.08 * Math.sin(t * 5) + 0.05 * Math.sin(t * 11.3); return once('OCR wall', () => { let s = face(X, [[-140, 40, -90], [140, 40, -90], [140, 40, 90], [-140, 40, 90]], '#53291f'); for (let r = -10; r < 11; r++) { s += line(X, [[-140, 40, r * 8], [140, 40, r * 8]], thin('#ffb27a', 1.1, 0.16)); for (let i = -9; i < 10; i++) s += line(X, [[i * 15 + (r % 2) * 7.5, 40, r * 8], [i * 15 + (r % 2) * 7.5, 40, r * 8 + 8]], thin('#ffb27a', 1.1, 0.16)); } return s; }) + oval(X, [0, 40, -40], 110, 60, 0.75 * g, 'arcG') + oval(X, [-10, 40, -34], 150, 90, 0.5 * g, 'hazeG'); }, after: (X, t, o) => embers(X, [0, 10, -24], t, 1, { n: 46, w: 58, h: 60, r: 0.42, v: 0.5, d: 16 }) + heat(X, [0, -4, 12], 54, 18, t, 0.7, 9) });
// at the filler neck: the station behind, bigger and lower
wrap('ONZ', { before: (X, t) => { const a = X.C.P([0, 0, -34]), k = 1.5; return `<g transform="translate(${f(a[0])} ${f(a[1])}) scale(${k})">` + station(X, t, { fit: [0, 23, 74], x: -8, y: 34 }) + '</g>'; } });
// the globe: a thin shell of air, clouds turning over it, stars
wrap('ZO', { before: (X, t) => { const q = X.C.P([0, 0, 0]); let s = `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="330" fill="#0f2656" opacity="0.7"/>`; for (let i = 0; i < 90; i++) s += `<circle cx="${f(q[0] + 420 * (h1(i * 3) - 0.5))}" cy="${f(q[1] + 260 * (h1(i * 5) - 0.5))}" r="${f(0.35 + 0.6 * h1(i * 7))}" fill="#fff" opacity="${f(0.25 + 0.6 * Math.abs(Math.sin(t * (0.6 + h1(i)) + i)))}"/>`; return s; }, after: (X, t) => { const q = X.C.P([0, 0, 0]); return range(0, 14, 14).slice(0, 14).map(i => `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(100.6 + i * 1.05)}" ${thin('#a7d4e4', 1.2, 0.55 * Math.pow(1 - i / 14, 1.8))}/>`).join('') + oval(X, [-38, -60, 44], 74, 60, 0.3 + 0.03 * Math.sin(t), 'coolG', -30); } });
for (const n of ['OEH', 'OEK']) views[n] = views.OEN; // the engine held at a moment stands in the same workshop
// ==== fire, sparks, steam and light over the drawings ====
const flick = t => 0.88 + 0.07 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 17.3);
wrap('OTX', { after: (X, t, o) => { const b = o.bang || 0, a = o.after || 0; let s = ''; if (b > 0.01 && b < 0.995) s += shock(X, [32, -4, 2], b * 1.25, { R: 88 }) + sparks(X, [32, -4, 8], t, Math.sin(Math.PI * Math.min(1, b * 1.1)), { n: 60, sp: 62, g: 34, life: 1.1, dir: [0, 0, 0.7], w: 4 }); if (a > 0.05) s += embers(X, [30, -2, 6], t, a, { n: 34, w: 30, h: 60, r: 0.42, v: 0.35, d: 20 }) + oval(X, [30, -14, 0.2], 60, 20, 0.45 * a * flick(t), 'hazeG'); return s; }, shake: (t, o) => { const b = o.bang || 0; return b > 0.01 && b < 0.99 ? 2.4 * Math.sin(Math.PI * Math.pow(b, 0.6)) : 0; } });
wrap('OFX', { after: (X, t, o) => { const k = d0(o.f, 0.12); return embers(X, [18, 10, 64], t, clamp(k * 1.2) * (1 - 0.6 * (o.st || 0)), { n: 26, w: 9, h: 52, r: 0.5, v: 0.5 }); } });
wrap('OFC', { after: (X, t) => embers(X, [28, -1, 6], t, 0.9, { n: 18, w: 7, h: 20, r: 0.24, v: 0.45 }) });
wrap('OSC', { after: (X, t, o) => { const k = d0(o.pow, 1); return embers(X, [0, 0, -34], t, k, { n: 40, w: 40, h: 68, r: 0.42, v: 0.5, d: 10 }) + oval(X, [0, -30, -46], 70, 18, 0.45 * k * flick(t), 'hazeG'); } });
wrap('OUS', { after: (X, t, o) => embers(X, [-6, -1, 16], t, o.burn || 0, { n: 34, w: 26, h: 26, r: 0.26, v: 0.45 }) + oval(X, [-6, -9, 0.1], 46, 9, 0.5 * (o.burn || 0) * flick(t), 'hazeG') });
wrap('OCL', { after: (X, t, o) => embers(X, [-24, -2, -4], t, 0.7, { n: 14, w: 16, h: 14, r: 0.24, v: 0.6 }) });
wrap('OTM', { after: (X, t) => [-52, 52].map((x, i) => embers(X, [x, -8, 6], t + i, 0.9, { n: 12, w: 24, h: 34, r: 0.4, v: 0.5 }) + oval(X, [x, -16, 0.2], 44, 12, 0.4 * flick(t + i), 'hazeG')).join('') });
wrap('OPY', { after: (X, t) => embers(X, [-30, -8, 4], t, 0.8, { n: 12, w: 26, h: 26, r: 0.36, v: 0.5 }) + oval(X, [-30, -14, 0.2], 44, 11, 0.4 * flick(t), 'hazeG') });
wrap('OAL', { after: (X, t) => embers(X, [0, -4, 2], t, 0.9, { n: 26, w: 40, h: 30, r: 0.32, v: 0.4, d: 16 }) + heat(X, [0, -8, 4], 40, 16, t, 0.6, 8) });
// the opening barrel: evening on the refinery floor, one lamp on the barrel, light rolling over the steel, a puddle under the drip
const steel = (X, R, H, t, k = 1) => { const d = X.C.d, a0 = Math.atan2(d[1], d[0]), A = range(a0 - Math.PI / 2, a0 + Math.PI / 2, 40), q = (a, z) => X.C.P([R * Math.cos(a), R * Math.sin(a), z]), P = A.map(a => q(a, 0.1)).concat(A.slice().reverse().map(a => q(a, H))), L = Math.min(...P.map(p => p[0])), W = Math.max(...P.map(p => p[0])) - L, id = 'steel' + Math.round(k * 100);
  const st = range(0, 1, 40).map(x => { const u = Math.acos(1 - 2 * x) / Math.PI, hi = 0.5 * Math.exp(-(((u - 0.3 - 0.02 * Math.sin(t * 0.7)) / 0.075) ** 2)) + 0.16 * Math.exp(-(((u - 0.52) / 0.05) ** 2)), rim = 0.6 * Math.exp(-(((u - 0.9) / 0.05) ** 2)), dk = Math.min(0.62, Math.pow(Math.max(0, (u - 0.45) / 0.55), 1.4) * 0.6 + 0.45 * Math.exp(-((u / 0.12) ** 2))), l = Math.max(hi, rim), tot = Math.max(l, dk * (1 - l)); return `<stop offset="${x.toFixed(3)}" stop-color="${l > dk * 0.5 ? (rim > hi ? '#ffbe80' : '#f2f8ff') : '#0a1a44'}" stop-opacity="${f(tot * k)}"/>`; });
  return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(L)}" y1="0" x2="${f(L + W)}" y2="0">${st.join('')}</linearGradient></defs><polygon points="${P.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="url(#${id})"/>`; };
const puddle = (X, p, r, t) => { const w = (k, d) => range(0, TAU, 40).slice(0, 40).map(a => add(p, [k * r * (1 + 0.14 * Math.sin(a * 3 + 1) + 0.08 * Math.sin(a * 5)) * Math.cos(a) + d, k * r * 0.8 * (1 + 0.12 * Math.sin(a * 2 + 2)) * Math.sin(a), 0.02])); return face(X, w(1, 0), '#17101a') + line(X, [...w(1, 0), w(1, 0)[0]], thin('#7d6a86', 1.4, 0.8)) + [[0.74, '#b48ad0'], [0.6, '#6fb0c8'], [0.46, '#d8b070']].map(([k, c], i) => line(X, w(k, -0.1 * r).slice(18 + i, 32 - i), thin(c, 2, 0.4 + 0.15 * Math.sin(t * 1.3 + i)))).join('') + [0, 0.5].map(o => { const u = mod(t / 1.1 * 1 + o, 1), q = X.C.P(p); return `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(r * 0.8 * u)}" ry="${f(r * 0.3 * u)}" ${thin('#cdb8d8', 1.4, 0.7 * (1 - u))}/>`; }).join(''); };
O.puddle = puddle;
wrap('OBR', { after: (X, t, o) => { if ((o.n || 0) > 0.001) return (o.see || 0) < 0.02 ? steel(X, 3.32, 9.4, t) : ''; let s = (o.see || 0) < 0.02 ? steel(X, 3.32, 9.4, t) : ''; return s + FX.lamp(X, [0, -3, 27], 27, 15, t, 0.95, { dust: 14, fix: 0 }) + oval(X, [0, -4, 0.1], 24, 8, 0.32, 'hazeG'); } });
})(window);
