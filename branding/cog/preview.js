const {build,bbox}=require('./figure.js');const K=require('./iso.js');const fs=require('fs');
const F=build({});const b=bbox(F.fit,14);
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.x} ${b.y} ${b.w} ${b.h}" width="1600" height="${1600*b.h/b.w}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="${K.PAL.ground}"/>${F.svg}</svg>`;
fs.writeFileSync('fig.svg',svg);
