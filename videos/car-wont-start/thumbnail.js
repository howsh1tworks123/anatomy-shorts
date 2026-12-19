// YouTube thumbnail for "Why won't my car start?" (1280x720): node thumbnail.js [out.png]
// The Camry's battery cut open, big on the right, thick lines, the positive post and cable as the one accent; three words.
const path = require('path'), thumb = require('../thumb16x9.js');
const V = path.join(__dirname, '..');
thumb({ scripts: [V + '/plane-brakes/plane.js', V + '/hydraulic-press/press.js', V + '/everyday-hydraulics/everyday.js', V + '/car-engine/engine.js', V + '/car-brakes/brakes.js', V + '/brake-pads/pads.js', __dirname + '/start.js'],
  mod: 'Start', fn: 'viewB', K: 'KB', opts: { cut: 1, cells: 0, flow: 0, meter: 0, crust: 0, lit: { pos: 1, posCable: 1 } },
  words: ["CAR WON'T", 'START?'], region: [500, 40, 1265, 700], pad: 0.02, ty: 300, size: 118, size2: 1.25,
  fitPts: '(M) => [[-30, 0, 0], [290, 0, 0], [290, 205, 0], [-30, 205, 0], [-30, 0, 260], [290, 205, 260]]', out: process.argv[2] || path.join(__dirname, 'thumbnail.png') });
