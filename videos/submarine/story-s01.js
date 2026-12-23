// The sample: a few lines from chapter 1 with the new look (see story-01.js for the real one)
story(1, 'DIVING', [
  [0, 'ZT', [0, 0, 0], 220, 'AIR IN STEEL BOTTLES', { s: { lvl: 1, blow: 0, bot: [0, 1] }, st: '300 TIMES NORMAL PRESSURE' }],
  [1, 'ZC', [2, 0, 24], 162, 'EMERGENCY BLOW', { s: { pit: 0, alarm: 1 } }],
  ['2|all', 'ZT', [0, 0, -6], 200, 'ALL THE AIR AT ONCE', { s: { blow: 1, bot: 1, lvl: [1, 0.1] } }],
  [3, 'ZB', [0, 0, 14], 200, 'LIKE A CORK', { s: { dep: [30, 0], jump: 0, pit: 24, blow: 1, spd: 1 }, rampD: 1.8 }],
  ['3|front', 'ZB', [0, 0, 18], 190, 'LIKE A CORK', { s: { jump: [0, 17], dep: 0 }, rampD: 1.1 }],
]);
