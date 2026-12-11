// Heart test clip: node render.js [--stills t1,t2] [--secs 6.4]  -> heart-test.mp4 (no narration yet)
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), { chromium } = require('playwright');
const here = __dirname, args = process.argv.slice(2), arg = k => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const FPS = 30, SECS = +(arg('--secs') || 6.4);
const page = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;800&display=block" rel="stylesheet">
<style>html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#1c4286}svg{display:block;position:absolute;left:0;top:0}</style></head>
<body><svg width="1080" height="1920"><defs><clipPath id="area"><rect x="40" y="300" width="1000" height="1180"/></clipPath>
<pattern id="hatch" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="1.6" stroke="#f5ecc2" stroke-opacity="0.3" stroke-width="0.25"/></pattern>
<pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#a7d4e4" stroke-opacity="0.1" stroke-width="1" vector-effect="non-scaling-stroke"/></pattern>
<pattern id="grid5" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#a7d4e4" stroke-opacity="0.2" stroke-width="1" vector-effect="non-scaling-stroke"/></pattern></defs>
<g clip-path="url(#area)"><svg id="world" x="40" y="300" width="1000" height="1180" viewBox="-80 -112 176 207.7" preserveAspectRatio="xMidYMid meet">
<rect x="-500" y="-500" width="1000" height="1000" fill="url(#grid)"/><rect x="-500" y="-500" width="1000" height="1000" fill="url(#grid5)"/><g id="dyn"></g></svg></g></svg>
<svg id="ui" width="1080" height="1920"></svg></body></html>`;
const client = () => {
  const H = window.Heart, VB = [-80, -112, 176, 207.7];
  const scr = (x, y, z) => { const q = H.proj(x, y, z); return [40 + (q[0] - VB[0]) / VB[2] * 1000, 300 + (q[1] - VB[1]) / VB[3] * 1180]; };
  const T = (x, y, s, txt, { w = 600, fill = '#a7d4e4', anchor = 'start', ls = 0.06, op = 1 } = {}) => `<text x="${x}" y="${y}" font-family="Barlow Condensed" text-anchor="${anchor}" font-weight="${w}" font-size="${s}" fill="${fill}" fill-opacity="${op}" letter-spacing="${s * ls}" stroke="#1c4286" stroke-width="${s * 0.16}" stroke-linejoin="round" paint-order="stroke">${txt}</text>`;
  const LABELS = [['RIGHT ATRIUM', [-37, 0, 22], -210, -40], ['RIGHT VENTRICLE', [-18, 0, -42], -150, 160], ['LEFT ATRIUM', [34, 0, 26], 60, -170], ['LEFT VENTRICLE', [30, 0, -40], 40, 190]];
  window.frame = t => {
    const r = H.render(t, { beat: 1.6 }); document.getElementById('dyn').innerHTML = r.svg;
    const cy = r.cycle; let ui = '';
    ui += `<rect x="40" y="300" width="1000" height="1180" fill="none" stroke="#a7d4e4" stroke-opacity="0.5" stroke-width="2"/>`;
    for (const [x, y, dx, dy] of [[40, 300, 1, 1], [1040, 300, -1, 1], [40, 1480, 1, -1], [1040, 1480, -1, -1]]) ui += `<path d="M${x} ${y + dy * 40}V${y}H${x + dx * 40}" fill="none" stroke="#f5ecc2" stroke-width="5"/>`;
    ui += T(60, 92, 34, 'HOW SH*T WORKS', { ls: 0.14 }) + T(1020, 92, 34, 'FIG. 003', { anchor: 'end', ls: 0.14 });
    ui += T(56, 205, 120, 'HUMAN HEART', { w: 800, fill: '#f5ecc2', ls: 0.02 }) + T(60, 268, 44, 'HALF SECTION, HALF SPEED', { ls: 0.12 });
    for (const [txt, at, dx, dy] of LABELS) { const [x, y] = scr(...at), tx = Math.max(70, Math.min(860, x + dx)), ty = y + dy;
      ui += `<circle cx="${x}" cy="${y}" r="6" fill="#f5ecc2"/><circle cx="${x}" cy="${y}" r="13" fill="none" stroke="#f5ecc2" stroke-width="2.5"/><polyline points="${x},${y} ${x},${ty + 12} ${tx},${ty + 12}" fill="none" stroke="#f5ecc2" stroke-width="2.5"/><line x1="${Math.min(x, tx)}" y1="${ty + 12}" x2="${Math.max(x, tx + txt.length * 22)}" y2="${ty + 12}" stroke="#f5ecc2" stroke-width="2.5"/>` + T(tx, ty, 42, txt, { w: 800, fill: '#f5ecc2', ls: 0.03 }); }
    // what is happening now
    const squeeze = cy.ven > 0.35, kick = cy.atr > 0.2;
    const head = squeeze ? 'VENTRICLES SQUEEZE' : kick ? 'ATRIA TOP UP' : 'EVERYTHING RELAXES';
    const sub = squeeze ? 'Exit valves open, inlet valves slam shut' : kick ? 'A last push through the open inlet valves' : 'Inlet valves open and the chambers refill';
    ui += T(480, 1580, 84, head, { w: 800, fill: squeeze ? '#f3a257' : '#f5ecc2', anchor: 'middle', ls: 0.02 }) + T(480, 1640, 42, sub, { w: 600, fill: '#f5ecc2', anchor: 'middle', ls: 0.02 });
    // legend
    ui += `<line x1="70" y1="1720" x2="110" y2="1720" stroke="#a7d4e4" stroke-width="7" stroke-linecap="round"/>` + T(126, 1732, 34, 'USED BLOOD, TO THE LUNGS', { ls: 0.06 });
    ui += `<line x1="70" y1="1780" x2="110" y2="1780" stroke="#f3a257" stroke-width="7" stroke-linecap="round"/>` + T(126, 1792, 34, 'FRESH BLOOD, TO THE BODY', { ls: 0.06, fill: '#f3a257' });
    document.getElementById('ui').innerHTML = ui;
  };
};
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.setContent(page, { waitUntil: 'networkidle' }); await pg.addScriptTag({ path: path.join(here, 'heart.js') });
  await pg.evaluate(`(${client.toString()})()`); await pg.evaluate(() => document.fonts.ready);
  const st = arg('--stills');
  if (st) { for (const t of st.split(',').map(Number)) { await pg.evaluate(t => window.frame(t), t); const f = path.join(here, `still-${t.toFixed(2)}.png`); await pg.screenshot({ path: f }); console.log(f); } await b.close(); return; }
  const out = arg('--out') || path.join(here, 'heart-test.mp4');
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < Math.round(SECS * FPS); i++) { await pg.evaluate(t => window.frame(t), i / FPS); const buf = await pg.screenshot({ type: 'jpeg', quality: 93 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('wrote', out);
})();
