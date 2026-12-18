// YouTube thumbnail for the long forklift video (1280x720): node thumbnail.js [out.png]
// The whole truck cut in half, forks raised with the pallet lit, thick lines, two words on the left.
const path = require('path'), thumb = require('../thumb16x9.js');
const SM = ['F', 'tilt', 'tip', 'load', 'seesaw', 'lc', 'cg', 'side', 'steer', 'turn', 'tri', 'xray', 'lift', 'tiltP', 'relief', 'fuse', 'sp0', 'sp1', 'sp2', 'pump', 'inch', 'brake', 'shift', 'flowP', 'spd', 'drive'];
const opts = Object.fromEntries(SM.map(k => [k, 0]));
Object.assign(opts, { load: 1, spd: 1, pump: 1, xray: 0.45, tiltP: 0.5, F: 2300, tilt: 3, spool: [0, 0, 0], spin: 0, th: 0, lit: { load: 1 } });
const V = path.join(__dirname, '..');
thumb({ scripts: [V + '/plane-brakes/plane.js', V + '/hydraulic-press/press.js', V + '/everyday-hydraulics/everyday.js', __dirname + '/forklift.js'],
  mod: 'Forklift', fn: 'viewF', opts, words: ['FORKLIFT', 'CUT IN HALF'], region: [590, 20, 1262, 705], pad: 0.02, ty: 330, size: 132, out: process.argv[2] || path.join(__dirname, 'thumbnail.png') });
