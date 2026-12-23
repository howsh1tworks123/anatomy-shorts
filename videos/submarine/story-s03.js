// The sample: a few lines from chapter 3 with the new look (see story-03.js for the real one)
story(3, 'THE REACTOR', [
  [0, 'RV', [0, 0, 50], 240, 'WATER CARRIES THE HEAT', { s: { fl: 1, pow: 1 } }],
  [1, 'SG', [0, 0, 64], 280, 'THE STEAM GENERATOR', { s: { boil: 0.7 } }],
  [2, 'SG', [0, 0, 130], 220, 'CLEAN STEAM', { s: { boil: 1 } }],
  [3, 'RV', [0, 0, 90], 260, 'THE CONTROL RODS', { s: { rod: [0.6, 0.95], mag: 1 } }],
  ['3|Drop', 'RV', [0, 0, 80], 260, 'DROP THEM, AND IT STOPS', { s: { rod: 0, mag: 0, pow: 0.06 }, rate: 5 }],
]);
