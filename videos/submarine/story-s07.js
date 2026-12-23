// The new surfacing scene on its own, with its real lines from chapter 1 (see story-01.js)
story(1, 'DIVING', [
  [0, 'ZC', [2, 0, 24], 162, 'EMERGENCY BLOW', { s: { pit: 0, alarm: 1 } }],
  ['1|all', 'ZT', [0, 0, -6], 200, 'ALL THE AIR AT ONCE', { s: { blow: 1, bot: 1, lvl: [1, 0.1] } }],
  [2, 'ZB', [2, 0, 2], 190, 'LIKE A CORK', { s: { dep: [92, 40], jump: 0, pit: 33, blow: 1, spd: 1, rush: 1 }, rampD: 2.4 }],
  ['2|like', 'ZBR', [1, 0, 12], 134, 'LIKE A CORK'],
  ['3|american', 'ZO', [0, 0, 0], 330, 'NEAR HAWAII, 2001', { o: { lon: -157, lat: 20, dots: [[-157.8, 21, 's']] } }],
], { ev: a => ({ breachT: [a('2|cork')] }) });
