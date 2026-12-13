// YouTube thumbnail for the long plane video: node thumbnail.js [out.png] ['{json overrides}']
// The 737 climbing across the frame in the video's blueprint style, with a magnified circle that cuts the near engine
// open (the CFM56 half-section from the video), and the title on the left.
const { chromium } = require('playwright'), path = require('path');
const [out = path.join(__dirname, 'thumbnail.png'), cfgJ = '{}'] = process.argv.slice(2);
const cfg = Object.assign({ pitch: 6, p: [15200, -9400], w: 33000, ins: [1430, 330, 300], lit: {}, ew: 340, edx: -15, edy: 15, eng: { lit: { fan: 1 }, flame: 0.6 } }, JSON.parse(cfgJ));
const W = 1920, H = 1080;
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  const hatch = id => `<pattern id="${id}" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#f5ecc2" stroke-opacity="0.26" stroke-width="0.3" vector-effect="non-scaling-stroke"/></pattern>`;
  await pg.setContent(`<!DOCTYPE html><html><head><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;800&display=block" rel="stylesheet">
<style>body{margin:0;background:#1c4286}svg{position:absolute;left:0;top:0}text{font-family:'Barlow Condensed'}</style></head><body>
<svg width="${W}" height="${H}"><defs>${hatch('hatch')}
<pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#a7d4e4" stroke-opacity="0.08"/></pattern><pattern id="grid5" width="150" height="150" patternUnits="userSpaceOnUse"><path d="M150 0H0V150" fill="none" stroke="#a7d4e4" stroke-opacity="0.16"/></pattern>
<radialGradient id="glow"><stop offset="0" stop-color="#a7d4e4" stop-opacity="0.22"/><stop offset="1" stop-color="#a7d4e4" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#grid)"/><rect width="${W}" height="${H}" fill="url(#grid5)"/>
<g id="glowg"></g><svg id="w" width="${W}" height="${H}"><g id="g"></g></svg></svg>
<svg id="ins" width="${W}" height="${H}"></svg><svg id="ui" width="${W}" height="${H}"></svg></body></html>`, { waitUntil: 'networkidle' });
  await pg.addScriptTag({ path: path.join(__dirname, '..', 'plane-brakes', 'plane.js') });
  await pg.addScriptTag({ path: path.join(__dirname, '..', 'jet-engine', 'engine.js') });
  await pg.evaluate(async ([cfg, hatchIns]) => {
    const W = 1920, H = 1080, E = window.Plane, JE = window.Engine, g = document.getElementById('g');
    const o = { air: 1, gearUp: 1, fanSpin: 1, pitch: cfg.pitch, t: 0.4, lit: cfg.lit };
    g.innerHTML = E.viewA(0.4, o);
    const w = cfg.w, h = w * H / W, vb = [cfg.p[0] - w / 2, cfg.p[1] - h / 2, w, h];
    document.getElementById('w').setAttribute('viewBox', vb.join(' '));
    const hs = 7 * w / W, hp = document.getElementById('hatch'); hp.setAttribute('width', hs); hp.setAttribute('height', hs); hp.firstElementChild.setAttribute('y2', hs);
    const scr = q => [(q[0] - vb[0]) / w * W, (q[1] - vb[1]) / h * H];
    // the near engine on screen: the callout's root
    const C = E.camFor(o), side = C.D([0, 9000, 0]) > C.D([0, -9000, 0]) ? 1 : -1, eng = scr(C.P([12600, side * 4900, 1450]));
    const [ix, iy, ir] = cfg.ins;
    document.getElementById('glowg').innerHTML = `<circle cx="${ix}" cy="${iy}" r="${ir * 1.9}" fill="url(#glow)"/>`;
    // the magnified engine: the half-section from the video, clipped to a circle
    const a = JE.P(132, 0, 0), ew = cfg.ew || 240, eh = ew;
    const evb = [a[0] + (cfg.edx || 0) - ew / 2, a[1] + (cfg.edy || 0) - eh / 2, ew, eh];
    const ehs = 7 * ew / (2 * ir);
    let s = `<defs>${hatchIns.replace('id="hatch"', 'id="hatchI"').replace('width="2" height="2"', `width="${ehs}" height="${ehs}"`).replace('y2="2"', `y2="${ehs}"`)}<clipPath id="cl"><circle cx="${ix}" cy="${iy}" r="${ir}"/></clipPath></defs>`;
    // leader from the engine to the circle, with the video's callout dot
    const d = Math.hypot(ix - eng[0], iy - eng[1]), ex = ix - (ix - eng[0]) / d * ir, ey = iy - (iy - eng[1]) / d * ir;
    s += `<line x1="${eng[0]}" y1="${eng[1]}" x2="${ex}" y2="${ey}" stroke="#f5ecc2" stroke-width="4"/><circle cx="${eng[0]}" cy="${eng[1]}" r="10" fill="#f5ecc2"/><circle cx="${eng[0]}" cy="${eng[1]}" r="24" fill="none" stroke="#f5ecc2" stroke-width="4"/>`;
    s += `<circle cx="${ix}" cy="${iy}" r="${ir}" fill="#1c4286"/><g clip-path="url(#cl)"><rect x="${ix - ir}" y="${iy - ir}" width="${2 * ir}" height="${2 * ir}" fill="url(#grid)"/>` +
      `<svg x="${ix - ir}" y="${iy - ir}" width="${2 * ir}" height="${2 * ir}" viewBox="${evb.join(' ')}">${JE.render(cfg.et || 3.2, Object.assign({ bypassOp: 0.7, coreOp: 0.8, flame: 0.45, cooling: 0, hotBypass: 0, dash: 1.2 }, cfg.eng)).replace(/url\(#hatch\)/g, 'url(#hatchI)')}</svg></g>`;
    s += `<circle cx="${ix}" cy="${iy}" r="${ir}" fill="none" stroke="#f5ecc2" stroke-width="6"/><circle cx="${ix}" cy="${iy}" r="${ir + 14}" fill="none" stroke="#f3a257" stroke-width="3"/>`;
    document.getElementById('ins').innerHTML = s;
    const T = (x, y, sz, t, { w = 800, fill = '#f5ecc2', anchor = 'start', ls = 0.01 } = {}) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-weight="${w}" font-size="${sz}" fill="${fill}" letter-spacing="${sz * ls}" stroke="#1c4286" stroke-width="${sz * 0.14}" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
    let ui = T(70, 250, 190, 'EVERY PART') + T(70, 420, 190, 'OF A PLANE', { fill: '#f3a257' });
    ui += T(76, 505, 56, 'BOEING 737-800, GATE TO GATE', { w: 600, fill: '#a7d4e4', ls: 0.08 });
    ui += `<rect x="70" y="565" width="420" height="76" rx="38" fill="#1c4286" stroke="#f5ecc2" stroke-width="4"/>` + T(280, 617, 44, 'HOW SH*T WORKS', { w: 800, anchor: 'middle', ls: 0.1 });
    document.getElementById('ui').innerHTML = ui; await document.fonts.ready;
  }, [cfg, hatch('hatch')]);
  const full = out.replace(/\.png$/, '') + '-full.png';
  await pg.screenshot({ path: full }); await b.close();
  require('child_process').execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', full, '-vf', 'scale=1280:720:flags=lanczos', out]);
  require('fs').unlinkSync(full);
  console.log(out);
})();
