// Short form for the vertical stories: vshort(n, 'NAME', [title lines], beats, options). Beats are written as in submarine/storykit.js;
// a width is the width of the whole 1080 px screen in the drawing's own units, so the picture is 1.78 times as high.
(function (root) {
  root.VW = 1;
  root.vshort = (n, name, title, beats, o = {}) => { const sz = [92, 124, 124], y = [330, 452, 574], col = ['#f5ecc2', '#f3a257', '#f5ecc2'];
    root.story(n, name, beats, Object.assign({ fade: [0, 0], title: title.map((s, i) => Array.isArray(s) ? s : [s, y[i], sz[i], col[i]]) }, o)); };

  // ==== ZEV the escape trunk with one or two people who keep clear of each other (the picture is ZES, the people are placed here). Same options as ZES ====
  const { shop, reg, d0, bubbles } = root.Sub, { lerp, PAL } = root.Plane.lib, { sm } = root.Nuc.lib, C = root.NucShop.cams.ZES, X = shop(C);
  reg('ZEV', C, (t, o = {}) => { const n = d0(o.n, 1), go = o.go || 0, w = o.w || 0; let s = root.NucShop.views.ZES(t, Object.assign({}, o, { n: 0, go: 0, heat: 0 }));
    for (let i = n - 1; i >= 0; i--) { const u = sm(go * 6), g = i === 0 ? go : 0, x0 = n > 1 ? [-5, 5][i] : 0, x = lerp(x0, i ? 7 : 0, u), z = 0.4 + 0.5 * w * Math.sin(t * 3 + i) + 130 * g * g;
      s += X.man([x, -1.4, z], 18, { suit: 1, nosh: 1, arm: go > 0.02 && !i || (w > 0.9 && !i) ? 2 : 0, col: i ? PAL.dim : PAL.lit, id: 5 + i * 3 }); if (w > 0.5) s += bubbles(X, [x, -1.6, z + 20], t, 1, { n: 14, H: 26, sp: 4, r: 0.8, v: 0.9 }); }
    if (o.heat) s += X.glow([0, -1, 15], 16, 0.5 * o.heat * (0.8 + 0.2 * Math.sin(t * 8))); return s; });
  // ==== ZQT the same picture as ZQ under its own name, so the change from the water to the trucks is a cut and not a long camera move ====
  const Q = root.NucShop.cams.ZQ; reg('ZQT', Q, (t, o) => root.NucShop.views.ZQ(t, o)); root.Nuc.viewZQT = root.NucShop.views.ZQT; root.Nuc.KZQT = { P: Q.P };
  root.Nuc.viewZEV = root.NucShop.views.ZEV; root.Nuc.KZEV = { P: C.P };
})(window);
