// Still of the Camry layout: node camry-still.js out.png [theta]
const { chromium } = require('playwright'), path = require('path');
const [out, th = '100'] = process.argv.slice(2);
const W = 1920, H = 1080, FX = 40, FY = 128, FW = 1840, FH = 808;
const LABELS = [ // text, sub, world point, text x, text baseline y (screen)
  ['FUEL TANK', 'UNDER THE REAR SEAT', [-250, 2560, -170], 250, 400],
  ['EXHAUST', 'CATALYTIC CONVERTER AND TWO MUFFLERS', [380, 2000, -310], 250, 720],
  ['DRIVE SHAFTS', 'POWER TO THE FRONT WHEELS', [-170, 300, -126], 520, 860],
  ['ECU', 'THE ENGINE COMPUTER', [660, 1200, 320], 690, 230],
  ['ENGINE', 'INLINE-4, 2.0 L, SIDEWAYS', [400, 200, 380], 1470, 330],
  ['TRANSAXLE', 'GEARBOX AND DIFFERENTIAL', [680, 120, 120], 1470, 480],
  ['BATTERY', '', [1100, -360, 140], 1600, 610],
  ['RADIATOR', 'COOLS THE ENGINE WATER', [200, -570, -300], 1470, 780],
];
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<!DOCTYPE html><html><head><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;800&display=block" rel="stylesheet">
<style>body{margin:0;background:#1c4286}svg{position:absolute;left:0;top:0}text{font-family:'Barlow Condensed'}</style></head><body>
<svg width="${W}" height="${H}"><defs><pattern id="hatch" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke="#f5ecc2" stroke-opacity="0.26" stroke-width="0.3" vector-effect="non-scaling-stroke"/></pattern>
<pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#a7d4e4" stroke-opacity="0.08"/></pattern><pattern id="grid5" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M120 0H0V120" fill="none" stroke="#a7d4e4" stroke-opacity="0.16"/></pattern>
<clipPath id="area"><rect x="${FX}" y="${FY}" width="${FW}" height="${FH}"/></clipPath></defs>
<rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="url(#grid)"/><rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="url(#grid5)"/>
<g clip-path="url(#area)"><svg id="w" x="${FX}" y="${FY}" width="${FW}" height="${FH}" preserveAspectRatio="xMidYMid meet"><g id="g"></g></svg></g></svg>
<svg id="ui" width="${W}" height="${H}"></svg></body></html>`, { waitUntil: 'networkidle' });
  await pg.addScriptTag({ path: path.join(__dirname, 'engine.js') });
  await pg.evaluate(async ([th, L, Y]) => {
    const { FX, FY, FW, FH } = Y, g = document.getElementById('g');
    g.innerHTML = Engine.viewA(th, { car: 1, camry: 1 });
    const r = g.getBBox(), pad = 30, w = Math.max(r.width + 2 * pad, (r.height + 2 * pad) * FW / FH), h = w * FH / FW;
    const vb = [r.x + r.width / 2 - w / 2, r.y + r.height / 2 - h / 2 + 10, w, h];
    document.getElementById('w').setAttribute('viewBox', vb.join(' '));
    const T = (x, y, s, t, { w = 600, fill = '#a7d4e4', anchor = 'start', ls = 0.06, stroke = false } = {}) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-weight="${w}" font-size="${s}" fill="${fill}" letter-spacing="${s * ls}"${stroke ? ` stroke="#1c4286" stroke-width="${s * 0.18}" stroke-linejoin="round" paint-order="stroke"` : ''}>${t}</text>`;
    let ui = `<rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="none" stroke="#a7d4e4" stroke-opacity="0.45" stroke-width="2"/>`;
    for (const [px, py, dx, dy] of [[FX, FY, 1, 1], [FX + FW, FY, -1, 1], [FX, FY + FH, 1, -1], [FX + FW, FY + FH, -1, -1]]) ui += `<path d="M${px} ${py + dy * 34}V${py}H${px + dx * 34}" fill="none" stroke="#f5ecc2" stroke-width="5"/>`;
    ui += T(FX + 4, 50, 26, 'HOW SH*T WORKS', { ls: 0.16 }) + T(FX + FW, 50, 26, 'FIG. 004  /  TOYOTA CAMRY (XV20, 1997-2001)', { anchor: 'end', ls: 0.14 }) + T(FX, 108, 54, '08  THE REST OF THE CAR', { w: 800, fill: '#f5ecc2', ls: 0.03 });
    ui += T(FX + FW, 108, 30, 'FRONT-WHEEL DRIVE  /  4785 MM LONG  /  2670 MM WHEELBASE', { anchor: 'end', ls: 0.1 });
    const S = p => { const q = Engine.KA.P(p); return [FX + (q[0] - vb[0]) / vb[2] * FW, FY + (q[1] - vb[1]) / vb[3] * FH]; };
    window.ANCH = L.map(l => S(l[2]).map(Math.round));
    for (const [txt, sub, at, ax, ay] of L) {
      const [px, py] = S(at), wT = Math.max(txt.length * 25 + 10, sub.length * 15.5), tx = ax, ty = ay, ex = px < tx ? tx : tx + wT;
      ui += `<circle cx="${px}" cy="${py}" r="6" fill="#f5ecc2"/><circle cx="${px}" cy="${py}" r="13" fill="none" stroke="#f5ecc2" stroke-width="2.5"/>`;
      ui += `<polyline points="${px},${py} ${px},${ty + 12} ${ex},${ty + 12}" fill="none" stroke="#f5ecc2" stroke-width="2.5"/><line x1="${tx}" y1="${ty + 12}" x2="${tx + wT}" y2="${ty + 12}" stroke="#f5ecc2" stroke-width="2.5"/>`;
      ui += T(tx, ty, 44, txt, { w: 800, fill: '#f5ecc2', ls: 0.03, stroke: true }) + (sub ? T(tx, ty + 44, 26, sub, { ls: 0.08, stroke: true }) : '');
    }
    document.getElementById('ui').innerHTML = ui; await document.fonts.ready;
  }, [+th, LABELS, { FX, FY, FW, FH }]);
  console.log(JSON.stringify(await pg.evaluate(() => window.ANCH))); await pg.screenshot({ path: out }); await b.close(); console.log(out);
})();
