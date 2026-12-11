// Blueprint-schematic drawing kit. Palette (Wada): ground Deep Lyons Blue (#126/#179), line Sulpher Yellow (#151),
// secondary Pale King's Blue (#167), accent Golden Yellow (#179).
const B={deepLyonsBlue:'#1c4286',sulpherYellow:'#f5ecc2',paleKingsBlue:'#a7d4e4',goldenYellow:'#f3a257'};
const LINE=B.sulpherYellow, ACC=B.goldenYellow, DIM=B.paleKingsBlue, GROUND=B.deepLyonsBlue;
const COS=Math.cos(Math.PI/6);
const P=(x,y,z,o)=>[o.x+(x-y)*COS*o.s, o.y+((x+y)*0.5-z)*o.s];
const pts=a=>a.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const ell=(cx,cy,rx,ry,n=72)=>Array.from({length:n},(_,i)=>{const t=i/n*2*Math.PI;return [cx+rx*Math.cos(t),cy+ry*Math.sin(t)];});
function gearPoly(cx,cy,r,teeth,depth){const a=[],n=teeth*4;for(let i=0;i<n;i++){const t=i/n*2*Math.PI+Math.PI/n;const rr=(i%4<2)?r:r-depth;a.push([cx+rr*Math.cos(t),cy+rr*Math.sin(t)]);}return a;}
// part styles: line colour + light wash on top/left/right faces
const S={body:{line:LINE,wash:[0.13,0.07,0.02]},accent:{line:ACC,wash:[0.30,0.20,0.12],tint:ACC}};
function poly(q,st,op,sw,stroke=true){const tint=st.tint||LINE;
  return `<polygon points="${pts(q)}" fill="${GROUND}"/>`+`<polygon points="${pts(q)}" fill="${tint}" fill-opacity="${op}"`+(stroke?` stroke="${st.line}" stroke-width="${sw}" stroke-linejoin="round"`:'')+`/>`;}
function prism(pl,z0,z1,st,o,sw=3,smooth=false){
  let out='',n=pl.length,area=0;for(let i=0;i<n;i++){const a=pl[i],b=pl[(i+1)%n];area+=a[0]*b[1]-b[0]*a[1];}const sg=area>0?1:-1;
  const sides=[];for(let i=0;i<n;i++){const a=pl[i],b=pl[(i+1)%n];const nx=(b[1]-a[1])*sg,ny=-(b[0]-a[0])*sg,L=Math.hypot(nx,ny)||1;sides.push({a,b,nx:nx/L,ny:ny/L,d:a[0]+b[0]+a[1]+b[1]});}
  sides.sort((p,q)=>p.d-q.d);const vis=sides.filter(t=>t.nx+t.ny>1e-6);
  for(const t of vis){const q=[P(t.a[0],t.a[1],z0,o),P(t.b[0],t.b[1],z0,o),P(t.b[0],t.b[1],z1,o),P(t.a[0],t.a[1],z1,o)];
    const k=Math.max(0,(t.ny-t.nx+1)/2); const op=st.wash[2]+(st.wash[1]-st.wash[2])*k;
    out+=smooth?`<polygon points="${pts(q)}" fill="${GROUND}" stroke="${GROUND}" stroke-width="1"/><polygon points="${pts(q)}" fill="${st.tint||LINE}" fill-opacity="${op.toFixed(3)}"/>`:poly(q,st,op,sw*0.6);}
  if(smooth){const sx=p=>P(p[0],p[1],0,o)[0];let iL=0,iR=0;pl.forEach((p,i)=>{if(sx(p)<sx(pl[iL]))iL=i;if(sx(p)>sx(pl[iR]))iR=i;});
    const arc=pl.filter(p=>vis.some(t=>t.a===p||t.b===p)).map(p=>P(p[0],p[1],z0,o)).sort((a,b)=>a[0]-b[0]);
    out+=`<polyline points="${pts(arc)}" fill="none" stroke="${st.line}" stroke-width="${sw}"/>`;
    for(const i of [iL,iR]){const a=P(pl[i][0],pl[i][1],z0,o),b=P(pl[i][0],pl[i][1],z1,o);out+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${st.line}" stroke-width="${sw}"/>`;}}
  out+=poly(pl.map(p=>P(p[0],p[1],z1,o)),st,st.wash[0],sw);return out;}
function flat(pl,z,st,o,sw,op=0.0){return poly(pl.map(p=>P(p[0],p[1],z,o)),st,op,sw);}
function centreLines(o,x,y,z,r,sw){const a=P(x-r,y,z,o),b=P(x+r,y,z,o),c=P(x,y-r,z,o),d=P(x,y+r,z,o);
  return `<g stroke="${DIM}" stroke-width="${sw*0.6}" stroke-dasharray="${sw*6} ${sw*2} ${sw} ${sw*2}"><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/><line x1="${c[0]}" y1="${c[1]}" x2="${d[0]}" y2="${d[1]}"/></g>`;}
function callout(x1,y1,x2,y2,label,sw,size,anchor='start'){const dx=anchor==='start'?1:-1;
  return `<g stroke="${DIM}" stroke-width="${sw*0.7}" fill="none"><circle cx="${x1}" cy="${y1}" r="${sw*1.6}" fill="${DIM}"/><polyline points="${x1},${y1} ${x2},${y2} ${x2+dx*size*0.6},${y2}"/></g>`+
   `<text x="${x2+dx*size*0.8}" y="${y2+size*0.35}" text-anchor="${anchor}" font-family="Barlow Condensed" font-weight="600" font-size="${size}" fill="${DIM}" letter-spacing="${size*0.08}">${label}</text>`;}
function dimension(ax,ay,bx,by,label,sw,size,off){ // straight dimension with arrowheads and extension lines, offset perpendicular
  const L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L,nx=-uy*off,ny=ux*off;const A=[ax+nx,ay+ny],Bp=[bx+nx,by+ny];const h=sw*4;
  const arrow=(p,d)=>`<polygon points="${p[0]},${p[1]} ${p[0]+d*ux*h*2-uy*h*0.6},${p[1]+d*uy*h*2+ux*h*0.6} ${p[0]+d*ux*h*2+uy*h*0.6},${p[1]+d*uy*h*2-ux*h*0.6}" fill="${DIM}"/>`;
  const mx=(A[0]+Bp[0])/2,my=(A[1]+Bp[1])/2,ang=Math.atan2(uy,ux)*180/Math.PI;
  return `<g stroke="${DIM}" stroke-width="${sw*0.6}"><line x1="${ax}" y1="${ay}" x2="${A[0]+nx*0.15}" y2="${A[1]+ny*0.15}"/><line x1="${bx}" y1="${by}" x2="${Bp[0]+nx*0.15}" y2="${Bp[1]+ny*0.15}"/><line x1="${A[0]}" y1="${A[1]}" x2="${Bp[0]}" y2="${Bp[1]}"/></g>`+arrow(A,1)+arrow(Bp,-1)+
   `<g transform="translate(${mx},${my}) rotate(${ang})"><rect x="${-size*1.6}" y="${-size*0.62}" width="${size*3.2}" height="${size*1.1}" fill="${GROUND}"/><text y="${size*0.35}" text-anchor="middle" font-family="Barlow Condensed" font-weight="600" font-size="${size}" fill="${DIM}">${label}</text></g>`;}

function toilet(o,sw=3){let s='';
  s+=prism(rect(0.24,0.12,0.76,0.6),0,0.95,S.body,o,sw);
  s+=prism(rect(0,0,1,0.36),0.95,2.0,S.body,o,sw);
  s+=prism(rect(-0.05,-0.04,1.05,0.4),2.0,2.1,S.body,o,sw);
  s+=prism(rect(0.06,0.36,0.22,0.42),1.75,1.82,S.accent,o,sw);
  s+=prism(ell(0.5,0.95,0.26,0.36),0,0.78,S.body,o,sw,true);
  s+=prism(ell(0.5,0.92,0.44,0.6),0.78,1.05,S.body,o,sw,true);
  s+=prism(ell(0.5,0.92,0.44,0.6),1.05,1.11,S.body,o,sw,true);
  s+=flat(ell(0.5,0.95,0.28,0.42),1.11,S.body,o,sw*0.8,0);
  s+=flat(ell(0.5,1.0,0.2,0.3),1.11,S.accent,o,sw*0.8,0.35);
  return s;}
function gears(o,sw=3){let s='';
  s+=prism(gearPoly(0,0,0.62,12,0.14),0,0.22,S.body,o,sw); s+=flat(ell(0,0,0.16,0.16),0.22,S.body,o,sw); s+=centreLines(o,0,0,0.22,0.8,sw);
  s+=prism(gearPoly(0.98,0.42,0.42,8,0.13),0,0.22,S.accent,o,sw); s+=flat(ell(0.98,0.42,0.11,0.11),0.22,S.accent,o,sw); s+=centreLines(o,0.98,0.42,0.22,0.58,sw);
  return s;}
function padlock(o,sw=3){let s='';const arc=[];for(let i=0;i<=32;i++){const t=Math.PI*i/32;arc.push(P(0.5+0.3*Math.cos(t),0.2,1.05+0.5*Math.sin(t),o));}
  const legs=[P(0.8,0.2,0.85,o),...arc,P(0.2,0.2,0.85,o)];const w=0.15*o.s;
  s+=`<polyline points="${pts(legs)}" fill="none" stroke="${LINE}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pts(legs)}" fill="none" stroke="${GROUND}" stroke-width="${w-2*sw}" stroke-linecap="round"/>`;
  s+=prism(rect(0,0,1,0.42),0,1.0,S.body,o,sw);
  const k=P(0.5,0.42,0.5,o);s+=`<circle cx="${k[0]}" cy="${k[1]}" r="${0.07*o.s}" fill="none" stroke="${ACC}" stroke-width="${sw}"/><polyline points="${pts([P(0.47,0.42,0.44,o),P(0.45,0.42,0.24,o),P(0.55,0.42,0.24,o),P(0.53,0.42,0.44,o)])}" fill="none" stroke="${ACC}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  return s;}
function cog(cx,cy,r,sw,teeth=8,fillOp=0.12,line=LINE){const n=teeth*4,a=[];for(let i=0;i<n;i++){const t=i/n*2*Math.PI;const rr=(i%4<2)?r:r*0.74;a.push([cx+rr*Math.cos(t),cy+rr*Math.sin(t)]);}
  return `<path d="M${pts(a).split(' ').join(' L')} Z M${cx+r*0.3},${cy} A${r*0.3},${r*0.3} 0 1 0 ${cx-r*0.3},${cy} A${r*0.3},${r*0.3} 0 1 0 ${cx+r*0.3},${cy} Z" fill="${line}" fill-opacity="${fillOp}" fill-rule="evenodd" stroke="${line}" stroke-width="${sw}" stroke-linejoin="round"/>`;}
function grid(w,h,minor,major){let s=`<g stroke="${DIM}">`;for(let x=0;x<=w;x+=minor)s+=`<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke-opacity="${x%major?0.10:0.24}" stroke-width="${x%major?1:2}"/>`;
  for(let y=0;y<=h;y+=minor)s+=`<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke-opacity="${y%major?0.10:0.24}" stroke-width="${y%major?1:2}"/>`;return s+'</g>';}
module.exports={B,LINE,ACC,DIM,GROUND,P,toilet,gears,padlock,cog,grid,callout,dimension,centreLines};
