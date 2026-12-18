// Vertical cover for the breaker box Short (1080x1920): node thumbnail.js [out.png]
// The whole box with one breaker lit, a round callout with that breaker cut in half (arc between its contacts), and
// three words over the top. Thick lines, per the README's thumbnail rule.
const { chromium } = require('playwright'), path = require('path');
const here = __dirname, out = process.argv[2] || path.join(here, 'thumbnail.png');
const W = 1080, H = 1920;
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  const hatch = id => `<pattern id="${id}" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#f5ecc2" stroke-opacity="0.3" stroke-width="0.6" vector-effect="non-scaling-stroke"/></pattern>`;
  await pg.setContent(`<!DOCTYPE html><html><head><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;800&display=block" rel="stylesheet">
<style>body{margin:0;background:#1c4286}svg{position:absolute;left:0;top:0}text{font-family:'Barlow Condensed'}</style></head><body>
<svg width="${W}" height="${H}"><defs>${hatch('hatch')}${hatch('hatchC')}
<radialGradient id="arcG"><stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="0.3" stop-color="#f3a257" stop-opacity="0.7"/><stop offset="1" stop-color="#f3a257" stop-opacity="0"/></radialGradient>
<pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#a7d4e4" stroke-opacity="0.08"/></pattern><pattern id="grid5" width="150" height="150" patternUnits="userSpaceOnUse"><path d="M150 0H0V150" fill="none" stroke="#a7d4e4" stroke-opacity="0.16"/></pattern>
<radialGradient id="glow"><stop offset="0" stop-color="#a7d4e4" stop-opacity="0.2"/><stop offset="1" stop-color="#a7d4e4" stop-opacity="0"/></radialGradient>
<clipPath id="disc"><circle id="clipc" cx="0" cy="0" r="1"/></clipPath></defs>
<rect width="${W}" height="${H}" fill="url(#grid)"/><rect width="${W}" height="${H}" fill="url(#grid5)"/>
<g id="glowg"></g><svg id="wa" width="${W}" height="${H}"><g id="ga"></g></svg><g id="lead"></g>
<g clip-path="url(#disc)"><rect id="cbg" fill="#1c4286"/><svg id="wc"><g id="gc"></g></svg></g></svg>
<svg id="ui" width="${W}" height="${H}"></svg></body></html>`, { waitUntil: 'networkidle' });
  for (const p of [['..', 'plane-brakes', 'plane.js'], ['..', 'hydraulic-press', 'press.js'], ['..', 'everyday-hydraulics', 'everyday.js'], ['breaker.js']]) await pg.addScriptTag({ path: path.join(here, ...p) });
  await pg.evaluate(async ([W, H]) => {
    const B = window.Breaker, $ = id => document.getElementById(id);
    const thick = s => s.replace(/stroke-width="([\d.]+)"( stroke-linecap="[a-z]+")?( stroke-linejoin="[a-z]+")? vector-effect="non-scaling-stroke"/g, (m, w, a = '', j = '') => `stroke-width="${(+w * 1.9).toFixed(2)}"${a}${j} vector-effect="non-scaling-stroke"`);
    $('ga').innerHTML = thick(B.viewU(0, { th: 0, lit: { mcb: { 3: 1 } } }));
    // the box low in the frame, under the words
    const q = $('ga').getBBox(), wu = q.width * 1.04, k = W / wu, top = 640, box = [q.x + q.width / 2 - wu / 2, q.y - top / k, wu, wu * H / W];
    $('wa').setAttribute('viewBox', box.join(' '));
    const toScr = p => { const s = B.KU.P(p); return [(s[0] - box[0]) / box[2] * W, (s[1] - box[1]) / box[3] * H]; };
    const mcb = toScr([B.MCBX(3), -46, 165]);
    // callout: that breaker cut in half, contacts just opened with the arc between them
    const cx = 790, cy = 640, R = 250;
    $('clipc').setAttribute('cx', cx); $('clipc').setAttribute('cy', cy); $('clipc').setAttribute('r', R);
    Object.entries({ x: cx - R, y: cy - R, width: 2 * R, height: 2 * R }).forEach(([k, v]) => $('cbg').setAttribute(k, v));
    $('gc').innerHTML = thick(B.viewM(0.37, { open: 0.85, arc: 1, split: 0.1, heat: 0.7, lit: { contacts: 1 } })).replace(/url\(#hatch\)/g, 'url(#hatchC)');
    const vw = 50, c0 = B.KM.P([27, 0, 52]); Object.entries({ x: cx - R, y: cy - R, width: 2 * R, height: 2 * R, viewBox: [c0[0] - vw / 2, c0[1] - vw / 2, vw, vw].join(' ') }).forEach(([k, v]) => $('wc').setAttribute(k, v));
    $('glowg').innerHTML = `<circle cx="${cx}" cy="${cy}" r="${R + 220}" fill="url(#glow)"/>`;
    const dx = mcb[0] - cx, dy = mcb[1] - cy, d = Math.hypot(dx, dy), ex = cx + dx / d * (R + 14), ey = cy + dy / d * (R + 14);
    $('lead').innerHTML = `<line x1="${ex}" y1="${ey}" x2="${mcb[0]}" y2="${mcb[1]}" stroke="#1c4286" stroke-width="11"/><line x1="${ex}" y1="${ey}" x2="${mcb[0]}" y2="${mcb[1]}" stroke="#f5ecc2" stroke-width="5"/>` +
      `<circle cx="${mcb[0]}" cy="${mcb[1]}" r="13" fill="#1c4286" stroke="#f5ecc2" stroke-width="5"/>`;
    const T = (x, y, s, t, { w = 800, fill = '#f5ecc2', anchor = 'start', ls = 0.01 } = {}) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-weight="${w}" font-size="${s}" fill="${fill}" letter-spacing="${s * ls}" stroke="#1c4286" stroke-width="${s * 0.14}" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
    let ui = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#f5ecc2" stroke-width="8"/><circle cx="${cx}" cy="${cy}" r="${R + 14}" fill="none" stroke="#f3a257" stroke-width="5"/>`;
    ui += T(60, 300, 190, 'BREAKER') + T(60, 455, 190, 'BOX') + T(60, 590, 130, 'CUT OPEN', { fill: '#f3a257' });
    ui += `<rect x="60" y="40" width="420" height="80" rx="40" fill="#1c4286" stroke="#f5ecc2" stroke-width="4"/>` + T(270, 95, 46, 'HOW SH*T WORKS', { anchor: 'middle', ls: 0.1 });
    $('ui').innerHTML = ui; await document.fonts.ready;
  }, [W, H]);
  await pg.screenshot({ path: out }); await b.close(); console.log(out);
})();
