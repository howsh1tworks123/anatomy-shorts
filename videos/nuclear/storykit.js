// Short form for the chapters of the long video. A story file calls
//   story(n, 'TITLE', [[line, view, [x, y, z], width, 'READOUT', { s, o, st, l, ... }], ...], { ev: (a, n) => ({...}), ... })
// line: the number of the spoken line (from 0), or '12|word' to start on a word. s: eased states, o: fixed options of the view,
// st: the orange stamp by the title, l: labels [[point, 'TEXT', dx, dy, 'SMALL TEXT'], ...]. Everything else goes to the beat as is.
(function (root) {
  // What a view shows when nothing is set. A key set for the first time later in a chapter starts from here at the view's first shot.
  const ONE = { RV: 'core fl lvl', SG: 'boil', PP: 'spd', PL: 'out run', TU: 'steam', BL: 'push spd', GE: 'cur', CO: 'boil', CT: 'cut', MN: 'drill', CF: 'sep spd', RD: 'fill spring', FA: 'ins', BD: 'crn', RF: 'bridge wat', FT: 'in', SB: 'grid', AC: 'lvl', PN: 'lamp', RM: 'hall', FK: 'line lvl pwr', KT: 'boil', SK: 'k', ON: 'k can', CA: 'in lid', DH: 'low mach', GD: 'on', FP: 'k', RX: 'k', BR: 'k', GR: 'k', AR: 'k' };
  const OTHER = { RV: { pow: 0.8, rod: 0.9 }, PZ: { lvl: 0.5, pr: 0.6 }, PL: { pow: 0.8 }, TH: { hot: 2 }, SB: { n: 4, on: 4 }, AL: { n: 3 }, GC: { n: 0.6 }, BO: { src: 4 }, PN: { lvl: 0.5 }, RM: { pow: 0.5 }, TP: { d: 0.5 }, FK: { gnd: 10, hot: 0.4 } };
  const first = (v, k) => (OTHER[v] && k in OTHER[v]) ? OTHER[v][k] : (ONE[v] || '').split(' ').includes(k) ? 1 : 0;
  root.story = (n, title, beats, o = {}) => { const K = v => root.Nuc['K' + v];
    root.NOEND = o.end ? 0 : 1; root.INTRO_END = o.intro || -1; root.TAG = 'NUCLEAR POWER PLANT'; root.CH = { [n]: title }; root.TITLE = o.title; root.FADE = o.fade || [0.45, 0.45];
    root.EVENTS = (at, end) => { const a = (l, d = 0) => { const [i, w] = String(l).split('|'); return at(+i, w || null, d); }; root.EV = o.ev ? o.ev(a) : {}; };
    root.BEATS = beats.map(([ln, view, c, w, readout, x = {}], i) => { const [L, word] = String(ln).split('|'); if (!K(view)) throw new Error('no view ' + view); const b = Object.assign({ line: +L, view, cam: { p: K(view).P(c), w }, readout: readout || undefined }, x); if (word) b.word = word; if (i === 0) b.ch = n; if (x.st) b.stamp = x.st; if (x.l) b.labels = x.l.map(([p, text, dx, dy, sub]) => ({ at: p, text, dx, dy, sub })); return b; });
    const at0 = {}; for (const b of root.BEATS) { const f = at0[b.view]; if (!f) { at0[b.view] = b; continue; } for (const k in b.s || {}) if (!(k in (f.s || {})) && !(k in (f.o || {}))) f.s = Object.assign({ [k]: first(b.view, k) }, f.s); } };
})(window);
