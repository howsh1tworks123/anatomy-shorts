// YouTube thumbnail for "How does an oil rig work?" (1280x720): node thumbnail.js [out.png]
// No words, no logo (the channel's long-video style): three machines from the video, drawn big with thick lines.
// Blowout preventer cut open with its shear rams closing (left), Deepsea Atlantic drilling (centre, biggest),
// Troll A standing in the sea (right). Each panel is a crop of its view that fades out at the panel's edges.
const { chromium } = require('playwright'), path = require('path');
const V = path.join(__dirname, '..'), W = 1280, H = 720;
const scripts = ['plane-brakes/plane.js', 'hydraulic-press/press.js', 'everyday-hydraulics/everyday.js', 'car-engine/engine.js', 'car-brakes/brakes.js', 'brake-pads/pads.js', 'car-wont-start/start.js'].map(p => path.join(V, p)).concat([path.join(__dirname, 'rig.js')]);
// [view, options, world point at the panel centre, visible width in view units, panel box x0,y0,x1,y1]
const PANELS = [
  ['T', { slip: 1, deck: 1, fjord: 0, t: 2 }, [0, 0, -90], 500, [900, 0, 1280, 720]],
  ['B', { shear: 0.75, pipeRam: 1, annular: 0.4, kick: 0.6, lit: { shears: 1 }, t: 1 }, [0, 0, 9.8], 21, [0, 0, 400, 720]],
  ['D', { mud: 1, dp: 1, td: 0.45, spin: 40, t: 3, lit: { derrick: 1 } }, [0, 0, 38], 205, [230, 0, 1050, 720]],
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
  const out = process.argv[2] || path.join(__dirname, 'thumbnail.png');
  await pg.screenshot({ path: out }); await b.close(); console.log(out);
})();
