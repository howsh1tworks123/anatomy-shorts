// Nuclear submarine video: the reactor room, with the whole loop in one picture. Loaded after scenes5.js.
(function (root) {
const N = root.Nuc, U = root.Sub, { camera, ST, PAL, mix, range, clamp, f, add, scl, lerp } = root.Plane.lib, { spline } = root.Start, { sm, h1, mod, sc } = N.lib, { shop, reg, G, DARK, DEEP, d0, nof, flr } = U, F = root.FXL;
// ==== ZRM reactor, steam generator and pump in the round hull (simplified: real layouts are secret). Reactor at x = 0, steam generator at x = 142 ====
// o: what RV and SG take (pow, fl, rod, mag, boil), o.st steam out 0..1
const CM = camera(-24, 13), XM = shop(CM), Z0 = 78, RH = 128, XA = -112, XB = 226, SGX = 142, SGK = 0.74, SGZ = 12;
const HOTC = mix(PAL.ground, mix(PAL.lit, PAL.ground, 0.15), 0.75), COLDC = mix(PAL.ground, mix(PAL.ground, PAL.dim, 0.55), 0.75), g3 = p => [SGX + p[0] * SGK, p[1] * SGK, SGZ + p[2] * SGK];
const put = (X, p, k, s) => { const w = X.P(p); return `<g transform="translate(${f(w[0])} ${f(w[1])}) scale(${k})">${s}</g>`; };
const hotL = spline([[60, 0, 85], [76, 0, 84], [92, 0, 72], [98, 0, 44], [102, 0, 8], [112, 0, -6], g3([-22, 0, -16]), g3([-13, 0, -9])], 8);
const PUMP = [186, 8, -8], cold1 = spline([g3([13, 0, -9]), g3([26, 0, -18]), [170, 4, -9], [176, 8, -8]], 8), cold2 = spline([[186, 8, -20], [186, 14, -31], [166, 30, -34], [110, 46, -34], [0, 52, -34], [-66, 44, -32], [-84, 24, -20], [-88, 6, 20], [-88, 0, 62], [-80, 0, 82], [-60, 0, 85]], 8);
const steamP = [g3([59, 0, 241]), [262, 0, g3([0, 0, 241])[2]]], feedP = spline([[262, 0, 104], [204, 0, 104], g3([58, 0, 124])], 8);
// marks running through a pipe that bends: the rows keep their distance on the picture whichever way the pipe turns
const runs = (X, P, q, ph, col, { gap = 13, len = 6, n = 3, op = 0.9 } = {}) => { const W = P.map(p => X.P(p)); let s = ''; for (let k = 0; k < n; k++) { const e = (n > 1 ? k / (n - 1) - 0.5 : 0) * q, L = W.map((p, i) => { const a = W[Math.max(0, i - 1)], b = W[Math.min(W.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return f(p[0] - (b[1] - a[1]) / l * e) + ',' + f(p[1] + (b[0] - a[0]) / l * e); }); s += `<polyline points="${L.join(' ')}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${f(q * 0.32)}" stroke-linejoin="round" stroke-dasharray="${len} ${gap - len}" stroke-dashoffset="${f(-(ph + k * gap * 0.43))}"/>`; } return s; };
// the U-tubes again, bright: the water comes up hot on the left and goes down cooler on the right
const tubes = (X, t, b) => { let s = ''; for (let i = 9; i >= 1; i--) { const r = i * 1.66 + 0.4, top = 92 + r * 0.6, up = [[-r, -0.3, 0], [-r, -0.3, top], ...range(Math.PI, Math.PI / 2, 8).map(a => [r * Math.cos(a), -0.3, top + r * Math.sin(a)])].map(g3), dn = [...range(Math.PI / 2, 0, 8).map(a => [r * Math.cos(a), -0.3, top + r * Math.sin(a)]), [r, -0.3, top], [r, -0.3, 0]].map(g3); s += X.stroke(up, 0.66, i % 2 ? '#ff9a3c' : '#f3752a', 0.88) + X.stroke(dn, 0.66, i % 2 ? '#7cc4f4' : '#4a9ce0', 0.88) + X.stroke(up, 0.26, '#fff0c4', 0.9, `stroke-dasharray="3 6" stroke-dashoffset="${f(-t * 22 - i * 3.1)}"`) + X.stroke(dn, 0.26, '#eaf7ff', 0.9, `stroke-dasharray="3 6" stroke-dashoffset="${f(-t * 22 - i * 3.1 - 4)}"`); }
  for (let i = 0; i < 46; i++) { const u = mod(t * (0.34 + 0.25 * h1(i)) + h1(i * 3), 1); s += X.ball(g3([(h1(i * 7) * 2 - 1) * 16, -1, 10 + u * 112]), (0.35 + 1.1 * u * (0.4 + h1(i * 9))) * SGK, 'bW', b * (0.3 + 0.6 * u)); } return s; };
reg('ZRM', CM, (t, o = {}) => { const X = XM, { K, S } = X, pw = d0(o.pow, 1), fl = d0(o.fl, 1), st = d0(o.st, 1), RUN = root.RUN(o, 'fl', t, 1); let s = '';
  // the hull: inside of the far half, ribs, lamps, cable trays
  s += S.half([XA - 60, 0, Z0], [XB + 70, 0, Z0], RH, 'mid', { cap: false }) + X.glow([70, 90, 100], 210, 0.35, 'coolG');
  for (let x = XA - 40; x < XB + 60; x += 24) { const a = range(-Math.PI / 2, Math.PI / 2, 30).map(q => [x, (RH - 2) * Math.cos(q), Z0 + (RH - 2) * Math.sin(q)]); s += K.line(a, sc(PAL.dim, 5, 0.22)) + K.line(a, sc(PAL.line, 1.4, 0.5)); }
  for (const q of [0.62, 0.78]) { const y = (RH - 5) * Math.cos(q), z = Z0 + (RH - 5) * Math.sin(q); for (let j = 0; j < 3; j++) s += X.stroke([[XA, y - j * 3, z + j * 2], [XB, y - j * 3, z + j * 2]], 1.3, [PAL.lit, COLDC, PAL.dim][j], 0.8); }
  s += flr(K, XA, XB, -2, 104, -44, G(0.34)); for (let x = XA + 20; x < XB; x += 24) s += K.line([[x, 0, -43.8], [x, 100, -43.8]], sc(PAL.line, 1.2, 0.3)); for (let y = 20; y < 104; y += 20) s += K.line([[XA, y, -43.8], [XB, y, -43.8]], sc(PAL.line, 1.2, 0.3));
  // a cabinet row and a ladder on the far side
  for (let i = 0; i < 6; i++) { const x = -92 + i * 17; s += X.cbox(x, x + 14, 78, 92, -44, 2, G(0.42)) + range(0, 2, 2).map(j => X.ball([x + 3 + j * 4, 77.6, -6], 0.9, h1(Math.floor(t * 2.2) + i * 3 + j) > 0.4 ? 'bE' : 'bP')).join(''); }
  for (const x of [66, 74]) s += X.stroke([[x, 88, -44], [x, 88, 92]], 1.1, PAL.line, 0.7); for (let z = -36; z < 92; z += 9) s += X.stroke([[66, 88, z], [74, 88, z]], 0.9, PAL.line, 0.6);
  for (const x of [-60, 70, 196]) s += F.lamp(X, [x, 54, 190], 150, 46, t, 0.55 + 0.45 * pw);
  // the cold pipe goes round behind the reactor
  s += X.pipe(cold2, 6.4, COLDC) + runs(X, cold2, 6, RUN * 34, '#e2f4fa');
  // stands
  for (const x of [-27, 21]) s += X.cbox(x, x + 6, 4, 20, -44, 44, G(0.5)); s += X.cbox(SGX - 20, SGX + 20, 6, 24, -44, -10, G(0.45));
  s += put(X, [0, 0, 0], 1, N.viewRV(t, Object.assign({}, o, { rod: d0(o.rod, 0.9) })));
  // the fuel itself glows, hottest in the middle
  if (pw > 0.02) { for (let i = 0; i < 17; i++) { const x = (i - 8) * 2.2, k = pw * (1 - 0.055 * Math.abs(i - 8)) * (0.9 + 0.1 * Math.sin(t * 5 + i * 1.7)); s += X.stroke([[x, -0.4, 16], [x, -0.4, 56]], 1.5, i % 2 ? '#ffb347' : '#ff8a24', 0.62 * k) + X.stroke([[x, -0.4, 21], [x, -0.4, 51]], 0.6, '#fff0c4', 0.7 * k); } s += X.glow([0, -1, 36], 46, 0.55 * pw, 'flameG'); }
  s += X.pipe(hotL, 6.4, HOTC) + runs(X, hotL, 6, RUN * 34, '#ffe3bd');
  s += X.pipe(steamP, 3.26, mix(PAL.ground, PAL.line, 0.28)) + X.steam(steamP, t, 30, 14, 3.3, 0.75 * st) + X.pipe(feedP, 1.9, COLDC) + X.flow(feedP, 1.7, t, 22, '#e2f4fa', { gap: 7, len: 3 });
  s += put(X, [SGX, 0, SGZ], SGK, N.viewSG(t, o)) + tubes(X, t, d0(o.boil, 1));
  // the pump: a round housing with a motor on top, its wheel turning
  s += X.pipe(cold1, 4.6, COLDC) + runs(X, cold1, 4.2, RUN * 34, '#e2f4fa', { gap: 10, len: 5 }) + X.turned(PUMP, [[0, -13], [9, -12], [13, -5], [13, 4], [8, 10], [8, 14], [0, 14]], 'hi') + X.turned(add(PUMP, [0, 0, 14]), [[0, 0], [9.5, 0], [9.5, 30], [7, 34], [0, 34]], 'hi', { solid: PAL.lit });
  for (let i = 0; i < 7; i++) { const a = RUN * 6 + i * 2 * Math.PI / 7; if (Math.sin(a) < 0.25) s += X.stroke([add(PUMP, [9.6 * Math.cos(a), 9.6 * Math.sin(a), 18]), add(PUMP, [9.6 * Math.cos(a), 9.6 * Math.sin(a), 42])], 0.9, PAL.line, 0.8); }
  // the shield walls at both ends and the hull itself, cut: steel, lead, plastic
  for (const [x, e] of [[XA, -1], [XB, 1]]) { let u = x; for (const [w, c] of [[5, G(0.72)], [9, mix(DARK, PAL.dim, 0.16)], [8, mix(PAL.ground, PAL.lit, 0.55)], [4, G(0.72)]]) { const v = u + e * w; s += K.cut([[u, 0, -44], [v, 0, -44], [v, 0, Z0 + RH], [u, 0, Z0 + RH]], 'hi') + K.poly([[u, 0, -44], [v, 0, -44], [v, 0, Z0 + RH], [u, 0, Z0 + RH]], c, ST('hi', 1.6)); u = v; } }
  for (const P of [steamP, feedP]) s += X.ring([XB, 0, P[P.length - 1][2]], [1, 0, 0], P === steamP ? 5 : 3.2, PAL.line, 3, 1);
  for (const [z0, z1] of [[Z0 + RH, Z0 + RH + 7], [-44, -51]]) s += K.poly([[XA - 60, 0, z0], [XB + 70, 0, z0], [XB + 70, 0, z1], [XA - 60, 0, z1]], mix(PAL.ground, PAL.lit, 0.9), ST('hi', 2));
  return s; });
for (const k in root.NucShop.views) if (!N['view' + k]) { N['view' + k] = root.NucShop.views[k]; N['K' + k] = { P: root.NucShop.cams[k].P }; }
})(window);
