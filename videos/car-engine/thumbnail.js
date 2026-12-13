// YouTube thumbnail for the long video: node thumbnail.js out.png [theta]
const { chromium } = require('playwright'), path = require('path');
const [out = path.join(__dirname, 'thumbnail-v1.png'), th = '8'] = process.argv.slice(2);
const W = 1920, H = 1080;
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<!DOCTYPE html><html><head><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;800&display=block" rel="stylesheet">
<style>body{margin:0;background:#1c4286}svg{position:absolute;left:0;top:0}text{font-family:'Barlow Condensed'}</style></head><body>
<svg width="${W}" height="${H}"><defs><pattern id="hatch" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#f5ecc2" stroke-opacity="0.26" stroke-width="0.3" vector-effect="non-scaling-stroke"/></pattern>
<pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#a7d4e4" stroke-opacity="0.08"/></pattern><pattern id="grid5" width="150" height="150" patternUnits="userSpaceOnUse"><path d="M150 0H0V150" fill="none" stroke="#a7d4e4" stroke-opacity="0.16"/></pattern>
<radialGradient id="glow"><stop offset="0" stop-color="#a7d4e4" stop-opacity="0.22"/><stop offset="1" stop-color="#a7d4e4" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#grid)"/><rect width="${W}" height="${H}" fill="url(#grid5)"/>
<g id="glowg"></g><svg id="w" width="${W}" height="${H}"><g id="g"></g></svg></svg>
<svg id="ui" width="${W}" height="${H}"></svg></body></html>`, { waitUntil: 'networkidle' });
  await pg.addScriptTag({ path: path.join(__dirname, 'engine.js') });
  await pg.evaluate(async th => {
    const W = 1920, H = 1080, g = document.getElementById('g');
    g.innerHTML = Engine.viewA(th, { car: 1, camry: 1, power: 1, plugs: 1 });
    // frame the car so its engine bay sits right of centre, car body running off the top left
    const e = Engine.KA.P([215, 0, 160]), w = 1900, h = w * H / W;
    const vb = [e[0] - w * 0.70, e[1] - h * 0.50, w, h];
    document.getElementById('w').setAttribute('viewBox', vb.join(' '));
    const sx = (e[0] - vb[0]) / w * W, sy = (e[1] - vb[1]) / h * H;
    document.getElementById('glowg').innerHTML = `<circle cx="${sx}" cy="${sy}" r="520" fill="url(#glow)"/>`;
    const T = (x, y, s, t, { w = 800, fill = '#f5ecc2', anchor = 'start', ls = 0.01 } = {}) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-weight="${w}" font-size="${s}" fill="${fill}" letter-spacing="${s * ls}" stroke="#1c4286" stroke-width="${s * 0.14}" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
    const c1 = Engine.KA.P([Engine.M.cx[0], -10, 228]), fx = (c1[0] - vb[0]) / w * W, fy = (c1[1] - vb[1]) / h * H;
    const star = (R, r, n, rot) => Array.from({ length: 2 * n }, (_, k) => { const a = rot + k * Math.PI / n, q = k % 2 ? r : R; return `${(fx + q * Math.cos(a)).toFixed(1)},${(fy + q * Math.sin(a) * 0.8).toFixed(1)}`; }).join(' ');
    let ui = `<polygon points="${star(105, 58, 11, 0.2)}" fill="#f3a257" stroke="#1c4286" stroke-width="6" stroke-linejoin="round"/><polygon points="${star(52, 30, 11, 0.45)}" fill="#f5ecc2"/>` + `<rect x="0" y="0" width="760" height="${H}" fill="#1c4286" opacity="0.55"/>`;
    ui += T(70, 300, 260, '100', { fill: '#f3a257' }) + T(70, 470, 150, 'EXPLOSIONS') + T(70, 610, 150, 'A SECOND');
    ui += T(76, 700, 52, 'HOW A CAR ENGINE WORKS', { w: 600, fill: '#a7d4e4', ls: 0.08 });
    ui += `<rect x="70" y="770" width="420" height="76" rx="38" fill="none" stroke="#f5ecc2" stroke-width="4"/>` + T(280, 822, 44, 'HOW SH*T WORKS', { w: 800, anchor: 'middle', ls: 0.1 });
    document.getElementById('ui').innerHTML = ui; await document.fonts.ready;
  }, +th);
  await pg.screenshot({ path: '/tmp/thumb-full.png' }); await b.close();
  require('child_process').execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', '/tmp/thumb-full.png', '-vf', 'scale=1280:720:flags=lanczos', out]);
  console.log(out);
})();
