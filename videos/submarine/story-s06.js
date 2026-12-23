// The sample: a few lines from chapter 6 with the new look (see story-06.js for the real one)
story(6, 'SONAR', [
  [0, 'ZF', [0, 0, 34], 150, 'TIME RUNS DOWN'],
  [1, 'ZF', [0, 0, 36], 140, 'A SHIP FAR AWAY', { o: { hot: 'ship' } }],
  ['1|sliding', 'ZF', [0, 0, 36], 140, 'A SHIP PASSING BY', { o: { hot: 'pass' } }],
  [2, 'ZF', [0, 0, 36], 140, 'RAIN', { o: { hot: 'rain' } }],
  ['2|dolphins', 'ZF', [0, 0, 36], 140, 'DOLPHINS', { o: { hot: 'dolph' } }],
  [3, 'ZB', [10, 0, 26], 200, 'THUMP, THUMP, THUMP', { s: { tow: 0, dep: 34, spd: 0.2 }, o: { ship: 1, sx: 20 } }],
  [4, 'ZB', [30, 0, 0], 230, 'SEND A PING, TIME THE ECHO', { s: { ping: 1, dep: 80, spd: 0.3 } }],
  [5, 'ZB', [40, 0, 0], 260, '2 SECONDS THERE AND BACK', { st: '1.5 KILOMETRES' }],
]);
