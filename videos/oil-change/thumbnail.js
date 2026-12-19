// Vertical cover for the oil change Short (1080x1920): node thumbnail.js [out.png]
// The drain plug out, old oil pouring (lit) out of the sump into the drain pan, three words on top.
// Thick lines, per the README's thumbnail rule; the brake fills most of the frame.
const { chromium } = require('playwright'), path = require('path');
const here = __dirname, out = process.argv[2] || path.join(here, 'thumbnail.png');
const W = 1080, H = 1920;
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  const hatch = id => `<pattern id="${id}" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#f5ecc2" stroke-opacity="0.3" stroke-width="0.6" vector-effect="non-scaling-stroke"/></pattern>`;
  await pg.setContent(`<!DOCTYPE html><html><head><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;800&display=block" rel="stylesheet">
<style>body{margin:0;background:#1c4286}svg{position:absolute;left:0;top:0}text{font-family:'Barlow Condensed'}</style></head><body>
<svg width="${W}" height="${H}"><defs>${hatch('hatch')}
<pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#a7d4e4" stroke-opacity="0.08"/></pattern><pattern id="grid5" width="150" height="150" patternUnits="userSpaceOnUse"><path d="M150 0H0V150" fill="none" stroke="#a7d4e4" stroke-opacity="0.16"/></pattern>
<radialGradient id="glow"><stop offset="0" stop-color="#a7d4e4" stop-opacity="0.2"/><stop offset="1" stop-color="#a7d4e4" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#grid)"/><rect width="${W}" height="${H}" fill="url(#grid5)"/>
<g id="glowg"></g><svg id="wa" width="${W}" height="${H}"><g id="ga"></g></svg></svg>
<svg id="ui" width="${W}" height="${H}"></svg></body></html>`, { waitUntil: 'networkidle' });
  for (const p of [['..', 'plane-brakes', 'plane.js'], ['..', 'hydraulic-press', 'press.js'], ['..', 'everyday-hydraulics', 'everyday.js'], ['..', 'car-engine', 'engine.js'], ['..', 'car-brakes', 'brakes.js'], ['..', 'brake-pads', 'pads.js'], ['.', 'oil.js']]) await pg.addScriptTag({ path: path.join(here, ...p) });
  await pg.evaluate(async ([W, H]) => {
    const B = window.Oil, $ = id => document.getElementById(id);
    const thick = s => s.replace(/stroke-width="([\d.]+)"( stroke-linecap="[a-z]+")?( stroke-linejoin="[a-z]+")? vector-effect="non-scaling-stroke"/g, (m, w, a = '', j = '') => `stroke-width="${(+w * 2.2).toFixed(2)}"${a}${j} vector-effect="non-scaling-stroke"`);
    $('ga').innerHTML = thick(B.viewU(0.4, { plugOut: 1, flow: 1, pan: 1, panLvl: 0.4, panOld: 1, old: 1, filter: 1, lit: { stream: 1 } }));
    // sump, stream and pan low in the frame, under the words
    const c = B.KU.P([-30, -230, -300]), wv = 820, hv = wv * H / W;
    $('wa').setAttribute('viewBox', [c[0] - wv / 2, c[1] - hv * 0.62, wv, hv].join(' '));
    $('glowg').innerHTML = `<circle cx="${W / 2}" cy="${H * 0.62}" r="760" fill="url(#glow)"/>`;
    const T = (x, y, s, t, { w = 800, fill = '#f5ecc2', anchor = 'start', ls = 0.01 } = {}) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-weight="${w}" font-size="${s}" fill="${fill}" letter-spacing="${s * ls}" stroke="#1c4286" stroke-width="${s * 0.14}" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
    let ui = T(60, 330, 200, 'CHANGE') + T(60, 520, 200, 'YOUR') + T(60, 710, 200, 'OIL', { fill: '#f3a257' });
    ui += `<rect x="60" y="40" width="420" height="80" rx="40" fill="#1c4286" stroke="#f5ecc2" stroke-width="4"/>` + T(270, 95, 46, 'HOW SH*T WORKS', { anchor: 'middle', ls: 0.1 });
    $('ui').innerHTML = ui; await document.fonts.ready;
  }, [W, H]);
  await pg.screenshot({ path: out }); await b.close(); console.log(out);
})();
