// Isometric drawing helpers + channel art. Palette: Wada combination #190.
const C={ivoryBuff:'#ebd3a2',englishRed:'#d96629',black:'#111314'};
const COS=Math.cos(Math.PI/6),SIN=0.5;
function P(x,y,z,o){return [o.x+(x-y)*COS*o.s, o.y+((x+y)*SIN-z)*o.s];}
const pts=a=>a.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ');
function face(poly,fill,shade,sw){return `<polygon points="${pts(poly)}" fill="${fill}" stroke="${C.black}" stroke-width="${sw}" stroke-linejoin="round"/>`+(shade?`<polygon points="${pts(poly)}" fill="${C.black}" fill-opacity="${shade}"/>`:'');}
// extrude a polygon (in xy plane) from z0 to z1
function prism(poly,z0,z1,fill,o,sw=3,smooth=false){
  let out=[];const n=poly.length;const sides=[];
  let area=0;for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n];area+=a[0]*b[1]-b[0]*a[1];}
  const sg=area>0?1:-1;
  for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n];
    const nx=(b[1]-a[1])*sg,ny=-(b[0]-a[0])*sg,L=Math.hypot(nx,ny)||1;
    sides.push({a,b,nx:nx/L,ny:ny/L,d:(a[0]+b[0]+a[1]+b[1])/2});}
  sides.sort((p,q)=>p.d-q.d);
  const vis=sides.filter(t=>t.nx+t.ny>1e-6);
  for(const t of vis){ // light from the left: faces toward -x/+y lighter
    const shade=smooth?0.06+0.26*Math.max(0,(t.nx-t.ny+1)/2)**1.4:(t.nx>t.ny?0.28:0.14);
    const q=[P(t.a[0],t.a[1],z0,o),P(t.b[0],t.b[1],z0,o),P(t.b[0],t.b[1],z1,o),P(t.a[0],t.a[1],z1,o)];
    const bleed=smooth?` stroke="${fill}" stroke-width="1"`:` stroke="${C.black}" stroke-width="${sw*0.5}" stroke-linejoin="round"`;
    out.push(`<polygon points="${pts(q)}" fill="${fill}"${bleed}/><polygon points="${pts(q)}" fill="${C.black}" fill-opacity="${shade.toFixed(3)}"${smooth?` stroke="${C.black}" stroke-opacity="${shade.toFixed(3)}" stroke-width="1"`:''}/>`);}
  if(smooth){ // silhouette: bottom visible arc and the two extreme verticals
    const sx=p=>P(p[0],p[1],0,o)[0];let iL=0,iR=0;poly.forEach((p,i)=>{if(sx(p)<sx(poly[iL]))iL=i;if(sx(p)>sx(poly[iR]))iR=i;});
    const arc=poly.filter(p=>vis.some(t=>t.a===p||t.b===p)).map(p=>P(p[0],p[1],z0,o)).sort((a,b)=>a[0]-b[0]);
    out.push(`<polyline points="${pts(arc)}" fill="none" stroke="${C.black}" stroke-width="${sw}" stroke-linejoin="round"/>`);
    for(const i of [iL,iR])out.push(`<line x1="${P(poly[i][0],poly[i][1],z0,o)[0]}" y1="${P(poly[i][0],poly[i][1],z0,o)[1]}" x2="${P(poly[i][0],poly[i][1],z1,o)[0]}" y2="${P(poly[i][0],poly[i][1],z1,o)[1]}" stroke="${C.black}" stroke-width="${sw}" stroke-linecap="round"/>`);}
  out.push(face(poly.map(p=>P(p[0],p[1],z1,o)),fill,0,sw));
  return out.join('');
}
const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const ell=(cx,cy,rx,ry,n=48,a0=0)=>Array.from({length:n},(_,i)=>{const t=a0+i/n*2*Math.PI;return [cx+rx*Math.cos(t),cy+ry*Math.sin(t)];});
function gearPoly(cx,cy,r,teeth,depth){const a=[];const n=teeth*4;for(let i=0;i<n;i++){const t=i/n*2*Math.PI;const k=i%4;const rr=(k===0||k===1)?r:r-depth;a.push([cx+rr*Math.cos(t+Math.PI/n),cy+rr*Math.sin(t+Math.PI/n)]);}return a;}

function toilet(o,sw=3){const W='#fbf6ea';let s='';
  s+=`<ellipse cx="${P(0.5,0.75,0,o)[0]}" cy="${P(0.5,0.75,0,o)[1]}" rx="${0.95*o.s}" ry="${0.42*o.s}" fill="${C.black}" fill-opacity="0.12"/>`;
  s+=prism(rect(0.24,0.12,0.76,0.6),0,0.95,W,o,sw);      // rear of the base, carries the tank
  s+=prism(rect(0,0,1,0.36),0.95,2.0,W,o,sw);            // tank
  s+=prism(rect(-0.05,-0.04,1.05,0.4),2.0,2.1,W,o,sw);    // tank lid
  s+=prism(rect(0.06,0.36,0.22,0.42),1.75,1.82,C.englishRed,o,sw); // handle
  s+=prism(ell(0.5,0.95,0.26,0.36,96),0,0.78,W,o,sw,true);        // pedestal
  s+=prism(ell(0.5,0.92,0.44,0.6,96),0.78,1.05,W,o,sw,true);      // bowl
  s+=prism(ell(0.5,0.92,0.44,0.6,96),1.05,1.11,C.englishRed,o,sw,true); // seat
  s+=`<polygon points="${pts(ell(0.5,0.95,0.28,0.42).map(p=>P(p[0],p[1],1.11,o)))}" fill="${C.black}" fill-opacity="0.85"/>`; // opening
  s+=`<polygon points="${pts(ell(0.5,1.0,0.2,0.3).map(p=>P(p[0],p[1],1.11,o)))}" fill="#7fb7c2" stroke="${C.black}" stroke-width="${sw*0.6}"/>`; // water
  return s;}
function gears(o,sw=3){let s='';
  s+=prism(gearPoly(0,0,0.62,12,0.14),0,0.22,'#fbf6ea',o,sw);
  s+=`<polygon points="${pts(ell(0,0,0.16,0.16).map(p=>P(p[0],p[1],0.22,o)))}" fill="${C.black}"/>`;
  s+=prism(gearPoly(0.98,0.42,0.42,8,0.13),0,0.22,C.englishRed,o,sw);
  s+=`<polygon points="${pts(ell(0.98,0.42,0.11,0.11).map(p=>P(p[0],p[1],0.22,o)))}" fill="${C.black}"/>`;
  return s;}
function padlock(o,sw=3){let s='';
  // shackle: U in the x-z plane at y=0.2, drawn as thick stroke behind body top
  const arc=[];for(let i=0;i<=24;i++){const t=Math.PI*i/24;arc.push(P(0.5+0.3*Math.cos(t),0.2,1.05+0.5*Math.sin(t)+0.0,o));}
  const legs=[P(0.8,0.2,0.85,o),...arc,P(0.2,0.2,0.85,o)];
  s+=`<polyline points="${pts(legs)}" fill="none" stroke="${C.black}" stroke-width="${0.17*o.s}" stroke-linecap="round" stroke-linejoin="round"/>`;
  s+=`<polyline points="${pts(legs)}" fill="none" stroke="#b9bcbd" stroke-width="${0.17*o.s-2*sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  s+=prism(rect(0,0,1,0.42),0,1.0,C.englishRed,o,sw);
  const k=P(0.5,0.42,0.52,o);s+=`<circle cx="${k[0]}" cy="${k[1]}" r="${0.075*o.s}" fill="${C.black}"/><polygon points="${pts([P(0.47,0.42,0.5,o),P(0.53,0.42,0.5,o),P(0.55,0.42,0.28,o),P(0.45,0.42,0.28,o)])}" fill="${C.black}"/>`;
  return s;}
function bulb(o,sw=3){let s='';
  s+=prism(ell(0.3,0.3,0.17,0.17,64),0,0.08,C.black,o,sw,true);
  for(let i=0;i<4;i++)s+=prism(ell(0.3,0.3,0.2,0.2,64),0.08+i*0.09,0.15+i*0.09,'#c9c9c4',o,sw,true);
  const c=P(0.3,0.3,0.95,o);s+=`<circle cx="${c[0]}" cy="${c[1]}" r="${0.5*o.s}" fill="#fff3c9" stroke="${C.black}" stroke-width="${sw}"/>`;
  const a=P(0.22,0.3,0.55,o),b=P(0.38,0.3,0.55,o),f=P(0.3,0.3,0.95,o);
  s+=`<path d="M${a[0]},${a[1]} L${f[0]-0.12*o.s},${f[1]} q${0.06*o.s},-${0.1*o.s} ${0.12*o.s},0 t${0.12*o.s},0 L${b[0]},${b[1]}" fill="none" stroke="${C.englishRed}" stroke-width="${sw*1.3}"/>`;
  return s;}
function cog(cx,cy,r,fill,stroke,sw,teeth=8){const n=teeth*4,a=[];for(let i=0;i<n;i++){const t=i/n*2*Math.PI;const k=i%4;const rr=(k<2)?r:r*0.74;a.push([cx+rr*Math.cos(t),cy+rr*Math.sin(t)]);}
  return `<path d="M${pts(a).split(' ').join(' L')} Z M${cx+r*0.3},${cy} A${r*0.3},${r*0.3} 0 1 0 ${cx-r*0.3},${cy} A${r*0.3},${r*0.3} 0 1 0 ${cx+r*0.3},${cy} Z" fill="${fill}" fill-rule="evenodd" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;}
function grid(w,h,step,op){let s='';for(let k=-h;k<w+h;k+=step){s+=`<line x1="${k}" y1="0" x2="${k+h/Math.tan(Math.PI/6)}" y2="${h}" />`;s+=`<line x1="${k}" y1="0" x2="${k-h/Math.tan(Math.PI/6)}" y2="${h}" />`;}
  return `<g stroke="${C.black}" stroke-opacity="${op}" stroke-width="1.5">${s}</g>`;}
module.exports={C,toilet,gears,padlock,bulb,cog,grid,P};
