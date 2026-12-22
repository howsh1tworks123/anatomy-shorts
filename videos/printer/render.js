// Renders the 3D printer Short (1080x1920): node render.js [--stills t1,t2,...] [--stilldir dir] [--out file]
// Beats + META in story.js, narration in audio/, drawings in printer.js (P/Q the printer, S the slicer, H the hot end cut
// open, L a corner of the print up close).
// Frames come from a page in headless Chromium; ffmpeg joins them with the narration.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), { chromium } = require('playwright');
const here = __dirname, PLANE_JS = path.join(here, '..', 'plane-brakes', 'plane.js'), PRESS_JS = path.join(here, '..', 'hydraulic-press', 'press.js'), EVERY_JS = path.join(here, '..', 'everyday-hydraulics', 'everyday.js'), ENGINE_JS = path.join(here, '..', 'car-engine', 'engine.js'), BRAKES_JS = path.join(here, '..', 'car-brakes', 'brakes.js'), PADS_JS = path.join(here, '..', 'brake-pads', 'pads.js'), START_JS = path.join(here, '..', 'car-wont-start', 'start.js'), PRN_JS = path.join(here, 'printer.js'), A = process.env.AUDIO_DIR || path.join(here, 'audio');
const timing = JSON.parse(fs.readFileSync(path.join(A, 'timing.json'))), words = JSON.parse(fs.readFileSync(path.join(A, 'words.json')));
const args = process.argv.slice(2), arg = k => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
// LOOP: after the last word the picture crossfades into an exact copy of frame 0, so the Short loops without a seam.
const FPS = 30, LOOP0 = 0.35, LOOPD = 0.65, TAIL = LOOP0 + LOOPD, DUR = timing[timing.length - 1].end + TAIL;
const W = 1080, H = 1920, FX = 40, FY = 330, FW = 1000, FH = 1110;
// the live print, bottom left above the readout (the apps' own buttons cover the right edge)
const PIP = { x: FX + 18, y: FY + FH - 70 - 350, w: 330, h: 350 };
const VIEWS = ['P', 'Q', 'S', 'H', 'L'];
const hatch = id => `<pattern id="${id}" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#f5ecc2" stroke-opacity="0.26" stroke-width="0.3" vector-effect="non-scaling-stroke"/></pattern>`;
const page = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;800&display=block" rel="stylesheet">
<style>html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#1c4286}svg{display:block;position:absolute;left:0;top:0}text{font-family:'Barlow Condensed'}</style></head>
<body><svg id="draw" width="${W}" height="${H}"><defs>
<clipPath id="area"><rect x="${FX}" y="${FY}" width="${FW}" height="${FH}"/></clipPath>
${VIEWS.concat('Z', 'I').map(v => hatch('hatch' + v)).join('')}
<radialGradient id="arcG"><stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="0.3" stop-color="#f3a257" stop-opacity="0.7"/><stop offset="1" stop-color="#f3a257" stop-opacity="0"/></radialGradient>
<radialGradient id="lampG"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.6"/><stop offset="1" stop-color="#fff3d6" stop-opacity="0"/></radialGradient>
<radialGradient id="flameG"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.95"/><stop offset="0.35" stop-color="#f3a257" stop-opacity="0.8"/><stop offset="1" stop-color="#f3a257" stop-opacity="0"/></radialGradient>
<radialGradient id="puff"><stop offset="0" stop-opacity="0.9" stop-color="#fff"/><stop offset="1" stop-opacity="0" stop-color="#fff"/></radialGradient>
<pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#a7d4e4" stroke-opacity="0.08" stroke-width="1"/></pattern>
<pattern id="grid5" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M120 0H0V120" fill="none" stroke="#a7d4e4" stroke-opacity="0.16" stroke-width="1"/></pattern>
</defs><rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="url(#grid)"/><rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="url(#grid5)"/>
<g clip-path="url(#area)">
${VIEWS.concat('Z').map(v => `<svg id="w${v}" x="${FX}" y="${FY}" width="${FW}" height="${FH}" preserveAspectRatio="xMidYMid slice"><g id="g${v}"></g></svg>`).join('\n')}
<g id="pip" opacity="0"><rect x="${PIP.x}" y="${PIP.y}" width="${PIP.w}" height="${PIP.h}" fill="#17386f"/><svg id="wI" x="${PIP.x}" y="${PIP.y}" width="${PIP.w}" height="${PIP.h}" preserveAspectRatio="xMidYMid slice"><g id="gI"></g></svg></g>
</g></svg>
<svg id="ui" width="${W}" height="${H}"></svg></body></html>`;
const client = () => {
  const BR = window.Printer, { FX, FY, FW, FH, FPS, LOOP0, LOOPD, VIEWS, PIP } = window.LAYOUT;
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const lerp = (a, b, u) => a + (b - a) * u;
  const L = window.TIMING, Wd = window.WORDS, B = window.BEATS;
  const LEND = L[L.length - 1].end, DUR = LEND + LOOP0 + LOOPD, M = window.META;
  const wordAt = (line, w) => { const x = Wd.find(q => q.line === line && q.w.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(w)); if (!x) throw new Error('no word ' + w + ' in line ' + line); return x.start; };
  const beatStart = b => b.word ? wordAt(b.line, b.word) - 0.2 : b.line === 0 ? 0 : L[b.line].start - 0.15;
  const beatEnd = k => k + 1 < B.length ? beatStart(B[k + 1]) : DUR;
  const beatAt = t => { let k = 0; for (let i = 0; i < B.length; i++) if (t >= beatStart(B[i])) k = i; return k; };
  let chNow = 0; B.forEach(b => { if (b.ch !== undefined) chNow = b.ch; b.chapter = chNow; });
  // the press state, integrated once so every render is identical: each key follows its beat's target smoothly
  // th is the current's dash phase in mm, moving spd mm a second
  // hp and park follow their targets almost at once (they move with [from, to] ramps); the rest ease
  const SM = { hp: 40, park: 40, infill: 3, slice: 40, lift: 3, path: 40, gcode: 3, heat: 3, air: 3, feed: 3, lp: 40, rise: 4, steps: 6, spd: 3, pip: 10 };
  const DEF = { hp: 48, park: 1, heat: 1, infill: 1, lp: 5 };
  const N = Math.ceil(DUR * FPS) + 2, ST8 = {}, TH = new Float64Array(N), FD = new Float64Array(N); let th = 0, fd = 0; for (const k in SM) ST8[k] = new Float64Array(N);
  { const v = {}; const tgt = (b, k, t) => { const since = t - beatStart(b);
      let j = B.indexOf(b); for (; j >= 0; j--) if (B[j][k] !== undefined) break; if (j < 0) return DEF[k] !== undefined ? DEF[k] : 0;
      const x = B[j][k]; if (!Array.isArray(x)) return x; if (j !== B.indexOf(b)) return x[1];
      const d = Math.max(0.6, (b.rampD || (L[b.line].end - L[b.line].start))); return lerp(x[0], x[1], ease(since / d)); };
    for (const k in SM) v[k] = tgt(B[0], k, 0);
    for (let n = 0; n < N; n++) { const t = n / FPS, b = B[beatAt(t)];
      for (const k in SM) { v[k] = lerp(v[k], tgt(b, k, t), 1 - Math.exp(-SM[k] / FPS)); ST8[k][n] = v[k]; }
      th += v.spd / FPS; TH[n] = th; fd += v.feed * 6 / FPS; FD[n] = fd; } }
  // the print clock (story.js PRINT): one steady height for every shot
  const PR = window.PRINT, PR0 = beatStart(PR.from), PR1 = beatStart(PR.to);
  const HK1 = wordAt(PR.hook.to.line, PR.hook.to.word);
  for (let n = 0; n < N; n++) { const t = n / FPS; if (t < PR0) ST8.hp[n] = lerp(PR.hook.hp[0], PR.hook.hp[1], Math.min(1, t / HK1)); else ST8.hp[n] = lerp(PR.hp[0], PR.hp[1], Math.min(1, (t - PR0) / (PR1 - PR0))); }
  const at = (arr, t) => arr[Math.min(N - 1, Math.max(0, Math.round(t * FPS)))];
  const K = { P: BR.KP, Q: BR.KQ, S: BR.KS, H: BR.KH, L: BR.KL };
  const VIEW = { P: BR.viewP, Q: BR.viewQ, S: BR.viewS, H: BR.viewH, L: BR.viewL };
  // a value over a beat: a number, or [from, to] eased over the beat's spoken line
  const ramp = (v, b, since, k) => { if (v === undefined) return undefined; if (!Array.isArray(v)) return v; const d = Math.max(0.6, (L[b.line].end - L[b.line].start)); return lerp(v[0], v[1], ease(since / d)); };
  // {fit: 'S', pad: 0.04, dy: 0} frames the whole drawing of a view (as it is drawn at t = 0)
  const FIT = {};
  const fitBox = c => { const key = JSON.stringify(c); if (FIT[key]) return FIT[key]; const g = document.getElementById('g' + c.fit); g.innerHTML = VIEW[c.fit](0, c.o ? Object.assign(optsOf(0, 0), c.o) : optsOf(0, 0)); const q = g.getBBox(); g.innerHTML = '';
    const pad = c.pad === undefined ? 0.04 : c.pad, w0 = Math.max(q.width, q.height * FW / FH), w = w0 * (1 + 2 * pad), h = w * FH / FW; return FIT[key] = [q.x + q.width / 2 - w / 2, q.y + q.height / 2 - h / 2 + (c.dy || 0) * h, w, h]; };
  const camBox = (v, c) => { if (c.fit) return fitBox(c).slice(); const w = c.w, h = w * FH / FW; return [c.p[0] - w / 2, c.p[1] - h / 2, w, h]; };
  const T = (x, y, size, txt, { w = 600, fill = '#a7d4e4', anchor = 'start', ls = 0.06, op = 1, stroke = false } = {}) =>
    `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-weight="${w}" font-size="${size}" fill="${fill}" fill-opacity="${op}" letter-spacing="${(size * ls).toFixed(2)}"${stroke ? ` stroke="#1c4286" stroke-width="${size * 0.18}" stroke-linejoin="round" paint-order="stroke"` : ''}>${txt}</text>`;
  const chunks = []; let cur = [];
  Wd.forEach((w, i) => { cur.push(w); const end = /[.!?]$/.test(w.w) || (/[,:]$/.test(w.w) && cur.length >= 3) || i === Wd.length - 1 || Wd[i + 1].line !== w.line; if (cur.length === 4 || end) { chunks.push(cur); cur = []; } });
  // the state of one beat at time t
  const optsOf = (k, t) => {
    const b = B[k], o = Object.assign({}, b.o || {}); o.lit = Object.assign({}, (b.o || {}).lit || {});
    const n = Math.min(N - 2, Math.max(1, Math.round(t * FPS)));
    for (const key in SM) { o[key] = ST8[key][n]; if (Math.abs(o[key]) < 0.003) o[key] = 0; }
    o.th = TH[n]; o.fd = FD[n];
    return o;
  };
  const render = (v, t, o, vb, id = v) => {
    const g = document.getElementById('g' + id), w = document.getElementById('w' + id);
    w.setAttribute('viewBox', vb.map(x => x.toFixed(3)).join(' '));
    const hs = 7 * vb[2] / FW, hp = document.getElementById('hatch' + id); hp.setAttribute('width', hs); hp.setAttribute('height', hs); hp.firstElementChild.setAttribute('y2', hs);
    let svg = VIEW[v](t, o);
    // the load chart's no-lift zone: hatch lines clipped to the zone, fixed in chart space. Its pattern fill rasterised
    // slightly differently from run to run along the curve, so renders were not identical.
    if (v === 'G') svg = svg.replace(/<polygon points="([^"]+)" fill="url\(#hatch\)" opacity="([^"]+)"\/>/, (m, pts, op) => {
      const P = pts.trim().split(/\s+/).map(q => q.split(',').map(Number)), xs = P.map(q => q[0]), ys = P.map(q => q[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), sp = 7 * 13500 / FW * Math.SQRT2;
      let ln = ''; for (let c = Math.floor((x0 + y0) / sp) * sp; c <= x1 + y1; c += sp) ln += `M${(c - y0).toFixed(1)} ${y0.toFixed(1)}L${(c - y1).toFixed(1)} ${y1.toFixed(1)}`;
      return `<clipPath id="zone${id}"><polygon points="${pts}"/></clipPath><g clip-path="url(#zone${id})" opacity="${op}"><path d="${ln}" fill="none" stroke="#f5ecc2" stroke-opacity="0.26" stroke-width="0.6" vector-effect="non-scaling-stroke"/></g>`; });
    g.innerHTML = svg.replace(/url\(#hatch\)/g, `url(#hatch${id})`);
  };
  // like / subscribe buttons. press runs 0..1 and crossfades the idle state into the pressed one, so nothing snaps;
  // the thumb gives one small bounce as it fills
  let ctaN = 0;
  const cta = (x, y, k, press = 0) => {
    const p = Math.max(0, Math.min(1, press)), bump = 1 + 0.12 * Math.sin(Math.PI * Math.max(0, Math.min(1, p * 1.6)));
    const thumb = fill => `<path transform="translate(${x + 26} ${y + 14}) translate(16 22) scale(${(1.05 * bump).toFixed(3)}) translate(-16 -22)" d="M4 18h8v20H4z M14 18l8-13c4 0 6 3 5 7l-2 6h11c3 0 5 3 4 6l-4 11c-1 2-3 3-5 3H14z" fill="${fill}" stroke="#f5ecc2" stroke-width="3" stroke-linejoin="round"/>`;
    // subscribe: the pressed state wipes in from the left, solid colours on both sides of the edge (no see-through blend)
    const sx = x + 230, sw = 330, sub = on => `<rect x="${sx}" y="${y}" width="${sw}" height="72" rx="36" fill="${on ? '#1c4286' : '#f3a257'}" stroke="#f3a257" stroke-width="3"/>` +
      T(sx + sw / 2, y + 50, 40, on ? 'SUBSCRIBED' : 'SUBSCRIBE', { w: 800, fill: on ? '#f3a257' : '#1c4286', anchor: 'middle', ls: 0.04 });
    const ps = sm(Math.max(0, Math.min(1, (p - 0.35) / 0.65)));  // subscribe follows a beat after the like
    const cid = 'wipe' + (ctaN++), wx = sx - 4 + (sw + 8) * ps;
    return `<g transform="translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})">` +
      `<rect x="${x}" y="${y}" width="200" height="72" rx="36" fill="#1c4286" stroke="#f5ecc2" stroke-width="3"/>` +
      thumb(p >= 0.31 ? '#f3a257' : 'none') + T(x + 86, y + 50, 40, 'LIKE', { w: 800, fill: '#f5ecc2' }) +
      (ps < 1 ? `<defs><clipPath id="${cid}a"><rect x="${wx}" y="${y - 4}" width="${sx + sw + 8 - wx}" height="80"/></clipPath><clipPath id="${cid}b"><rect x="${sx - 4}" y="${y - 4}" width="${wx - sx + 4}" height="80"/></clipPath></defs>` +
        `<g clip-path="url(#${cid}a)">${sub(false)}</g>` : '') + (ps > 0 ? `<g clip-path="url(#${cid}b)">${sub(true)}</g>` : '') + `</g>`;
  };
  // mid-video reminder: on a quiet beat with no labels (popup: n spans n beats of the same shot, top-right kept free), it starts once the shot has settled and is gone before the cut
  const POP = (() => { const i = B.findIndex(b => b.popup); if (i < 0) return null; const s = beatStart(B[i]) + 1.2, n = typeof B[i].popup === 'number' ? B[i].popup : 1, e = i + n < B.length ? beatStart(B[i + n]) - 0.4 : s + 5.2;
    return { s, len: Math.min(5.2, e - s) }; })();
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
    const prevV = switching && x < 1 ? pb.view : null;
    if (prevV) { render(prevV, t, optsOf(k - 1, Math.min(t, beatStart(b) - 1 / FPS)), vbPrev); document.getElementById('w' + prevV).setAttribute('opacity', (1 - x).toFixed(3)); }
    // same shot, new beat: what the beat before lit (and its other drawing switches) fades out on top, so nothing snaps on or off
    { const gz = document.getElementById('gZ'), wz = document.getElementById('wZ'), po = k > 0 && !switching && since < 0.35 ? optsOf(k - 1, t) : null;
      const keys = po ? [...new Set(Object.keys(pb.o || {}).concat(Object.keys(b.o || {}), ['pump']))] : [], o2 = po ? Object.assign({}, o) : null;
      keys.forEach(key => { o2[key] = po[key]; });
      if (po && keys.length && JSON.stringify(keys.map(key => o[key])) !== JSON.stringify(keys.map(key => po[key]))) { render(b.view, t, o2, vb, 'Z'); wz.setAttribute('opacity', (1 - sm(since / 0.35)).toFixed(3)); }
      else { wz.setAttribute('opacity', '0'); gz.innerHTML = ''; } }
    for (const v of VIEWS) if (v !== b.view && v !== prevV) { document.getElementById('w' + v).setAttribute('opacity', '0'); document.getElementById('g' + v).innerHTML = ''; }
    const scr = (v, lb, box) => { const q = lb.proj ? lb.at : K[v].P(lb.at); return [FX + (q[0] - box[0]) / box[2] * FW, FY + (q[1] - box[1]) / box[3] * FH]; };
    // the live print in the corner of the close-ups
    const pa = at(ST8.pip, t), pg = document.getElementById('pip'); pg.setAttribute('opacity', pa > 0.01 ? pa.toFixed(3) : '0');
    if (pa > 0.01) { const o2 = Object.assign({}, optsOf(k, t), { lit: { print: 1 }, steps: 0 }), c = PR.cam, h = c.w * PIP.h / PIP.w; render('P', t, o2, [c.p[0] - c.w / 2, c.p[1] - h / 2, c.w, h], 'I'); }
    else document.getElementById('gI').innerHTML = '';
    let ui = `<rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="none" stroke="#a7d4e4" stroke-opacity="0.45" stroke-width="2"/>`;
    for (const [px, py, dx, dy] of [[FX, FY, 1, 1], [FX + FW, FY, -1, 1], [FX, FY + FH, 1, -1], [FX + FW, FY + FH, -1, -1]]) ui += `<path d="M${px} ${py + dy * 34}V${py}H${px + dx * 34}" fill="none" stroke="#f5ecc2" stroke-width="5"/>`;
    ui += T(FX + 4, 205, 28, 'HOW SH*T WORKS', { ls: 0.16 }) + T(FX + FW, 205, 28, M.tag, { anchor: 'end', ls: 0.12, fill: '#f3a257', w: 800 });
    const ch = b.chapter, title = ch === 0 ? M.title : `${String(ch).padStart(2, '0')}  ${window.CH[ch]}`;
    ui += T(FX, 290, 54, title, { w: 800, fill: '#f5ecc2', ls: 0.03 });
    if (b.stamp) { const a = Math.min(1, since / 0.25), tw = title.length * 25.5 + 36; ui += T(FX + tw, 290, 54, b.stamp, { w: 800, fill: '#f3a257', ls: 0.05, op: a }); }
    else if (pb.stamp && k > 0 && since < 0.25 && pb.chapter === b.chapter) { const tw = title.length * 25.5 + 36; ui += T(FX + tw, 290, 54, pb.stamp, { w: 800, fill: '#f3a257', ls: 0.05, op: 1 - since / 0.25 }); }
    if (pa > 0.01) ui += `<g opacity="${pa.toFixed(3)}"><rect x="${PIP.x}" y="${PIP.y}" width="${PIP.w}" height="${PIP.h}" fill="none" stroke="#f5ecc2" stroke-width="3"/><rect x="${PIP.x + 1.5}" y="${PIP.y + 1.5}" width="${PIP.w - 3}" height="50" fill="#122a57"/>` +
      T(PIP.x + 16, PIP.y + 38, 34, 'LAYER ' + Math.round(at(ST8.hp, t) / 0.2) + ' / 240', { w: 800, fill: '#f3a257', ls: 0.04, stroke: true }) + '</g>';
    // big title over the opening shot
    // with M.q the hook is a question, fully on screen from frame 0 (people decide in the first two seconds)
    if (k <= M.titleBeats) { const a = k < M.titleBeats ? (M.q ? 1 : sm((t - 0.3) / 0.6)) : 1 - sm(since / 0.6);
      if (a > 0.01 && M.q) ui += `<g opacity="${a.toFixed(3)}">` + T(FX + 40, FY + 95, 64, M.q, { w: 800, fill: '#f5ecc2', ls: 0.04, stroke: true }) + T(FX + 40, FY + 215, 124, M.big1, { w: 800, fill: '#f5ecc2', ls: 0.02, stroke: true }) + T(FX + 40, FY + 335, 124, M.big2, { w: 800, fill: '#f3a257', ls: 0.02, stroke: true }) + `</g>`;
      else if (a > 0.01) ui += `<g opacity="${a.toFixed(3)}">` + T(FX + 40, FY + 150, 120, M.big1, { w: 800, fill: '#f5ecc2', ls: 0.02, stroke: true }) + T(FX + 40, FY + 265, 120, M.big2, { w: 800, fill: '#f3a257', ls: 0.02, stroke: true }) + T(FX + 44, FY + 320, 32, M.sub, { w: 600, ls: 0.1, stroke: true }) + `</g>`; }
    // readouts at the bottom of the frame
    { const rv = b.readout ? b : out > 0 && pb.readout ? pb : null, rop = rv === b ? 0.9 : 0.9 * out;
      if (rv) ui += T(FX + 24, FY + FH - 22, 28, rv.readout, { ls: 0.1, op: rop, stroke: true }); }
    // callouts; the beat before fades its own out instead of cutting
    const callouts = (bb, box, fade) => { let s = ''; (bb.labels || []).forEach((lb, i) => { const a = fade !== undefined ? fade : Math.min(1, Math.max(0, (since - (bb.lblD === undefined ? 0.45 : bb.lblD) - i * 0.6) / (bb.lblD === undefined ? 0.35 : 0.2))) * (switching ? x : 1); if (a <= 0) return;
      let ui = '';
      const [px, py] = scr(bb.view, lb, box); const wTxt = Math.max(lb.text.length * 25 + 10, lb.sub ? lb.sub.length * 15.5 : 0);
      const tx = Math.min(FX + FW - 30 - wTxt, Math.max(FX + 30, px + lb.dx)), ty = Math.min(FY + FH - 110, Math.max(FY + 70, py + lb.dy));
      ui += `<g opacity="${a.toFixed(3)}"><circle cx="${px}" cy="${py}" r="6" fill="#f5ecc2"/><circle cx="${px}" cy="${py}" r="13" fill="none" stroke="#f5ecc2" stroke-width="2.5"/>`;
      const ex = px < tx ? tx : px > tx + wTxt ? tx + wTxt : px;
      ui += `<polyline points="${px},${py} ${px},${ty + 12} ${ex},${ty + 12}" fill="none" stroke="#f5ecc2" stroke-width="2.5"/><line x1="${tx}" y1="${ty + 12}" x2="${tx + wTxt}" y2="${ty + 12}" stroke="#f5ecc2" stroke-width="2.5"/>`;
      ui += T(tx, ty, 48, lb.text, { w: 800, fill: '#f5ecc2', ls: 0.03, stroke: true }) + (lb.sub ? T(tx, ty + 48, 28, lb.sub, { w: 600, ls: 0.08, stroke: true }) : '') + `</g>`; s += ui; }); return s; };
    ui += callouts(b, vb);
    if (out > 0) ui += callouts(pb, switching ? vbPrev : vb, out);
    if (b.cta) { const a = sm((since - 0.35) / 0.5) * (1 - sm((t - LEND - 0.3) / 0.6)); if (a > 0.001) ui += `<g opacity="${a.toFixed(3)}">` + cta(540 - 280, FY + FH - 130, 1, (since - 1.6) / 0.9) + `</g>`; }
    // caption
    let ci = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i][0].start - 0.08) ci = i;
    if (ci >= 0) { const chk = chunks[ci], last = chk[chk.length - 1]; const nextStart = ci + 1 < chunks.length ? chunks[ci + 1][0].start - 0.08 : 1e9;
      if (t < Math.min(nextStart, last.end + 0.7)) {
        let on = -1; chk.forEach((w, j) => { if (t >= w.start - 0.03) on = j; }); if (on >= 0 && t > chk[on].end + 0.25) on = -1;
        const spans = chk.map((w, j) => `<tspan fill="${j === on ? '#f3a257' : '#f5ecc2'}">${w.w.replace(/&/g, '&amp;')}</tspan>`).join(' ');
        ui += `<text x="540" y="${FY + FH + 120}" text-anchor="middle" font-weight="800" font-size="64" stroke="#1c4286" stroke-width="12" stroke-linejoin="round" paint-order="stroke">${spans}</text>`; } }
    // loop: fade the copy of frame 0 in over everything; it is fully opaque by the second-to-last frame
    { const lp = document.getElementById('loop'), e = LEND + LOOP0;
      if (lp) lp.style.opacity = t <= e ? '0' : Math.min(1, (t - e) / (LOOPD - 2 / FPS)).toFixed(3); }
    document.getElementById('ui').innerHTML = ui;
  };
};
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(page, { waitUntil: 'networkidle' });
  for (const p of [PLANE_JS, PRESS_JS, EVERY_JS, ENGINE_JS, BRAKES_JS, PADS_JS, START_JS, PRN_JS]) await pg.addScriptTag({ path: p });
  await pg.evaluate(([L, Wd, Y]) => { window.TIMING = L; window.WORDS = Wd; window.LAYOUT = Y; }, [timing, words, { FX, FY, FW, FH, FPS, LOOP0, LOOPD, VIEWS, PIP }]);
  await pg.addScriptTag({ path: path.join(here, 'story.js') });
  await pg.evaluate(`(${client.toString()})()`); await pg.evaluate(() => document.fonts.ready);
  // a lossless copy of frame 0 on top of the page, for the loop at the end
  await pg.evaluate(() => window.frame(0)); const first = await pg.screenshot({ type: 'png' });
  await pg.evaluate(async src => { const im = document.createElement('img'); im.id = 'loop'; im.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0'; im.src = src; document.body.appendChild(im); await im.decode(); }, 'data:image/png;base64,' + first.toString('base64'));
  const stills = arg('--stills');
  if (stills) { const sd = path.resolve(here, arg('--stilldir') || 'stills'); fs.mkdirSync(sd, { recursive: true });
    for (const t of stills.split(',').map(Number)) { await pg.evaluate(t => window.frame(t), t); const f = path.join(sd, `t${t.toFixed(2)}.png`); await pg.screenshot({ path: f }); console.log(f); }
    await b.close(); return; }
  const out = arg('--out') || path.join(here, 'printer.mp4');
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', path.join(A, 'narration.wav'),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-af', 'apad', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(DUR * FPS), t0 = Date.now();
  for (let i = 0; i < n; i++) { await pg.evaluate(t => window.frame(t), i / FPS);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 300 === 0) console.log(`frame ${i}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('wrote', out, 'duration', DUR.toFixed(1));
})();
