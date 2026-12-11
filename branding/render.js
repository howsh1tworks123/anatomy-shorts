const {chromium}=require('playwright');const {cog,ACC}=require('./blueprint.js');
(async()=>{const b=await chromium.launch();
 for(const [f,w,h] of [['banner',2560,1440],['profile-cog',800,800],['profile-toilet',800,800]]){
  const p=await b.newPage({viewport:{width:w,height:h}});
  await p.goto('file://'+__dirname+'/'+f+'.html');await p.evaluate(()=>document.fonts.ready);
  if(f==='banner'){const r=await p.evaluate(()=>{const t=document.querySelector('tspan');const n=t.getNumberOfChars?null:null;const bb=t.getBBox();return {x:bb.x,y:bb.y,w:bb.width,h:bb.height};});
   const cx=r.x+r.w/2, cy=r.y+r.h*0.33, rad=r.h*0.155;
   await p.evaluate(([svg])=>{document.getElementById('cog').innerHTML=svg;},[cog(cx,cy,rad,6,8,0.25,ACC)]);}
  await p.screenshot({path:f+'.png'});await p.close();}
 await b.close();})();
