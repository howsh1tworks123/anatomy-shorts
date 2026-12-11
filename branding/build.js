const K=require('./blueprint.js');const {B,LINE,ACC,DIM,GROUND}=K;const fs=require('fs');
const FONT=`<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;800&display=block" rel="stylesheet">`;
const page=(w,h,svg)=>`<!DOCTYPE html><html><head>${FONT}<style>html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;background:${GROUND}}svg{display:block}</style></head><body>${svg}</body></html>`;
const T=(x,y,size,txt,{w=600,fill=DIM,anchor='start',ls=0.08}={})=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Barlow Condensed" font-weight="${w}" font-size="${size}" fill="${fill}" letter-spacing="${size*ls}">${txt}</text>`;
const vign=(W,H)=>`<defs><radialGradient id="v" cx="50%" cy="50%" r="72%"><stop offset="50%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.32"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#v)"/>`;
// ---- banner
{const W=2560,H=1440;let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">`;
 s+=`<rect width="${W}" height="${H}" fill="${GROUND}"/>`+K.grid(W,H,32,160)+vign(W,H);
 // sheet border + desktop band frame
 s+=`<rect x="40" y="40" width="${W-80}" height="${H-80}" fill="none" stroke="${LINE}" stroke-opacity="0.5" stroke-width="3"/>`;
 s+=`<rect x="56" y="56" width="${W-112}" height="${H-112}" fill="none" stroke="${LINE}" stroke-opacity="0.25" stroke-width="1.5"/>`;
 // frame around the safe area, with corner ticks
 const fx=560,fy=548,fw=1440,fh=344;
 s+=`<g stroke="${LINE}" stroke-width="3" fill="none">${[[fx,fy,1,1],[fx+fw,fy,-1,1],[fx,fy+fh,1,-1],[fx+fw,fy+fh,-1,-1]].map(([x,y,dx,dy])=>`<polyline points="${x+dx*60},${y} ${x},${y} ${x},${y+dy*60}"/>`).join('')}</g>`;
 s+=T(fx+10,fy-14,30,'FIG. 001',{fill:DIM})+T(fx+fw-10,fy-14,30,'GENERAL ARRANGEMENT',{fill:DIM,anchor:'end'});
 s+=T(1280,760,224,'How Sh<tspan fill="'+GROUND+'" fill-opacity="0">_</tspan>t Works',{w:800,fill:LINE,anchor:'middle',ls:0.01});
 s+=T(1280,850,54,'EVERYDAY MACHINES, TAKEN APART IN UNDER A MINUTE',{w:600,fill:DIM,anchor:'middle',ls:0.1});
 s+=`<g id="cog"></g>`;
 // left: toilet with callouts
 const to={x:235,y:700,s:135};s+=K.toilet(to,4);
 {const a=K.P(0.5,1.0,1.11,to);s+=K.callout(a[0],a[1],a[0]+140,a[1]+200,'TRAP SEAL',4,30);}
 {const a=K.P(0.14,0.39,1.78,to);s+=K.callout(a[0],a[1],a[0]+230,a[1]-120,'FLUSH LEVER',4,30);}
 // right: gears + padlock
 const go={x:2205,y:705,s:150};s+=K.gears(go,4);
 {const a=K.P(0.98,0.42,0.22,go);s+=K.callout(a[0],a[1],a[0]-50,a[1]+150,'8T : 12T',4,30,'end');}
 const po={x:2410,y:880,s:85};s+=K.padlock(po,3.5);
 // title block (TV/desktop corner)
 const tb={x:W-56-620,y:H-56-150,w:620,h:150};
 s+=`<g stroke="${LINE}" stroke-opacity="0.7" stroke-width="2" fill="none"><rect x="${tb.x}" y="${tb.y}" width="${tb.w}" height="${tb.h}"/><line x1="${tb.x}" y1="${tb.y+70}" x2="${tb.x+tb.w}" y2="${tb.y+70}"/><line x1="${tb.x+400}" y1="${tb.y+70}" x2="${tb.x+400}" y2="${tb.y+tb.h}"/></g>`;
 s+=T(tb.x+20,tb.y+50,38,'HOW SH*T WORKS',{w:800,fill:LINE,ls:0.06})+T(tb.x+20,tb.y+122,26,'SCALE: NOT TO SCALE',{fill:DIM})+T(tb.x+420,tb.y+122,26,'SHEET 001',{fill:DIM});
 s+=`</svg>`;fs.writeFileSync('banner.html',page(W,H,s));}
// ---- profile: cog
{const W=800;let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}"><rect width="${W}" height="${W}" fill="${GROUND}"/>`+K.grid(W,W,40,200);
 s+=`<g stroke="${DIM}" stroke-width="4" stroke-dasharray="40 12 8 12" stroke-opacity="0.8"><line x1="400" y1="70" x2="400" y2="730"/><line x1="70" y1="400" x2="730" y2="400"/></g>`;
 s+=K.cog(400,400,255,22,8,0.14)+`<circle cx="400" cy="400" r="40" fill="${ACC}"/></svg>`;fs.writeFileSync('profile-cog.html',page(W,W,s));}
// ---- profile: toilet
{const W=800;let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}"><rect width="${W}" height="${W}" fill="${GROUND}"/>`+K.grid(W,W,40,200);
 s+=K.toilet({x:395,y:470,s:150},9)+`</svg>`;fs.writeFileSync('profile-toilet.html',page(W,W,s));}
