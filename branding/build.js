const {C,toilet,gears,padlock,bulb,cog,grid}=require('./draw.js');
const fs=require('fs');
const FONT=`<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;800&display=block" rel="stylesheet">`;
const page=(w,h,svg)=>`<!DOCTYPE html><html><head>${FONT}<style>html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden}svg{display:block}</style></head><body>${svg}</body></html>`;
// Banner 2560x1440. Safe area (all devices) 1546x423 centred: x 507-2053, y 508-931.
{const W=2560,H=1440;let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
 s+=`<rect width="${W}" height="${H}" fill="${C.ivoryBuff}"/>`+grid(W,H,64,0.07);
 s+=`<rect x="0" y="0" width="${W}" height="${H}" fill="url(#v)"/><defs><radialGradient id="v" cx="50%" cy="50%" r="75%"><stop offset="55%" stop-color="${C.black}" stop-opacity="0"/><stop offset="100%" stop-color="${C.black}" stop-opacity="0.18"/></radialGradient></defs>`;
 // wordmark
 const fy=770;
 s+=`<text x="1280" y="${fy}" text-anchor="middle" font-family="Barlow Condensed" font-weight="800" font-size="230" fill="${C.black}" letter-spacing="2">How Sh<tspan fill="${C.ivoryBuff}">_</tspan>t Works</text>`;
 s+=`<text x="1280" y="${fy+95}" text-anchor="middle" font-family="Barlow Condensed" font-weight="600" font-size="64" fill="${C.black}" letter-spacing="1">Everyday machines, taken apart in under a minute</text>`;
 s+=`<g id="cog"></g>`;
 // objects outside the mobile safe area, inside the desktop band (y 508-931)
 s+=`<g>${toilet({x:225,y:700,s:140},5)}</g>`;
 s+=`<g>${gears({x:2270,y:720,s:170},5)}</g>`;
 s+=`<g>${padlock({x:2470,y:900,s:95},4)}</g>`;
 s+=`</svg>`;
 fs.writeFileSync('banner.html',page(W,H,s));}
// Profile A: cog asterisk. 800x800, YouTube crops to a circle.
{const W=800;let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}"><rect width="${W}" height="${W}" fill="${C.englishRed}"/>`;
 s+=cog(400,400,250,C.ivoryBuff,C.black,14,8);s+=`</svg>`;fs.writeFileSync('profile-cog.html',page(W,W,s));}
// Profile B: isometric toilet.
{const W=800;let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}"><rect width="${W}" height="${W}" fill="${C.englishRed}"/>`;
 s+=`<circle cx="400" cy="400" r="330" fill="${C.ivoryBuff}"/>`+toilet({x:395,y:470,s:150},7)+`</svg>`;fs.writeFileSync('profile-toilet.html',page(W,W,s));}
