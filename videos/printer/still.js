// Test stills of the cold-machines drawings: node still.js <view> <out.png> ['{...}'] [cx,cy,w]
const { chromium } = require('playwright'), path = require('path');
const [v, out, oj, cam] = process.argv.slice(2), o = JSON.parse(oj || '{}');
const W = 1000, H = 1110;
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } }); pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.setContent(`<!DOCTYPE html><html><body style="margin:0;background:#1c4286"><svg id="s" width="${W}" height="${H}"><defs>
<pattern id="hatch" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#f5ecc2" stroke-opacity="0.26" stroke-width="0.3" vector-effect="non-scaling-stroke"/></pattern>
<radialGradient id="flameG"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.95"/><stop offset="0.35" stop-color="#f3a257" stop-opacity="0.8"/><stop offset="1" stop-color="#f3a257" stop-opacity="0"/></radialGradient>
<radialGradient id="arcG"><stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="0.3" stop-color="#f3a257" stop-opacity="0.7"/><stop offset="1" stop-color="#f3a257" stop-opacity="0"/></radialGradient><radialGradient id="puff"><stop offset="0" stop-opacity="0.9" stop-color="#fff"/><stop offset="1" stop-opacity="0" stop-color="#fff"/></radialGradient>
</defs><g id="g"></g></svg></body></html>`);
  for (const p of [['plane-brakes', 'plane.js'], ['hydraulic-press', 'press.js'], ['everyday-hydraulics', 'everyday.js'], ['car-engine', 'engine.js'], ['car-brakes', 'brakes.js'], ['brake-pads', 'pads.js'], ['car-wont-start', 'start.js'], ['printer', 'printer.js']]) await pg.addScriptTag({ path: path.join(__dirname, '..', ...p) });
  await pg.evaluate(([v, o, cam, W, H]) => { const g = document.getElementById('g'); g.innerHTML = window.Printer['view' + v](o.t || 1, o);
    let vb; if (cam) { const [cx, cy, w] = cam.split(',').map(Number); vb = [cx - w / 2, cy - w * H / W / 2, w, w * H / W]; }
    else { const q = g.getBBox(), w = Math.max(q.width, q.height * W / H) * 1.06; vb = [q.x + q.width / 2 - w / 2, q.y + q.height / 2 - w * H / W / 2, w, w * H / W]; }
    const s = document.getElementById('s'); s.setAttribute('viewBox', vb.join(' ')); const hs = 7 * vb[2] / W, hp = document.getElementById('hatch'); hp.setAttribute('width', hs); hp.setAttribute('height', hs); hp.firstElementChild.setAttribute('y2', hs); }, [v, o, cam, W, H]);
  await pg.screenshot({ path: out }); await b.close(); console.log(out);
})();
