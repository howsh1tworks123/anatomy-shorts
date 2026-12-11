// node still.js out.png t [vb] [opt-json]
const H=require('./heart.js'),{chromium}=require('playwright');
const [out='still.png',t='0.5',vbArg,optArg]=process.argv.slice(2);
const opt=optArg?JSON.parse(optArg):{};
const vb=vbArg?vbArg.split(',').map(Number):[-75,-110,170,200];
const W=1200,H2=Math.round(W*vb[3]/vb[2]);
const r=H.render(+t,opt);
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H2}" viewBox="${vb.join(' ')}"><defs><pattern id="hatch" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="1.6" stroke="#f5ecc2" stroke-opacity="0.3" stroke-width="0.25"/></pattern></defs><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="#1c4286"/>${r.svg}</svg>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H2}});await p.setContent(`<body style="margin:0">${svg}</body>`);await p.screenshot({path:out});await b.close();console.log(out,r.phase.toFixed(2),JSON.stringify(r.cycle));})();
