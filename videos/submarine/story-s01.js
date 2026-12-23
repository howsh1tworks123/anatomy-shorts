// The sample: a few lines from chapter 1 with the new look (see story-01.js for the real one)
story(1, 'DIVING', [
  [0, 'ZT', [0, 0, 0], 220, 'AIR IN STEEL BOTTLES', { s: { lvl: 1, blow: 0, bot: [0, 1] }, st: '300 TIMES NORMAL PRESSURE' }],
  [1, 'ZC', [2, 0, 24], 162, 'EMERGENCY BLOW', { s: { pit: 0, alarm: 1 } }],
  ['2|all', 'ZT', [0, 0, -6], 200, 'ALL THE AIR AT ONCE', { s: { blow: 1, bot: 1, lvl: [1, 0.1] } }],
  [3, 'ZB', [2, 0, 2], 190, 'LIKE A CORK', { s: { dep: [92, 40], jump: 0, pit: 33, blow: 1, spd: 1, rush: 1 }, rampD: 2.4 }],
  ['3|like', 'ZBR', [1, 0, 12], 134, 'LIKE A CORK'],
], { ev: a => ({ breachT: [a('3|cork')] }) });
