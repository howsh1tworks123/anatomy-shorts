// node still.js out.png [t] [vb x,y,w,h] [opt-json]  -> one still of the figure
const E=require('./engine.js'),{chromium}=require('playwright');
const [out='still.png',t='1.3',vbArg,optArg]=process.argv.slice(2);
const opt=Object.assign({coreOp:0.9,bypassOp:0.7,flame:0.6},optArg?JSON.parse(optArg):{});
let vb=vbArg?vbArg.split(',').map(Number):null;
if(!vb){const p=[];for(let s=-20;s<=300;s+=10)for(let a=0;a<360;a+=15)p.push(E.P(s,s<200?95:50,a*E.deg));const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);vb=[Math.min(...xs)-10,Math.min(...ys)-10,Math.max(...xs)-Math.min(...xs)+20,Math.max(...ys)-Math.min(...ys)+20];}
const W=1600,H=Math.round(W*vb[3]/vb[2]);
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${vb.join(' ')}"><defs><pattern id="hatch" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2.2" stroke="#f5ecc2" stroke-opacity="0.45" stroke-width="0.35"/></pattern></defs><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="#1c4286"/>${E.render(+t,opt)}</svg>`;
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:W,height:H}});await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`);await pg.screenshot({path:out});await b.close();console.log(out,vb.map(Math.round).join(','),svg.length);})();
