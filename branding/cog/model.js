// The truth the figure is drawn from: a module-4 spur pair, 24T driven by a 12T pinion on a crank.
const m=4;
const gear=(z)=>({z, pitchR:m*z/2, tipR:m*z/2+m, rootR:m*z/2-1.25*m, toothAngle:2*Math.PI/z});
const big=gear(24), pinion=gear(12);
const centre=big.pitchR+pinion.pitchR;            // 72
const ratio=big.z/pinion.z;                         // 2
module.exports={m,big,pinion,centre,ratio};
