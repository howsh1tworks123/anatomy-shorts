// The sample: a few lines from chapter 3 with the new look (see story-03.js for the real one)
story(3, 'THE REACTOR', [
  [0, 'ZRM', [6, 0, 66], 250, 'WATER CARRIES THE HEAT', { s: { fl: 1, pow: 1, rod: 0.9, mag: 1, boil: 0.8, st: 0.6 } }],
  ['1', 'ZRM', [58, 0, 72], 430, 'THE WHOLE LOOP', { s: { boil: 0.8 }, camT: 1.6 }],
  ['1|tubes', 'ZRM', [138, 0, 62], 190, 'THE STEAM GENERATOR', { s: { boil: 1 }, camT: 1.4 }],
  [2, 'ZRM', [150, 0, 142], 230, 'CLEAN STEAM', { s: { st: 1 }, camT: 1.5 }],
  [3, 'ZRM', [0, 0, 98], 220, 'THE CONTROL RODS', { s: { rod: [0.55, 0.95] }, camT: 1.5 }],
  ['3|Drop', 'ZRM', [0, 0, 76], 230, 'DROP THEM, AND IT STOPS', { s: { rod: 0, mag: 0, pow: 0.05 }, rate: 6 }],
]);
