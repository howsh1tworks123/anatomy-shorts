// Renders the Short: node render.js [--stills t1,t2,...] [--from s --to s]
// Frames come from a page in headless Chromium; ffmpeg joins them with the narration.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), { chromium } = require('playwright');
const here = __dirname, A = path.join(here, 'audio');
const timing = JSON.parse(fs.readFileSync(path.join(A, 'timing.json'))), words = JSON.parse(fs.readFileSync(path.join(A, 'words.json')));
const args = process.argv.slice(2), arg = k => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const TIKTOK = args.includes('--tiktok');
const LY = TIKTOK ? { hy: 70, ay: 360, ah: 880, cy: 1345, block: false } : { hy: 0, ay: 300, ah: 1060, cy: 1500, block: true };
const FPS = 30, TAIL = 1.4, DUR = timing[timing.length - 1].end + TAIL;
const page = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;800&display=block" rel="stylesheet">
<style>html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#1c4286}svg{display:block;position:absolute;left:0;top:0}text{font-family:'Barlow Condensed'}</style></head>
<body><svg id="draw" width="1080" height="1920"><defs>
<clipPath id="area"><rect x="40" y="${LY.ay}" width="1000" height="${LY.ah}"/></clipPath>
<pattern id="hatch" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#f5ecc2" stroke-opacity="0.28" stroke-width="0.3" vector-effect="non-scaling-stroke"/></pattern>
<radialGradient id="flameG"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.95"/><stop offset="0.35" stop-color="#f3a257" stop-opacity="0.8"/><stop offset="1" stop-color="#f3a257" stop-opacity="0"/></radialGradient>
<pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#a7d4e4" stroke-opacity="0.10" stroke-width="1" vector-effect="non-scaling-stroke"/></pattern>
<pattern id="grid5" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#a7d4e4" stroke-opacity="0.20" stroke-width="1" vector-effect="non-scaling-stroke"/></pattern>
</defs><g clip-path="url(#area)"><svg id="world" x="0" y="${LY.ay}" width="1080" height="${LY.ah}" preserveAspectRatio="xMidYMid slice">
<rect x="-2000" y="-2000" width="4000" height="4000" fill="url(#grid)"/><rect x="-2000" y="-2000" width="4000" height="4000" fill="url(#grid5)"/>
<g id="static"></g><g id="dyn"></g></svg></g></svg>
<svg id="ui" width="1080" height="1920"></svg></body></html>`;
const client = () => {
  const LY = window.LY;
  const E = window.Engine, P = E.P, deg = Math.PI / 180;
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const lerp = (a, b, u) => a + (b - a) * u;
  const L = window.TIMING, Wd = window.WORDS;
  document.getElementById('static').innerHTML = E.staticLayer();
  const beatStart = b => b.line === 0 ? 0 : L[b.line].start - 0.12;
  const camBox = c => { const a = P(c.s, 0, 0); const w = c.w, h = w * LY.ah / 1080; return [a[0] - w / 2, a[1] - h / 2 + (c.dy || 0), w, h]; };
  const T = (x, y, size, txt, { w = 600, fill = '#a7d4e4', anchor = 'start', ls = 0.06, op = 1, stroke = false } = {}) =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" font-weight="${w}" font-size="${size}" fill="${fill}" fill-opacity="${op}" letter-spacing="${size * ls}"${stroke ? ` stroke="#1c4286" stroke-width="${size * 0.16}" stroke-linejoin="round" paint-order="stroke"` : ''}>${txt}</text>`;
  // caption chunks: up to 3 words, never across a sentence end
  const chunks = []; let cur = [];
  Wd.forEach((w, i) => { cur.push(w); const end = /[.,:!?]$/.test(w.w) || i === Wd.length - 1 || Wd[i + 1].line !== w.line; if (cur.length === 3 || end) { chunks.push(cur); cur = []; } });
  window.frame = t => {
    const B = window.BEATS; let k = 0; for (let i = 0; i < B.length; i++) if (t >= beatStart(B[i])) k = i;
    const b = B[k], pb = B[Math.max(0, k - 1)], since = t - beatStart(b);
    const u = ease(since / 0.9), v = Math.min(1, since / 0.5);
    const c0 = camBox(pb.cam), c1 = camBox(b.cam); const vb = c0.map((x, i) => lerp(x, c1[i], k === 0 ? 1 : u));
    if (k === 0) { const z = 1 - 0.06 * Math.min(1, t / 2); vb[0] += vb[2] * (1 - z) / 2; vb[1] += vb[3] * (1 - z) / 2; vb[2] *= z; vb[3] *= z; }
    const world = document.getElementById('world'); world.setAttribute('viewBox', vb.map(x => x.toFixed(3)).join(' '));
    const hs = 7 * vb[2] / 1080; const hp = document.getElementById('hatch'); hp.setAttribute('width', hs); hp.setAttribute('height', hs); hp.firstElementChild.setAttribute('y2', hs);
    const val = (key, d) => lerp(pb[key] ?? d, b[key] ?? d, v);
    const opt = { noStatic: true, lit: b.lit || {}, bypassOp: val('bypass', 0.7), coreOp: val('core', 0.8), flame: val('flame', 0.45), cooling: val('cooling', 0), hotBypass: b.hotBypass || 0, dash: vb[2] < 140 ? 1.4 : 1 };
    document.getElementById('dyn').innerHTML = E.render(t, opt);
    // screen position of a world point
    const scr = ([s, r, p]) => { const q = P(s, r, p); return [(q[0] - vb[0]) / vb[2] * 1080, LY.ay + (q[1] - vb[1]) / vb[3] * LY.ah]; };
    let ui = '';
    // sheet frame and header
    ui += `<rect x="40" y="${LY.ay}" width="1000" height="${LY.ah}" fill="none" stroke="#a7d4e4" stroke-opacity="0.5" stroke-width="2"/>`;
    for (const [x, y, dx, dy] of [[40, LY.ay, 1, 1], [1040, LY.ay, -1, 1], [40, LY.ay + LY.ah, 1, -1], [1040, LY.ay + LY.ah, -1, -1]]) ui += `<path d="M${x} ${y + dy * 40}V${y}H${x + dx * 40}" fill="none" stroke="#f5ecc2" stroke-width="5"/>`;
    ui += T(60, 92 + LY.hy, 34, 'HOW SH*T WORKS', { w: 600, ls: 0.14 }) + T(1020, 92 + LY.hy, 34, 'FIG. 002', { anchor: 'end', ls: 0.14 });
    ui += T(56, 205 + LY.hy, 120, 'JET ENGINE', { w: 800, fill: '#f5ecc2', ls: 0.02 });
    const stamp = b.stamp;
    if (stamp) { const a = Math.min(1, since / 0.25) ;
      ui += T(60, 268 + LY.hy, 44, `STEP ${stamp[0]} OF 4`, { w: 600, ls: 0.12, op: a }) + T(318, 268 + LY.hy, 44, stamp[1], { w: 800, fill: '#f3a257', ls: 0.12, op: a }); }
    else ui += T(60, 268 + LY.hy, 44, 'TURBOFAN, HALF SECTION', { w: 600, ls: 0.12 });
    // the four steps, each appearing on its word
    if (b.steps) { const ws = Wd.filter(w => w.line === 1).slice(-4);
      window.STEPS.forEach(([name, at], i) => { const w = ws[i]; if (!w || t < w.start - 0.05) return; const a = Math.min(1, (t - w.start + 0.05) / 0.2);
        const [x, y] = scr(at); const ty = [LY.ay + 180, LY.ay + 300, LY.ay + 180, LY.ay + 300][i], tx = [80, 330, 560, 770][i];
        ui += `<g opacity="${a}"><circle cx="${x}" cy="${y}" r="7" fill="#f3a257"/><circle cx="${x}" cy="${y}" r="15" fill="none" stroke="#f3a257" stroke-width="2.5"/><polyline points="${x},${y} ${x},${ty + 40} ${tx + 20},${ty + 40} ${tx + 20},${ty + 16}" fill="none" stroke="#f3a257" stroke-width="2.5"/>`;
        ui += `<rect x="${tx - 14}" y="${ty - 46}" width="${name.length * 27 + 30}" height="62" rx="6" fill="#1c4286" stroke="#f3a257" stroke-width="3"/>` + T(tx + 2, ty + 2, 50, `${i + 1} ${name}`, { w: 800, fill: '#f3a257', ls: 0.04 }) + `</g>`; }); }
    // callouts
    (b.labels || []).forEach((lb, i) => { const a = Math.min(1, Math.max(0, (since - 0.5 - i * 0.6) / 0.35)); if (a <= 0) return;
      if (lb.dim === 'fan') { const p1 = scr([44, 78.5, 90 * deg]), p2 = scr([44, 78.5, 270 * deg]); const nx = -45; const q1 = [p1[0] + nx, p1[1]], q2 = [p2[0] + nx, p2[1]];
        const mx = (q1[0] + q2[0]) / 2, my = (q1[1] + q2[1]) / 2, ang = Math.atan2(q2[1] - q1[1], q2[0] - q1[0]) * 180 / Math.PI;
        ui += `<g opacity="${a}"><line x1="${p1[0]}" y1="${p1[1]}" x2="${q1[0] - 12}" y2="${q1[1]}" stroke="#a7d4e4" stroke-width="2"/><line x1="${p2[0]}" y1="${p2[1]}" x2="${q2[0] - 12}" y2="${q2[1]}" stroke="#a7d4e4" stroke-width="2"/>`;
        ui += `<line x1="${q1[0]}" y1="${q1[1]}" x2="${q2[0]}" y2="${q2[1]}" stroke="#a7d4e4" stroke-width="2.5"/>` + [q1, q2].map(q => `<line x1="${q[0] - 9}" y1="${q[1] + 9}" x2="${q[0] + 9}" y2="${q[1] - 9}" stroke="#a7d4e4" stroke-width="3"/>`).join('');
        ui += `<g transform="translate(${mx - 14} ${my}) rotate(${ang + (ang > 0 ? -90 : 90)})">${T(0, 0, 46, lb.text, { w: 800, fill: '#f5ecc2', anchor: 'middle', stroke: true })}</g></g>`; return; }
      const [x, y] = scr(lb.at); const tx = Math.min(880, Math.max(70, x + lb.dx)), ty = Math.min(LY.ay + LY.ah - 40, Math.max(LY.ay + 80, y + lb.dy));
      const wTxt = lb.text.length * 25 + 10;
      ui += `<g opacity="${a}"><circle cx="${x}" cy="${y}" r="6" fill="#f5ecc2"/><circle cx="${x}" cy="${y}" r="13" fill="none" stroke="#f5ecc2" stroke-width="2.5"/>`;
      ui += `<polyline points="${x},${y} ${x},${ty + 12} ${tx},${ty + 12}" fill="none" stroke="#f5ecc2" stroke-width="2.5"/><line x1="${Math.min(x, tx)}" y1="${ty + 12}" x2="${Math.max(x, tx + wTxt)}" y2="${ty + 12}" stroke="#f5ecc2" stroke-width="2.5"/>`;
      ui += T(tx, ty, 50, lb.text, { w: 800, fill: '#f5ecc2', ls: 0.03, stroke: true }) + (lb.sub ? T(tx, ty + 52, 34, lb.sub, { w: 600, ls: 0.06, stroke: true }) : '') + `</g>`; });
    // caption
    let ci = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i][0].start - 0.08) ci = i;
    if (ci >= 0) { const ch = chunks[ci], last = ch[ch.length - 1]; const nextStart = ci + 1 < chunks.length ? chunks[ci + 1][0].start - 0.08 : 1e9;
      if (t < Math.min(nextStart, last.end + 0.6)) {
        let on = -1; ch.forEach((w, j) => { if (t >= w.start - 0.03) on = j; }); if (on >= 0 && t > ch[on].end + 0.25) on = -1;
        const spans = ch.map((w, j) => `<tspan fill="${j === on ? '#f3a257' : '#f5ecc2'}">${w.w.replace(/&/g, '&amp;')}</tspan>`).join(' ');
        ui += `<text x="480" y="${LY.cy}" text-anchor="middle" font-weight="800" font-size="88" stroke="#1c4286" stroke-width="16" stroke-linejoin="round" paint-order="stroke">${spans}</text>`; } }
    // title block
    if (LY.block) ui += `<line x1="40" y1="1630" x2="1040" y2="1630" stroke="#a7d4e4" stroke-opacity="0.35" stroke-width="2"/>` + T(60, 1680, 30, 'SHEET 002  /  CFM56-CLASS TURBOFAN  /  HOW SH*T WORKS', { ls: 0.1, op: 0.6 });
    document.getElementById('ui').innerHTML = ui;
  };
};
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.setContent(page, { waitUntil: 'networkidle' });
  await pg.addScriptTag({ path: path.join(here, 'engine.js') }); await pg.addScriptTag({ path: path.join(here, 'story.js') });
  await pg.evaluate(([L, W, Y]) => { window.TIMING = L; window.WORDS = W; window.LY = Y; }, [timing, words, LY]);
  await pg.evaluate(`(${client.toString()})()`); await pg.evaluate(() => document.fonts.ready);
  const stills = arg('--stills');
  if (stills) { fs.mkdirSync(path.join(here, 'stills'), { recursive: true });
    for (const t of stills.split(',').map(Number)) { await pg.evaluate(t => window.frame(t), t); const f = path.join(here, 'stills', `t${t.toFixed(2)}.png`); await pg.screenshot({ path: f }); console.log(f); }
    await b.close(); return; }
  const from = +(arg('--from') || 0), to = +(arg('--to') || DUR), out = arg('--out') || path.join(here, TIKTOK ? 'jet-engine-tiktok.mp4' : 'jet-engine.mp4');
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-ss', String(from), '-t', String(to - from), '-i', path.join(A, 'narration.wav'),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-af', 'apad', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round((to - from) * FPS), t0 = Date.now();
  for (let i = 0; i < n; i++) { const t = from + i / FPS; await pg.evaluate(t => window.frame(t), t);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 93 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`frame ${i}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('wrote', out, 'duration', (to - from).toFixed(1));
})();
