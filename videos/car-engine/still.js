// node still.js out.png view theta [opts-json] [viewBox]
const { chromium } = require('playwright'), path = require('path');
const [out, view, th, oj, vb] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await pg.setContent(`<!DOCTYPE html><html><body style="margin:0;background:#1c4286"><svg id="s" width="1920" height="1080" viewBox="${vb || '-420 -440 840 472'}"><defs>
<pattern id="hatch" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#f5ecc2" stroke-opacity="0.28" stroke-width="0.3" vector-effect="non-scaling-stroke"/></pattern>
<radialGradient id="flameG"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.95"/><stop offset="0.35" stop-color="#f3a257" stop-opacity="0.8"/><stop offset="1" stop-color="#f3a257" stop-opacity="0"/></radialGradient></defs><g id="g"></g></svg></body></html>`);
  await pg.addScriptTag({ path: path.join(__dirname, 'engine.js') });
  const bb = await pg.evaluate(([v, t, o]) => { const g = document.getElementById('g'); g.innerHTML = v === 'A' ? Engine.viewA(t, o) : Engine.viewB(t, o); const r = g.getBBox(); return [r.x, r.y, r.width, r.height]; }, [view, +th, JSON.parse(oj || '{}')]);
  console.log('bbox', bb.map(Math.round).join(' '));
  if (!vb) await pg.evaluate(bb => { const p = 30; const w = Math.max(bb[2] + 2 * p, (bb[3] + 2 * p) * 16 / 9); const h = w * 9 / 16; document.getElementById('s').setAttribute('viewBox', [bb[0] + bb[2] / 2 - w / 2, bb[1] + bb[3] / 2 - h / 2, w, h].join(' ')); }, bb);
  await pg.screenshot({ path: out }); await b.close();
})();
