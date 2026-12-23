// The sample: a few lines from chapter 6 with the new look (see story-06.js for the real one)
{ const clock = t => { const T = (window.EV.pingT || []).filter(x => x <= t).pop(); return T === undefined ? '' : Math.min(2, t - T).toFixed(1) + ' SECONDS'; };
story(6, 'SONAR', [
  [0, 'ZF', [0, 0, 34], 150, 'TIME RUNS DOWN'],
  [1, 'ZF', [0, 0, 36], 140, 'A SHIP FAR AWAY', { o: { hot: 'ship' } }],
  ['1|sliding', 'ZF', [0, 0, 36], 140, 'A SHIP PASSING BY', { o: { hot: 'pass' } }],
  [2, 'ZF', [0, 0, 36], 140, 'RAIN', { o: { hot: 'rain' } }],
  ['2|dolphins', 'ZF', [0, 0, 36], 140, 'DOLPHINS', { o: { hot: 'dolph' } }],
  [3, 'ZB', [6, 0, 24], 190, 'THUMP, THUMP, THUMP', { s: { tow: 0, dep: 34, spd: 0.2 }, o: { ship: 1, sx: 20, thump: 1 } }],
  [4, 'ZB', [62, 0, 2], 272, 'SEND A PING, TIME THE ECHO', { s: { dep: 80, spd: 0.3, dist: 0 }, o: { echo: 1 }, st: clock }],
  ['5|one', 'ZB', [70, 0, 0], 250, '2 SECONDS THERE AND BACK', { s: { dist: 1 }, o: { echo: 1 }, st: '1.5 KILOMETRES' }],
], { ev: a => ({ pingT: [a('4|ping'), a('5|if', -0.95)], thumpT: Array.from({ length: 13 }, (_, i) => a(3, 0.1) + i * 0.33) }) }); }
