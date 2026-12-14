// Vertical cover for the car brakes Short (1080x1920): node thumbnail.js [out.png]
// The car with both brake circuits lit, a round callout on the front caliper squeezing a hot disc, and the hook.
const { chromium } = require('playwright'), path = require('path');
const here = __dirname, out = process.argv[2] || path.join(here, 'thumbnail.png');
const W = 1080, H = 1920;
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  const hatch = id => `<pattern id="${id}" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#f5ecc2" stroke-opacity="0.26" stroke-width="0.3" vector-effect="non-scaling-stroke"/></pattern>`;
  await pg.setContent(`<!DOCTYPE html><html><head><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;800&display=block" rel="stylesheet">
<style>body{margin:0;background:#1c4286}svg{position:absolute;left:0;top:0}text{font-family:'Barlow Condensed'}</style></head><body>
<svg width="${W}" height="${H}"><defs>${hatch('hatch')}${hatch('hatchC')}
<pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#a7d4e4" stroke-opacity="0.08"/></pattern><pattern id="grid5" width="150" height="150" patternUnits="userSpaceOnUse"><path d="M150 0H0V150" fill="none" stroke="#a7d4e4" stroke-opacity="0.16"/></pattern>
<radialGradient id="glow"><stop offset="0" stop-color="#a7d4e4" stop-opacity="0.2"/><stop offset="1" stop-color="#a7d4e4" stop-opacity="0"/></radialGradient>
<clipPath id="disc"><circle id="clipc" cx="0" cy="0" r="1"/></clipPath></defs>
<rect width="${W}" height="${H}" fill="url(#grid)"/><rect width="${W}" height="${H}" fill="url(#grid5)"/>
<g id="glowg"></g><svg id="wa" width="${W}" height="${H}"><g id="ga"></g></svg><g id="lead"></g>
<g clip-path="url(#disc)"><rect id="cbg" fill="#1c4286"/><svg id="wc"><g id="gc"></g></svg></g></svg>
<svg id="ui" width="${W}" height="${H}"></svg></body></html>`, { waitUntil: 'networkidle' });
  for (const p of [['..', 'plane-brakes', 'plane.js'], ['..', 'hydraulic-press', 'press.js'], ['..', 'car-engine', 'engine.js'], ['brakes.js']]) await pg.addScriptTag({ path: path.join(here, ...p) });
  await pg.evaluate(async ([W, H]) => {
    const B = window.Brakes, $ = id => document.getElementById(id);
    // the car, both circuits lit, filling the lower middle of the frame
    $('ga').innerHTML = B.viewA(0.3, { p: 1, carOp: 0.75, lit: { c1: 1, c2: 1 }, flow: 1 });
    const cw = 3000, u = cw / W, carBox = [-420 - 540 * u, -640 - 1330 * u, cw, cw * H / W], carY0 = 0;
    $('wa').setAttribute('viewBox', carBox.join(' '));
    const toScr = q => [(q[0] - carBox[0]) / carBox[2] * W, (q[1] - carBox[1]) / carBox[3] * H + carY0];
    const fl = toScr(B.KA.P([B.WH.fl[0], B.WH.fl[1], -126]));
    // callout: the front caliper cut in half, pads clamped on a hot disc
    const cx = 760, cy = 900, R = 235;
    $('clipc').setAttribute('cx', cx); $('clipc').setAttribute('cy', cy); $('clipc').setAttribute('r', R);
    Object.entries({ x: cx - R, y: cy - R, width: 2 * R, height: 2 * R }).forEach(([k, v]) => $('cbg').setAttribute(k, v));
    $('gc').innerHTML = B.viewC(0.3, { p: 1, clamp: 1, heat: 1, th: 40, lit: { piston: 1 } }).replace(/url\(#hatch\)/g, 'url(#hatchC)');
    const vw = 360; Object.entries({ x: cx - R, y: cy - R, width: 2 * R, height: 2 * R, viewBox: [20 - vw / 2, -80 - vw / 2, vw, vw].join(' ') }).forEach(([k, v]) => $('wc').setAttribute(k, v));
    $('glowg').innerHTML = `<circle cx="${cx}" cy="${cy}" r="${R + 220}" fill="url(#glow)"/>`;
    const dx = fl[0] - cx, dy = fl[1] - cy, d = Math.hypot(dx, dy), ex = cx + dx / d * (R + 14), ey = cy + dy / d * (R + 14);
    $('lead').innerHTML = `<line x1="${ex}" y1="${ey}" x2="${fl[0]}" y2="${fl[1]}" stroke="#1c4286" stroke-width="11"/><line x1="${ex}" y1="${ey}" x2="${fl[0]}" y2="${fl[1]}" stroke="#f5ecc2" stroke-width="5"/>` +
      `<circle cx="${fl[0]}" cy="${fl[1]}" r="13" fill="#1c4286" stroke="#f5ecc2" stroke-width="5"/>`;
    const T = (x, y, s, t, { w = 800, fill = '#f5ecc2', anchor = 'start', ls = 0.01 } = {}) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-weight="${w}" font-size="${s}" fill="${fill}" letter-spacing="${s * ls}" stroke="#1c4286" stroke-width="${s * 0.14}" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
    let ui = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#f5ecc2" stroke-width="8"/><circle cx="${cx}" cy="${cy}" r="${R + 14}" fill="none" stroke="#f3a257" stroke-width="5"/>`;
    // the hook, top left, clear of the Shorts buttons on the right and the caption area at the bottom
    ui += T(60, 230, 200, 'ONE FOOT', { fill: '#f3a257' }) + T(60, 410, 170, 'STOPS') + T(60, 570, 150, '1.5 TONNES');
    ui += T(64, 660, 58, 'HOW CAR BRAKES WORK', { w: 600, fill: '#a7d4e4', ls: 0.08 });
    ui += `<rect x="60" y="1720" width="420" height="80" rx="40" fill="#1c4286" stroke="#f5ecc2" stroke-width="4"/>` + T(270, 1775, 46, 'HOW SH*T WORKS', { anchor: 'middle', ls: 0.1 });
    $('ui').innerHTML = ui; await document.fonts.ready;
  }, [W, H]);
  await pg.screenshot({ path: out }); await b.close(); console.log(out);
})();
