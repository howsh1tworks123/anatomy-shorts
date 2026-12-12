// Review still: node still.js out.png view(A|B) '{"opts":{}}' [W H] [viewBox x,y,w,h | fit]
const { chromium } = require('playwright'), path = require('path');
const [out, view = 'A', js = '{}', W = 1600, H = 1000, vbArg = 'fit'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: +W, height: +H } });
  await pg.setContent(`<!DOCTYPE html><html><head><style>body{margin:0;background:#1c4286}svg{position:absolute;left:0;top:0}</style></head><body>
<svg width="${W}" height="${H}"><defs><pattern id="hatch" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#f5ecc2" stroke-opacity="0.26" stroke-width="0.3" vector-effect="non-scaling-stroke"/></pattern>
<pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#a7d4e4" stroke-opacity="0.08"/></pattern></defs>
<rect width="100%" height="100%" fill="url(#grid)"/><svg id="w" width="${W}" height="${H}"><g id="g"></g></svg></svg></body></html>`);
  await pg.addScriptTag({ path: path.join(__dirname, 'plane.js') });
  const vb = await pg.evaluate(([view, js, W, H, vbArg]) => {
    const o = JSON.parse(js), g = document.getElementById('g');
    g.innerHTML = view === 'A' ? Plane.viewA(o.t || 0, o.opts || {}) : Plane.viewB(o.t || 0, o.opts || {});
    let vb; if (vbArg === 'fit') { const r = g.getBBox(), w = Math.max(r.width * 1.04, r.height * 1.04 * W / H), h = w * H / W; vb = [r.x + r.width / 2 - w / 2, r.y + r.height / 2 - h / 2, w, h]; } else vb = vbArg.split(',').map(Number);
    document.getElementById('w').setAttribute('viewBox', vb.join(' ')); return vb;
  }, [view, js, +W, +H, vbArg]);
  await pg.screenshot({ path: out }); await b.close(); console.log(out, vb.map(Math.round).join(','));
})();
