// screenshot an svg file at its own size: node shot.js in.svg out.png
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [,,inp,out]=process.argv;const s=fs.readFileSync(inp,'utf8');const w=+/width="([\d.]+)"/.exec(s)[1],h=+/height="([\d.]+)"/.exec(s)[1];
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:Math.ceil(w),height:Math.ceil(h)}});
 await p.setContent(`<html><body style="margin:0">${s}</body></html>`);await p.screenshot({path:out,timeout:120000});await b.close();})();
