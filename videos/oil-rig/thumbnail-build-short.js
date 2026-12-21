// Vertical cover for the Johan Sverdrup build Short (1080x1920): node thumbnail-build-short.js [out.png]
// The processing deck hanging over its jacket in March 2019 (the heaviest lift ever made at sea), drawn big with thick
// lines, under four words (the Shorts' cover style).
const { chromium } = require('playwright'), path = require('path');
const V = path.join(__dirname, '..'), W = 1080, H = 1920;
const scripts = ['plane-brakes/plane.js', 'hydraulic-press/press.js', 'everyday-hydraulics/everyday.js', 'car-engine/engine.js', 'car-brakes/brakes.js', 'brake-pads/pads.js', 'car-wont-start/start.js'].map(p => path.join(V, p)).concat([path.join(__dirname, 'rig.js')]);
// [view, options, world point at the panel centre, visible width in view units, panel box x0,y0,x1,y1]
const C = (process.env.C || '0,0,25').split(',').map(Number), WV = +(process.env.WV || 260);
const PANELS = [
  [process.env.V || 'P', JSON.parse(process.env.O || '{"build":6.5,"noSeis":1,"p2":0,"oil":0,"gas":0,"power":0,"seismic":0,"inj":0,"flare":0.1,"heliT":0,"ship":0,"t":1,"lit":{"p1":1}}'), C, WV, [0, 640, 1080, 1920]],
];
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<!DOCTYPE html><html><head><style>body{margin:0;background:#1c4286}svg{position:absolute}</style></head><body>
<svg width="${W}" height="${H}" style="left:0;top:0"><defs>
<pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#a7d4e4" stroke-opacity="0.08"/></pattern>
<pattern id="grid5" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M120 0H0V120" fill="none" stroke="#a7d4e4" stroke-opacity="0.16"/></pattern>
<radialGradient id="glow"><stop offset="0" stop-color="#a7d4e4" stop-opacity="0.2"/><stop offset="1" stop-color="#a7d4e4" stop-opacity="0"/></radialGradient>
<pattern id="hatch" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#f5ecc2" stroke-opacity="0.3" stroke-width="0.6" vector-effect="non-scaling-stroke"/></pattern>
<radialGradient id="flameG"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.95"/><stop offset="0.35" stop-color="#f3a257" stop-opacity="0.8"/><stop offset="1" stop-color="#f3a257" stop-opacity="0"/></radialGradient>
<linearGradient id="fadeX"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.14" stop-color="#fff"/><stop offset="0.86" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="fadeY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.08" stop-color="#fff"/><stop offset="0.9" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs><rect width="${W}" height="${H}" fill="url(#grid)"/><rect width="${W}" height="${H}" fill="url(#grid5)"/><g id="glowg"></g></svg>
<div id="panels"></div></body></html>`);
  for (const p of scripts) await pg.addScriptTag({ path: p });
  await pg.evaluate(P => {
    const R = window.Rig;
    const thick = s => s.replace(/stroke-width="([\d.]+)"( stroke-linecap="[a-z]+")?( stroke-linejoin="[a-z]+")? vector-effect="non-scaling-stroke"/g, (m, w, a = '', j = '') => `stroke-width="${(+w * 2).toFixed(2)}"${a}${j} vector-effect="non-scaling-stroke"`)
      .replace(/stroke-opacity="([\d.]+)"/g, (m, o) => `stroke-opacity="${Math.min(1, Math.sqrt(+o) * 1.15).toFixed(2)}"`);
    let glow = '';
    P.forEach(([v, o, c, wv, [x0, y0, x1, y1]], i) => {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), bw = x1 - x0, bh = y1 - y0;
      s.setAttribute('width', bw); s.setAttribute('height', bh); s.style.left = x0 + 'px'; s.style.top = y0 + 'px';
      document.getElementById('panels').appendChild(s);
      const q = R['K' + v].P(c), hv = wv * bh / bw;
      s.setAttribute('viewBox', [q[0] - wv / 2, q[1] - hv / 2, wv, hv].join(' '));
      // hatch scaled to this panel, and a soft fade at the panel edges
      const hs = 4 * wv / bw;
      s.innerHTML = `<defs><pattern id="hatch${i}" width="${hs}" height="${hs}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="${hs}" stroke="#f5ecc2" stroke-opacity="0.3" stroke-width="0.6" vector-effect="non-scaling-stroke"/></pattern>
        <mask id="m${i}" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#fadeX)"/></mask><mask id="n${i}" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#fadeY)"/></mask></defs>
        <g mask="url(#n${i})"><g mask="url(#m${i})"><rect x="${q[0] - wv}" y="${q[1] - hv}" width="${2 * wv}" height="${2 * hv}" fill="none"/>${thick(R['view' + v](o.t || 1, o)).replace(/url\(#hatch\)/g, `url(#hatch${i})`)}</g></g>`;
      glow += `<ellipse cx="${(x0 + x1) / 2}" cy="${(y0 + y1) / 2}" rx="${bw * 0.5}" ry="${bh * 0.5}" fill="url(#glow)"/>`;
    });
    document.getElementById('glowg').innerHTML = glow;
  }, PANELS);
  await pg.addStyleTag({ content: "@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;800&display=block');" });
  await pg.evaluate(() => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('width', 1080); s.setAttribute('height', 1920); s.style.left = '0px'; s.style.top = '0px';
    const T = (y, sz, txt, col) => `<text x="64" y="${y}" font-family="Barlow Condensed" font-weight="800" font-size="${sz}" fill="${col}" letter-spacing="${sz * 0.02}" stroke="#1c4286" stroke-width="${sz * 0.16}" stroke-linejoin="round" paint-order="stroke">${txt}</text>`;
    s.innerHTML = `<rect x="60" y="40" width="420" height="80" rx="40" fill="none" stroke="#f5ecc2" stroke-width="5"/><text x="270" y="97" text-anchor="middle" font-family="Barlow Condensed" font-weight="800" font-size="46" fill="#f5ecc2" letter-spacing="5">HOW SH*T WORKS</text>` +
      T(330, 190, 'BIGGEST', '#f5ecc2') + T(510, 190, 'LIFT', '#f5ecc2') + T(690, 190, 'AT SEA', '#f3a257');
    document.body.appendChild(s); });
  await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(500);
  const out = process.argv[2] || path.join(__dirname, 'thumbnail.png');
  await pg.screenshot({ path: out }); await b.close(); console.log(out);
})();
