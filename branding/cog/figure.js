const K=require('./iso.js');const M=require('./model.js');
const {ell,rrect,gearOutline,Scene,solid,extrude,line3,path3,dot,recess}=K;
function build({el=50,sw=0.55,theta=-35,base=true,label=true}={}){
  const S=new Scene(K.camera({el}));const out=[];const push=s=>out.push(s);
  const th=theta*Math.PI/180;
  const C1=[92,96], C2=[C1[0]+M.centre*Math.cos(th), C1[1]+M.centre*Math.sin(th)];
  const zP=12, zB0=zP, zB1=zP+4, zBoss=zB1+10, zG0=zBoss+2, zG1=zG0+14;
  const ph1=th+M.big.toothAngle/2, ph2=th+Math.PI;
  // ---- base: feet, plate with bevel, groove, screws, label plate, ruler strip
  const PX=20,PY=12,PW=190,PD=150;
  if(base){
    for(const [x,y] of [[PX+14,PY+14],[PX+PW-14,PY+14],[PX+14,PY+PD-14],[PX+PW-14,PY+PD-14]])push(solid(S,ell(x,y,8,40),-6,0,'lo',sw*0.8,{smooth:true}));
    push(solid(S,rrect(PX,PY,PW,PD,10),0,zP-1.4,'lo',sw,{smooth:true}));
    push(solid(S,rrect(PX+1.2,PY+1.2,PW-2.4,PD-2.4,9),zP-1.4,zP,'lo',sw*0.8,{smooth:true}));
    push(path3(S,rrect(PX+5,PY+5,PW-10,PD-10,7).map(p=>[p[0],p[1],zP]),'lo',sw*0.5));
    for(const [x,y] of [[PX+11,PY+11],[PX+PW-11,PY+11],[PX+11,PY+PD-11],[PX+PW-11,PY+PD-11]]){push(dot(S,[x,y,zP],sw*0.9,'mid',true,sw*0.5));push(line3(S,[x-1.6,y-1.6,zP],[x+1.6,y+1.6,zP],'lo',sw*0.35));}
    // label plate front-right, three rule lines and one engraved label
    if(label){const L={x:146,y:116,w:52,d:26};push(solid(S,rrect(L.x,L.y,L.w,L.d,2.5),zP,zP+0.8,'mid',sw*0.7,{crease:60}));
    for(const [x,y] of [[L.x+3,L.y+3],[L.x+L.w-3,L.y+3],[L.x+3,L.y+L.d-3],[L.x+L.w-3,L.y+L.d-3]])push(dot(S,[x,y,zP+0.8],sw*0.45,'mid'));
    for(let i=0;i<3;i++){const y=L.y+9+i*6;push(line3(S,[L.x+8,y,zP+0.8],[L.x+L.w-(i===2?24:8),y,zP+0.8],'lo',sw*0.45));}
    }
    // ruler strip along the front-left edge, ticks every 4, major every 5th
    const RY=PY+PD-9;push(solid(S,[[PX+28,RY-4],[PX+PW-28,RY-4],[PX+PW-28,RY+3],[PX+28,RY+3]].reverse(),zP,zP+0.6,'lo',sw*0.6));
    for(let x=PX+32,i=0;x<=PX+PW-32;x+=4,i++){const L2=i%5===0?5.5:3;push(line3(S,[x,RY+3,zP+0.6],[x,RY+3-L2,zP+0.6],i%5===0?'mid':'lo',sw*(i%5===0?0.5:0.35)));}
  }
  // ---- bearings: square flange with 4 bolts, round boss with oil hole, shaft stub
  const bearings=[[C1,15,8.5],[C2,12,6.5]].sort((a,b)=>S.cam.depth(a[0][0],a[0][1],0)-S.cam.depth(b[0][0],b[0][1],0));
  for(const [c,R,rs] of bearings){const h=R+6;
    push(solid(S,rrect(c[0]-h,c[1]-h,2*h,2*h,3.5),zB0,zB1,'mid',sw,{crease:60}));
    for(const [dx,dy] of [[-1,-1],[1,-1],[-1,1],[1,1]])push(dot(S,[c[0]+dx*(h-3.8),c[1]+dy*(h-3.8),zB1],sw*0.8,'mid',true,sw*0.45));
    push(solid(S,ell(c[0],c[1],R,64),zB1,zBoss,'mid',sw,{smooth:true}));
    push(dot(S,[c[0]+R*0.62,c[1]-R*0.62,zBoss],sw*0.7,'lo',true,sw*0.4));
    push(solid(S,ell(c[0],c[1],rs,40),zBoss,zG0,'mid',sw*0.8,{smooth:true}));}
  // ---- both gears: sides merged and depth-sorted (they interleave at the mesh), then both tops
  const g1=gearOutline(C1[0],C1[1],M.big,ph1),g2=gearOutline(C2[0],C2[1],M.pinion,ph2);
  const e1=extrude(S,g1,zG0,zG1,'hi',sw),e2=extrude(S,g2,zG0,zG1,'lit',sw);
  [...e1.sides,...e2.sides].sort((p,q)=>p.d-q.d).forEach(s=>push(s.svg));
  push(e1.top);push(e2.top);
  // ---- big gear: recessed web, six lightening holes, hub with keyway and key, collar, set screw, shaft end
  const webR=M.big.rootR-6, webZ=zG1-4;
  push(recess(S,ell(C1[0],C1[1],webR,96),zG1,4,'hi',sw*0.9,0.06));
  for(let k=0;k<6;k++){const a=th+Math.PI/6+k*Math.PI/3;const r=(webR+16)/2;push(recess(S,ell(C1[0]+r*Math.cos(a),C1[1]+r*Math.sin(a),5.4,40),webZ,10,'hi',sw*0.7,0.45));}
  push(solid(S,ell(C1[0],C1[1],16,72),webZ,zG1+5,'hi',sw,{smooth:true}));
  push(solid(S,ell(C1[0],C1[1],11.5,64),zG1+5,zG1+9,'hi',sw*0.9,{smooth:true}));
  {const sp=[C1[0]+11.5*Math.cos(th+Math.PI*0.8),C1[1]+11.5*Math.sin(th+Math.PI*0.8)];push(dot(S,[sp[0],sp[1],zG1+7],sw*0.75,'mid'));}
  push(solid(S,ell(C1[0],C1[1],7,48),zG1+9,zG1+11,'hi',sw*0.8,{smooth:true}));
  push(path3(S,ell(C1[0],C1[1],4.5,40).map(p=>[p[0],p[1],zG1+11]),'mid',sw*0.4));
  // timing marks on the meshing pair
  {const a=th+M.big.toothAngle;const r=M.big.pitchR-3;
   const t1=[C1[0]+(M.big.rootR-2.5)*Math.cos(th+M.big.toothAngle/2),C1[1]+(M.big.rootR-2.5)*Math.sin(th+M.big.toothAngle/2),zG1];push(dot(S,t1,sw*0.9,'lit'));}
  {const t2=[C2[0]+(M.pinion.rootR-2.5)*Math.cos(th+Math.PI),C2[1]+(M.pinion.rootR-2.5)*Math.sin(th+Math.PI),zG1];push(dot(S,t2,sw*0.9,'hi'));}
  // ---- pinion: hub, collar with set screw, shaft end, crank arm, knurled knob with cap
  push(solid(S,ell(C2[0],C2[1],11,64),zG1,zG1+5,'lit',sw,{smooth:true}));
  push(solid(S,ell(C2[0],C2[1],8.5,56),zG1+5,zG1+8,'lit',sw*0.9,{smooth:true}));
  {const sp=[C2[0]+8.5*Math.cos(th+Math.PI*0.75),C2[1]+8.5*Math.sin(th+Math.PI*0.75)];push(dot(S,[sp[0],sp[1],zG1+6.5],sw*0.6,'mid'));}
  const ca=th+0.25, armL=42, K2=[C2[0]+armL*Math.cos(ca),C2[1]+armL*Math.sin(ca)];
  {const ux=Math.cos(ca),uy=Math.sin(ca),vx=-uy,vy=ux,w=6.5;const arm=[];
   for(let i=0;i<=12;i++){const t=Math.PI/2+Math.PI*i/12;arm.push([C2[0]+w*(Math.cos(t)*ux+Math.sin(t)*vx)*1.25,C2[1]+w*(Math.cos(t)*uy+Math.sin(t)*vy)*1.25]);}
   for(let i=0;i<=12;i++){const t=-Math.PI/2+Math.PI*i/12;arm.push([K2[0]+w*0.9*(Math.cos(t)*ux+Math.sin(t)*vx),K2[1]+w*0.9*(Math.cos(t)*uy+Math.sin(t)*vy)]);}
   push(solid(S,arm,zG1+8,zG1+12,'lit',sw,{crease:50}));
   push(dot(S,[C2[0],C2[1],zG1+12],sw*1.1,'mid',true,sw*0.5));}
  const kz0=zG1+12,kz1=kz0+17;
  push(solid(S,ell(K2[0],K2[1],7,64),kz0,kz1,'lit',sw,{smooth:true}));
  // knurl: lines on the visible half of the knob, faded at the silhouette
  {const [vx,vy]=S.cam.view;for(let i=0;i<36;i++){const a=i/36*2*Math.PI;const nx=Math.cos(a),ny=Math.sin(a);const fac=nx*vx+ny*vy;if(fac<0.12)continue;
    push(line3(S,[K2[0]+7*nx,K2[1]+7*ny,kz0+0.4],[K2[0]+7*nx,K2[1]+7*ny,kz1-0.4],'lit',sw*0.4,`data-fac="${fac.toFixed(2)}"`));}}
  push(solid(S,ell(K2[0],K2[1],5.2,48),kz1,kz1+2.2,'lit',sw*0.8,{smooth:true}));
  // fit points
  const fit=[];for(const [x,y] of [[PX,PY],[PX+PW,PY],[PX,PY+PD],[PX+PW,PY+PD]]){fit.push(S.P(x,y,-6),S.P(x,y,zP));}
  fit.push(S.P(K2[0],K2[1],kz1+2.2),S.P(C1[0],C1[1]-M.big.tipR,zG1+11));
  const gearFit=[];for(const p of [...g1,...g2])gearFit.push(S.P(p[0],p[1],zG0),S.P(p[0],p[1],zG1));gearFit.push(S.P(K2[0],K2[1],kz1+2.2),S.P(C1[0],C1[1],zG1+11),S.P(C1[0],C1[1],zBoss-10));
  return {svg:out.join(''),fit,gearFit};}
function bbox(pts,pad=0){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const [x,y] of pts){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}return {x:x0-pad,y:y0-pad,w:x1-x0+2*pad,h:y1-y0+2*pad};}
module.exports={build,bbox};
