// YouTube thumbnail for "AC, fridge, heat pump: one machine" (1280x720): node thumbnail.js [out.png]
// No words, no logo: the three machines from the video side by side, drawn big with thick lines.
// Fridge cut open (left), outdoor unit (centre, biggest, the compressor is the one accent), air handler (right).
const { chromium } = require('playwright'), path = require('path');
const V = path.join(__dirname, '..'), W = 1280, H = 720;
const scripts = [V + '/plane-brakes/plane.js', V + '/hydraulic-press/press.js', V + '/everyday-hydraulics/everyday.js', V + '/car-engine/engine.js', V + '/car-brakes/brakes.js', V + '/brake-pads/pads.js', V + '/car-wont-start/start.js', __dirname + '/cold.js'];
// [view fn, options, panel box x0,y0,x1,y1]
const PANELS = [
  ['viewF', { air: 1, flow: 1, ghost: 1, damper: 0.7 }, [14, 40, 404, 700]],
  ['viewU', { air: 0, flow: 0, spin: 20, lit: { comp: 1 } }, [356, 18, 930, 712]],
  ['viewA', { air: 1, flow: 1, water: 0.2 }, [890, 60, 1268, 690]],
];
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<!DOCTYPE html><html><head><style>body{margin:0;background:#1c4286}svg{position:absolute;left:0;top:0}</style></head><body>
<svg width="${W}" height="${H}"><defs>
<pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#a7d4e4" stroke-opacity="0.08"/></pattern>
<pattern id="grid5" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M120 0H0V120" fill="none" stroke="#a7d4e4" stroke-opacity="0.16"/></pattern>
<radialGradient id="glow"><stop offset="0" stop-color="#a7d4e4" stop-opacity="0.2"/><stop offset="1" stop-color="#a7d4e4" stop-opacity="0"/></radialGradient>
<pattern id="hatch" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#f5ecc2" stroke-opacity="0.3" stroke-width="0.6" vector-effect="non-scaling-stroke"/></pattern>
<radialGradient id="arcG"><stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="0.3" stop-color="#f3a257" stop-opacity="0.7"/><stop offset="1" stop-color="#f3a257" stop-opacity="0"/></radialGradient>
<radialGradient id="lampG"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.6"/><stop offset="1" stop-color="#fff3d6" stop-opacity="0"/></radialGradient>
<radialGradient id="flameG"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.95"/><stop offset="0.35" stop-color="#f3a257" stop-opacity="0.8"/><stop offset="1" stop-color="#f3a257" stop-opacity="0"/></radialGradient>
</defs><rect width="${W}" height="${H}" fill="url(#grid)"/><rect width="${W}" height="${H}" fill="url(#grid5)"/><g id="glowg"></g></svg>
<div id="panels"></div></body></html>`);
  for (const p of scripts) await pg.addScriptTag({ path: p });
  await pg.evaluate(P => {
    const thick = s => s.replace(/stroke-width="([\d.]+)"( stroke-linecap="[a-z]+")?( stroke-linejoin="[a-z]+")? vector-effect="non-scaling-stroke"/g, (m, w, a = '', j = '') => `stroke-width="${(+w * 2).toFixed(2)}"${a}${j} vector-effect="non-scaling-stroke"`)
      .replace(/stroke-opacity="([\d.]+)"/g, (m, o) => `stroke-opacity="${Math.min(1, Math.sqrt(+o) * 1.15).toFixed(2)}"`);
    let glow = '';
    for (const [fn, o, [x0, y0, x1, y1]] of P) {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('width', 1280); s.setAttribute('height', 720); document.getElementById('panels').appendChild(s);
      s.innerHTML = '<g>' + thick(window.Cold[fn](0, o)) + '</g>';
      const q = s.firstChild.getBBox(), rw = x1 - x0, rh = y1 - y0, k = Math.min(rw / q.width, rh / q.height);
      const cx = q.x + q.width / 2, cy = q.y + q.height / 2, sx = (x0 + x1) / 2, sy = (y0 + y1) / 2;
      s.setAttribute('viewBox', [cx - sx / k, cy - sy / k, 1280 / k, 720 / k].join(' '));
      glow += `<ellipse cx="${sx}" cy="${sy}" rx="${rw * 0.55}" ry="${rh * 0.55}" fill="url(#glow)"/>`;
    }
    document.getElementById('glowg').innerHTML = glow;
  }, PANELS);
  const out = process.argv[2] || path.join(__dirname, 'thumbnail.png');
  await pg.screenshot({ path: out }); await b.close(); console.log(out);
})();
