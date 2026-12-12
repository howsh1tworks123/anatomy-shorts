// Renders the long-form video: node render.js [--stills t1,t2,...] [--from s --to s] [--out file]
// Frames come from a page in headless Chromium; ffmpeg joins them with the narration.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), { chromium } = require('playwright');
const here = __dirname, A = process.env.AUDIO_DIR || path.join(here, 'audio');
const timing = JSON.parse(fs.readFileSync(path.join(A, 'timing.json'))), words = JSON.parse(fs.readFileSync(path.join(A, 'words.json')));
const args = process.argv.slice(2), arg = k => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const FPS = 30, TAIL = 3, DUR = timing[timing.length - 1].end + TAIL;
// --vertical: 1080x1920 for TikTok/Shorts cuts; --cut: no crossfade into the first beat of a clip
const V = args.includes('--vertical'), CUT = args.includes('--cut');
const W = V ? 1080 : 1920, H = V ? 1920 : 1080, FX = 40, FY = V ? 330 : 128, FW = V ? 1000 : 1840, FH = V ? 1110 : 808;
const FROM = +(arg('--from') || 0);
const defs = id => `<pattern id="${id}" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#f5ecc2" stroke-opacity="0.26" stroke-width="0.3" vector-effect="non-scaling-stroke"/></pattern>`;
const page = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;800&display=block" rel="stylesheet">
<style>html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#1c4286}svg{display:block;position:absolute;left:0;top:0}text{font-family:'Barlow Condensed'}</style></head>
<body><svg id="draw" width="${W}" height="${H}"><defs>
<clipPath id="area"><rect x="${FX}" y="${FY}" width="${FW}" height="${FH}"/></clipPath>
${defs('hatchA')}${defs('hatchB')}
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
  const E = window.Engine, deg = Math.PI / 180, { FX, FY, FW, FH, FPS, V, T0 } = window.LAYOUT;
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const lerp = (a, b, u) => a + (b - a) * u;
  const L = window.TIMING, Wd = window.WORDS, B = window.BEATS;
  const DUR = L[L.length - 1].end + 3;
  const beatStart = b => b.line === 0 ? 0 : L[b.line].start - 0.15;
  const beatAt = t => { let k = 0; for (let i = 0; i < B.length; i++) if (t >= beatStart(B[i])) k = i; return k; };
  // chapter of every beat
  let chNow = 0; B.forEach(b => { if (b.ch !== undefined) chNow = b.ch; b.chapter = chNow; });
  // crank angle for every frame, integrated once so it is the same on every render
  const N = Math.ceil(DUR * FPS) + 2, TH = new Float64Array(N); let th = 0, rate = 0, seek = null;
  for (let n = 0; n < N; n++) {
    const t = n / FPS, k = beatAt(t), b = B[k];
    if (b.crank.seek !== undefined) {
      if (!seek || seek.k !== k) { const t0 = beatStart(b), t1 = k + 1 < B.length ? beatStart(B[k + 1]) - 0.25 : DUR; let T = th + ((((b.crank.seek - th) % 720) + 720) % 720); seek = { k, t0, t1: Math.max(t0 + 0.4, t1), a: th, T }; }
      th = lerp(seek.a, seek.T, ease((t - seek.t0) / (seek.t1 - seek.t0))); rate = 0;
    } else { seek = null; rate = lerp(rate, b.crank.spin, 1 - Math.exp(-3 / FPS)); th += rate / FPS; }
    TH[n] = th;
  }
  window.thetaAt = t => TH[Math.min(N - 1, Math.max(0, Math.round(t * FPS)))];
  const K = { A: E.KA, B: E.KB };
  let FROM_VB = null;
  const fromBox = b => { if (FROM_VB) return FROM_VB; const g = document.getElementById('gA'); g.innerHTML = E.viewA(0, { car: 1, camry: 1 }); const q = g.getBBox(); g.innerHTML = '';
    const pad = V ? 110 : 40, w = Math.max(q.width + 2 * pad, (q.height + 2 * pad) * FW / FH), h = w * FH / FW; return FROM_VB = [q.x + q.width / 2 - w / 2, q.y + q.height / 2 - h / 2 + 10, w, h]; };
  const camBox = (v, c) => { if (c.fit) return fromBox().slice(); const p = c.p || K[v].P(c.c); const w = !V ? c.w : v === 'B' ? Math.min(c.w, 700) : c.w > 3000 ? c.w : Math.min(c.w, 950), h = w * FH / FW; return [p[0] - w / 2, p[1] - h / 2 + (c.dy || 0), w, h]; };
  const T = (x, y, size, txt, { w = 600, fill = '#a7d4e4', anchor = 'start', ls = 0.06, op = 1, stroke = false } = {}) =>
    `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-weight="${w}" font-size="${size}" fill="${fill}" fill-opacity="${op}" letter-spacing="${(size * ls).toFixed(2)}"${stroke ? ` stroke="#1c4286" stroke-width="${size * 0.18}" stroke-linejoin="round" paint-order="stroke"` : ''}>${txt}</text>`;
  // caption chunks: up to 6 words, never across a sentence end
  const chunks = []; let cur = [];
  Wd.forEach((w, i) => { cur.push(w); const end = /[.!?]$/.test(w.w) || (/[,:]$/.test(w.w) && cur.length >= 3) || i === Wd.length - 1 || Wd[i + 1].line !== w.line; if (cur.length === (V ? 4 : 6) || end) { chunks.push(cur); cur = []; } });
  const wordsOf = line => Wd.filter(w => w.line === line);
  // named anchors that move with the engine
  const anchor = (v, at, th) => {
    if (typeof at !== 'string') return at;
    const M = E.M, a = i => E.crankAng(th, i), crown = i => E.pistonZ(a(i)) + M.ch;
    const vax = s => { const k = s === 'in' ? 1 : -1; return [60, k * (17 + 0.371 * 40), 236 + 0.928 * 40]; };
    return {
      piston1: [M.cx[0], -42, crown(0) - 22], piston2: [M.cx[1], -42, crown(1) - 22],
      rod1: [M.cx[0] - 10, M.r * Math.sin(a(0) * deg) * 0.5, (E.pistonZ(a(0)) + M.r * Math.cos(a(0) * deg)) / 2],
      pistonB: [60, -42, crown(0) - 20], inValve: vax('in'), exValve: vax('ex'),
      inCam: [60, 17 + 0.371 * 86, 236 + 0.928 * 86 + 14], exSpring: [60, -(17 + 0.371 * 52), 236 + 0.928 * 52],
    }[at];
  };
  const optsOf = (b, th) => {
    const o = Object.assign({}, b.lit || {});
    if (b.coolant) o.coolant = 1; if (b.oil) o.oil = 1; if (b.knock) o.knock = b.knock;
    if (b.snap !== undefined) o.camPh = b.snap;
    if (b.wires) o.wires = 1; if (b.fuel) o.fuel = 1; if (b.camry) o.camry = 1;
    return o;
  };
  const render = (v, th, o, vb) => {
    const g = document.getElementById('g' + v), w = document.getElementById('w' + v);
    w.setAttribute('viewBox', vb.map(x => x.toFixed(3)).join(' '));
    const hs = 7 * vb[2] / FW, hp = document.getElementById('hatch' + v); hp.setAttribute('width', hs); hp.setAttribute('height', hs); hp.firstElementChild.setAttribute('y2', hs);
    g.innerHTML = (v === 'A' ? E.viewA(th, o) : E.viewB(th, o)).replace(/url\(#hatch\)/g, `url(#hatch${v})`).replace(/id="clipB"/g, `id="clipB${v}"`).replace(/url\(#clipB\)/g, `url(#clipB${v})`);
  };
  // like and subscribe buttons
  const cta = (x, y, k, press = 0) => {
    const thumb = `<path transform="translate(${x + 26} ${y + 14}) scale(1.05)" d="M4 18h8v20H4z M14 18l8-13c4 0 6 3 5 7l-2 6h11c3 0 5 3 4 6l-4 11c-1 2-3 3-5 3H14z" fill="${press > 0.5 ? '#f3a257' : 'none'}" stroke="#f5ecc2" stroke-width="3" stroke-linejoin="round"/>`;
    const sub = press > 0.5 ? 'SUBSCRIBED' : 'SUBSCRIBE', sx = x + 230, sw = 330;
    return `<g transform="translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})">` +
      `<rect x="${x}" y="${y}" width="200" height="72" rx="36" fill="#1c4286" stroke="#f5ecc2" stroke-width="3"/>${thumb}` + T(x + 86, y + 50, 40, 'LIKE', { w: 800, fill: '#f5ecc2' }) +
      `<rect x="${sx}" y="${y}" width="${sw}" height="72" rx="36" fill="${press > 0.5 ? '#1c4286' : '#f3a257'}" stroke="#f3a257" stroke-width="3"/>` + T(sx + sw / 2, y + 50, 40, sub, { w: 800, fill: press > 0.5 ? '#f3a257' : '#1c4286', anchor: 'middle', ls: 0.04 }) + `</g>`;
  };
  const STROKE_NAME = { POWER: 'BANG', EXHAUST: 'BLOW', INTAKE: 'SUCK', COMPRESSION: 'SQUEEZE' };
  window.frame = t => {
    const k = beatAt(t), b = B[k], pb = B[Math.max(0, k - 1)], since = t - beatStart(b);
    const th = window.thetaAt(t);
    const cut = T0 !== undefined && k > 0 && beatStart(b) < T0 + 0.01;
    const switching = !cut && k > 0 && pb.view !== b.view, x = switching ? sm(since / 0.7) : 1;
    const u = cut ? 1 : ease(since / (b.camT || 1.0));
    const vbNow = camBox(b.view, b.cam), vbPrev = switching ? camBox(pb.view, pb.cam) : camBox(b.view, pb.cam);
    let vb = switching || k === 0 ? vbNow : vbPrev.map((q, i) => lerp(q, vbNow[i], u));
    // opening: start on the whole car and zoom in to the engine (width eases geometrically so the zoom feels even)
    if (k === 0 && b.from) { const f = fromBox(b), z = ease((t - b.zoom[0]) / b.zoom[1]), w = f[2] * Math.pow(vbNow[2] / f[2], z), h = w * FH / FW;
      const cx = lerp(f[0] + f[2] / 2, vbNow[0] + vbNow[2] / 2, (f[2] - w) / (f[2] - vbNow[2])), cy = lerp(f[1] + f[3] / 2, vbNow[1] + vbNow[3] / 2, (f[2] - w) / (f[2] - vbNow[2]));
      vb = [cx - w / 2, cy - h / 2, w, h]; }
    else if (k === 0) { const z = 1 - 0.07 * sm(t / 4); vb[0] += vb[2] * (1 - z) / 2; vb[1] += vb[3] * (1 - z) / 2; vb[2] *= z; vb[3] *= z; }
    const o = optsOf(b, th); { const c0 = pb.carFade ? 0 : pb.car || 0, c1 = b.car || 0; let cv = cut || k === 0 ? c1 : lerp(c0, c1, sm(since / (c1 > c0 ? 1.6 : 0.9))); if (b.carFade) cv *= 1 - sm((since - b.carFade[0]) / b.carFade[1]); if (cv > 0.01) { o.car = cv; if (b.camry || (!b.car && pb.camry)) o.camry = 1; } if (o.wires) o.wires = Math.min(1, since / 0.6); }
    // the snapped belt: the cams stop, the piston rises into the open valve
    render(b.view, th, o, vb);
    document.getElementById('w' + b.view).setAttribute('opacity', x.toFixed(3));
    const other = b.view === 'A' ? 'B' : 'A';
    if (switching && x < 1) { render(other, th, optsOf(pb, th), vbPrev); document.getElementById('w' + other).setAttribute('opacity', (1 - x).toFixed(3)); }
    else { document.getElementById('w' + other).setAttribute('opacity', '0'); document.getElementById('g' + other).innerHTML = ''; }
    const scr = (v, at, box) => { const q = K[v].P(anchor(v, at, th)); return [FX + (q[0] - box[0]) / box[2] * FW, FY + (q[1] - box[1]) / box[3] * FH]; };
    let ui = '';
    // frame and header
    ui += `<rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="none" stroke="#a7d4e4" stroke-opacity="0.45" stroke-width="2"/>`;
    for (const [px, py, dx, dy] of [[FX, FY, 1, 1], [FX + FW, FY, -1, 1], [FX, FY + FH, 1, -1], [FX + FW, FY + FH, -1, -1]]) ui += `<path d="M${px} ${py + dy * 34}V${py}H${px + dx * 34}" fill="none" stroke="#f5ecc2" stroke-width="5"/>`;
    if (V) ui += T(FX + 4, 205, 28, 'HOW SH*T WORKS', { ls: 0.16 }) + T(FX + FW, 205, 28, 'FULL VIDEO ON YOUTUBE', { anchor: 'end', ls: 0.12, fill: '#f3a257', w: 800 });
    else ui += T(FX + 4, 50, 26, 'HOW SH*T WORKS', { ls: 0.16 }) + T(FX + FW, 50, 26, 'FIG. 004  /  FOUR-STROKE GASOLINE ENGINE', { anchor: 'end', ls: 0.14 });
    const ch = b.chapter;
    const title = ch === 0 ? 'CAR ENGINE' : `${String(ch).padStart(2, '0')}  ${window.CH[ch]}`;
    const ty0 = V ? 290 : 108;
    ui += T(FX, ty0, 54, title, { w: 800, fill: '#f5ecc2', ls: 0.03 });
    if (b.stamp) { const a = Math.min(1, since / 0.25); const tw = title.length * 25.5 + 36; ui += T(FX + tw, ty0, 54, b.stamp, { w: 800, fill: '#f3a257', ls: 0.05, op: a }); }
    // big title over the opening shot
    if (k <= 1) { const t1 = b.from || pb.from ? 4.1 : 0, hold = pb.from ? 2.6 : 0; const a = k === 0 ? Math.max(0, Math.min(1, (t - t1) / 0.6)) : Math.max(0, 1 - (since - hold) / 0.6);
      if (V) ui += `<g opacity="${a.toFixed(3)}">` + T(FX + 40, FY + FH - 215, 130, 'HOW A CAR', { w: 800, fill: '#f5ecc2', ls: 0.02, stroke: true }) + T(FX + 40, FY + FH - 90, 130, 'ENGINE WORKS', { w: 800, fill: '#f5ecc2', ls: 0.02, stroke: true }) + T(FX + 44, FY + FH - 36, 32, 'FOUR STROKES, FOUR CYLINDERS, ONE CRANKSHAFT', { w: 600, ls: 0.1, stroke: true }) + `</g>`;
      else ui += `<g opacity="${a.toFixed(3)}">` + T(FX + 50, FY + FH - 120, 120, 'HOW A CAR ENGINE WORKS', { w: 800, fill: '#f5ecc2', ls: 0.02, stroke: true }) + T(FX + 54, FY + FH - 60, 40, 'FOUR STROKES, FOUR CYLINDERS, ONE CRANKSHAFT', { w: 600, ls: 0.1, stroke: true }) + `</g>`; }
    // which car this is, while the whole car is in shot
    if (k === 0 && b.carFade) { const a = Math.min(1, t / 0.5) * (1 - sm((t - b.carFade[0] + 0.6) / 0.8));
      if (a > 0.01) ui += `<g opacity="${a.toFixed(3)}">` + T(FX + 40, FY + FH - (V ? 104 : 96), V ? 54 : 48, 'TOYOTA CAMRY, 1997-2001', { w: 800, fill: '#f5ecc2', ls: 0.03, stroke: true }) + T(FX + 42, FY + FH - (V ? 58 : 54), V ? 28 : 28, 'INLINE-FOUR ENGINE, MOUNTED SIDEWAYS UP FRONT', { ls: 0.08, stroke: true }) + `</g>`; }
    // readout, bottom right of the frame
    const ph = E.phase(th, 0);
    if (V) { if (k > 1) ui += T(FX + 24, FY + FH - 22, 26, `CYL 1: ${STROKE_NAME[E.strokeOf(ph)]}   /   CRANK ${String(Math.round(((th % 360) + 360) % 360)).padStart(3, '0')}°   /   SLOW MOTION`, { ls: 0.1, op: 0.9, stroke: true }); }
    else ui += T(FX + FW - 24, FY + FH - 22, 28, `CYLINDER 1: ${STROKE_NAME[E.strokeOf(ph)]}   /   CRANK ${String(Math.round(((th % 360) + 360) % 360)).padStart(3, '0')}°   /   SLOW MOTION`, { anchor: 'end', ls: 0.1, op: 0.9, stroke: true });
    // the cycle dial
    const dialOn = b.dial ? Math.min(1, since / 0.4) * (switching ? x : 1) : (pb.dial && since < 0.4 ? 1 - since / 0.4 : 0);
    if (dialOn > 0) {
      const cx = 1690, cy = 440, r = 128;
      ui += `<g opacity="${dialOn.toFixed(3)}"${V ? ` transform="translate(${FX + FW - 158} ${FY + 160}) scale(0.8) translate(${-cx} ${-cy})"` : ''}><circle cx="${cx}" cy="${cy}" r="${r + 26}" fill="#1c4286" stroke="#a7d4e4" stroke-opacity="0.5" stroke-width="2"/>`;
      const Q = [['SUCK', 360], ['SQUEEZE', 540], ['BANG', 0], ['BLOW', 180]];
      const angOf = p => (((p - 360) % 720 + 720) % 720) / 720 * 2 * Math.PI - Math.PI / 2;
      const stepWords = b.steps ? wordsOf(b.line) : [];
      Q.forEach(([name, p0], i) => {
        const a0 = angOf(p0), a1 = a0 + Math.PI / 2, on = E.strokeOf(ph) === ['INTAKE', 'COMPRESSION', 'POWER', 'EXHAUST'][i];
        const arc = (rr) => `M${cx + rr * Math.cos(a0 + 0.04)} ${cy + rr * Math.sin(a0 + 0.04)}A${rr} ${rr} 0 0 1 ${cx + rr * Math.cos(a1 - 0.04)} ${cy + rr * Math.sin(a1 - 0.04)}`;
        ui += `<path d="${arc(r)}" fill="none" stroke="${on ? '#f3a257' : '#a7d4e4'}" stroke-opacity="${on ? 1 : 0.5}" stroke-width="${on ? 16 : 10}"/>`;
        const am = (a0 + a1) / 2, lx = cx + (r - 52) * Math.cos(am), ly = cy + (r - 52) * Math.sin(am) + 10;
        let pop = 0; if (b.steps) { const w = stepWords[i]; if (w && t >= w.start - 0.05) pop = Math.max(0, 1 - (t - w.start) / 0.5); }
        ui += T(lx, ly, 30 + 10 * pop, name, { w: 800, fill: on || pop > 0 ? '#f3a257' : '#f5ecc2', anchor: 'middle', ls: 0.04 });
      });
      const an = angOf(ph);
      ui += `<line x1="${cx}" y1="${cy}" x2="${cx + (r + 18) * Math.cos(an)}" y2="${cy + (r + 18) * Math.sin(an)}" stroke="#f5ecc2" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="8" fill="#f5ecc2"/>`;
      ui += T(cx, cy + r + 66, 26, 'ONE CYCLE = TWO CRANK TURNS', { anchor: 'middle', ls: 0.1 }) + `</g>`;
    }
    // firing order strip
    if (b.firing) { const a = Math.min(1, since / 0.4), ord = [0, 2, 3, 1]; const x0 = FX + 40, y0 = FY + FH - 120;
      ui += `<g opacity="${a}">` + T(x0, y0 - 16, 28, 'FIRING ORDER', { ls: 0.12 });
      ord.forEach((ci, j) => { const on = E.phase(th, ci) < 180; ui += `<rect x="${x0 + j * 86}" y="${y0}" width="70" height="70" rx="6" fill="${on ? '#f3a257' : '#1c4286'}" stroke="${on ? '#f3a257' : '#a7d4e4'}" stroke-width="3"/>` + T(x0 + j * 86 + 35, y0 + 52, 46, String(ci + 1), { w: 800, anchor: 'middle', fill: on ? '#1c4286' : '#f5ecc2' }); });
      ui += `</g>`; }
    // like/subscribe pop-up after the four strokes chapter, top right of the frame
    { const t0 = L[38].start - 0.3, d = t - t0; if (d > 0 && d < 5) { const a = sm(d / 0.4) * (1 - sm((d - 4.4) / 0.6)); const xs = FX + FW - 600 + 80 * (1 - sm(d / 0.4));
      ui += `<g opacity="${a.toFixed(3)}">` + cta(xs, FY + 30, 1, d > 2.2 ? 1 : 0) + `</g>`; } }
    if (b.cta && t < L[L.length - 1].end + 0.3) { const a = sm(since / 0.5); ui += `<g opacity="${a.toFixed(3)}">` + cta(960 - 280, FY + FH - 130, 1, since > 2.6 ? 1 : 0) + `</g>`; }
    // panels
    if (b.panel) ui += panel(b, t, since);
    else if (pb.panel && since < 0.4 && !cut) ui += `<g opacity="${(1 - sm(since / 0.4)).toFixed(3)}">` + panel(pb, t, 1) + `</g>`; // panels fade out, never pop
    // collision flash for the snapped belt
    if (b.snap !== undefined) { const crown = E.pistonZ(E.crankAng(th, 0)) + E.M.ch; if (crown > 216) { const p = scr('B', [60, 26, 222], vb); const a = Math.min(1, (crown - 216) / 3); ui += `<circle cx="${p[0]}" cy="${p[1]}" r="${30 + 30 * a}" fill="url(#flameG)" opacity="${a}"/>` + T(p[0] - 30, p[1] + 90, 44, 'CLANG', { w: 800, fill: '#f3a257', anchor: 'end', stroke: true, op: a }); } }
    if (b.leak) { const a = Math.min(1, since / 0.6); ui += T(FX + FW - 40, FY + 80, 44, 'COOLANT IN THE CYLINDER = WHITE SMOKE', { w: 800, anchor: 'end', fill: '#f5ecc2', op: a, stroke: true }); }
    // callouts
    const rightLimit = V ? (dialOn > 0 ? FX + FW - 300 : 960) : dialOn > 0 ? 1530 : b.panel ? 1250 : FX + FW - 30;
    (b.labels || []).forEach((lb, i) => { const a = Math.min(1, Math.max(0, (since - 0.45 - i * 0.6) / 0.35)) * (switching ? x : 1); if (a <= 0) return;
      const [px, py] = scr(b.view, lb.at, vb); const wTxt = Math.max(lb.text.length * 25 + 10, lb.sub ? lb.sub.length * 15.5 : 0);
      const tx = Math.min(rightLimit - wTxt, Math.max(FX + 30, px + lb.dx)), ty = Math.min(FY + FH - 70, Math.max(FY + 70, py + lb.dy));
      ui += `<g opacity="${a.toFixed(3)}"><circle cx="${px}" cy="${py}" r="6" fill="#f5ecc2"/><circle cx="${px}" cy="${py}" r="13" fill="none" stroke="#f5ecc2" stroke-width="2.5"/>`;
      const ex = px < tx ? tx : tx + wTxt;
      ui += `<polyline points="${px},${py} ${px},${ty + 12} ${ex},${ty + 12}" fill="none" stroke="#f5ecc2" stroke-width="2.5"/><line x1="${tx}" y1="${ty + 12}" x2="${tx + wTxt}" y2="${ty + 12}" stroke="#f5ecc2" stroke-width="2.5"/>`;
      ui += T(tx, ty, 48, lb.text, { w: 800, fill: '#f5ecc2', ls: 0.03, stroke: true }) + (lb.sub ? T(tx, ty + 48, 28, lb.sub, { w: 600, ls: 0.08, stroke: true }) : '') + `</g>`; });
    // caption
    let ci = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i][0].start - 0.08) ci = i;
    if (ci >= 0 && T0 !== undefined && chunks[ci][0].start < T0 - 0.05) ci = -1; // a clip never opens on the line before it
    if (ci >= 0) { const chk = chunks[ci], last = chk[chk.length - 1]; const nextStart = ci + 1 < chunks.length ? chunks[ci + 1][0].start - 0.08 : 1e9;
      if (t < Math.min(nextStart, last.end + 0.7)) {
        let on = -1; chk.forEach((w, j) => { if (t >= w.start - 0.03) on = j; }); if (on >= 0 && t > chk[on].end + 0.25) on = -1;
        const spans = chk.map((w, j) => `<tspan fill="${j === on ? '#f3a257' : '#f5ecc2'}">${w.w.replace(/&/g, '&amp;')}</tspan>`).join(' ');
        ui += `<text x="${V ? 540 : 960}" y="${V ? FY + FH + 120 : 1018}" text-anchor="middle" font-weight="800" font-size="${V ? 64 : 58}" stroke="#1c4286" stroke-width="12" stroke-linejoin="round" paint-order="stroke">${spans}</text>`; } }
    // end card
    if (t > L[L.length - 1].end + 0.3) { const a = Math.min(1, (t - L[L.length - 1].end - 0.3) / 0.8);
      ui += `<g opacity="${a}"><rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="#1c4286" fill-opacity="0.82"/>` + T(960, 520, 130, 'HOW SH*T WORKS', { w: 800, fill: '#f5ecc2', anchor: 'middle', ls: 0.04 }) + T(960, 590, 40, 'EVERYDAY MACHINES, TAKEN APART', { anchor: 'middle', ls: 0.14 }) + cta(960 - 280, 650, 1, 1) + `</g>`; }
    document.getElementById('ui').innerHTML = ui;
  };
  // trailer end card: the whole car, turning over, with the pointer to the full video
  window.outro = (t, OL, OW) => {
    const th = window.thetaAt(362) + 300 * t, z = 1 - 0.08 * sm(t / OL[OL.length - 1].end);
    const c = camBox('A', { p: [1190, -284], w: 5400 * z });
    render('A', th, { car: 1 }, c); document.getElementById('wA').setAttribute('opacity', '1');
    document.getElementById('wB').setAttribute('opacity', '0'); document.getElementById('gB').innerHTML = '';
    const on = i => sm((t - OL[i].start + 0.15) / 0.4);
    let ui = `<rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="none" stroke="#a7d4e4" stroke-opacity="0.45" stroke-width="2"/>`;
    for (const [px, py, dx, dy] of [[FX, FY, 1, 1], [FX + FW, FY, -1, 1], [FX, FY + FH, 1, -1], [FX + FW, FY + FH, -1, -1]]) ui += `<path d="M${px} ${py + dy * 34}V${py}H${px + dx * 34}" fill="none" stroke="#f5ecc2" stroke-width="5"/>`;
    ui += T(FX + 4, 205, 28, 'HOW SH*T WORKS', { ls: 0.16 }) + T(FX + FW, 205, 28, 'FULL VIDEO ON YOUTUBE', { anchor: 'end', ls: 0.12, fill: '#f3a257', w: 800 }) + T(FX, 290, 54, 'CAR ENGINE', { w: 800, fill: '#f5ecc2', ls: 0.03 });
    const a1 = on(1), a2 = on(2);
    ui += `<g opacity="${a1.toFixed(3)}">` + T(540, FY + 175, 120, 'THE FULL', { w: 800, fill: '#f5ecc2', anchor: 'middle', stroke: true }) + T(540, FY + 300, 120, '8-MINUTE VIDEO', { w: 800, fill: '#f3a257', anchor: 'middle', stroke: true }) +
      T(540, FY + 360, 32, 'COOLING  /  OIL  /  KNOCK  /  THE WHOLE CAR', { anchor: 'middle', ls: 0.1, stroke: true }) + `</g>`;
    const bx = 540 - 300, by = FY + FH - 250, k = 1 + 0.06 * Math.max(0, 1 - Math.abs(t - OL[2].start - 0.5) / 0.5);
    ui += `<g opacity="${a2.toFixed(3)}" transform="translate(540 ${by + 50}) scale(${k.toFixed(3)}) translate(-540 ${-(by + 50)})"><rect x="${bx}" y="${by}" width="600" height="100" rx="50" fill="#f3a257"/>` +
      `<circle cx="${bx + 62}" cy="${by + 50}" r="30" fill="#1c4286"/><path d="M${bx + 52} ${by + 34}L${bx + 78} ${by + 50}L${bx + 52} ${by + 66}Z" fill="#f3a257"/>` +
      T(bx + 330, by + 68, 52, 'WATCH ON YOUTUBE', { w: 800, fill: '#1c4286', anchor: 'middle', ls: 0.04 }) + `</g>` +
      `<g opacity="${a2.toFixed(3)}">` + T(540, by + 175, 54, 'LINK IN BIO', { w: 800, fill: '#f5ecc2', anchor: 'middle', ls: 0.12, stroke: true }) + `</g>`;
    // captions from the outro's own word timings
    const ch = []; let cur = [];
    OW.forEach((w, i) => { cur.push(w); if (cur.length === 4 || /[.!?,]$/.test(w.w) || i === OW.length - 1) { ch.push(cur); cur = []; } });
    let ci = -1; for (let i = 0; i < ch.length; i++) if (t >= ch[i][0].start - 0.08) ci = i;
    if (ci >= 0 && t < (ci + 1 < ch.length ? ch[ci + 1][0].start - 0.08 : ch[ci][ch[ci].length - 1].end + 0.7)) {
      let o = -1; ch[ci].forEach((w, j) => { if (t >= w.start - 0.03) o = j; });
      ui += `<text x="540" y="${FY + FH + 120}" text-anchor="middle" font-weight="800" font-size="64" stroke="#1c4286" stroke-width="12" stroke-linejoin="round" paint-order="stroke">${ch[ci].map((w, j) => `<tspan fill="${j === o ? '#f3a257' : '#f5ecc2'}">${w.w}</tspan>`).join(' ')}</text>`; }
    document.getElementById('ui').innerHTML = ui;
  };
  // cards on the right of the frame
  function panel(b, t, since) {
    const a = Math.min(1, since / 0.4) * (B[beatAt(t) - 1] && B[beatAt(t) - 1].panel === b.panel ? 1 : 1);
    const x0 = 1290, y0 = 190, w = 550, h = 690; let s = `<g opacity="${(B[beatAt(t) - 1] || {}).panel === b.panel ? 1 : a}"><rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#1c4286" stroke="#a7d4e4" stroke-opacity="0.6" stroke-width="2"/>`;
    const lineOn = ln => { const s0 = L[ln].start - 0.1; return Math.min(1, Math.max(0, (t - s0) / 0.4)); };
    if (b.panel === 'otto') {
      s += T(x0 + 40, y0 + 220, 190, '1876', { w: 800, fill: '#f3a257', ls: 0.02 }) + T(x0 + 44, y0 + 300, 60, 'NIKOLAUS OTTO', { w: 800, fill: '#f5ecc2' }) + T(x0 + 44, y0 + 350, 30, 'FIRST WORKING FOUR-STROKE ENGINE', { ls: 0.08 }) + T(x0 + 44, y0 + 390, 30, 'DEUTZ, COLOGNE, GERMANY', { ls: 0.08 });
      s += `<line x1="${x0 + 44}" y1="${y0 + 450}" x2="${x0 + w - 44}" y2="${y0 + 450}" stroke="#a7d4e4" stroke-opacity="0.4" stroke-width="2"/>` + T(x0 + 44, y0 + 520, 36, 'SUCK, SQUEEZE, BANG, BLOW', { w: 800, fill: '#f5ecc2', ls: 0.06 }) + T(x0 + 44, y0 + 566, 28, 'STILL THE SAME FOUR STEPS TODAY', { ls: 0.08 });
    }
    if (b.panel === 'energy') {
      s += T(x0 + 40, y0 + 70, 40, 'WHERE THE FUEL ENERGY GOES', { w: 800, fill: '#f5ecc2', ls: 0.04 }) + T(x0 + 40, y0 + 110, 26, 'A GOOD GASOLINE ENGINE, AT ITS BEST', { ls: 0.1 });
      const rows = [['TURNS THE CRANKSHAFT', 0.33, '#f3a257', 72], ['OUT THE TAILPIPE', 0.33, '#c4ccd8', 73], ['COOLANT AND AIR', 0.34, '#a7d4e4', 74]];
      rows.forEach(([name, frac, col, ln], i) => { const v = lineOn(ln); const y = y0 + 190 + i * 130; s += `<g opacity="${v}">` + T(x0 + 40, y, 32, name, { w: 600, fill: '#f5ecc2', ls: 0.06 }) + `<rect x="${x0 + 40}" y="${y + 16}" width="${(w - 80) * frac * 2.2 * sm(v)}" height="44" fill="${col}" fill-opacity="0.85"/>` + T(x0 + 50 + (w - 80) * frac * 2.2, y + 52, 34, '~1/3', { w: 800, fill: '#f5ecc2' }) + `</g>`; });
      const v = lineOn(75); s += `<g opacity="${v}">` + T(x0 + 40, y0 + 610, 40, 'BEST CAR ENGINES TODAY:', { w: 600, fill: '#a7d4e4' }) + T(x0 + 40, y0 + 660, 56, 'ABOUT 40%', { w: 800, fill: '#f3a257' }) + `</g>`;
    }
    if (b.panel === 'octane') {
      s += T(x0 + 40, y0 + 80, 44, 'OCTANE RATING', { w: 800, fill: '#f5ecc2' }) + T(x0 + 40, y0 + 122, 26, 'HOW WELL FUEL RESISTS KNOCK', { ls: 0.1 });
      ['87', '89', '93'].forEach((n, i) => { const x = x0 + 50 + i * 160; s += `<rect x="${x}" y="${y0 + 190}" width="130" height="130" rx="10" fill="none" stroke="${i === 2 ? '#f3a257' : '#f5ecc2'}" stroke-width="4"/>` + T(x + 65, y0 + 285, 76, n, { w: 800, fill: i === 2 ? '#f3a257' : '#f5ecc2', anchor: 'middle' }); });
      s += `<line x1="${x0 + 60}" y1="${y0 + 380}" x2="${x0 + 470}" y2="${y0 + 380}" stroke="#a7d4e4" stroke-width="3"/><path d="M${x0 + 470} ${y0 + 368}L${x0 + 492} ${y0 + 380}L${x0 + 470} ${y0 + 392}Z" fill="#a7d4e4"/>` + T(x0 + 60, y0 + 430, 30, 'MORE RESISTANT TO GOING OFF EARLY', { ls: 0.08 });
      s += T(x0 + 40, y0 + 560, 30, 'US PUMP NUMBERS. EUROPE USES', { ls: 0.08 }) + T(x0 + 40, y0 + 600, 30, 'A DIFFERENT SCALE: 95, 98.', { ls: 0.08 });
    }
    if (b.panel === 'smoke') {
      s += T(x0 + 40, y0 + 80, 44, 'READ THE SMOKE', { w: 800, fill: '#f5ecc2' });
      const rows = [['BLUE', '#7fb2ff', 'BURNING OIL', 'OFTEN WORN PISTON RINGS', 93], ['BLACK', '#0d1b38', 'TOO MUCH FUEL', 'RUNNING RICH', 94], ['WHITE', '#ffffff', 'BURNING COOLANT', 'IF IT DOESN’T CLEAR', 95]];
      rows.forEach(([n, col, what, sub, ln], i) => { const v = lineOn(ln), y = y0 + 190 + i * 170, cx = x0 + 100;
        let puff = ''; for (let j = 0; j < 6; j++) { const dx = j * 14 + 6 * Math.sin(t * 1.3 + j), dy = -j * 8 + 4 * Math.cos(t * 1.1 + j * 2); puff += `<circle cx="${cx + dx}" cy="${y + dy}" r="${26 + j * 5}" fill="${col}" fill-opacity="${(0.55 - j * 0.07).toFixed(2)}" stroke="#a7d4e4" stroke-opacity="${n === 'BLACK' ? 0.6 : 0}" stroke-width="1.5"/>`; }
        s += `<g opacity="${v}">${puff}` + T(x0 + 210, y - 6, 34, `${n}: ${what}`, { w: 800, fill: '#f5ecc2', ls: 0.02 }) + T(x0 + 210, y + 30, 24, sub, { ls: 0.1 }) + `</g>`; });
    }
    if (b.panel === 'future') {
      s += T(x0 + 40, y0 + 80, 44, 'WHAT COMES NEXT', { w: 800, fill: '#f5ecc2' });
      const rows = [['HYBRID', 'ENGINE + ELECTRIC MOTOR;', 'ENGINE RUNS WHERE IT’S EFFICIENT', 116], ['HYDROGEN', 'BURNS H₂ INSTEAD OF GASOLINE;', 'BEING TESTED IN RACING', 117], ['SYNTHETIC FUEL', 'MADE FROM CO₂ AND ELECTRICITY;', 'WORKS IN TODAY’S ENGINES', 118]];
      rows.forEach(([n, l1, l2, ln], i) => { const v = lineOn(ln), y = y0 + 180 + i * 165; s += `<g opacity="${v}"><rect x="${x0 + 30}" y="${y - 50}" width="${w - 60}" height="140" rx="8" fill="none" stroke="#f3a257" stroke-width="3"/>` + T(x0 + 54, y + 4, 46, n, { w: 800, fill: '#f3a257' }) + T(x0 + 54, y + 44, 26, l1, { ls: 0.08 }) + T(x0 + 54, y + 76, 26, l2, { ls: 0.08 }) + `</g>`; });
      const v0 = lineOn(114) * (1 - lineOn(116)); s += `<g opacity="${v0}">` + T(x0 + 40, y0 + 260, 40, 'ELECTRIC SHARE OF', { w: 600, fill: '#a7d4e4' }) + T(x0 + 40, y0 + 310, 40, 'NEW CAR SALES: RISING', { w: 600, fill: '#a7d4e4' }) + `</g>`;
    }
    return s + `</g>`;
  }
};
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(page, { waitUntil: 'networkidle' });
  await pg.addScriptTag({ path: path.join(here, 'engine.js') }); await pg.addScriptTag({ path: path.join(here, 'story.js') });
  await pg.evaluate(([L, Wd, Y]) => { window.TIMING = L; window.WORDS = Wd; window.LAYOUT = Y; }, [timing, words, { FX, FY, FW, FH, FPS, V, T0: CUT ? FROM : undefined }]);
  await pg.evaluate(`(${client.toString()})()`); await pg.evaluate(() => document.fonts.ready);
  const OD = arg('--outro');
  if (OD) { const OL = JSON.parse(fs.readFileSync(path.join(OD, 'timing.json'))), OW = JSON.parse(fs.readFileSync(path.join(OD, 'words.json'))), od = OL[OL.length - 1].end + 2.2;
    const st = arg('--stills'); if (st) { for (const t of st.split(',').map(Number)) { await pg.evaluate(([t, a, w]) => window.outro(t, a, w), [t, OL, OW]); await pg.screenshot({ path: path.join(here, 'stills-v', `outro-${t}.png`) }); } await b.close(); return; }
    const out = arg('--out'), ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', path.join(OD, 'narration.wav'),
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-af', 'apad', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < Math.round(od * FPS); i++) { await pg.evaluate(([t, a, w]) => window.outro(t, a, w), [i / FPS, OL, OW]); const buf = await pg.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('wrote', out, od.toFixed(1)); return; }
  const stills = arg('--stills');
  if (stills) { const sd = path.join(here, arg('--stilldir') || 'stills'); fs.mkdirSync(sd, { recursive: true });
    for (const t of stills.split(',').map(Number)) { await pg.evaluate(t => window.frame(t), t); const f = path.join(sd, `t${t.toFixed(2)}.png`); await pg.screenshot({ path: f }); console.log(f); }
    await b.close(); return; }
  const from = +(arg('--from') || 0), to = +(arg('--to') || DUR), out = arg('--out') || path.join(here, 'car-engine.mp4');
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-ss', String(from), '-t', String(to - from), '-i', path.join(A, 'narration.wav'),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-af', 'apad', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round((to - from) * FPS), t0 = Date.now();
  for (let i = 0; i < n; i++) { const t = from + i / FPS; await pg.evaluate(t => window.frame(t), t);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 300 === 0) console.log(`frame ${i}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('wrote', out, 'duration', (to - from).toFixed(1));
})();
