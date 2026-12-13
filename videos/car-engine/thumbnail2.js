// YouTube thumbnail, callout style (matches the plane video's): node thumbnail2.js [out.png] ['{json overrides}']
// The Camry in the video's blueprint style, with a magnified circle cutting one cylinder open at the bang.
const { chromium } = require('playwright'), path = require('path');
const [out = path.join(__dirname, 'thumbnail.png'), cfgJ = '{}'] = process.argv.slice(2);
const cfg = Object.assign({ p: [1190, -284], w: 6600, dx: -1900, dy: -500, th: 728, ins: [1480, 320, 280], ec: [60, 0, 230], ew: 520, root: [215, 0, 160], carTh: 8 }, JSON.parse(cfgJ));
const W = 1920, H = 1080;
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  const hatch = id => `<pattern id="${id}" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#f5ecc2" stroke-opacity="0.26" stroke-width="0.3" vector-effect="non-scaling-stroke"/></pattern>`;
  await pg.setContent(`<!DOCTYPE html><html><head><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;800&display=block" rel="stylesheet">
<style>body{margin:0;background:#1c4286}svg{position:absolute;left:0;top:0}text{font-family:'Barlow Condensed'}</style></head><body>
<svg width="${W}" height="${H}"><defs>${hatch('hatchA')}${hatch('hatchB')}
<radialGradient id="flameG"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.95"/><stop offset="0.35" stop-color="#f3a257" stop-opacity="0.8"/><stop offset="1" stop-color="#f3a257" stop-opacity="0"/></radialGradient>
<radialGradient id="puff"><stop offset="0" stop-opacity="0.9" stop-color="#fff"/><stop offset="1" stop-opacity="0" stop-color="#fff"/></radialGradient>
<pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#a7d4e4" stroke-opacity="0.08"/></pattern><pattern id="grid5" width="150" height="150" patternUnits="userSpaceOnUse"><path d="M150 0H0V150" fill="none" stroke="#a7d4e4" stroke-opacity="0.16"/></pattern>
<radialGradient id="glow"><stop offset="0" stop-color="#a7d4e4" stop-opacity="0.22"/><stop offset="1" stop-color="#a7d4e4" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#grid)"/><rect width="${W}" height="${H}" fill="url(#grid5)"/>
<g id="glowg"></g><svg id="w" width="${W}" height="${H}"><g id="g"></g></svg></svg>
<svg id="ins" width="${W}" height="${H}"></svg><svg id="ui" width="${W}" height="${H}"></svg></body></html>`, { waitUntil: 'networkidle' });
  await pg.addScriptTag({ path: path.join(__dirname, 'engine.js') });
  await pg.evaluate(async cfg => {
    const W = 1920, H = 1080, E = window.Engine, g = document.getElementById('g');
    g.innerHTML = E.viewA(cfg.carTh, { car: 1, camry: 1, power: 1, plugs: 1 }).replace(/url\(#hatch\)/g, 'url(#hatchA)').replace(/id="clipB"/g, 'id="clipBA"').replace(/url\(#clipB\)/g, 'url(#clipBA)');
    const w = cfg.w, h = w * H / W, vb = [cfg.p[0] - w / 2 + cfg.dx, cfg.p[1] - h / 2 + cfg.dy, w, h];
    document.getElementById('w').setAttribute('viewBox', vb.join(' '));
    const hs = 7 * w / W, hp = document.getElementById('hatchA'); hp.setAttribute('width', hs); hp.setAttribute('height', hs); hp.firstElementChild.setAttribute('y2', hs);
    const scr = q => [(q[0] - vb[0]) / w * W, (q[1] - vb[1]) / h * H], eng = scr(E.KA.P(cfg.root));
    const [ix, iy, ir] = cfg.ins;
    document.getElementById('glowg').innerHTML = `<circle cx="${ix}" cy="${iy}" r="${ir * 1.9}" fill="url(#glow)"/>`;
    // the magnified cylinder: view B (one cylinder cut through its middle) at the moment of the bang
    const c = E.KB.P(cfg.ec), ew = cfg.ew, evb = [c[0] - ew / 2, c[1] - ew / 2, ew, ew];
    const hb = document.getElementById('hatchB'), hsb = 7 * ew / (2 * ir); hb.setAttribute('width', hsb); hb.setAttribute('height', hsb); hb.firstElementChild.setAttribute('y2', hsb);
    let s = `<defs><clipPath id="cl"><circle cx="${ix}" cy="${iy}" r="${ir}"/></clipPath></defs>`;
    const d = Math.hypot(ix - eng[0], iy - eng[1]), ex = ix - (ix - eng[0]) / d * ir, ey = iy - (iy - eng[1]) / d * ir;
    s += `<line x1="${eng[0]}" y1="${eng[1]}" x2="${ex}" y2="${ey}" stroke="#f5ecc2" stroke-width="4"/><circle cx="${eng[0]}" cy="${eng[1]}" r="10" fill="#f5ecc2"/><circle cx="${eng[0]}" cy="${eng[1]}" r="24" fill="none" stroke="#f5ecc2" stroke-width="4"/>`;
    s += `<circle cx="${ix}" cy="${iy}" r="${ir}" fill="#1c4286"/><g clip-path="url(#cl)"><rect x="${ix - ir}" y="${iy - ir}" width="${2 * ir}" height="${2 * ir}" fill="url(#grid)"/>` +
      `<svg x="${ix - ir}" y="${iy - ir}" width="${2 * ir}" height="${2 * ir}" viewBox="${evb.join(' ')}">${E.viewB(cfg.th, {}).replace(/url\(#hatch\)/g, 'url(#hatchB)').replace(/id="clipB"/g, 'id="clipBB"').replace(/url\(#clipB\)/g, 'url(#clipBB)')}</svg></g>`;
    s += `<circle cx="${ix}" cy="${iy}" r="${ir}" fill="none" stroke="#f5ecc2" stroke-width="6"/><circle cx="${ix}" cy="${iy}" r="${ir + 14}" fill="none" stroke="#f3a257" stroke-width="3"/>`;
    document.getElementById('ins').innerHTML = s;
    const T = (x, y, sz, t, { w = 800, fill = '#f5ecc2', anchor = 'start', ls = 0.01 } = {}) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-weight="${w}" font-size="${sz}" fill="${fill}" letter-spacing="${sz * ls}" stroke="#1c4286" stroke-width="${sz * 0.14}" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
    let ui = T(70, 260, 230, '100', { fill: '#f3a257' }) + T(70, 410, 150, 'EXPLOSIONS') + T(70, 550, 150, 'A SECOND');
    ui += T(76, 630, 54, 'HOW A CAR ENGINE WORKS', { w: 600, fill: '#a7d4e4', ls: 0.08 });
    ui += `<rect x="70" y="690" width="420" height="76" rx="38" fill="#1c4286" stroke="#f5ecc2" stroke-width="4"/>` + T(280, 742, 44, 'HOW SH*T WORKS', { w: 800, anchor: 'middle', ls: 0.1 });
    document.getElementById('ui').innerHTML = ui; await document.fonts.ready;
  }, cfg);
  const full = out.replace(/\.png$/, '') + '-full.png';
  await pg.screenshot({ path: full }); await b.close();
  require('child_process').execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', full, '-vf', 'scale=1280:720:flags=lanczos', out]);
  require('fs').unlinkSync(full);
  console.log(out);
})();
