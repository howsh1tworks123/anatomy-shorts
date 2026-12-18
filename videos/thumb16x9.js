// Shared 1280x720 YouTube thumbnail for the long videos, per the README's thumbnail rule: the machine drawn big (right
// side, most of the frame), lines thickened and made opaque so they read at phone size, one accent part, and at most
// four big words on the left that never cover the drawing.
// thumb({ scripts, view, opts, words: [line1, line2(accent)], out, region: [x0, y0, x1, y1], pad, check })
const { chromium } = require('playwright'), path = require('path');
const W = 1280, H = 720;
module.exports = async function thumb(cfg) {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<!DOCTYPE html><html><head><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;800&display=block" rel="stylesheet">
<style>body{margin:0;background:#1c4286}svg{position:absolute;left:0;top:0}text{font-family:'Barlow Condensed'}</style></head><body>
<svg width="${W}" height="${H}"><defs>
<pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#a7d4e4" stroke-opacity="0.08"/></pattern>
<pattern id="grid5" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M120 0H0V120" fill="none" stroke="#a7d4e4" stroke-opacity="0.16"/></pattern>
<radialGradient id="glow"><stop offset="0" stop-color="#a7d4e4" stop-opacity="0.22"/><stop offset="1" stop-color="#a7d4e4" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#grid)"/><rect width="${W}" height="${H}" fill="url(#grid5)"/><g id="glowg"></g></svg>
<svg id="wa" width="${W}" height="${H}"><defs>
<pattern id="hatch" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#f5ecc2" stroke-opacity="0.3" stroke-width="0.6" vector-effect="non-scaling-stroke"/></pattern>
<radialGradient id="arcG"><stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="0.3" stop-color="#f3a257" stop-opacity="0.7"/><stop offset="1" stop-color="#f3a257" stop-opacity="0"/></radialGradient>
<radialGradient id="lampG"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.6"/><stop offset="1" stop-color="#fff3d6" stop-opacity="0"/></radialGradient>
<radialGradient id="flameG"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.95"/><stop offset="0.35" stop-color="#f3a257" stop-opacity="0.8"/><stop offset="1" stop-color="#f3a257" stop-opacity="0"/></radialGradient>
</defs><g id="ga"></g></svg><svg id="ui" width="${W}" height="${H}"></svg></body></html>`, { waitUntil: 'networkidle' });
  for (const p of cfg.scripts) await pg.addScriptTag({ path: p });
  await pg.evaluate(async c => {
    const $ = id => document.getElementById(id), [rx0, ry0, rx1, ry1] = c.region, W = 1280, H = 720;
    let svg = window[c.mod][c.fn](0, c.opts);
    // thicker, opaque lines: every hairline doubled, faint strokes pulled up
    svg = svg.replace(/stroke-width="([\d.]+)"( stroke-linecap="[a-z]+")?( stroke-linejoin="[a-z]+")? vector-effect="non-scaling-stroke"/g, (m, w, a = '', j = '') => `stroke-width="${(+w * (c.thick || 2)).toFixed(2)}"${a}${j} vector-effect="non-scaling-stroke"`)
      .replace(/vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/g, m => m)
      .replace(/stroke-opacity="([\d.]+)"/g, (m, o) => `stroke-opacity="${Math.min(1, Math.sqrt(+o) * 1.15).toFixed(2)}"`);
    $('ga').innerHTML = svg; let q = $('ga').getBBox(); const rw = rx1 - rx0, rh = ry1 - ry0;
    // fit to chosen world points (projected with the view's kit) instead of everything drawn, e.g. to leave out the ground
    if (c.fitPts) { const P = eval(c.fitPts)(window[c.mod]).map(p => window[c.mod][c.K].P(p)), xs = P.map(p => p[0]), ys = P.map(p => p[1]);
      q = { x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) }; }
    const k = Math.min(rw / q.width, rh / q.height) * (1 - (c.pad || 0)), vw = W / k, vh = H / k;
    const cx = q.x + q.width / 2, cy = q.y + q.height / 2, sx = (rx0 + rx1) / 2, sy = (ry0 + ry1) / 2;
    $('wa').setAttribute('viewBox', [cx - sx / k, cy - sy / k, vw, vh].join(' '));
    $('glowg').innerHTML = `<ellipse cx="${sx}" cy="${sy}" rx="${rw * 0.6}" ry="${rh * 0.6}" fill="url(#glow)"/>`;
    const T = (x, y, s, t, fill, w = 800, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" font-weight="${w}" font-size="${s}" fill="${fill}" letter-spacing="${s * 0.01}" stroke="#1c4286" stroke-width="${s * 0.12}" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
    const [w1, w2] = c.words, s1 = c.size || 150;
    let ui = T(c.tx || 48, c.ty || 300, s1, w1, '#f5ecc2') + T(c.tx || 48, (c.ty || 300) + s1 * 0.95, s1 * (c.size2 || 0.78), w2, '#f3a257');
    ui += `<rect x="${(c.tx || 48)}" y="${H - 92}" width="300" height="56" rx="28" fill="#1c4286" stroke="#f5ecc2" stroke-width="3"/>` + T((c.tx || 48) + 150, H - 53, 32, 'HOW SH*T WORKS', '#f5ecc2', 800, 'middle');
    $('ui').innerHTML = ui; await document.fonts.ready;
  }, cfg);
  await pg.screenshot({ path: cfg.out });
  if (cfg.check) { await pg.setViewportSize({ width: W, height: H }); }
  await b.close(); console.log(cfg.out);
};
