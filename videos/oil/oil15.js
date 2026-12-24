// Crude oil video, light and life: what stands behind the drawings of the other files (rooms, sky, molecules out of focus) and what lies over them (lamps, heat, sparks,
// steam, glints). Loaded after all drawings, before the aliases in oil16.js. Everything is a pure function of t and of the drawing's own switches.
(function (root) {
const N = root.Nuc, U = root.Sub, O = root.Oil, { PAL, mix, range, clamp, f, norm, add, scl, sub, dot, lerp } = root.Plane.lib, { ringAt } = root.Start, { sm, h1, hv, mod, sc, EV } = N.lib, { G, d0 } = U, FX = root.FXL, { views, cams } = root.NucShop, TAU = 2 * Math.PI, { D2, RUN, FR, plume, flame, embers, heat, beams, deep, hall, sky, plant, face, thin, bulb } = O, { oval, lamp, sparks, shock, spray } = FX;
const wrap = (v, { before, after, shake }) => { const old = views[v], C = cams[v]; if (!old || !C) throw new Error('oil15: no view ' + v); const X = O.shop(C, 0.05);
  views[v] = (t, o = {}) => { const s = (before ? before(X, t, o) : '') + old(t, o) + (after ? after(X, t, o) : ''), a = shake ? shake(t, o) : 0; return a > 0.01 ? `<g transform="translate(${f(a * Math.sin(t * 71))} ${f(a * 0.8 * Math.sin(t * 93 + 1))})">${s}</g>` : s; }; };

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
room('OBO', 0, [0, 27, 126], { kind: 'home', floor: 0, back: 0.72, lamps: 2 });
})(window);
