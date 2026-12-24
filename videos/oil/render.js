// Renders the crude oil video, chapter by chapter (1920x1080): STORY=story-01.js AUDIO_DIR=audio/01 node render.js
//   [--stills t1,t2,...] [--stilldir dir] [--out file]
// Drawings in nuclear.js; beats and events in the story file. Copied from oil-rig/render.js; new here: actions tied to
// spoken words (EVENTS), camera zooms that run at an even rate over any range, readouts that count.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), { chromium } = require('playwright');
const here = __dirname, A = process.env.AUDIO_DIR || path.join(here, 'audio');
const LIBS = [['plane-brakes', 'plane.js'], ['hydraulic-press', 'press.js'], ['everyday-hydraulics', 'everyday.js'], ['car-engine', 'engine.js'], ['car-brakes', 'brakes.js'], ['brake-pads', 'pads.js'], ['car-wont-start', 'start.js'], ['nuclear', 'nuclear.js'], ['nuclear', 'plant.js'], ['nuclear', 'build.js'], ['submarine', 'land.js'], ['submarine', 'fx.js'], ['submarine', 'people.js'], ['submarine', 'food.js'], ['submarine', 'sea.js'], ['submarine', 'scenes1.js']].map(p => path.join(here, '..', ...p)).concat(['kit.js', 'env.js'].concat(fs.readdirSync(here).filter(f => /^oil\d+\.js$/.test(f)).sort((a, b) => parseInt(a.slice(3)) - parseInt(b.slice(3))), ['storykit.js']).map(p => path.join(here, p)));
const timing = JSON.parse(fs.readFileSync(path.join(A, 'timing.json'))), words = JSON.parse(fs.readFileSync(path.join(A, 'words.json')));
const args = process.argv.slice(2), arg = k => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
// long videos end on the end card (no loop)
// VERT=1: the vertical Short (1080x1920); after the last word the picture crossfades into frame 0, so it loops
const VERT = !!process.env.VERT;
const FPS = 30, LOOP0 = VERT ? 0.35 : 0, LOOPD = VERT ? 0.65 : 0, TAIL = VERT ? LOOP0 + LOOPD : +(process.env.TAIL || 1.2), DUR = timing[timing.length - 1].end + TAIL;
// FULL=1: the drawing fills the whole screen; the chapter name shows for a few seconds, and CAPS=0 leaves the captions to YouTube's own
const FULL = process.env.FULL === '1' && !VERT, CAPS = process.env.CAPS !== '0', FS = +(process.env.FS || 0.88);
const W = VERT ? 1080 : 1920, H = VERT ? 1920 : 1080, FX = FULL ? 0 : 40, FY = VERT ? 330 : FULL ? 0 : 128, FW = VERT ? 1000 : FULL ? 1920 : 1840, FH = VERT ? 1110 : FULL ? 1080 : 808;
const BALLS = { bL: ['#a5d98e', '#4f9a5a', '#255a3a'], bP: ['#ffd9ae', '#f3a257', '#b8682a'], bN: ['#ffffff', '#f5ecc2', '#b3ab86'], bB: ['#7fa8d8', '#3f6cb0', '#23488a'], bG: ['#4d74b3', '#2f569a', '#1f3f7c'], bE: ['#e2f4fa', '#a7d4e4', '#5f94b3'], bC: ['#5b6f96', '#22365f', '#0d1b39'], bW: ['#ffffff', '#cfe8f1', '#8fbdd0'], bK: ['#8d93a8', '#343242', '#0f0c16'], bH: ['#ffffff', '#eef4f6', '#9db4c4'], bS: ['#fffbd0', '#f7dc3c', '#a98a10'], bO: ['#ffcdbd', '#e95f3e', '#8f2814'], bM: ['#ffffff', '#c9d3de', '#6b7a92'] };
// STORY=story-build.js renders another story (its own TITLE lines, NOEND to skip the end card) over AUDIO_DIR
const STORY = process.env.STORY || 'story-atom.js';
// the views this story uses: every view registered in the drawing files whose name stands in quotes in the story
const VIEWS = ['N', 'O', 'A', 'D', 'B', 'H', 'C', 'E', 'R', 'M', 'W', 'T', 'K', 'X', 'V'].concat(LIBS.slice(7).flatMap(p => [...fs.readFileSync(p, 'utf8').matchAll(/\b(?:reg|boatView|breach)\('(\w+)'/g)].map(m => m[1]))).filter(v => fs.readFileSync(path.join(here, STORY), 'utf8').includes(`'${v}'`));
// light bloom: what is bright inside the picture frame spreads a soft light around itself (the captions below stay crisp)
const GLOW = `format=gbrp,split[a][b];[b]crop=${FW}:${FH}:${FX}:${FY},scale=${FW / 4}:${FH / 4}:flags=area,lutrgb=r='clip((val-95)*1.35,0,255)':g='clip((val-105)*1.25,0,255)':b='clip((val-135)*1.1,0,255)',split[c][d];[c]gblur=sigma=3[c1];[d]gblur=sigma=14[d1];[c1][d1]blend=all_mode=addition:all_opacity=0.75,scale=${FW}:${FH}:flags=bicubic,pad=${W}:${H}:${FX}:${FY}:black[g];[a][g]blend=all_mode=screen:all_opacity=0.42,format=yuv420p`;
if (process.argv.includes('--glow')) { console.log(GLOW.replace(/,format=yuv420p$/, '')); process.exit(); }
const hatch = id => `<pattern id="${id}" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#f5ecc2" stroke-opacity="0.26" stroke-width="0.3" vector-effect="non-scaling-stroke"/></pattern>`;
const page = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;800&display=block" rel="stylesheet">
<style>html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#1c4286}svg{display:block;position:absolute;left:0;top:0}text{font-family:'Barlow Condensed'}</style></head>
<body><svg id="draw" width="${W}" height="${H}"><defs>
<clipPath id="area"><rect x="${FX}" y="${FY}" width="${FW}" height="${FH}"/></clipPath>
${VIEWS.concat('Z').map(v => hatch('hatch' + v)).join('')}
<radialGradient id="flameG"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.95"/><stop offset="0.35" stop-color="#f3a257" stop-opacity="0.8"/><stop offset="1" stop-color="#f3a257" stop-opacity="0"/></radialGradient>
<radialGradient id="arcG"><stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="0.3" stop-color="#f3a257" stop-opacity="0.7"/><stop offset="1" stop-color="#f3a257" stop-opacity="0"/></radialGradient>
<radialGradient id="vig" cx="0.5" cy="0.48" r="0.72"><stop offset="0.55" stop-color="#081a40" stop-opacity="0"/><stop offset="1" stop-color="#081a40" stop-opacity="0.5"/></radialGradient>
<radialGradient id="coolG"><stop offset="0" stop-color="#cfeaf3" stop-opacity="0.75"/><stop offset="0.45" stop-color="#a7d4e4" stop-opacity="0.28"/><stop offset="1" stop-color="#a7d4e4" stop-opacity="0"/></radialGradient>
<linearGradient id="bodyG" x1="0" y1="0" x2="1" y2="0.12"><stop offset="0" stop-color="#ffffff" stop-opacity="0.22"/><stop offset="0.35" stop-color="#ffffff" stop-opacity="0"/><stop offset="0.6" stop-color="#122650" stop-opacity="0.04"/><stop offset="1" stop-color="#122650" stop-opacity="0.42"/></linearGradient>
<radialGradient id="stageG"><stop offset="0" stop-color="#5b8fd0" stop-opacity="0.55"/><stop offset="0.5" stop-color="#3a69b4" stop-opacity="0.28"/><stop offset="1" stop-color="#1c4286" stop-opacity="0"/></radialGradient>
<radialGradient id="shadG"><stop offset="0" stop-color="#081a40" stop-opacity="0.55"/><stop offset="1" stop-color="#081a40" stop-opacity="0"/></radialGradient>
<linearGradient id="rayG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dff2f7" stop-opacity="0"/><stop offset="0.12" stop-color="#dff2f7" stop-opacity="0.42"/><stop offset="0.5" stop-color="#bfe0ea" stop-opacity="0.13"/><stop offset="1" stop-color="#a7d4e4" stop-opacity="0"/></linearGradient>
<linearGradient id="lampG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.55"/><stop offset="1" stop-color="#f5ecc2" stop-opacity="0.04"/></linearGradient>
<radialGradient id="silt"><stop offset="0" stop-color="#c9bd97" stop-opacity="0.85"/><stop offset="0.45" stop-color="#a99f80" stop-opacity="0.5"/><stop offset="1" stop-color="#8d8a72" stop-opacity="0"/></radialGradient>
<radialGradient id="sootG"><stop offset="0" stop-color="#0a0a18" stop-opacity="0.9"/><stop offset="0.5" stop-color="#141327" stop-opacity="0.55"/><stop offset="1" stop-color="#1b1b36" stop-opacity="0"/></radialGradient>
<radialGradient id="yelG"><stop offset="0" stop-color="#fff7b8" stop-opacity="0.9"/><stop offset="0.45" stop-color="#f7dc3c" stop-opacity="0.45"/><stop offset="1" stop-color="#f7dc3c" stop-opacity="0"/></radialGradient>
<radialGradient id="hazeG"><stop offset="0" stop-color="#ffd48a" stop-opacity="0.8"/><stop offset="0.5" stop-color="#ffc673" stop-opacity="0.4"/><stop offset="1" stop-color="#ffb257" stop-opacity="0"/></radialGradient>
<radialGradient id="dofK"><stop offset="0" stop-color="#0c1c44" stop-opacity="0.85"/><stop offset="0.55" stop-color="#122a5e" stop-opacity="0.6"/><stop offset="1" stop-color="#1c4286" stop-opacity="0"/></radialGradient>
<radialGradient id="dofW"><stop offset="0" stop-color="#e4f2f8" stop-opacity="0.8"/><stop offset="0.5" stop-color="#b9d9ea" stop-opacity="0.5"/><stop offset="1" stop-color="#7fb0d8" stop-opacity="0"/></radialGradient>
<radialGradient id="dofP"><stop offset="0" stop-color="#ffc98a" stop-opacity="0.8"/><stop offset="0.5" stop-color="#f3a257" stop-opacity="0.45"/><stop offset="1" stop-color="#f3a257" stop-opacity="0"/></radialGradient>
<radialGradient id="deepG"><stop offset="0" stop-color="#0a1a42" stop-opacity="0"/><stop offset="0.6" stop-color="#0a1a42" stop-opacity="0.12"/><stop offset="1" stop-color="#081638" stop-opacity="0.6"/></radialGradient>
<radialGradient id="puff"><stop offset="0" stop-opacity="0.9" stop-color="#fff"/><stop offset="1" stop-opacity="0" stop-color="#fff"/></radialGradient>
${Object.entries(BALLS).map(([k, c]) => `<radialGradient id="${k}" cx="0.36" cy="0.3" r="0.75"><stop offset="0" stop-color="${c[0]}"/><stop offset="0.42" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>`).join('')}
<pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#a7d4e4" stroke-opacity="0.08" stroke-width="1"/></pattern>
<pattern id="grid5" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M120 0H0V120" fill="none" stroke="#a7d4e4" stroke-opacity="0.16" stroke-width="1"/></pattern>
</defs><rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="url(#grid)"/><rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="url(#grid5)"/>
<g clip-path="url(#area)"><g id="stage"></g>
<g id="views">${VIEWS.concat('Z').map(v => `<svg id="w${v}"${v === 'Z' ? ' style="mix-blend-mode:plus-lighter"' : ''} x="${FX}" y="${FY}" width="${FW}" height="${FH}" preserveAspectRatio="xMidYMid slice"><g id="g${v}"></g></svg>`).join('\n')}</g>
</g><rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="url(#vig)"/></svg>
<svg id="ui" width="${W}" height="${H}"></svg></body></html>`;
const client = () => {
  const FKL = window.Nuc, { FX, FY, FW, FH, FPS, LOOP0, LOOPD, VIEWS, VERT, W, FULL, CAPS, FS } = window.LAYOUT, CX = W / 2;
  // a vertical frame shows less width: a shot keeps its centre and shows VW of its 16:9 width (cam.vw overrides)
  const VW = VERT ? (window.VW || 0.5) : 1;
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const lerp = (a, b, u) => a + (b - a) * u;
  const L = window.TIMING, Wd = window.WORDS, B = window.BEATS;
  const LEND = L[L.length - 1].end, DUR = VERT ? LEND + LOOP0 + LOOPD : LEND + window.TAILS;
  const val = (v, t) => typeof v === 'function' ? v(t) : v, TWC = document.createElement('canvas').getContext('2d');
  const tw = s => { TWC.font = '600 28px "Barlow Condensed"'; return TWC.measureText(s).width + 2.8 * s.length; };
  const wordAt = (line, w) => { w = w.toLowerCase(); const x = Wd.find(q => q.line === line && q.w.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(w)); if (!x) throw new Error('no word ' + w + ' in line ' + line); return x.start; };
  const beatStart = b => b.word ? wordAt(b.line, b.word) - 0.2 : b.line === 0 ? 0 : L[b.line].start - 0.15;
  const beatEnd = k => k + 1 < B.length ? beatStart(B[k + 1]) : DUR;
  window.BEATLIST = () => ({ dur: DUR, ev: window.EV, beats: B.map((b, k) => ({ view: b.view, a: beatStart(b), b: beatEnd(k), o: b.o || {}, s: b.s || {} })) });
  const beatAt = t => { let k = 0; for (let i = 0; i < B.length; i++) if (t >= beatStart(B[i])) k = i; return k; };
  let chNow = 0; B.forEach(b => { if (b.ch !== undefined) chNow = b.ch; b.chapter = chNow; });
  // the press state, integrated once so every render is identical: each key follows its beat's target smoothly
  // continuous drawing state: each key eases toward its beat's target, integrated once so every render is identical
  const SM = { sep: 3.2, push: 5, glue: 5, near: 1.6, far: 1.6, one: 5, tg: 3, fill: 40, rod: 2.6, pow: 1.9, boil: 1.5, spinV: 2 };
  // b.s: { key: value } eases per view: it holds until the next beat of the same view that sets it, starts at its target when
  // the picture cuts to the view, and [from, to] runs over the spoken line (or b.rampD seconds). b.rate: how fast it eases.
  const NS = Math.ceil(DUR * FPS) + 2, VS = {}, VI = {};
  { const keys = {}; B.forEach(b => { for (const k in b.s || {}) (keys[b.view] = keys[b.view] || new Set()).add(k); });
    for (const v in keys) for (const k of keys[v]) { const A = VS[v + ':' + k] = new Float64Array(NS), I = B.map((b, i) => b.view === v && b.s && k in b.s ? i : -1).filter(i => i >= 0); let x = null, was = -1;
      const goal = (i, t) => { let j = -1; for (const q of I) if (q <= i) j = q; if (j < 0) { const y = B[I[0]].s[k]; return Array.isArray(y) ? y[0] : y; } const b = B[j], y = b.s[k]; if (!Array.isArray(y)) return y; const d = b.rampD || Math.max(0.6, L[b.line].end - L[b.line].start); const u = Math.min(1, Math.max(0, (t - beatStart(b)) / d)); return lerp(y[0], y[1], b.lin ? u : u * u * (3 - 2 * u)); };
      for (let n = 0; n < NS; n++) { const t = n / FPS, i = beatAt(t), g = goal(i, t); if (x === null || (i !== was && B[i].view === v && (i === 0 || B[i - 1].view !== v))) x = g; else x = lerp(x, g, 1 - Math.exp(-(B[i].rate || 3.2) / FPS)); was = i; A[n] = x; } const J = VI[v + ':' + k] = new Float64Array(NS); for (let n = 1; n < NS; n++) J[n] = J[n - 1] + (A[n] + A[n - 1]) / 2 / FPS; } }
  const N = NS, ST8 = {}, TH = new Float64Array(N); let th = 0; const DEF = {}; for (const k in SM) ST8[k] = new Float64Array(N);
  { const v = {}; const tgt = (b, k, t) => { const since = t - beatStart(b);
      let j = B.indexOf(b); for (; j >= 0; j--) if (B[j][k] !== undefined) break; if (j < 0) return DEF[k] !== undefined ? DEF[k] : 0;
      const x = B[j][k]; if (!Array.isArray(x)) return x; if (j !== B.indexOf(b)) return x[1];
      const d = Math.max(0.6, (b.rampD || (L[b.line].end - L[b.line].start))); return lerp(x[0], x[1], ease(since / d)); };
    for (const k in SM) v[k] = tgt(B[0], k, 0);
    for (let n = 0; n < N; n++) { const t = n / FPS, b = B[beatAt(t)];
      for (const k in SM) { let g = tgt(b, k, t);
        v[k] = lerp(v[k], g, 1 - Math.exp(-SM[k] / FPS)); ST8[k][n] = v[k]; }
      th += v.spinV / FPS; TH[n] = th; } }
  const at = (arr, t) => arr[Math.min(N - 1, Math.max(0, Math.round(t * FPS)))];
  // the moments the drawings act on: at(line, word, shift)
  if (window.EVENTS) window.EVENTS((line, w, d = 0) => (w ? wordAt(line, w) : L[line].start) + d);
  window.EV = window.EV || {}; const runOf = t => { const G = window.EV.gens; window.T_ = t; if (!G) { window.EV.gen = window.EV.gen || [0]; return; } let g = G[0]; for (const q of G) if (t >= q.from) g = q; window.EV.gen = g.gen; };
  const K = {}; for (const v of VIEWS) K[v] = FKL['K' + v];
  const sg = x => Math.abs(x) < 0.5 ? 0 : Math.sign(x);
  const X = (fn, f2) => (t, o) => fn(t, Object.assign({}, o, f2(o)));
  const VIEW = {}; for (const v of VIEWS) VIEW[v] = FKL['view' + v];
  // a value over a beat: a number, or [from, to] eased over the beat's spoken line
  const ramp = (v, b, since, k) => { if (v === undefined) return undefined; if (!Array.isArray(v)) return v; const d = Math.max(0.6, (L[b.line].end - L[b.line].start)); return lerp(v[0], v[1], ease(since / d)); };
  const camBox = (v, c) => { const w = c.w * (VERT ? (c.vw || VW) : FULL ? (c.fs || FS) : 1), h = w * FH / FW; return [c.p[0] - w / 2, c.p[1] - h / 2, w, h]; };
  const T = (x, y, size, txt, { w = 600, fill = '#a7d4e4', anchor = 'start', ls = 0.06, op = 1, stroke = false } = {}) =>
    `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-weight="${w}" font-size="${size}" fill="${fill}" fill-opacity="${op}" letter-spacing="${(size * ls).toFixed(2)}"${stroke ? ` stroke="${FULL ? '#0e2860' : '#1c4286'}" stroke-opacity="${op}" stroke-width="${size * 0.18}" stroke-linejoin="round" paint-order="stroke"` : ''}>${txt}</text>`;
  const chunks = []; let cur = [];
  Wd.forEach((w, i) => { cur.push(w); const end = /[.!?]$/.test(w.w) || (/[,:]$/.test(w.w) && cur.length >= 3) || i === Wd.length - 1 || Wd[i + 1].line !== w.line; if (cur.length === (w.line <= window.INTRO_END ? 3 : VERT ? 4 : 6) || end) { chunks.push(cur); cur = []; } });
  // the state of one beat at time t
  const USED = {}; for (const key in SM) USED[key] = B.some(b => b[key] !== undefined);
  const optsOf = (k, t) => {
    const b = B[k], o = Object.assign({}, b.o || {}); if (typeof o.lit !== 'string') o.lit = Object.assign({}, o.lit || {});
    const n = Math.min(N - 2, Math.max(1, Math.round(t * FPS)));
    for (const key in SM) if (USED[key]) o[key] = ST8[key][n]; // only the old whole-video keys a story really sets
    for (const q in VS) { const [v, key] = q.split(':'); if (v === b.view) o[key] = VS[q][n]; }
    o.$ = {}; for (const q in VI) { const [v, key] = q.split(':'); if (v === b.view) o.$[key] = VI[q][n]; } // the setting added up over time: what t * setting would be at an even speed
    if (USED.spinV) { o.spin = TH[n]; o.th = TH[n]; }
    if (b.lit) o.lit = Object.assign({}, b.lit);
    
    return o;
  };
  const render = (v, t, o, vb, id = v) => {
    const g = document.getElementById('g' + id), w = document.getElementById('w' + id);
    w.setAttribute('viewBox', vb.map(x => x.toFixed(3)).join(' '));
    const hs = 7 * vb[2] / FW, hp = document.getElementById('hatch' + id); hp.setAttribute('width', hs); hp.setAttribute('height', hs); hp.firstElementChild.setAttribute('y2', hs);
    g.innerHTML = VIEW[v](t, o).replace(/url\(#hatch\)/g, `url(#hatch${id})`);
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
  // behind drawings without a background of their own: a soft light that breathes, and dust drifting through it
  const hs = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const stage = t => { let s = `<ellipse cx="${(FX + FW * (0.5 + 0.03 * Math.sin(t * 0.21))).toFixed(1)}" cy="${(FY + FH * (0.47 + 0.03 * Math.sin(t * 0.17 + 1))).toFixed(1)}" rx="${(FW * 0.52).toFixed(1)}" ry="${(FH * 0.62).toFixed(1)}" fill="url(#stageG)" opacity="${(0.9 + 0.1 * Math.sin(t * 0.6)).toFixed(3)}"/>`;
    for (let i = 0; i < 46; i++) { const d = 0.3 + 0.7 * hs(i * 3), x = FX + (((hs(i) * FW + t * (6 + 16 * d) + 14 * Math.sin(t * 0.4 + i)) % FW) + FW) % FW, y = FY + (((hs(i * 7) * FH - t * (3 + 9 * d)) % FH) + FH) % FH; s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.8 + 2.4 * d * d).toFixed(2)}" fill="#dff2f7" opacity="${(0.4 * d * (0.55 + 0.45 * Math.sin(t * 1.1 + i * 2.3))).toFixed(3)}"/>`; }
    document.getElementById('stage').innerHTML = s; };
  window.frame = t => { window.T_ = t; stage(t);
    const k = window.BEATK = beatAt(t), b = B[k], pb = B[Math.max(0, k - 1)], since = t - beatStart(b);
    const out = k > 0 && since < 0.35 ? 1 - sm(since / 0.35) : 0;
    const switching = k > 0 && pb.view !== b.view, x = switching ? sm(since / 0.4) : 1;
    const u = ease(since / (b.camT || 1.2));
    const pushed = (q, z) => [q[0] + q[2] * (1 - z) / 2, q[1] + q[3] * (1 - z) / 2, q[2] * z, q[3] * z];
    const vbNow = camBox(b.view, b.cam);
    // the width changes by an even factor per second, and the centre follows the width, so a dive from a stadium to a pea works
    const zoom = (a, b, u) => { const w = a[2] * Math.pow(b[2] / a[2], u), h = w * FH / FW, k = Math.abs(b[2] / a[2] - 1) < 0.02 ? u : (w - a[2]) / (b[2] - a[2]), x = lerp(a[0] + a[2] / 2, b[0] + b[2] / 2, k), y = lerp(a[1] + a[3] / 2, b[1] + b[3] / 2, k); return [x - w / 2, y - h / 2, w, h]; };
    runOf(t);
    // where the camera stands s seconds into beat i: it moves on from where the beat before really left it, also when that move was cut short; and a slow push-in on every held shot, so nothing sits dead still
    const box = (i, s) => { const q = B[i], to = camBox(q.view, q.cam), len = beatEnd(i) - beatStart(q); return pushed(i === 0 || B[i - 1].view !== q.view ? to : zoom(box(i - 1, beatEnd(i - 1) - beatStart(B[i - 1])), to, ease(s / (q.camT || 1.2))), 1 - 0.05 * sm(s / Math.max(0.5, len))); };
    const vb = box(k, since), vbPrev = k > 0 ? box(k - 1, beatStart(b) - beatStart(pb)) : vbNow;
    const o = optsOf(k, t);
    render(b.view, t, o, vb);
    document.getElementById('w' + b.view).setAttribute('opacity', x.toFixed(3));
    const prevV = switching && x < 1 ? pb.view : null;
    if (prevV) { render(prevV, t, optsOf(k - 1, t), vbPrev); document.getElementById('w' + prevV).setAttribute('opacity', (1 - x).toFixed(3)); }
    // same shot, new beat: what the beat before lit (and its other drawing switches) fades out on top, so nothing snaps on or off
    { const gz = document.getElementById('gZ'), wz = document.getElementById('wZ'), po = k > 0 && !switching && since < 0.35 ? optsOf(k - 1, t) : null;
      const keys = po ? [...new Set(Object.keys(pb.o || {}).concat(Object.keys(b.o || {})))] : [], o2 = po ? Object.assign({}, o) : null;
      keys.forEach(key => { o2[key] = po[key]; });
      if (po && keys.length && JSON.stringify(keys.map(key => o[key])) !== JSON.stringify(keys.map(key => po[key]))) { render(b.view, t, o2, vb, 'Z'); const zo = 1 - sm(since / 0.35); wz.setAttribute('opacity', zo.toFixed(3)); document.getElementById('w' + b.view).setAttribute('opacity', (1 - zo).toFixed(3)); } // added up inside #views, so see-through parts are never drawn twice
      else { wz.setAttribute('opacity', '0'); gz.innerHTML = ''; } document.getElementById('views').style.isolation = gz.innerHTML ? 'isolate' : ''; }
    for (const v of VIEWS) if (v !== b.view && v !== prevV) { document.getElementById('w' + v).setAttribute('opacity', '0'); document.getElementById('g' + v).innerHTML = ''; }
    const scr = (v, lb, box) => { const q = lb.proj ? lb.at : K[v].P(lb.at); return [FX + (q[0] - box[0]) / box[2] * FW, FY + (q[1] - box[1]) / box[3] * FH]; };
    let ui = '';
    if (FULL) { // the name of the chapter for its first seconds, then only the channel name, small
      const ch = b.chapter, title = ch === 0 ? window.CH[0] : `${String(ch).padStart(2, '0')}  ${window.CH[ch]}`, a = window.TITLE ? 0 : sm((t - 0.25) / 0.5) * (1 - sm((t - 4.6) / 0.7));
      // soft shade in the corners with text, so it reads on top of any drawing
      ui += `<ellipse cx="120" cy="1060" rx="900" ry="230" fill="url(#shadG)"/><ellipse cx="120" cy="40" rx="800" ry="${(150 + 80 * a).toFixed(1)}" fill="url(#shadG)"/>`;
      ui += T(44, 62, 26, 'HOW SH*T WORKS', { ls: 0.16, op: 0.8, stroke: true }); if (a > 0.01) ui += T(44, 124, 60, title, { w: 800, fill: '#f5ecc2', ls: 0.03, op: a, stroke: true });
      const st = (q, a) => T(44, 1080 - 92, 64, val(q.stamp, t), { w: 800, fill: '#f3a257', ls: 0.04, op: a, stroke: true });
      if (b.stamp) ui += st(b, Math.min(1, since / 0.25)); else if (pb.stamp && k > 0 && since < 0.25 && pb.chapter === b.chapter) ui += st(pb, 1 - since / 0.25);
    } else {
    ui = `<rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="none" stroke="#a7d4e4" stroke-opacity="0.45" stroke-width="2"/>`;
    for (const [px, py, dx, dy] of [[FX, FY, 1, 1], [FX + FW, FY, -1, 1], [FX, FY + FH, 1, -1], [FX + FW, FY + FH, -1, -1]]) ui += `<path d="M${px} ${py + dy * 34}V${py}H${px + dx * 34}" fill="none" stroke="#f5ecc2" stroke-width="5"/>`;
    const HY = VERT ? 160 : 50, TY = VERT ? 236 : 108; ui += T(FX + 4, HY, VERT ? 28 : 26, 'HOW SH*T WORKS', { ls: 0.16 }) + T(FX + FW, HY, VERT ? 28 : 26, window.TAG, { anchor: 'end', ls: 0.12, fill: '#f3a257', w: 800 });
    const ch = b.chapter, title = ch === 0 ? window.CH[0] : `${String(ch).padStart(2, '0')}  ${window.CH[ch]}`;
    ui += T(FX, TY, 54, title, { w: 800, fill: '#f5ecc2', ls: 0.03 });
    const SX = VERT ? FX : FX + title.length * 25.5 + 36, SY = VERT ? TY + 62 : TY, SS = VERT ? 46 : 54;
    if (b.stamp) { const a = Math.min(1, since / 0.25); ui += T(SX, SY, SS, val(b.stamp, t), { w: 800, fill: '#f3a257', ls: 0.05, op: a }); }
    else if (pb.stamp && k > 0 && since < 0.25 && pb.chapter === b.chapter) { ui += T(SX, SY, SS, val(pb.stamp, t), { w: 800, fill: '#f3a257', ls: 0.05, op: 1 - since / 0.25 }); }
    }
    // big title over the opening shot
    // the question from frame 0 (no fade-in), held through the hook, then it fades
    if (k <= 1 && window.TITLE) { const a = k === 0 ? 1 : 1 - sm(since / 0.6);
      // centred, inside the middle 608 px, so YouTube's vertical crop of the intro keeps it whole
      if (a > 0.01 && window.TITLE) ui += `<g opacity="${a.toFixed(3)}">` + window.TITLE.map(([tx, y, sz, col]) => T(CX, FY + y, sz, tx, { w: 800, fill: col, ls: 0.03, anchor: 'middle', stroke: true })).join('') + `</g>`;
      else if (a > 0.01 && window.OLDTITLE) ui += `<g opacity="${a.toFixed(3)}">` + T(960, FY + 100, 60, 'HOW DOES AN', { w: 800, fill: '#f5ecc2', ls: 0.04, anchor: 'middle', stroke: true }) + T(960, FY + 230, 140, 'OIL RIG', { w: 800, fill: '#f5ecc2', ls: 0.02, anchor: 'middle', stroke: true }) + T(960, FY + 360, 140, 'WORK?', { w: 800, fill: '#f3a257', ls: 0.02, anchor: 'middle', stroke: true }) + `</g>`; }
    // readouts at the bottom of the frame
    { const rv = b.readout ? b : out > 0 && pb.readout ? pb : null, rop = rv === b ? 0.9 : 0.9 * out;
      if (rv) { const rs = val(rv.readout, t); ui += FULL ? T(44, FH - 44, 32, rs, { ls: 0.1, op: rop, stroke: true }) : `<rect x="${FX + 10}" y="${FY + FH - 54}" width="${28 + tw(rs)}" height="44" fill="#1c4286" fill-opacity="${0.82 * rop / 0.9}"/>` + T(FX + 24, FY + FH - 22, 28, rs, { ls: 0.1, op: rop, stroke: true }); } }
    // callouts; the beat before fades its own out instead of cutting
    const callouts = (bb, box, fade) => { let s = ''; (bb.labels || []).forEach((lb, i) => { const a = fade !== undefined ? fade : Math.min(1, Math.max(0, (since - 0.35 - i * 0.35) / 0.25)) * (switching ? x : 1); if (a <= 0) return;
      let ui = '';
      const [px, py] = scr(bb.view, lb, box); const wTxt = Math.max(lb.text.length * 25 + 10, lb.sub ? lb.sub.length * 15.5 : 0);
      const tx = Math.min(FX + FW - 30 - wTxt, Math.max(FX + 30, px + lb.dx)), ty = Math.min(FY + FH - 110, Math.max(FY + 70, py + lb.dy));
      ui += `<g opacity="${a.toFixed(3)}"><circle cx="${px}" cy="${py}" r="6" fill="#f5ecc2"/><circle cx="${px}" cy="${py}" r="13" fill="none" stroke="#f5ecc2" stroke-width="2.5"/>`;
      const ex = px < tx ? tx : px > tx + wTxt ? tx + wTxt : px;
      ui += `<polyline points="${px},${py} ${px},${ty + 12} ${ex},${ty + 12}" fill="none" stroke="#f5ecc2" stroke-width="2.5"/><line x1="${tx}" y1="${ty + 12}" x2="${tx + wTxt}" y2="${ty + 12}" stroke="#f5ecc2" stroke-width="2.5"/>`;
      ui += T(tx, ty, 48, lb.text, { w: 800, fill: '#f5ecc2', ls: 0.03, stroke: true }) + (lb.sub ? T(tx, ty + 48, 28, lb.sub, { w: 600, ls: 0.08, stroke: true }) : '') + `</g>`; s += ui; }); return s; };
    ui += callouts(b, vb);
    if (out > 0) ui += callouts(pb, switching ? vbPrev : vb, out);
    if (POP) { const d = t - POP.s, Ln = POP.len; if (d > 0 && d < Ln) { const ein = sm(d / 0.7), eout = sm((d - (Ln - 0.8)) / 0.8), a = ein * (1 - eout);
      const xs = FX + FW - 600, ys = FY + 30 + 24 * (1 - ein) - 12 * eout; ui += `<g opacity="${a.toFixed(3)}">` + cta(xs, ys, 0.9, (d - 1.4) / 0.9) + `</g>`; } }
    if (b.cta && t < LEND + (VERT ? LOOP0 + LOOPD : 0.3)) { const a = sm((since - 0.35) / 0.5); ui += `<g opacity="${a.toFixed(3)}">` + cta(CX - 280, FY + FH - 130, 1, (since - 2.4) / 0.9) + `</g>`; }
    // caption
    let ci = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i][0].start - 0.08) ci = i;
    if (ci >= 0 && CAPS) { const chk = chunks[ci], last = chk[chk.length - 1]; const nextStart = ci + 1 < chunks.length ? chunks[ci + 1][0].start - 0.08 : 1e9;
      if (t < Math.min(nextStart, last.end + 0.7)) {
        let on = -1; chk.forEach((w, j) => { if (t >= w.start - 0.03) on = j; }); if (on >= 0 && t > chk[on].end + 0.25) on = -1;
        const spans = chk.map((w, j) => `<tspan fill="${j === on ? '#f3a257' : '#f5ecc2'}">${w.w.replace(/&/g, '&amp;')}</tspan>`).join(' ');
        ui += `<text x="${CX}" y="${VERT ? FY + FH + 120 : 1018}" text-anchor="middle" font-weight="800" font-size="${VERT ? 64 : 58}" stroke="#1c4286" stroke-width="12" stroke-linejoin="round" paint-order="stroke">${spans}</text>`; } }
    if (t > LEND + 0.3 && !window.NOEND && !VERT) { const a = Math.min(1, (t - LEND - 0.3) / 0.8);
      ui += `<g opacity="${a.toFixed(3)}"><rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="#1c4286" fill-opacity="0.82"/>` + T(960, 520, 130, 'HOW SH*T WORKS', { w: 800, fill: '#f5ecc2', anchor: 'middle', ls: 0.04 }) + T(960, 590, 40, 'MACHINES, EXPLAINED', { anchor: 'middle', ls: 0.14 }) + cta(960 - 280, 650, 1, 1) + `</g>`; }
    // chapters open and close through the ground colour, so the joins are soft (FADE: [seconds in, seconds out])
    if (window.FADE) { const a = Math.max(window.FADE[0] ? 1 - sm(t / window.FADE[0]) : 0, window.FADE[1] ? sm((t - (DUR - window.FADE[1])) / (window.FADE[1] - 1 / FPS)) : 0); if (a > 0.004) ui += `<rect width="${W}" height="1080" fill="#1c4286" fill-opacity="${a.toFixed(3)}"/>`; }
    document.getElementById('ui').innerHTML = ui;
    { const lp = document.getElementById('loop'), e = LEND + LOOP0;
      if (lp) lp.style.opacity = t <= e ? '0' : Math.min(1, (t - e) / (LOOPD - 2 / FPS)).toFixed(3); }
  };
};
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: +process.env.DSF || 1 });
  await pg.setContent(page, { waitUntil: 'networkidle' });
  if (process.env.VIVID === '1') await pg.evaluate(() => { window.VIVID = 1; const V = () => { for (const [id, a] of [['flameG', [['0', '#fff6dc', 0.95], ['0.3', '#ffb04a', 0.8], ['0.58', '#ff7f1f', 0.34], ['1', '#e8590c', 0]]], ['arcG', [['0', '#ffffff', 0.95], ['0.26', '#ffb04a', 0.7], ['0.55', '#ff7f1f', 0.28], ['1', '#e8590c', 0]]]]) { const g = document.getElementById(id); if (g) g.innerHTML = a.map(([o, c, p]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${p}"/>`).join(''); } }; V(); });
  for (const p of LIBS) await pg.addScriptTag({ path: p }); pg.on('pageerror', e => { console.log('PAGE ERROR', e.message); });
  await pg.evaluate(([L, Wd, Y]) => { window.TIMING = L; window.WORDS = Wd; window.LAYOUT = Y; window.TAILS = Y.TAIL; }, [timing, words, { FX, FY, FW, FH, FPS, LOOP0, LOOPD, VIEWS, VERT, W, TAIL, FULL, CAPS, FS }]);
  await pg.addScriptTag({ path: path.join(here, STORY) });
  await pg.evaluate(`(${client.toString()})()`); await pg.evaluate(async () => { for (const w of [500, 600, 800]) await document.fonts.load(w + ' 28px "Barlow Condensed"'); await document.fonts.ready; });
  // the Short: a lossless copy of frame 0 on top of the page, for the loop at the end
  if (VERT) { await pg.evaluate(() => window.frame(0)); const first = await pg.screenshot({ type: 'png' });
    await pg.evaluate(async src => { const im = document.createElement('img'); im.id = 'loop'; im.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0'; im.src = src; document.body.appendChild(im); await im.decode(); }, 'data:image/png;base64,' + first.toString('base64')); }
  if (process.argv.includes('--beats')) { console.log(JSON.stringify(await pg.evaluate(() => window.BEATLIST()))); await b.close(); return; } // the shots and event times, for sound.py
  const stills = arg('--stills');
  if (stills) { const sd = path.resolve(here, arg('--stilldir') || 'stills'); fs.mkdirSync(sd, { recursive: true });
    for (const t of stills.split(',').map(Number)) { await pg.evaluate(t => window.frame(t), t); const f = path.join(sd, `t${t.toFixed(2)}.png`); await pg.screenshot({ path: f }); console.log(f); }
    await b.close(); return; }
  if (arg('--crowd')) { // do two people cover each other? local box of a figure: 44 wide, 178 high
    const step = +arg('--crowd'), hits = {}; let seen = 0; for (let t = 0.05; t < DUR; t += step) { const r = await pg.evaluate(t => { window.frame(t); const G = [...document.querySelectorAll('g.ppl')].filter(g => { if (g.closest('#gZ')) return false; let e = g, o = 1; while (e && e.getAttribute) { const q = e.getAttribute('opacity') || (e.style && e.style.opacity); if (q) o *= +q; e = e.parentNode; } return o > 0.15; }); const B = G.map(g => { const sw = g.querySelector('.swm'), m = (sw || g).getScreenCTM(), q = (sw ? [[-118, -26], [66, -26], [66, 26], [-118, 26]] : [[-21, -178], [21, -178], [21, 0], [-21, 0]]).map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]), X = q.map(p => p[0]), Y = q.map(p => p[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; }); let w = 0; const cut = B.map(b => [Math.max(b[0], 40), Math.max(b[1], 128), Math.min(b[2], 1880), Math.min(b[3], 936)]).filter(b => b[2] > b[0] && b[3] > b[1]); for (let i = 0; i < cut.length; i++) for (let j = i + 1; j < cut.length; j++) { const a = cut[i], b = cut[j], u = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), v = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); if (u > 0 && v > 0) w = Math.max(w, u * v / Math.min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1]))); } const bt = window.BEATS[window.BEATK]; return [w, cut.length, bt ? bt.view + ' ' + JSON.stringify(bt.line) : '?']; }, t); seen += r[1]; if (r[0] > 0.05) { const h = hits[r[2]] || (hits[r[2]] = [r[0], t, 0, r[1]]); h[2]++; if (r[0] > h[0]) { h[0] = r[0]; h[1] = t; } } }
    for (const [k, h] of Object.entries(hits)) console.log(STORY.slice(6, 8), k, `worst ${(100 * h[0]).toFixed(0)}% at ${h[1].toFixed(2)} s, ${h[2]} samples, ${h[3]} people`); console.log(STORY.slice(6, 8), 'figures looked at:', seen); await b.close(); return; }
  if (process.argv.includes('--motion')) { // every frame: does anybody jump, race, or turn into somebody else inside a shot? Are there twins?
    const bad = {}, say = (k, t) => { (bad[k] = bad[k] || [t, t, 0])[1] = t; bad[k][2]++; }; let last = null, seen = 0; const n0 = Math.round((+arg('--from') || 0) * FPS), n1 = Math.round((+arg('--to') || DUR) * FPS);
    for (let i = n0; i < n1; i++) { const t = i / FPS, r = await pg.evaluate(t => { window.frame(t); const G = [...document.querySelectorAll('g.ppl')].filter(g => { const w = g.closest('svg'), q = g.parentNode.getAttribute && +(g.parentNode.getAttribute('opacity') || 1); if (q < 0.3) return false; return w && w.id !== 'wZ' && +(w.getAttribute('opacity') || 1) > 0.99 && !g.closest('#gZ'); }); if (!G.length) return null; const v = G[0].closest('svg').id; const vw = +G[0].closest('svg').getAttribute('viewBox').split(' ')[2]; return { v, p: G.map(g => { const m = g.getAttribute('transform').match(/-?[\d.]+/g).map(Number); return [+(g.dataset.i || -1), m[0], m[1], Math.abs(m[m.length - 1]) * 180, +(g.dataset.w || 0), Math.abs(m[m.length - 1]) * 180 * 1840 / vw]; }).filter(q => q[5] > 55) }; }, t);
      if (r && r.p.length) { seen += r.p.length; const ids = r.p.map(q => q[0]).filter(q => q >= 0), tw = ids.filter((q, j) => ids.indexOf(q) !== j); if (tw.length) say(`${r.v} twins`, t);
        if (last && last.v === r.v) { if (last.p.length !== r.p.length) say(`${r.v} ${last.p.length} -> ${r.p.length} people`, t); else r.p.forEach((q, j) => { const l = last.p[j][0] === q[0] ? last.p[j] : last.p.find(l => l[0] === q[0]) || last.p[j]; if (l[0] !== q[0]) say(`${r.v} person ${l[0]} becomes ${q[0]}`, t); const d = Math.hypot(q[1] - l[1], q[2] - l[2]) / q[3]; if (d > 0.09) say(`${r.v} #${j} jumps or races (${d > 0.5 ? 'over half a body' : 'more than 4 m/s'})`, t); if (l[4] && q[4] && Math.abs(q[4] - l[4]) > 0.7) say(`${r.v} #${j} legs race`, t); }); } }
      last = r; }
    for (const k in bad) console.log(STORY.slice(6, 8), k, `${bad[k][0].toFixed(2)}-${bad[k][1].toFixed(2)} s, ${bad[k][2]} frames`); console.log(STORY.slice(6, 8), 'people measured:', seen); await b.close(); return; }
  // --texts STEP: words that are cut off at the edge, lie on top of each other, or on top of a person, with the times it happens
  if (arg('--texts')) { const step = +arg('--texts'), hit = {}; for (let t = 0.1; t < DUR; t += step) { const r = await pg.evaluate(t => { window.frame(t); const W = innerWidth, H = innerHeight, op = e => { let o = 1; for (; e && e.nodeType === 1; e = e.parentNode) { const v = parseFloat(getComputedStyle(e).opacity); o *= isNaN(v) ? 1 : v; } return o; };
        const T = [...document.querySelectorAll('text')].map(e => ({ s: e.textContent.trim(), r: e.getBoundingClientRect(), o: op(e) * parseFloat(getComputedStyle(e).fillOpacity || 1) })).filter(q => q.s && q.o > 0.35 && q.r.width > 6 && q.r.right > 0 && q.r.bottom > 0 && q.r.left < W && q.r.top < H), out = [];
        const M = [...document.querySelectorAll('g.ppl')].filter(e => op(e) > 0.5).map(e => e.getBoundingClientRect()).filter(r => r.width > 4 && r.right > 0 && r.left < W && r.bottom > 0 && r.top < H), ov = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
        T.forEach((a, i) => { const m = Math.min(a.r.left, a.r.top, W - a.r.right, H - a.r.bottom); if (m < W * 0.004) out.push('EDGE ' + a.s); T.slice(i + 1).forEach(b => { if (a.s === b.s) return; const v = ov(a.r, b.r); if (v > 0.08 * Math.min(a.r.width * a.r.height, b.r.width * b.r.height)) out.push('OVER ' + a.s + ' / ' + b.s); }); M.forEach(p => { if (ov(a.r, p) > 0.06 * a.r.width * a.r.height) out.push('PERSON ' + a.s); }); }); return [...new Set(out)]; }, t); for (const k of r) (hit[k] = hit[k] || []).push(t); }
    for (const [k, v] of Object.entries(hit)) console.log(k, '|', v.length, 'x |', v[0].toFixed(1), '-', v[v.length - 1].toFixed(1)); await b.close(); return; }
  // --scan FILE: every frame small (DSF=0.25), one picture after the other, for a quick look for jumps before the real renders
  if (arg('--scan')) { const w = fs.createWriteStream(arg('--scan')), n = Math.round(DUR * FPS); for (let i = 0; i < n; i++) { await pg.evaluate(t => window.frame(t), i / FPS); w.write(await pg.screenshot({ type: 'jpeg', quality: 90 })); } await new Promise(r => w.end(r)); await b.close(); return; }
  const out = arg('--out') || path.join(here, 'atom.mp4');
  // --hash FILE: write a checksum of every drawn frame, to compare whole renders; without --out nothing is encoded
  const hf = arg('--hash') ? fs.createWriteStream(path.resolve(here, arg('--hash'))) : null, sha = b => require('crypto').createHash('sha1').update(b).digest('hex');
  const ff = hf && !arg('--out') ? null : spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-ss', String(+arg('--from') || 0), '-i', path.join(A, 'narration.wav'),
    '-filter_complex', `[0:v]${GLOW}[v]`, '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-af', 'apad', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  // --from / --to (seconds): one stretch of the video, picture only in time with the sound
  const n = Math.min(Math.round(DUR * FPS), arg('--to') ? Math.round(+arg('--to') * FPS) : 1e9), i0 = Math.round((+arg('--from') || 0) * FPS), t0 = Date.now();
  for (let i = i0; i < n; i++) { await pg.evaluate(t => window.frame(t), i / FPS);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 92 }); if (hf) hf.write(`${i} ${sha(buf)}\n`); if (ff && !ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 900 === 0) console.log(`frame ${i}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
  if (hf) await new Promise(r => hf.end(r)); if (ff) { ff.stdin.end(); await new Promise(r => ff.on('close', r)); } await b.close(); console.log('wrote', out, 'duration', DUR.toFixed(1));
})();
