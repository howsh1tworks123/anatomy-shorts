// YouTube thumbnail for the long tower crane video (1280x720): node thumbnail.js [out.png]
// The whole crane, jib across the frame with the load lit on the hook, thick lines, two words on the left.
const path = require('path'), thumb = require('../thumb16x9.js');
const SM = ['sl', 'r', 'hk', 'ld', 'lever', 'wind', 'windV', 'grow', 'tie', 'tieZ', 'bld', 'mom', 'zone', 'oc'];
const opts = Object.fromEntries(SM.map(k => [k, 0]));
Object.assign(opts, { sl: 0, r: 2500, hk: 3500, ld: 4, bld: 4, windV: 1, tieZ: 3500, carry: 0, th: 0, lit: { cw: 1 } });
const V = path.join(__dirname, '..');
thumb({ scripts: [V + '/plane-brakes/plane.js', V + '/hydraulic-press/press.js', V + '/everyday-hydraulics/everyday.js', __dirname + '/crane.js'],
  mod: 'Crane', fn: 'viewC', K: 'KC', opts, words: ['TOWER CRANE', 'TAKEN APART'], region: [420, 150, 1275, 712], pad: 0.0, ty: 130, size: 124,
  fitPts: '(M) => { const z = M.CR.N0 * M.CR.Hs; return [[-1950, 0, z + 250], [3300, 0, z + 250], [0, 0, z + 1100], [0, 0, z - 1500]]; }', out: process.argv[2] || path.join(__dirname, 'thumbnail.png') });
