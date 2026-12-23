// The sample: a few lines from chapter 1 with the new look (see story-01.js for the real one)
story(1, 'DIVING', [
  [0, 'ZIB', [-20, 0, 0], 180, 'AIR IN STEEL BOTTLES', { s: { air: 0, ice: 0 }, st: '300 TIMES NORMAL PRESSURE' }],
  [1, 'ZC', [0, 0, 16], 120, 'EMERGENCY BLOW', { s: { pit: 0, alarm: 1 } }],
  [2, 'ZIB', [10, 0, 0], 190, 'ALL THE AIR AT ONCE', { s: { air: 1 } }],
  [3, 'ZB', [0, 0, 14], 200, 'LIKE A CORK', { s: { dep: [30, 0], jump: 0, pit: 24, blow: 1, spd: 1 }, rampD: 1.8 }],
  ['3|front', 'ZB', [0, 0, 18], 190, 'LIKE A CORK', { s: { jump: [0, 17], dep: 0 }, rampD: 1.1 }],
]);
