// node checkspeed.js : finds drawings where a changing setting is multiplied by the clock (t * speed). Such a drawing races when the
// setting eases to a new value. Every eased setting of every beat is moved a little, early and late; a real state moves the picture the same both times
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), here = __dirname, src = fs.readFileSync(path.join(here, 'render.js'), 'utf8');
const LIBS = eval(src.match(/const LIBS = (.*?);\n/)[1]);
(async () => { const b = await chromium.launch(), found = {}; for (let n = 0; n < 17; n++) { const nn = String(n).padStart(2, '0'), pg = await b.newPage(); pg.on('pageerror', e => console.log('ERR', nn, e.message)); await pg.setContent('<svg id="x"></svg>');
  for (const p of LIBS) await pg.addScriptTag({ path: p }); await pg.addScriptTag({ path: path.join(here, `story-${nn}.js`) });
  const r = await pg.evaluate(() => { const N = window.Nuc, out = [], st = {}; window.EV = window.EV || {}; window.EV.gen = window.EV.gen || [0]; const nums = s => (s.match(/-?\d+\.?\d*/g) || []).map(Number); const done = {};
    for (const bt of window.BEATS) { const v = bt.view, S = st[v] = st[v] || {}; for (const k in bt.s || {}) { const y = bt.s[k]; S[k] = Array.isArray(y) ? y[1] : y; } const fn = N['view' + v]; if (!fn) continue; const o0 = Object.assign({}, S, bt.o || {});
      for (const k in S) { if (typeof S[k] !== 'number' || (bt.o && k in bt.o)) continue; const id = v + ':' + k + JSON.stringify(bt.o || {}); if (done[id]) continue; done[id] = 1; const D = [];
        for (const t of [4.03, 164.03]) { const $ = {}; for (const q in S) $[q] = t * S[q]; const e = 0.004 * Math.max(0.5, Math.abs(S[k])) * (S[k] > 0.5 ? -1 : 1); window.T_ = t; let A, B; try { A = nums(fn(t, Object.assign({}, o0, { $ }))); B = nums(fn(t, Object.assign({}, o0, { $, [k]: S[k] + e }))); } catch (x) { out.push([v, k, 'error ' + x.message]); break; } let d = 0, c = 0; const n = Math.min(A.length, B.length); for (let i = 0; i < n; i++) { const q = Math.abs(A[i] - B[i]); if (q > 0.0001) { d += Math.min(q, 30); c++; } } D.push(d, c); }
        if (D.length === 4 && D[2] > 6 * D[0] + 5) out.push([v, k, D.map(x => +x.toFixed(1)).join(' ')]); } } return out; });
  for (const [v, k, d] of r) { const id = v + '.' + k; (found[id] = found[id] || []).push(nn + ' (' + d + ')'); } await pg.close(); }
  for (const id in found) console.log(id, found[id].join(', ')); console.log(Object.keys(found).length, 'settings multiplied by the clock'); await b.close(); })();
