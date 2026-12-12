// Renders the plane-brakes Short (1080x1920): node render.js [--stills t1,t2,...] [--out file]
// Frames come from a page in headless Chromium; ffmpeg joins them with the narration.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), { chromium } = require('playwright');
const here = __dirname, A = process.env.AUDIO_DIR || path.join(here, 'audio');
const timing = JSON.parse(fs.readFileSync(path.join(A, 'timing.json'))), words = JSON.parse(fs.readFileSync(path.join(A, 'words.json')));
const args = process.argv.slice(2), arg = k => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
// LOOP: after the last word the picture crossfades into an exact copy of frame 0, so the Short loops without a seam.
const FPS = 30, LOOP0 = 0.35, LOOPD = 0.65, TAIL = LOOP0 + LOOPD, DUR = timing[timing.length - 1].end + TAIL;
const W = 1080, H = 1920, FX = 40, FY = 330, FW = 1000, FH = 1110;
const hatch = id => `<pattern id="${id}" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#f5ecc2" stroke-opacity="0.26" stroke-width="0.3" vector-effect="non-scaling-stroke"/></pattern>`;
const page = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;800&display=block" rel="stylesheet">
<style>html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#1c4286}svg{display:block;position:absolute;left:0;top:0}text{font-family:'Barlow Condensed'}</style></head>
<body><svg id="draw" width="${W}" height="${H}"><defs>
<clipPath id="area"><rect x="${FX}" y="${FY}" width="${FW}" height="${FH}"/></clipPath>
${hatch('hatchA')}${hatch('hatchB')}
<radialGradient id="flameG"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.95"/><stop offset="0.35" stop-color="#f3a257" stop-opacity="0.8"/><stop offset="1" stop-color="#f3a257" stop-opacity="0"/></radialGradient>
<radialGradient id="puff"><stop offset="0" stop-opacity="0.9" stop-color="#fff"/><stop offset="1" stop-opacity="0" stop-color="#fff"/></radialGradient>
<pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#a7d4e4" stroke-opacity="0.08" stroke-width="1"/></pattern>
<pattern id="grid5" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M120 0H0V120" fill="none" stroke="#a7d4e4" stroke-opacity="0.16" stroke-width="1"/></pattern>
</defs><rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="url(#grid)"/><rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="url(#grid5)"/>
<g clip-path="url(#area)">
<svg id="wA" x="${FX}" y="${FY}" width="${FW}" height="${FH}" preserveAspectRatio="xMidYMid slice"><g id="gA"></g></svg>
<svg id="wB" x="${FX}" y="${FY}" width="${FW}" height="${FH}" preserveAspectRatio="xMidYMid slice"><g id="gB"></g></svg>
</g></svg>
<svg id="ui" width="${W}" height="${H}"></svg></body></html>`;
const client = () => {
  const E = window.Plane, { FX, FY, FW, FH, FPS, LOOP0, LOOPD } = window.LAYOUT;
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const lerp = (a, b, u) => a + (b - a) * u;
  const L = window.TIMING, Wd = window.WORDS, B = window.BEATS;
  const DUR = L[L.length - 1].end + 3;
  const beatStart = b => b.line === 0 ? 0 : L[b.line].start - 0.15;
  const beatEnd = k => k + 1 < B.length ? beatStart(B[k + 1]) : L[L.length - 1].end + 3;
  const beatAt = t => { let k = 0; for (let i = 0; i < B.length; i++) if (t >= beatStart(B[i])) k = i; return k; };
  let chNow = 0; B.forEach(b => { if (b.ch !== undefined) chNow = b.ch; b.chapter = chNow; });
  // runway travel, wheel angle and fan angle, integrated once so every render is identical
  const N = Math.ceil(DUR * FPS) + 2, ROLL = new Float64Array(N), SPIN = new Float64Array(N);
  { let roll = 0, v = B[0].roll || 0, sp = 0, w = 0;
    for (let n = 0; n < N; n++) { const t = n / FPS, b = B[beatAt(t)];
      v = lerp(v, b.roll !== undefined ? b.roll : v, 1 - Math.exp(-1.5 / FPS)); roll += v / FPS; ROLL[n] = roll;
      w = lerp(w, b.spin || 0, 1 - Math.exp(-2 / FPS)); sp += w / FPS; SPIN[n] = sp; } }
  const at = (arr, t) => arr[Math.min(N - 1, Math.max(0, Math.round(t * FPS)))];
  const K = { A: E.KA, B: E.KB };
  // a value over a beat: a number, or [from, to] eased over the beat's spoken line
  const ramp = (v, b, since, k) => { if (v === undefined) return undefined; if (!Array.isArray(v)) return v; const d = Math.max(0.6, (L[b.line].end - L[b.line].start)); return lerp(v[0], v[1], ease(since / d)); };
  let FIT = null;
  const fitBox = () => { if (FIT) return FIT; const g = document.getElementById('gA'); g.innerHTML = E.viewA(0, {}); const q = g.getBBox(); g.innerHTML = '';
    const pad = 60, w = Math.max(q.width + 2 * pad, (q.height + 2 * pad) * FW / FH), h = w * FH / FW; return FIT = [q.x + q.width / 2 - w / 2, q.y + q.height / 2 - h / 2 - 0.12 * h, w, h]; };
  const camBox = (v, c) => { if (c.fit) return fitBox().slice(); const w = c.w, h = w * FH / FW; return [c.p[0] - w / 2, c.p[1] - h / 2, w, h]; };
  const T = (x, y, size, txt, { w = 600, fill = '#a7d4e4', anchor = 'start', ls = 0.06, op = 1, stroke = false } = {}) =>
    `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-weight="${w}" font-size="${size}" fill="${fill}" fill-opacity="${op}" letter-spacing="${(size * ls).toFixed(2)}"${stroke ? ` stroke="#1c4286" stroke-width="${size * 0.18}" stroke-linejoin="round" paint-order="stroke"` : ''}>${txt}</text>`;
  const chunks = []; let cur = [];
  Wd.forEach((w, i) => { cur.push(w); const end = /[.!?]$/.test(w.w) || (/[,:]$/.test(w.w) && cur.length >= 3) || i === Wd.length - 1 || Wd[i + 1].line !== w.line; if (cur.length === 4 || end) { chunks.push(cur); cur = []; } });
  // the state of one beat at time t
  const optsOf = (k, t) => {
    const b = B[k], since = t - beatStart(b), pb = B[Math.max(0, k - 1)], o = Object.assign({}, b.o || {});
    o.roll = at(ROLL, t); o.spin = at(SPIN, t); if (o.fanSpin) o.fanSpin = t * 9;
    // squeeze, heat and wear carry over from the beat before when a beat does not set them
    const carry = key => { for (let j = k; j >= 0; j--) if (B[j][key] !== undefined) { const v = j === k ? ramp(B[j][key], B[j], since) : (Array.isArray(B[j][key]) ? B[j][key][1] : B[j][key]); return v; } return 0; };
    o.squeeze = carry('squeeze'); o.wear = carry('wear');
    o.heat = b.view === 'B' ? (b.heat === undefined ? 0 : ramp(b.heat, b, since)) : 0;
    if (b.heat === undefined && pb.heat !== undefined && b.view === 'B') o.heat = Math.max(0, (Array.isArray(pb.heat) ? pb.heat[1] : pb.heat) * (1 - since / 1.2));
    if (b.melt !== undefined) o.melt = ramp(b.melt, b, since);
    if (b.tyreHot) o.tyreHot = sm(since / 2);
    // anti-skid: let go and grab again, a few times a second
    if (b.skid) { const ph = (since * 2.2) % 1; o.squeeze = ph < 0.35 ? 1 - sm(ph / 0.12) : sm((ph - 0.35) / 0.15); o.release = ph < 0.35; }
    if (o.hot) o.brake = 1;
    return o;
  };
  const render = (v, t, o, vb) => {
    const g = document.getElementById('g' + v), w = document.getElementById('w' + v);
    w.setAttribute('viewBox', vb.map(x => x.toFixed(3)).join(' '));
    const hs = 7 * vb[2] / FW, hp = document.getElementById('hatch' + v); hp.setAttribute('width', hs); hp.setAttribute('height', hs); hp.firstElementChild.setAttribute('y2', hs);
    g.innerHTML = (v === 'A' ? E.viewA(t, o) : E.viewB(t, o)).replace(/url\(#hatch\)/g, `url(#hatch${v})`);
  };
  const cta = (x, y, k, press = 0) => {
    const thumb = `<path transform="translate(${x + 26} ${y + 14}) scale(1.05)" d="M4 18h8v20H4z M14 18l8-13c4 0 6 3 5 7l-2 6h11c3 0 5 3 4 6l-4 11c-1 2-3 3-5 3H14z" fill="${press > 0.5 ? '#f3a257' : 'none'}" stroke="#f5ecc2" stroke-width="3" stroke-linejoin="round"/>`;
    const sub = press > 0.5 ? 'SUBSCRIBED' : 'SUBSCRIBE', sx = x + 230, sw = 330;
    return `<g transform="translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})">` +
      `<rect x="${x}" y="${y}" width="200" height="72" rx="36" fill="#1c4286" stroke="#f5ecc2" stroke-width="3"/>${thumb}` + T(x + 86, y + 50, 40, 'LIKE', { w: 800, fill: '#f5ecc2' }) +
      `<rect x="${sx}" y="${y}" width="${sw}" height="72" rx="36" fill="${press > 0.5 ? '#1c4286' : '#f3a257'}" stroke="#f3a257" stroke-width="3"/>` + T(sx + sw / 2, y + 50, 40, sub, { w: 800, fill: press > 0.5 ? '#f3a257' : '#1c4286', anchor: 'middle', ls: 0.04 }) + `</g>`;
  };
  window.frame = t => {
    const k = beatAt(t), b = B[k], pb = B[Math.max(0, k - 1)], since = t - beatStart(b);
    const out = k > 0 && since < 0.35 ? 1 - sm(since / 0.35) : 0;
    const switching = k > 0 && pb.view !== b.view, x = switching ? sm(since / 0.7) : 1;
    const u = ease(since / (b.camT || 1.2));
    const pushed = (q, z) => [q[0] + q[2] * (1 - z) / 2, q[1] + q[3] * (1 - z) / 2, q[2] * z, q[3] * z];
    const vbNow = camBox(b.view, b.cam), vbPrev = k > 0 ? pushed(camBox(pb.view, pb.cam), 0.95) : vbNow;
    let vb = switching || k === 0 ? vbNow : vbPrev.map((q, i) => lerp(q, vbNow[i], u));
    // a slow push-in on every held shot, so nothing sits dead still
    vb = pushed(vb, 1 - 0.05 * sm(since / Math.max(0.5, beatEnd(k) - beatStart(b))));
    const o = optsOf(k, t);
    render(b.view, t, o, vb);
    document.getElementById('w' + b.view).setAttribute('opacity', x.toFixed(3));
    const other = b.view === 'A' ? 'B' : 'A';
    if (switching && x < 1) { render(other, t, optsOf(k - 1, t), vbPrev); document.getElementById('w' + other).setAttribute('opacity', (1 - x).toFixed(3)); }
    else { document.getElementById('w' + other).setAttribute('opacity', '0'); document.getElementById('g' + other).innerHTML = ''; }
    const scr = (v, lb, box) => { const q = lb.proj ? lb.at : K[v].P(lb.at); return [FX + (q[0] - box[0]) / box[2] * FW, FY + (q[1] - box[1]) / box[3] * FH]; };
    let ui = `<rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="none" stroke="#a7d4e4" stroke-opacity="0.45" stroke-width="2"/>`;
    for (const [px, py, dx, dy] of [[FX, FY, 1, 1], [FX + FW, FY, -1, 1], [FX, FY + FH, 1, -1], [FX + FW, FY + FH, -1, -1]]) ui += `<path d="M${px} ${py + dy * 34}V${py}H${px + dx * 34}" fill="none" stroke="#f5ecc2" stroke-width="5"/>`;
    ui += T(FX + 4, 205, 28, 'HOW SH*T WORKS', { ls: 0.16 }) + T(FX + FW, 205, 28, 'PLANE SERIES  /  BOEING 737-800', { anchor: 'end', ls: 0.12, fill: '#f3a257', w: 800 });
    const ch = b.chapter, title = ch === 0 ? 'PLANE BRAKES' : `${String(ch).padStart(2, '0')}  ${window.CH[ch]}`;
    ui += T(FX, 290, 54, title, { w: 800, fill: '#f5ecc2', ls: 0.03 });
    if (b.stamp) { const a = Math.min(1, since / 0.25), tw = title.length * 25.5 + 36; ui += T(FX + tw, 290, 54, b.stamp, { w: 800, fill: '#f3a257', ls: 0.05, op: a }); }
    else if (pb.stamp && k > 0 && since < 0.25 && pb.chapter === b.chapter) { const tw = title.length * 25.5 + 36; ui += T(FX + tw, 290, 54, pb.stamp, { w: 800, fill: '#f3a257', ls: 0.05, op: 1 - since / 0.25 }); }
    // big title over the opening shot
    if (k <= 2) { const a = k < 2 ? sm((t - 0.3) / 0.6) : 1 - sm(since / 0.6);
      if (a > 0.01) ui += `<g opacity="${a.toFixed(3)}">` + T(FX + 40, FY + 150, 130, 'HOW PLANE', { w: 800, fill: '#f5ecc2', ls: 0.02, stroke: true }) + T(FX + 40, FY + 275, 130, 'BRAKES WORK', { w: 800, fill: '#f3a257', ls: 0.02, stroke: true }) + T(FX + 44, FY + 330, 32, 'AND HOW THEY BREAK', { w: 600, ls: 0.1, stroke: true }) + `</g>`; }
    // readouts at the bottom of the frame
    { const ro = b.view === 'B' && k > 1 ? o : pb.view === 'B' && out > 0 ? optsOf(k - 1, t) : null, rop = b.view === 'B' ? 0.9 : 0.9 * out;
      if (ro) { const st = ro.release ? 'RELEASED' : ro.squeeze > 0.5 ? 'BRAKES ON' : 'BRAKES OFF';
      ui += T(FX + 24, FY + FH - 22, 26, `HALF SECTION THROUGH THE AXLE   /   ${st}${ro.wear > 0.02 ? `   /   WEAR ${Math.round(ro.wear * 100)}%` : ''}`, { ls: 0.1, op: rop, stroke: true }); } }
    if (out > 0 && pb.skid && !b.skid) ui += `<g opacity="${out.toFixed(3)}"><g transform="translate(${FX + FW - 330} ${FY + 40})"><rect width="290" height="70" rx="8" fill="#f3a257" stroke="#f3a257" stroke-width="3"/>` + T(145, 50, 44, 'GRAB', { w: 800, fill: '#1c4286', anchor: 'middle' }) + `</g></g>`;
    if (out > 0 && pb.panel === 'temp' && b.panel !== 'temp') ui += `<g opacity="${out.toFixed(3)}">` + T(FX + FW - 40, FY + 120, 120, '1,400°C', { w: 800, fill: '#f3a257', anchor: 'end', stroke: true }) + T(FX + FW - 44, FY + 170, 30, 'ABORTED TAKEOFF, FULL WEIGHT', { anchor: 'end', ls: 0.1, stroke: true }) + `</g>`;
    if (b.skid) { const on = !o.release; ui += `<g transform="translate(${FX + FW - 330} ${FY + 40})"><rect width="290" height="70" rx="8" fill="${on ? '#f3a257' : '#1c4286'}" stroke="#f3a257" stroke-width="3"/>` + T(145, 50, 44, on ? 'GRAB' : 'LET GO', { w: 800, fill: on ? '#1c4286' : '#f3a257', anchor: 'middle' }) + `</g>`; }
    if (b.panel === 'temp') { const v = sm(since / 0.4), n = Math.round(lerp(300, 1400, ease(since / Math.max(1, L[b.line].end - L[b.line].start)))) ;
      ui += `<g opacity="${v.toFixed(3)}">` + T(FX + FW - 40, FY + 120, 120, `${n.toLocaleString('en-US')}°C`, { w: 800, fill: '#f3a257', anchor: 'end', stroke: true }) + T(FX + FW - 44, FY + 170, 30, 'ABORTED TAKEOFF, FULL WEIGHT', { anchor: 'end', ls: 0.1, stroke: true }) + `</g>`; }
    // callouts; the beat before fades its own out instead of cutting
    const callouts = (bb, box, fade) => { let s = ''; (bb.labels || []).forEach((lb, i) => { const a = fade !== undefined ? fade : Math.min(1, Math.max(0, (since - 0.45 - i * 0.6) / 0.35)) * (switching ? x : 1); if (a <= 0) return;
      let ui = '';
      const [px, py] = scr(bb.view, lb, box); const wTxt = Math.max(lb.text.length * 25 + 10, lb.sub ? lb.sub.length * 15.5 : 0);
      const tx = Math.min(FX + FW - 30 - wTxt, Math.max(FX + 30, px + lb.dx)), ty = Math.min(FY + FH - 110, Math.max(FY + 70, py + lb.dy));
      ui += `<g opacity="${a.toFixed(3)}"><circle cx="${px}" cy="${py}" r="6" fill="#f5ecc2"/><circle cx="${px}" cy="${py}" r="13" fill="none" stroke="#f5ecc2" stroke-width="2.5"/>`;
      const ex = px < tx ? tx : px > tx + wTxt ? tx + wTxt : px;
      ui += `<polyline points="${px},${py} ${px},${ty + 12} ${ex},${ty + 12}" fill="none" stroke="#f5ecc2" stroke-width="2.5"/><line x1="${tx}" y1="${ty + 12}" x2="${tx + wTxt}" y2="${ty + 12}" stroke="#f5ecc2" stroke-width="2.5"/>`;
      ui += T(tx, ty, 48, lb.text, { w: 800, fill: '#f5ecc2', ls: 0.03, stroke: true }) + (lb.sub ? T(tx, ty + 48, 28, lb.sub, { w: 600, ls: 0.08, stroke: true }) : '') + `</g>`; s += ui; }); return s; };
    ui += callouts(b, vb);
    if (out > 0) ui += callouts(pb, switching ? vbPrev : vb, out);
    if (b.tease) { const a = sm(since / 0.5) * (1 - sm((t - L[L.length - 1].end - 0.3) / 0.6)); ui += `<g opacity="${a.toFixed(3)}">` + T(540, FY + 150, 96, 'THE WHOLE PLANE', { w: 800, fill: '#f5ecc2', anchor: 'middle', stroke: true }) + T(540, FY + 230, 56, 'FULL VIDEO COMING SOON', { w: 800, fill: '#f3a257', anchor: 'middle', ls: 0.06, stroke: true }) + `</g>`; }
    if (b.cta) { const a = sm((since - 0.35) / 0.5) * (1 - sm((t - L[L.length - 1].end - 0.3) / 0.6)); ui += `<g opacity="${a.toFixed(3)}">` + cta(540 - 280, FY + FH - 130, 1, since > 2.2 ? 1 : 0) + `</g>`; }
    // caption
    let ci = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i][0].start - 0.08) ci = i;
    if (ci >= 0) { const chk = chunks[ci], last = chk[chk.length - 1]; const nextStart = ci + 1 < chunks.length ? chunks[ci + 1][0].start - 0.08 : 1e9;
      if (t < Math.min(nextStart, last.end + 0.7)) {
        let on = -1; chk.forEach((w, j) => { if (t >= w.start - 0.03) on = j; }); if (on >= 0 && t > chk[on].end + 0.25) on = -1;
        const spans = chk.map((w, j) => `<tspan fill="${j === on ? '#f3a257' : '#f5ecc2'}">${w.w.replace(/&/g, '&amp;')}</tspan>`).join(' ');
        ui += `<text x="540" y="${FY + FH + 120}" text-anchor="middle" font-weight="800" font-size="64" stroke="#1c4286" stroke-width="12" stroke-linejoin="round" paint-order="stroke">${spans}</text>`; } }
    // loop: fade the copy of frame 0 in over everything; it is fully opaque by the second-to-last frame
    { const lp = document.getElementById('loop'), e = L[L.length - 1].end + LOOP0;
      if (lp) lp.style.opacity = t <= e ? '0' : Math.min(1, (t - e) / (LOOPD - 2 / FPS)).toFixed(3); }
    document.getElementById('ui').innerHTML = ui;
  };
};
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(page, { waitUntil: 'networkidle' });
  await pg.addScriptTag({ path: path.join(here, 'plane.js') }); await pg.addScriptTag({ path: path.join(here, 'story.js') });
  await pg.evaluate(([L, Wd, Y]) => { window.TIMING = L; window.WORDS = Wd; window.LAYOUT = Y; }, [timing, words, { FX, FY, FW, FH, FPS, LOOP0, LOOPD }]);
  await pg.evaluate(`(${client.toString()})()`); await pg.evaluate(() => document.fonts.ready);
  // a lossless copy of frame 0 on top of the page, for the loop at the end
  await pg.evaluate(() => window.frame(0)); const first = await pg.screenshot({ type: 'png' });
  await pg.evaluate(async src => { const im = document.createElement('img'); im.id = 'loop'; im.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0'; im.src = src; document.body.appendChild(im); await im.decode(); }, 'data:image/png;base64,' + first.toString('base64'));
  const stills = arg('--stills');
  if (stills) { const sd = path.join(here, arg('--stilldir') || 'stills'); fs.mkdirSync(sd, { recursive: true });
    for (const t of stills.split(',').map(Number)) { await pg.evaluate(t => window.frame(t), t); const f = path.join(sd, `t${t.toFixed(2)}.png`); await pg.screenshot({ path: f }); console.log(f); }
    await b.close(); return; }
  const out = arg('--out') || path.join(here, 'plane-brakes.mp4');
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', path.join(A, 'narration.wav'),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-af', 'apad', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(DUR * FPS), t0 = Date.now();
  for (let i = 0; i < n; i++) { await pg.evaluate(t => window.frame(t), i / FPS);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 300 === 0) console.log(`frame ${i}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('wrote', out, 'duration', DUR.toFixed(1));
})();
