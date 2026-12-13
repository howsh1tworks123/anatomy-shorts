// Renders the long Boeing 737-800 video (1920x1080): node render.js [--stills t1,t2,...] [--stilldir dir] [--out file]
// Frames come from a page in headless Chromium; ffmpeg joins them with the narration. Test with placeholder timing:
// AUDIO_DIR=<dir with timing.json and words.json> node render.js --stills ...
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), { chromium } = require('playwright');
const here = __dirname, PLANE_JS = path.join(here, '..', 'plane-brakes', 'plane.js'), A = process.env.AUDIO_DIR || path.join(here, 'audio');
const timing = JSON.parse(fs.readFileSync(path.join(A, 'timing.json'))), words = JSON.parse(fs.readFileSync(path.join(A, 'words.json')));
const args = process.argv.slice(2), arg = k => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const FPS = 30, TAIL = 4, DUR = timing[timing.length - 1].end + TAIL;
const W = 1920, H = 1080, FX = 40, FY = 128, FW = 1840, FH = 808;
const hatch = id => `<pattern id="${id}" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#f5ecc2" stroke-opacity="0.26" stroke-width="0.3" vector-effect="non-scaling-stroke"/></pattern>`;
const VIEWS = ['A', 'B', 'C', 'D', 'E', 'G', 'H', 'J', 'K', 'L', 'M'];
const PARTS_JS = path.join(here, 'parts.js');  // close-up cutaways: fuselage barrel (K), tail cone (L), hydraulic actuator (M)
const ENGINE_JS = path.join(here, '..', 'jet-engine', 'engine.js');  // the detailed turbofan from the jet engine Short (view J)
const page = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;800&display=block" rel="stylesheet">
<style>html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#1c4286}svg{display:block;position:absolute;left:0;top:0}text{font-family:'Barlow Condensed'}</style></head>
<body><svg id="draw" width="${W}" height="${H}"><defs>
<clipPath id="area"><rect x="${FX}" y="${FY}" width="${FW}" height="${FH}"/></clipPath>
${VIEWS.concat('X').map(v => hatch('hatch' + v)).join('')}
<radialGradient id="flameG"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.95"/><stop offset="0.35" stop-color="#f3a257" stop-opacity="0.8"/><stop offset="1" stop-color="#f3a257" stop-opacity="0"/></radialGradient>
<pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#a7d4e4" stroke-opacity="0.08" stroke-width="1"/></pattern>
<pattern id="grid5" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M120 0H0V120" fill="none" stroke="#a7d4e4" stroke-opacity="0.16" stroke-width="1"/></pattern>
</defs><rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="url(#grid)"/><rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="url(#grid5)"/>
<g clip-path="url(#area)">
${VIEWS.concat('X').map(v => `<svg id="w${v}" x="${FX}" y="${FY}" width="${FW}" height="${FH}" preserveAspectRatio="xMidYMid slice"><g id="g${v}"></g></svg>`).join('\n')}
</g></svg>
<svg id="ui" width="${W}" height="${H}"></svg></body></html>`;
const client = () => {
  const E = window.Plane, { FX, FY, FW, FH, FPS, VIEWS } = window.LAYOUT;
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const lerp = (a, b, u) => a + (b - a) * u;
  const L = window.TIMING, Wd = window.WORDS, B = window.BEATS;
  const LEND = L[L.length - 1].end, DUR = LEND + 4;
  const beatStart = b => b.line === 0 ? 0 : L[b.line].start - 0.15;
  const beatEnd = k => k + 1 < B.length ? beatStart(B[k + 1]) : DUR;
  const beatAt = t => { let k = 0; for (let i = 0; i < B.length; i++) if (t >= beatStart(B[i])) k = i; return k; };
  let chNow = 0; B.forEach(b => { if (b.ch !== undefined) chNow = b.ch; b.chapter = chNow; });
  // a value over a beat: a number, or [from, to] eased over the beat's spoken line
  const ramp = (v, b, since) => { if (v === undefined) return undefined; if (!Array.isArray(v)) return v; const d = Math.max(0.6, L[b.line].end - L[b.line].start); return lerp(v[0], v[1], ease(since / d)); };
  // runway travel, wheel angle and fan angle, integrated once so every render is identical; roll, spin and fan are targets
  const N = Math.ceil(DUR * FPS) + 2, ROLL = new Float64Array(N), SPIN = new Float64Array(N), FAN = new Float64Array(N), ENG = new Float64Array(N);
  { let roll = 0, v = B[0].roll || 0, sp = 0, w = 0, fa = 0, fv = 0, ea = 0, ev = 1;
    const tgt = (key, t, k, dflt) => { for (let j = k; j >= 0; j--) if (B[j][key] !== undefined) { const x = B[j][key]; return j === k ? ramp(x, B[j], t - beatStart(B[j])) : (Array.isArray(x) ? x[1] : x); } return dflt; };
    for (let n = 0; n < N; n++) { const t = n / FPS, k = beatAt(t), b = B[k];
      v = lerp(v, tgt('roll', t, k, 0), 1 - Math.exp(-1.2 / FPS)); roll += v / FPS; ROLL[n] = roll;
      w = lerp(w, b.spin || 0, 1 - Math.exp(-2 / FPS)); sp += w / FPS; SPIN[n] = sp;
      fv = lerp(fv, tgt('fan', t, k, 9), 1 - Math.exp(-1.5 / FPS)); fa += fv / FPS; FAN[n] = fa;
      ev = lerp(ev, tgt('espd', t, k, 1), 1 - Math.exp(-3 / FPS)); ea += ev / FPS; ENG[n] = ea; } }
  const at = (arr, t) => arr[Math.min(N - 1, Math.max(0, Math.round(t * FPS)))];
  const JE = window.Engine, K = { A: E.KA, B: E.KB, C: E.KC, D: E.KD, E: E.KE, G: E.KG, H: E.KH, J: { P: q => JE.P(...q) }, K: window.Parts.KK, L: window.Parts.KL, M: window.Parts.KM };
  E.viewK = (t, o) => window.Parts.viewK(t, Object.assign({}, o, { pressure: o.kpr || 0, air: o.kair || 0 }));
  E.viewL = window.Parts.viewL; E.viewM = window.Parts.viewM;
  // view J: the jet engine Short's turbofan. o.et is engine time (spools and air), o.lit uses the plane's keys
  E.viewJ = (t, o) => { const l = o.lit || {}, lit = {};
    for (const key of ['fan', 'comp', 'comb', 'hpt', 'lpt', 'shaft', 'nozzle']) if (l[key]) lit[key] = 1;
    if (l.turb) lit.hpt = lit.lpt = 1; if (l.core) lit.comp = lit.hpt = lit.lpt = lit.shaft = 1;
    const sp = Math.min(1, o.espdNow === undefined ? 1 : o.espdNow);
    return JE.render(o.et, { lit, bypassOp: (o.jby ?? 0.7) * sp, coreOp: (o.jco ?? 0.8) * sp, flame: o.jfl ?? 0.45, cooling: o.jcool ?? 0, hotBypass: o.hotBypass || 0, dash: 1.2 }); };
  let FIT = null;
  const fitBox = () => { if (FIT) return FIT; const g = document.getElementById('gA'); g.innerHTML = E.viewA(0, {}); const q = g.getBBox(); g.innerHTML = '';
    const pad = 200, w = Math.max(q.width + 2 * pad, (q.height + 2 * pad) * FW / FH), h = w * FH / FW; return FIT = [q.x + q.width / 2 - w / 2, q.y + q.height / 2 - h / 2, w, h]; };
  const camBox = c => { if (c.fit) return fitBox().slice(); if (c.js !== undefined) { const a = JE.P(c.js, 0, 0); c = { p: [a[0] + (c.dx || 0), a[1] + (c.dy || 0)], w: c.w }; } const w = c.w, h = w * FH / FW; return [c.p[0] - w / 2, c.p[1] - h / 2, w, h]; };
  const T = (x, y, size, txt, { w = 600, fill = '#a7d4e4', anchor = 'start', ls = 0.06, op = 1, stroke = false } = {}) =>
    `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-weight="${w}" font-size="${size}" fill="${fill}" fill-opacity="${op}" letter-spacing="${(size * ls).toFixed(2)}"${stroke ? ` stroke="#1c4286" stroke-width="${size * 0.18}" stroke-linejoin="round" paint-order="stroke"` : ''}>${txt}</text>`;
  const chunks = []; let cur = [];
  Wd.forEach((w, i) => { cur.push(w); const end = /[.!?]$/.test(w.w) || (/[,:]$/.test(w.w) && cur.length >= 3) || i === Wd.length - 1 || Wd[i + 1].line !== w.line; if (cur.length === 6 || end) { chunks.push(cur); cur = []; } });
  // the state of one beat at time t
  const CARRY = ['slat', 'flap', 'spoiler', 'rev', 'blast', 'flow', 'alpha', 'fuel', 'pressure', 'lift', 'gear', 'pitch', 'alt', 'trim', 'elev', 'rud', 'squeeze', 'wear', 'vortex', 'fuelLevel', 'comp', 'retract', 'knee', 'jet', 'thr', 'flapL', 'sbk', 'bank', 'pitch2', 'aoa', 'hdg', 'alt2', 'spd', 'jby', 'jco', 'jfl', 'jcool', 'kpr', 'kair', 'apu', 'bleed', 'gen', 'ofv', 'cab', 'xray'];
  const optsOf = (k, t) => {
    const b = B[k], pb = B[Math.max(0, k - 1)], since = t - beatStart(b), o = Object.assign({}, b.o || {}); o.lit = Object.assign({}, (b.o || {}).lit || {});
    o.t = t; o.roll = at(ROLL, t); o.spin = at(SPIN, t); if (o.fanSpin) o.fanSpin = at(FAN, t);
    if (b.view === 'J') { o.et = at(ENG, t); const n = Math.round(t * FPS); o.espdNow = n > 0 ? (at(ENG, t) - at(ENG, t - 1 / FPS)) * FPS : 1; }
    for (const key of CARRY) { for (let j = k; j >= 0; j--) if (B[j][key] !== undefined) { const v = B[j][key]; o[key] = j === k ? ramp(v, b, since) : (Array.isArray(v) ? v[1] : v); break; } }
    // the gear only exists on the ground or below a beat that lowers it; o.air drops the runway, so keep gear 0 there unless set
    if (o.gear !== undefined) delete o.gearUp;
    // surfaces that wiggle: {key: [amplitude degrees, cycles per second]}
    if (b.wig) for (const [key, [amp, hz]] of Object.entries(b.wig)) { o[key] = amp * Math.sin(since * hz * 2 * Math.PI) * sm(since / 0.6); o[key + 'V'] = amp * hz * 2 * Math.PI * Math.cos(since * hz * 2 * Math.PI) * sm(since / 0.6); }
    if (b.rock) o.ail = Math.sin(since * 2.4) * sm(since / 0.6) * (b.rockFade ? 1 - sm((since - b.rockFade[0]) / b.rockFade[1]) : 1);
    if (b.view === 'H' && b.o && b.o.lit && b.o.lit.trim) o.trimSpin = since * 3;
    if (b.view === 'L' && b.o && b.o.lit && b.o.lit.jack) o.trimSpin = since * 3;
    if (b.spoilAt !== undefined) o.spoiler = sm((since - b.spoilAt) / 0.5);
    // fuse plugs (view B): melt ramps over the line; the tyre warms with it
    if (b.melt !== undefined) o.melt = ramp(b.melt, b, since);
    if (b.tyreHot) o.tyreHot = sm(since / 2);
    // brakes (view B): heat ramps within a beat and cools after; anti-skid lets go and grabs again
    o.heat = b.view === 'B' ? (b.heat === undefined ? 0 : ramp(b.heat, b, since)) : 0;
    if (b.heat === undefined && pb.heat !== undefined && b.view === 'B') o.heat = Math.max(0, (Array.isArray(pb.heat) ? pb.heat[1] : pb.heat) * (1 - since / 1.2));
    if (b.skid) { const ph = (since * 2.2) % 1; o.squeeze = ph < 0.35 ? 1 - sm(ph / 0.12) : sm((ph - 0.35) / 0.15); o.release = ph < 0.35; }
    for (const key of ['flow', 'pressure', 'lift', 'blast', 'vortex', 'jet']) if (o[key] !== undefined && o[key] <= 0.001) delete o[key];
    if (b.view === 'D') o.high = 1;
    return o;
  };
  // layer X holds the outgoing shot when a cut stays in the same view (view A going between ground and air)
  const render = (v, t, o, vb, ly = v) => {
    const g = document.getElementById('g' + ly), w = document.getElementById('w' + ly);
    w.setAttribute('viewBox', vb.map(x => x.toFixed(3)).join(' '));
    const hs = 7 * vb[2] / FW, hp = document.getElementById('hatch' + ly); hp.setAttribute('width', hs); hp.setAttribute('height', hs); hp.firstElementChild.setAttribute('y2', hs);
    g.innerHTML = E['view' + v](t, o).replace(/url\(#hatch\)/g, `url(#hatch${ly})`);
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
    const airOf = bb => !!(bb.o || {}).air, hideOf = bb => JSON.stringify((bb.o || {}).hide || {}), sameCut = k > 0 && pb.view === b.view && (airOf(pb) !== airOf(b) || hideOf(pb) !== hideOf(b));
    const switching = k > 0 && (pb.view !== b.view || sameCut), x = switching ? sm(since / 0.7) : 1;
    const u = ease(since / (b.camT || 1.4));
    const pushed = (q, z) => [q[0] + q[2] * (1 - z) / 2, q[1] + q[3] * (1 - z) / 2, q[2] * z, q[3] * z];
    const vbNow = camBox(b.cam), vbPrev = k > 0 ? pushed(camBox(pb.cam), 0.96) : vbNow;
    let vb = switching || k === 0 ? vbNow : vbPrev.map((q, i) => lerp(q, vbNow[i], u));
    // a slow push-in on every held shot, so nothing sits dead still
    vb = pushed(vb, 1 - 0.04 * sm(since / Math.max(0.5, beatEnd(k) - beatStart(b))));
    const o = optsOf(k, t);
    render(b.view, t, o, vb);
    document.getElementById('w' + b.view).setAttribute('opacity', x.toFixed(3));
    const prevV = switching && x < 1 ? pb.view : null, po = prevV ? optsOf(k - 1, t) : null, prevL = prevV && sameCut ? 'X' : prevV;
    if (prevV) { render(prevV, t, po, vbPrev, prevL); document.getElementById('w' + prevL).setAttribute('opacity', (1 - x).toFixed(3)); }
    for (const v of VIEWS.concat('X')) if (v !== b.view && v !== prevL) { document.getElementById('w' + v).setAttribute('opacity', '0'); document.getElementById('g' + v).innerHTML = ''; }
    // labels follow the plane when it pitches or climbs
    const proj = (v, oo, p) => (v === 'A' || v === 'D') ? E.camFor(oo).P(p) : K[v].P(p);
    const scr = (v, lb, box, oo) => { const q = lb.proj ? lb.at : proj(v, oo, lb.at); return [FX + (q[0] - box[0]) / box[2] * FW, FY + (q[1] - box[1]) / box[3] * FH]; };
    // frame and header
    let ui = `<rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="none" stroke="#a7d4e4" stroke-opacity="0.45" stroke-width="2"/>`;
    for (const [px, py, dx, dy] of [[FX, FY, 1, 1], [FX + FW, FY, -1, 1], [FX, FY + FH, 1, -1], [FX + FW, FY + FH, -1, -1]]) ui += `<path d="M${px} ${py + dy * 34}V${py}H${px + dx * 34}" fill="none" stroke="#f5ecc2" stroke-width="5"/>`;
    ui += T(FX + 4, 50, 26, 'HOW SH*T WORKS', { ls: 0.16 }) + T(FX + FW, 50, 26, 'PLANE SERIES  /  BOEING 737-800  /  GATE TO GATE', { anchor: 'end', ls: 0.12, fill: '#f3a257', w: 800 });
    const ch = b.chapter, title = ch === 0 ? 'BOEING 737-800' : `${String(ch).padStart(2, '0')}  ${window.CH[ch]}`;
    ui += T(FX, 108, 54, title, { w: 800, fill: '#f5ecc2', ls: 0.03 });
    const tw = title.length * 25.5 + 36;
    if (b.stamp) ui += T(FX + tw, 108, 54, b.stamp, { w: 800, fill: '#f3a257', ls: 0.05, op: Math.min(1, since / 0.25) });
    else if (pb.stamp && k > 0 && since < 0.25 && pb.chapter === b.chapter) ui += T(FX + tw, 108, 54, pb.stamp, { w: 800, fill: '#f3a257', ls: 0.05, op: 1 - since / 0.25 });
    // big title over the opening shot
    if (k <= 1) { const a = k === 0 ? sm((t - 0.3) / 0.6) : 1 - sm(since / 0.6);
      if (a > 0.01) ui += `<g opacity="${a.toFixed(3)}">` + T(FX + 40, FY + FH - 190, 130, 'HOW A PLANE', { w: 800, fill: '#f5ecc2', ls: 0.02, stroke: true }) + T(FX + 40, FY + FH - 70, 130, 'WORKS', { w: 800, fill: '#f3a257', ls: 0.02, stroke: true }) + T(FX + 44, FY + FH - 26, 32, 'ONE FLIGHT, GATE TO GATE, IN A BOEING 737-800', { w: 600, ls: 0.1, stroke: true }) + `</g>`; }
    // readouts at the bottom of the frame
    { const rv = b.readout ? b : out > 0 && pb.readout ? pb : null, rop = rv === b ? 0.9 * Math.min(1, since / 0.3) : 0.9 * out;
      if (rv) ui += T(FX + 24, FY + FH - 22, 28, rv.readout, { ls: 0.1, op: rop, stroke: true }); }
    // anti-skid state
    // brake temperature: counts up over the line, top right of the frame, and fades with the cut
    const tempPanel = (n, a) => `<g opacity="${a.toFixed(3)}">` + T(FX + FW - 40, FY + 120, 120, `${n.toLocaleString('en-US')}°C`, { w: 800, fill: '#f3a257', anchor: 'end', stroke: true }) + T(FX + FW - 44, FY + 170, 30, 'ABORTED TAKEOFF, FULL WEIGHT', { anchor: 'end', ls: 0.1, stroke: true }) + `</g>`;
    if (b.panel === 'temp') ui += tempPanel(Math.round(300 + 1100 * sm(since / Math.max(1, L[b.line].end - L[b.line].start))), sm(since / 0.4));
    else if (pb.panel === 'temp' && out > 0) ui += tempPanel(1400, out);
    if (b.skid) { const on = !o.release; ui += `<g transform="translate(${FX + FW - 330} ${FY + 40})"><rect width="290" height="70" rx="8" fill="${on ? '#f3a257' : '#1c4286'}" stroke="#f3a257" stroke-width="3"/>` + T(145, 50, 44, on ? 'GRAB' : 'LET GO', { w: 800, fill: on ? '#1c4286' : '#f3a257', anchor: 'middle' }) + `</g>`; }
    else if (pb.skid && out > 0) ui += `<g opacity="${out.toFixed(3)}" transform="translate(${FX + FW - 330} ${FY + 40})"><rect width="290" height="70" rx="8" fill="#f3a257" stroke="#f3a257" stroke-width="3"/>` + T(145, 50, 44, 'GRAB', { w: 800, fill: '#1c4286', anchor: 'middle' }) + `</g>`;
    // callouts; the beat before fades its own out instead of cutting
    const callouts = (bb, box, oo, fade) => { let s = ''; (bb.labels || []).forEach((lb, i) => { const a = fade !== undefined ? fade : Math.min(1, Math.max(0, (since - 0.45 - i * 0.6) / 0.35)) * (switching ? x : 1); if (a <= 0) return;
      const [px, py] = scr(bb.view, lb, box, oo); const wTxt = Math.max(lb.text.length * 25 + 10, lb.sub ? lb.sub.length * 15.5 : 0);
      const tx = Math.min(FX + FW - 30 - wTxt, Math.max(FX + 30, px + lb.dx)), ty = Math.min(FY + FH - 110, Math.max(FY + 70, py + lb.dy));
      let g = `<g opacity="${a.toFixed(3)}"><circle cx="${px}" cy="${py}" r="6" fill="#f5ecc2"/><circle cx="${px}" cy="${py}" r="13" fill="none" stroke="#f5ecc2" stroke-width="2.5"/>`;
      const ex = px < tx ? tx : px > tx + wTxt ? tx + wTxt : px;
      g += `<polyline points="${px},${py} ${px},${ty + 12} ${ex},${ty + 12}" fill="none" stroke="#f5ecc2" stroke-width="2.5"/><line x1="${tx}" y1="${ty + 12}" x2="${tx + wTxt}" y2="${ty + 12}" stroke="#f5ecc2" stroke-width="2.5"/>`;
      g += T(tx, ty, 48, lb.text, { w: 800, fill: '#f5ecc2', ls: 0.03, stroke: true }) + (lb.sub ? T(tx, ty + 48, 28, lb.sub, { w: 600, ls: 0.08, stroke: true }) : '') + `</g>`; s += g; }); return s; };
    ui += callouts(b, vb, o);
    if (out > 0) ui += callouts(pb, switching ? vbPrev : vb, po || optsOf(k - 1, t), out);
    // like/subscribe reminder halfway through: drifts up into the empty top-right corner, presses itself, drifts away
    if (POP) { const d = t - POP.s, L = POP.len; if (d > 0 && d < L) { const ein = sm(d / 0.7), eout = sm((d - (L - 0.8)) / 0.8), a = ein * (1 - eout);
      const xs = FX + FW - 600, ys = FY + 30 + 24 * (1 - ein) - 12 * eout;
      ui += `<g opacity="${a.toFixed(3)}">` + cta(xs, ys, 0.9, (d - 1.4) / 0.9) + `</g>`; } }
    if (b.cta && t < LEND + 0.3) { const a = sm((since - 0.35) / 0.5); ui += `<g opacity="${a.toFixed(3)}">` + cta(960 - 280, FY + FH - 130, 1, (since - 2.4) / 0.9) + `</g>`; }
    // caption
    let ci = -1; for (let i = 0; i < chunks.length; i++) if (t >= chunks[i][0].start - 0.08) ci = i;
    if (ci >= 0) { const chk = chunks[ci], last = chk[chk.length - 1]; const nextStart = ci + 1 < chunks.length ? chunks[ci + 1][0].start - 0.08 : 1e9;
      if (t < Math.min(nextStart, last.end + 0.7)) {
        let on = -1; chk.forEach((w, j) => { if (t >= w.start - 0.03) on = j; }); if (on >= 0 && t > chk[on].end + 0.25) on = -1;
        const spans = chk.map((w, j) => `<tspan fill="${j === on ? '#f3a257' : '#f5ecc2'}">${w.w.replace(/&/g, '&amp;')}</tspan>`).join(' ');
        ui += `<text x="960" y="1018" text-anchor="middle" font-weight="800" font-size="58" stroke="#1c4286" stroke-width="12" stroke-linejoin="round" paint-order="stroke">${spans}</text>`; } }
    // end card (long videos keep it; the loop is for Shorts)
    if (t > LEND + 0.3) { const a = Math.min(1, (t - LEND - 0.3) / 0.8);
      ui += `<g opacity="${a.toFixed(3)}"><rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="#1c4286" fill-opacity="0.82"/>` + T(960, 520, 130, 'HOW SH*T WORKS', { w: 800, fill: '#f5ecc2', anchor: 'middle', ls: 0.04 }) + T(960, 590, 40, 'EVERYDAY MACHINES, TAKEN APART', { anchor: 'middle', ls: 0.14 }) + cta(960 - 280, 650, 1, 1) + `</g>`; }
    document.getElementById('ui').innerHTML = ui;
  };
};
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(page, { waitUntil: 'networkidle' });
  await pg.addScriptTag({ path: PLANE_JS }); await pg.addScriptTag({ path: ENGINE_JS }); await pg.addScriptTag({ path: PARTS_JS }); await pg.addScriptTag({ path: path.join(here, 'story.js') });
  await pg.evaluate(([L, Wd, Y]) => { window.TIMING = L; window.WORDS = Wd; window.LAYOUT = Y; }, [timing, words, { FX, FY, FW, FH, FPS, VIEWS }]);
  await pg.evaluate(`(${client.toString()})()`); await pg.evaluate(() => document.fonts.ready);
  const stills = arg('--stills');
  if (stills) { const sd = path.join(here, arg('--stilldir') || 'stills'); fs.mkdirSync(sd, { recursive: true });
    for (const t of stills.split(',').map(Number)) { await pg.evaluate(t => window.frame(t), t); const f = path.join(sd, `t${t.toFixed(2)}.png`); await pg.screenshot({ path: f }); console.log(f); }
    await b.close(); return; }
  const out = arg('--out') || path.join(here, 'plane.mp4');
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', path.join(A, 'narration.wav'),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-af', 'apad', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(DUR * FPS), t0 = Date.now();
  for (let i = 0; i < n; i++) { await pg.evaluate(t => window.frame(t), i / FPS);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 600 === 0) console.log(`frame ${i}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('wrote', out, 'duration', DUR.toFixed(1));
})();
