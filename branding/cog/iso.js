// Small isometric kit in the anatomy style, themed as a blueprint.
const PAL={ground:'#1c4286',line:'#f5ecc2',dim:'#a7d4e4',lit:'#f3a257'}; // Wada: Deep Lyons Blue, Sulpher Yellow, Pale King's Blue, Golden Yellow
// tones: stroke colour/opacity and wash strength per role (anatomy tone hierarchy: lo base, mid structure, hi subject, one lit accent)
const TONE={lo:{c:PAL.dim,o:0.85,w:0.06},mid:{c:PAL.line,o:0.8,w:0.09},hi:{c:PAL.line,o:1,w:0.13},lit:{c:PAL.lit,o:1,w:0.22,t:PAL.lit}};
function camera({az=45,el=50}={}){const a=az*Math.PI/180,e=el*Math.PI/180;
  const ca=Math.cos(a),sa=Math.sin(a),se=Math.sin(e),ce=Math.cos(e);
  return {proj:(x,y,z)=>[(x*ca-y*sa),((x*sa+y*ca)*se-z*ce)], depth:(x,y,z)=>x*sa+y*ca+z*0.001, view:[sa,ca]};}
const ell=(cx,cy,r,n=72,ry=r,a0=0)=>Array.from({length:n},(_,i)=>{const t=a0+i/n*2*Math.PI;return [cx+r*Math.cos(t),cy+ry*Math.sin(t)];});
function rrect(x,y,w,d,r,n=8){const p=[];const c=[[x+w-r,y+r,-90],[x+w-r,y+d-r,0],[x+r,y+d-r,90],[x+r,y+r,180]];for(const [cx,cy,a0] of c)for(let i=0;i<=n;i++){const t=(a0+90*i/n)*Math.PI/180;p.push([cx+r*Math.cos(t),cy+r*Math.sin(t)]);}return p;}
// involute-like spur outline
function gearOutline(cx,cy,g,phase=0,per=10){const pts=[];const z=g.z,ta=g.toothAngle;
  for(let k=0;k<z;k++){const a=phase+k*ta;
    const prof=[[-0.5,g.rootR],[-0.36,g.rootR],[-0.27,g.pitchR-0.6*(g.pitchR-g.rootR)],[-0.22,g.pitchR],[-0.17,g.pitchR+0.6*(g.tipR-g.pitchR)],[-0.12,g.tipR],[0.12,g.tipR],[0.17,g.pitchR+0.6*(g.tipR-g.pitchR)],[0.22,g.pitchR],[0.27,g.pitchR-0.6*(g.pitchR-g.rootR)],[0.36,g.rootR]];
    for(const [f,r] of prof){const t=a+f*ta;pts.push([cx+r*Math.cos(t),cy+r*Math.sin(t)]);}}
  return pts;}
class Scene{constructor(cam){this.cam=cam;this.items=[];this.order=0;}
  P(x,y,z){return this.cam.proj(x,y,z);}
  add(svg,layer){this.items.push({svg,layer:layer??this.order++});}
}
const f=n=>n.toFixed(2);const pts=a=>a.map(p=>f(p[0])+','+f(p[1])).join(' ');
function polySvg(S,poly3,tone,wash,sw,stroke=true){const q=poly3.map(p=>S.P(...p));const T=TONE[tone];
  return `<polygon points="${pts(q)}" fill="${PAL.ground}"/><polygon points="${pts(q)}" fill="${T.t||PAL.line}" fill-opacity="${f(wash)}"`+(stroke?` stroke="${T.c}" stroke-opacity="${T.o}" stroke-width="${sw}" stroke-linejoin="round"`:'')+`/>`;}
// side faces of an extruded polygon, returned as sortable pieces; top returned separately
function extrude(S,poly,z0,z1,tone,sw,{smooth=false,crease=32}={}){const n=poly.length;let area=0;for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n];area+=a[0]*b[1]-b[0]*a[1];}const sg=area>0?1:-1;
  const [vx,vy]=S.cam.view;const T=TONE[tone];const sides=[];const N=[];
  for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n];let nx=(b[1]-a[1])*sg,ny=-(b[0]-a[0])*sg;const L=Math.hypot(nx,ny)||1;N.push([nx/L,ny/L]);}
  const vis=N.map(([nx,ny])=>nx*vx+ny*vy>1e-6);
  const st=`stroke="${T.c}" stroke-opacity="${T.o}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"`;
  if(smooth){ // one surface: union of visible faces, shaded with a gradient sampled from each face's light
    const idx=[];for(let i=0;i<n;i++)if(vis[i])idx.push(i);
    // order visible faces as one run (rotate so the run does not wrap)
    let start=idx.find(i=>!vis[(i-1+n)%n]);if(start===undefined)start=idx[0];
    const run=[];for(let k=0,i=start;k<n&&vis[i];k++,i=(i+1)%n)run.push(i);
    const bot=[],topL=[];for(const i of run){bot.push(S.P(poly[i][0],poly[i][1],z0));}const last=(run[run.length-1]+1)%n;bot.push(S.P(poly[last][0],poly[last][1],z0));
    for(const i of [...run,last].reverse())topL.push(S.P(poly[i][0],poly[i][1],z1));
    const xs=bot.map(p=>p[0]);const x0=Math.min(...xs),x1=Math.max(...xs);const id='g'+(gradN++);
    const stops=run.map(i=>{const [nx,ny]=N[i];const light=Math.max(0,(-nx*0.8+ny*0.6+1)/2);const a=poly[i],b=poly[(i+1)%n];const mx=(S.P(a[0],a[1],z0)[0]+S.P(b[0],b[1],z0)[0])/2;return [(mx-x0)/(x1-x0||1),T.w*(0.2+0.8*light)];}).sort((u,v)=>u[0]-v[0]);
    const grad=`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(x0)}" y1="0" x2="${f(x1)}" y2="0">${stops.filter((_,k)=>k%3===0||k===stops.length-1).map(([o,w])=>`<stop offset="${f(Math.min(1,Math.max(0,o)))}" stop-color="${T.t||PAL.line}" stop-opacity="${f(w)}"/>`).join('')}</linearGradient>`;
    const shape=[...bot,...topL];
    let svg=`<defs>${grad}</defs><polygon points="${pts(shape)}" fill="${PAL.ground}"/><polygon points="${pts(shape)}" fill="url(#${id})"/>`;
    svg+=`<polyline points="${pts(bot)}" fill="none" ${st}/>`;
    svg+=`<line x1="${f(bot[0][0])}" y1="${f(bot[0][1])}" x2="${f(topL[topL.length-1][0])}" y2="${f(topL[topL.length-1][1])}" ${st}/><line x1="${f(bot[bot.length-1][0])}" y1="${f(bot[bot.length-1][1])}" x2="${f(topL[0][0])}" y2="${f(topL[0][1])}" ${st}/>`;
    sides.push({d:S.cam.depth(...poly[run[Math.floor(run.length/2)]],(z0+z1)/2),svg});
    const top=polySvg(S,poly.map(p=>[p[0],p[1],z1]),tone,T.w*1.25,sw);return {sides,top,sil:''};}
  for(let i=0;i<n;i++){if(!vis[i])continue;const a=poly[i],b=poly[(i+1)%n];const [nx,ny]=N[i];
    const light=Math.max(0,(-nx*0.8+ny*0.6+1)/2);const wash=T.w*(0.2+0.8*light);
    const q=[[a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[a[0],a[1],z1]].map(p=>S.P(...p));
    const d=S.cam.depth((a[0]+b[0])/2,(a[1]+b[1])/2,(z0+z1)/2);
    let svg=`<polygon points="${pts(q)}" fill="${PAL.ground}" stroke="${PAL.ground}" stroke-width="0.35"/><polygon points="${pts(q)}" fill="${T.t||PAL.line}" fill-opacity="${f(wash)}" stroke="${T.t||PAL.line}" stroke-opacity="${f(wash)}" stroke-width="0.35"/>`;
    // bottom edge always; vertical edge at a crease or where visibility ends
    svg+=`<line x1="${f(q[0][0])}" y1="${f(q[0][1])}" x2="${f(q[1][0])}" y2="${f(q[1][1])}" ${st}/>`;
    const prev=(i-1+n)%n,next=(i+1)%n;const ang=(u,v)=>Math.acos(Math.max(-1,Math.min(1,u[0]*v[0]+u[1]*v[1])))*180/Math.PI;
    const edgeA=!vis[prev]||(!smooth&&ang(N[prev],N[i])>crease), edgeB=!vis[next]||(!smooth&&ang(N[i],N[next])>crease);
    if(edgeA)svg+=`<line x1="${f(q[0][0])}" y1="${f(q[0][1])}" x2="${f(q[3][0])}" y2="${f(q[3][1])}" ${st}/>`;
    if(edgeB)svg+=`<line x1="${f(q[1][0])}" y1="${f(q[1][1])}" x2="${f(q[2][0])}" y2="${f(q[2][1])}" ${st}/>`;
    sides.push({d,svg});}
  const top=polySvg(S,poly.map(p=>[p[0],p[1],z1]),tone,T.w*1.25,sw);
  return {sides,top,sil:''};}
function solid(S,poly,z0,z1,tone,sw,opt){const e=extrude(S,poly,z0,z1,tone,sw,opt);e.sides.sort((p,q)=>p.d-q.d);return e.sides.map(s=>s.svg).join('')+e.sil+e.top;}
function line3(S,a,b,tone,sw,extra=''){const T=TONE[tone];const fm=/data-fac="([\d.]+)"/.exec(extra);const op=fm?(T.o*(0.25+0.6*+fm[1])):T.o;const u=S.P(...a),v=S.P(...b);return `<line x1="${f(u[0])}" y1="${f(u[1])}" x2="${f(v[0])}" y2="${f(v[1])}" stroke="${T.c}" stroke-opacity="${op.toFixed(2)}" stroke-width="${sw}" stroke-linecap="round"/>`;}
function path3(S,poly3,tone,sw,closed=true,fill='none',fo=1){const T=TONE[tone];const q=poly3.map(p=>S.P(...p));return `<${closed?'polygon':'polyline'} points="${pts(q)}" fill="${fill}" fill-opacity="${fo}" stroke="${T.c}" stroke-opacity="${T.o}" stroke-width="${sw}" stroke-linejoin="round"/>`;}
function dot(S,p,r,tone,ring=false,sw=1){const T=TONE[tone];const u=S.P(...p);return `<circle cx="${f(u[0])}" cy="${f(u[1])}" r="${f(r)}" fill="${T.c}" fill-opacity="${T.o}"/>`+(ring?`<circle cx="${f(u[0])}" cy="${f(u[1])}" r="${f(r*2.1)}" fill="none" stroke="${T.c}" stroke-opacity="${T.o*0.8}" stroke-width="${sw}"/>`:'');}
// a recess or through-hole seen on a top face at z: dark floor plus the far inner wall, clipped to the opening
let clipN=0;let gradN=0;
function recess(S,poly,z,depth,tone,sw,floorDark=0.35){const T=TONE[tone];const id='c'+(clipN++);const top=poly.map(p=>S.P(p[0],p[1],z));const bot=poly.map(p=>S.P(p[0],p[1],z-depth));
  return `<clipPath id="${id}"><polygon points="${pts(top)}"/></clipPath><polygon points="${pts(top)}" fill="#000" fill-opacity="${floorDark}"/>`+
   `<g clip-path="url(#${id})"><polygon points="${pts(top)}" fill="${T.t||PAL.line}" fill-opacity="${T.w*0.9}"/><polygon points="${pts(bot)}" fill="${PAL.ground}"/><polygon points="${pts(bot)}" fill="#000" fill-opacity="${floorDark}"/></g>`+
   `<polygon points="${pts(top)}" fill="none" stroke="${T.c}" stroke-opacity="${T.o}" stroke-width="${sw}" stroke-linejoin="round"/>`;}
module.exports={PAL,TONE,camera,ell,rrect,gearOutline,Scene,solid,extrude,line3,path3,dot,recess,polySvg,pts,f};
