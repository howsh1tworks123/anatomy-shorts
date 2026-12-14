// Vertical cover for the air compressor Short (1080x1920): node thumbnail.js [out.png]
// The whole compressor cut in half with its gauge at 150, a round callout on the pump mid-squeeze, and the hook.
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
  for (const p of [['..', 'plane-brakes', 'plane.js'], ['..', 'hydraulic-press', 'press.js'], ['..', 'everyday-hydraulics', 'everyday.js'], ['compressor.js']]) await pg.addScriptTag({ path: path.join(here, ...p) });
  await pg.evaluate(async ([W, H]) => {
    const C = window.Compressor, $ = id => document.getElementById(id);
    // the pump just past the top of its stroke at a full tank: outlet flap open, the squeezed air going out
    const o = { psi: 150, th: 352, spd: 0.5, run: 1, water: 0.35, lit: { gauge: 1 } };
    $('ga').innerHTML = C.viewC(0.3, o);
    const wu = 1300, k = W / wu, top = 790, box = [-45 + 140 / k - wu / 2, -1044 - top / k, wu, wu * H / W];
    $('wa').setAttribute('viewBox', box.join(' '));
    const toScr = q => [(q[0] - box[0]) / box[2] * W, (q[1] - box[1]) / box[3] * H];
    const pump = toScr(C.K.P([60, 0, 990]));
    // callout: the cylinder and head close up
    const cx = 820, cy = 915, R = 215;
    $('clipc').setAttribute('cx', cx); $('clipc').setAttribute('cy', cy); $('clipc').setAttribute('r', R);
    Object.entries({ x: cx - R, y: cy - R, width: 2 * R, height: 2 * R }).forEach(([k, v]) => $('cbg').setAttribute(k, v));
    $('gc').innerHTML = C.viewC(0.3, Object.assign({}, o, { lit: { piston: 1, discharge: 1 } })).replace(/url\(#hatch\)/g, 'url(#hatchC)');
    const vw = 150, c0 = C.K.P([60, 0, 985]); Object.entries({ x: cx - R, y: cy - R, width: 2 * R, height: 2 * R, viewBox: [c0[0] - vw / 2, c0[1] - vw / 2, vw, vw].join(' ') }).forEach(([k, v]) => $('wc').setAttribute(k, v));
    $('glowg').innerHTML = `<circle cx="${cx}" cy="${cy}" r="${R + 200}" fill="url(#glow)"/>`;
    const dx = pump[0] - cx, dy = pump[1] - cy, d = Math.hypot(dx, dy), ex = cx + dx / d * (R + 14), ey = cy + dy / d * (R + 14);
    $('lead').innerHTML = `<line x1="${ex}" y1="${ey}" x2="${pump[0]}" y2="${pump[1]}" stroke="#1c4286" stroke-width="11"/><line x1="${ex}" y1="${ey}" x2="${pump[0]}" y2="${pump[1]}" stroke="#f5ecc2" stroke-width="5"/>` +
      `<circle cx="${pump[0]}" cy="${pump[1]}" r="13" fill="#1c4286" stroke="#f5ecc2" stroke-width="5"/>`;
    const T = (x, y, s, t, { w = 800, fill = '#f5ecc2', anchor = 'start', ls = 0.01 } = {}) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-weight="${w}" font-size="${s}" fill="${fill}" letter-spacing="${s * ls}" stroke="#1c4286" stroke-width="${s * 0.14}" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
    let ui = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#f5ecc2" stroke-width="8"/><circle cx="${cx}" cy="${cy}" r="${R + 14}" fill="none" stroke="#f3a257" stroke-width="5"/>`;
    // the hook, top left, clear of the Shorts buttons on the right and the caption area at the bottom
    ui += T(60, 250, 220, '150 PSI', { fill: '#f3a257' }) + T(60, 420, 160, 'FROM ONE') + T(60, 570, 160, 'PISTON');
    ui += T(64, 660, 56, 'HOW AN AIR COMPRESSOR WORKS', { w: 600, fill: '#a7d4e4', ls: 0.06 });
    ui += `<rect x="60" y="1720" width="420" height="80" rx="40" fill="#1c4286" stroke="#f5ecc2" stroke-width="4"/>` + T(270, 1775, 46, 'HOW SH*T WORKS', { anchor: 'middle', ls: 0.1 });
    $('ui').innerHTML = ui; await document.fonts.ready;
  }, [W, H]);
  await pg.screenshot({ path: out }); await b.close(); console.log(out);
})();
