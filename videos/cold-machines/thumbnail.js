// YouTube thumbnail for "AC, fridge, heat pump: one machine" (1280x720): node thumbnail.js [out.png]
// The outdoor unit cut open, big on the right, thick lines, the compressor as the one accent; three words.
const path = require('path'), thumb = require('../thumb16x9.js');
const V = path.join(__dirname, '..');
thumb({ scripts: [V + '/plane-brakes/plane.js', V + '/hydraulic-press/press.js', V + '/everyday-hydraulics/everyday.js', V + '/car-engine/engine.js', V + '/car-brakes/brakes.js', V + '/brake-pads/pads.js', V + '/car-wont-start/start.js', __dirname + '/cold.js'],
  mod: 'Cold', fn: 'viewU', K: 'KU', opts: { flow: 0, air: 0, spin: 20, lit: { comp: 1 } },
  words: ['AC NOT', 'COOLING?'], region: [520, 30, 1265, 705], pad: 0.02, ty: 300, size: 118, size2: 1.25,
  fitPts: '(M) => [[0, 0, -70], [820, 0, 0], [820, 820, 0], [0, 820, 0], [0, 0, 880], [820, 820, 880], [940, 940, -70], [-120, -120, -70]]', out: process.argv[2] || path.join(__dirname, 'thumbnail.png') });
