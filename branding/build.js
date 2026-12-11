// Channel art for How Sh*t Works: blueprint style, with the anatomy cog figure (cog/figure.js) and a plan view.
const K=require('./blueprint.js');const {LINE,ACC,DIM,GROUND}=K;const fs=require('fs');
const F=require('./cog/figure.js');const M=require('./cog/model.js');const I=require('./cog/iso.js');
const FONT=`<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;800&display=block" rel="stylesheet">`;
const page=(w,h,svg)=>`<!DOCTYPE html><html><head><meta charset="utf-8">${FONT}<style>html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;background:${GROUND}}svg{display:block}</style></head><body>${svg}</body></html>`;
const T=(x,y,size,txt,{w=600,fill=DIM,anchor='start',ls=0.08}={})=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Barlow Condensed" font-weight="${w}" font-size="${size}" fill="${fill}" letter-spacing="${size*ls}">${txt}</text>`;
const vign=(W,H)=>`<defs><radialGradient id="v" cx="50%" cy="50%" r="72%"><stop offset="50%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.32"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#v)"/>`;
// place the iso figure so its fit box lands in a target box
function placed(fig,pts,box){const b=F.bbox(pts,0);const s=Math.min(box.w/b.w,box.h/b.h);const tx=box.x+(box.w-b.w*s)/2-b.x*s,ty=box.y+(box.h-b.h*s)/2-b.y*s;return `<g transform="translate(${tx.toFixed(1)},${ty.toFixed(1)}) scale(${s.toFixed(4)})">${fig}</g>`;}
// plan view: the same pair seen from above, true circles, with centre lines and dimensions
function plan(cx,cy,s,sw){const th=-35*Math.PI/180;const C1=[cx,cy],C2=[cx+M.centre*s*Math.cos(th),cy+M.centre*s*Math.sin(th)];
  const out=[];const outline=(c,g,ph,col)=>{const p=I.gearOutline(c[0],c[1],{...g,pitchR:g.pitchR*s,tipR:g.tipR*s,rootR:g.rootR*s},ph);return `<polygon points="${I.pts(p)}" fill="${col}" fill-opacity="0.10" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round"/>`;};
  out.push(outline(C1,M.big,th+M.big.toothAngle/2,LINE),outline(C2,M.pinion,th+Math.PI,ACC));
  const circ=(c,r,col,dash='')=>`<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="none" stroke="${col}" stroke-width="${sw*0.6}" ${dash}/>`;
  const cl=`stroke-dasharray="${sw*8} ${sw*3} ${sw*1.5} ${sw*3}"`;
  out.push(circ(C1,M.big.pitchR*s,DIM,cl),circ(C2,M.pinion.pitchR*s,DIM,cl),circ(C1,7*s,LINE),circ(C1,16*s,LINE),circ(C2,11*s,ACC),circ(C2,6*s,ACC));
  for(let k=0;k<6;k++){const a=th+Math.PI/6+k*Math.PI/3,r=(M.big.rootR-6+16)/2*s;out.push(circ([C1[0]+r*Math.cos(a),C1[1]+r*Math.sin(a)],5.4*s,LINE));}
  for(const [c,r] of [[C1,M.big.tipR*s+14],[C2,M.pinion.tipR*s+14]])out.push(`<g stroke="${DIM}" stroke-width="${sw*0.6}" ${cl}><line x1="${c[0]-r}" y1="${c[1]}" x2="${c[0]+r}" y2="${c[1]}"/><line x1="${c[0]}" y1="${c[1]-r}" x2="${c[0]}" y2="${c[1]+r}"/></g>`);
  // centre distance dimension, offset below the line of centres
  out.push(K.dimension(C1[0],C1[1],C2[0],C2[1],'72',sw,26,128));
  out.push(T(C1[0],C1[1]+M.big.tipR*s+52,26,'24T · m4',{anchor:'middle'}),T(C2[0]+M.pinion.tipR*s+20,C2[1]-M.pinion.tipR*s-6,26,'12T',{fill:ACC}));
  return out.join('');}
// ---- banner 2560x1440; safe area 1546x423 centred (x 507-2053, y 508-931)
{const W=2560,H=1440;let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">`;
 s+=`<rect width="${W}" height="${H}" fill="${GROUND}"/>`+K.grid(W,H,32,160)+vign(W,H);
 s+=`<rect x="40" y="40" width="${W-80}" height="${H-80}" fill="none" stroke="${LINE}" stroke-opacity="0.5" stroke-width="3"/><rect x="56" y="56" width="${W-112}" height="${H-112}" fill="none" stroke="${LINE}" stroke-opacity="0.25" stroke-width="1.5"/>`;
 const fx=560,fy=548,fw=1440,fh=344;
 s+=`<g stroke="${LINE}" stroke-width="3" fill="none">${[[fx,fy,1,1],[fx+fw,fy,-1,1],[fx,fy+fh,1,-1],[fx+fw,fy+fh,-1,-1]].map(([x,y,dx,dy])=>`<polyline points="${x+dx*60},${y} ${x},${y} ${x},${y+dy*60}"/>`).join('')}</g>`;
 s+=T(fx+10,fy-14,30,'FIG. 001',{fill:DIM})+T(fx+fw-10,fy-14,30,'GENERAL ARRANGEMENT',{fill:DIM,anchor:'end'});
 s+=T(1280,760,224,'How Sh<tspan fill="'+GROUND+'" fill-opacity="0">_</tspan>t Works',{w:800,fill:LINE,anchor:'middle',ls:0.01});
 s+=T(1280,850,54,'EVERYDAY MACHINES, TAKEN APART IN UNDER A MINUTE',{w:600,fill:DIM,anchor:'middle',ls:0.1});
 s+=`<g id="cog"></g>`;
 // left: plan view; right: the iso figure
 s+=plan(250,770,1.95,3.2)+T(96,540,28,'PLAN',{fill:DIM});
 const fig=F.build({sw:0.7,label:false});const DB={x:2080,y:540,w:420,h:370};s+=`<defs><clipPath id="da"><rect x="${DB.x}" y="${DB.y}" width="${DB.w}" height="${DB.h}"/></clipPath></defs><g clip-path="url(#da)">`+placed(fig.svg,fig.gearFit,{x:DB.x+10,y:DB.y+20,w:DB.w-20,h:DB.h-40})+`</g><rect x="${DB.x}" y="${DB.y}" width="${DB.w}" height="${DB.h}" fill="none" stroke="${LINE}" stroke-width="3"/>`+T(DB.x,DB.y-14,28,'DETAIL A · ISO',{fill:DIM});
 const tb={x:W-56-620,y:H-56-150,w:620,h:150};
 s+=`<g stroke="${LINE}" stroke-opacity="0.7" stroke-width="2" fill="none"><rect x="${tb.x}" y="${tb.y}" width="${tb.w}" height="${tb.h}"/><line x1="${tb.x}" y1="${tb.y+70}" x2="${tb.x+tb.w}" y2="${tb.y+70}"/><line x1="${tb.x+400}" y1="${tb.y+70}" x2="${tb.x+400}" y2="${tb.y+tb.h}"/></g>`;
 s+=T(tb.x+20,tb.y+50,38,'HOW SH*T WORKS',{w:800,fill:LINE,ls:0.06})+T(tb.x+20,tb.y+122,26,'SPUR PAIR · RATIO 2 : 1',{fill:DIM})+T(tb.x+420,tb.y+122,26,'SHEET 001',{fill:DIM});
 s+=`</svg>`;fs.writeFileSync('banner.html',page(W,H,s));}
// ---- profile 800x800: the gear pair, cropped tight
{const W=800;const fig=F.build({sw:0.8,label:false});let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}"><rect width="${W}" height="${W}" fill="${GROUND}"/>`+K.grid(W,W,40,200);
 s+=`<defs><clipPath id="pc"><rect width="${W}" height="${W}"/></clipPath></defs><g clip-path="url(#pc)">`+placed(fig.svg,fig.gearFit,{x:30,y:60,w:740,h:680})+`</g></svg>`;
 fs.writeFileSync('profile-cog.html',page(W,W,s));}
