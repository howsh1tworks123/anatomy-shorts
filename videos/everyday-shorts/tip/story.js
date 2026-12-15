// Forklift + tower crane Short (vertical): one beat per narration line of scripts/everyday-shorts/tip.md, some on a word.
// Views F (forklift.js, the truck cut in half) and C, G (crane.js: the crane, the load chart). Rendered by render-machines.js.
// The crane stays at its starting height here (no climbed sections), so its label heights use zT with g = 0.
(function (root) {
  const Cr = root.Crane, Hs = Cr.CR.Hs, zT = Cr.CR.N0 * Hs;
  const at = (x, y, z, w) => ({ p: Cr.KC.P([x, y, z]), w });
  // forklift cameras (projected centre, frame width)
  const WF = { p: [-250, -1250], w: 4600 }, HOOKF = { p: [-250, -1900], w: 4600 }, FRONT = { p: [-160, -600], w: 2900 }, CWC = { p: [-1550, -1000], w: 2600 };
  // crane cameras
  const CWIDE = at(2100, 0, zT * 0.6, 7600), LEVER = at(2100, 0, zT - 200, 7600), CJ = at(-1100, 0, zT + 200, 2700);
  const TOP = at(100, 0, zT + 500, 3200), GW = { p: [2900, -2300], w: 13500 };
  const CH = ['DON\'T FALL OVER', 'THE FORKLIFT', 'THE CRANE', 'THE LIMIT'];
  const META = { tag: 'MACHINES  /  BALANCE', title: 'FORKLIFT VS CRANE', q: 'WHY DON\'T FORKLIFTS', big1: 'AND CRANES', big2: 'FALL OVER?', sub: '', titleBeats: 1 };
  const BEATS = [
    // CH0 hook: the question on screen from frame 0
    { line: 0, ch: 0, view: 'F', cam: HOOKF, F: 300, tilt: 3, load: 1, sl: 0, r: 2500, hk: 1500, ld: 4, bld: 4 },
    { line: 1, view: 'C', cam: LEVER, lever: 1, readout: 'THE SAME TRICK: A SEESAW' },
    // CH1 the forklift
    { line: 2, ch: 1, view: 'F', cam: WF, lever: 0, readout: 'A COUNTERBALANCE FORKLIFT, CUT DOWN THE MIDDLE' },
    { line: 3, view: 'F', cam: FRONT, seesaw: 1, o: { lit: { drive: 1 } },
      labels: [{ at: [0, 0, 0], text: 'PIVOT', sub: 'THE FRONT WHEELS', dx: -420, dy: 140 }] },
    { line: 4, view: 'F', cam: WF, seesaw: 1, o: { lit: { load: 1, cw: 1 } } },
    { line: 5, view: 'F', cam: WF, seesaw: 1, o: { lit: { cw: 1 } }, stamp: '8,000 LB', readout: 'TRUCK ~3,600 KG (8,000 LB), LIFTS 2,270 KG (5,000 LB)',
      labels: [{ at: [-1800, 0, 700], text: 'COUNTERWEIGHT', sub: 'ABOUT 1.5 TONNES OF IRON', dx: 60, dy: -420 }] },
    { line: 6, view: 'F', cam: WF, seesaw: 1, readout: 'TIPPING MOMENT = WEIGHT × DISTANCE' },
    { line: 7, view: 'F', cam: WF, seesaw: 1, load: 1, tip: [0, 8], o: { lit: { load: 1 } }, readout: 'TOO HEAVY: THE BACK WHEELS LEAVE THE FLOOR' },
    // CH2 the crane
    { line: 8, ch: 2, view: 'C', cam: CWIDE, tip: 0, seesaw: 0, readout: 'A HAMMERHEAD TOWER CRANE' },
    { line: 9, view: 'C', cam: LEVER, lever: 1, readout: 'THE PIVOT: THE TOP OF THE MAST' },
    { line: 10, view: 'C', cam: LEVER, lever: 1, o: { lit: { load: 1, cw: 1 } } },
    { line: 11, view: 'C', cam: CJ, lever: 0, o: { lit: { cw: 1 } }, readout: 'ABOUT 20 TONNES OF CONCRETE, FIXED IN PLACE' },
    { line: 12, view: 'C', cam: LEVER, lever: 1, ld: 2.5, r: [1200, 5800], hk: 4200, o: { lit: { load: 1 } }, readout: 'FURTHER OUT: A BIGGER PULL' },
    { line: 13, view: 'G', cam: GW, lever: 0, r: 1200, ld: 2.5, oc: 1, readout: 'UP TO 12.5 M OUT: 12 TONNES' },
    { line: 14, view: 'G', cam: GW, r: 6000, ld: 2.5, oc: 1, readout: 'AT 60 M: 2.5 TONNES' },
    // CH3 the limit
    { line: 15, ch: 3, view: 'C', cam: TOP, oc: 0, r: 2500, hk: 1500, ld: 4, o: { lit: { loadcell: 1, twinch: 1 } }, readout: 'A LOAD CELL ON THE ROPE, A SENSOR ON THE TROLLEY',
      labels: [{ at: [-60, -26, zT + 380], text: 'LOAD CELL', sub: 'FEELS THE PULL', dx: -380, dy: -200 }, { at: [330, -50, zT + 90], text: 'POSITION SENSOR', sub: 'ON THE TROLLEY WINCH', dx: 60, dy: 160 }] },
    { line: 16, view: 'G', cam: GW, r: [2500, 4300], ld: 4.5, zone: 1, rampD: 2.2, readout: 'OVER THE LINE: NO HOIST UP, NO TROLLEY OUT' },
    { line: 16, word: 'down', view: 'G', cam: GW, r: [4300, 2600], ld: 4.5, zone: 1, rampD: 1.6, readout: 'STILL ALLOWED: DOWN, AND IN' },
    { line: 17, view: 'C', cam: CJ, zone: 0, r: 2500, ld: 4, o: { lit: { cw: 1 } } },
    { line: 18, view: 'F', cam: CWC, o: { lit: { cw: 1 } } },
    { line: 19, view: 'F', cam: WF, cta: 1 },
  ];
  const api = { BEATS, CH, META };
  if (typeof module !== 'undefined') module.exports = api; else { root.BEATS = BEATS; root.CH = CH; root.META = META; }
})(this);
