// Beats for the car brakes Short: one beat per narration line (scripts/car-brakes.md), a few split on a word.
// Views (brakes.js): A the Camry x-rayed with its brake system, B pedal + booster + master cylinder cut in half,
// C front disc and caliper cut in half, D one wheel's ABS valves opened up; E the press video's idea (press.js).
// cam: {p:[x,y], w} a projected centre and width. State keys carry on until a beat changes them; [from, to] eases
// over the spoken line. absCycle runs the ABS valves through apply / hold / release (slowed right down to be seen).
(function (root) {
  const FULL = { p: [-420, -640], w: 2900 }, FRONT = { p: [250, -260], w: 1750 };
  const PEDALB = { p: [-110, -40], w: 640 }, BOOST = { p: [-80, -100], w: 360 }, MC = { p: [-270, -90], w: 300 };
  const CAL = { p: [12, -98], w: 290 }, DISCW = { p: [-10, -40], w: 520 }, SEALC = { p: [36, -96], w: 170 };
  const ABSD = { p: [106, -96], w: 330 }, IDEA = { p: [135, -160], w: 450 };
  const CH = ['CAR BRAKES', 'PEDAL AND BOOSTER', 'MASTER CYLINDER', 'THE CALIPER', 'ABS', 'THEN AND NOW'];
  const FL = [1155, 300, -126], RR = [-395, 2970, -126], FR = [-395, 300, -126], MCA = [860, 680, 150], ABSA = [1010, 420, 100], LEAK = [-150, 485, -310];
  const BEATS = [
    { line: 0, ch: 0, view: 'A', cam: FULL, press: 0.6, p: 1, clamp: 1, heat: 0.5, spd: [1, 0.35], air: 1, leak: 0, buzz: 0, o: { flow: 1 } },
    { line: 1, view: 'E', cam: IDEA, push: [0, 1], pressE: 1, forces: [0, 1], p: 1, readout: 'SAME TRICK AS THE PRESS: SMALL PISTON IN, BIG PISTON OUT' },
    { line: 2, ch: 1, view: 'B', cam: PEDALB, press: [0, 0.6], p: 1, air: 1, pressE: 0, forces: 0, push: 0, stamp: '4x', o: { lit: { pedal: 1 } }, readout: 'PEDAL, BOOSTER AND MASTER CYLINDER, CUT IN HALF',
      labels: [{ at: [150, 0, -60], text: 'PEDAL', sub: 'A LEVER, ABOUT 4 : 1', dx: -330, dy: 120 }] },
    { line: 3, view: 'B', cam: BOOST, press: 0, p: 0, air: 0, o: { lit: { diaphragm: 1 } }, readout: 'VACUUM BOOSTER   /   AT REST',
      labels: [{ at: [-96, 0, 190], text: 'DIAPHRAGM', sub: 'ENGINE VACUUM ON BOTH SIDES', dx: -260, dy: -280 }] },
    { line: 4, view: 'B', cam: BOOST, press: [0, 0.6], p: [0, 1], air: [0, 1], o: { lit: { valve: 1 }, airflow: 1 }, readout: 'VACUUM BOOSTER   /   PEDAL PRESSED',
      labels: [{ at: [-10, 0, 140], text: 'AIR VALVE', sub: 'OUTSIDE AIR IN BEHIND', dx: -80, dy: -330 }] },
    { line: 5, ch: 2, view: 'B', cam: MC, press: 0.6, p: 1, air: 1, o: { lit: { pistons: 1 }, flow: 1 }, readout: 'TANDEM MASTER CYLINDER',
      labels: [{ at: [-250, 0, 104], text: 'TWO PISTONS', sub: 'ONE BEHIND THE OTHER', dx: -60, dy: 230 }] },
    { line: 6, view: 'A', cam: FULL, press: 0.6, p: 1, clamp: 1, heat: 0, spd: 0.6, o: { lit: { c1: 1 }, flow: 1 }, readout: 'TWO CIRCUITS, SPLIT ACROSS THE DIAGONALS',
      labels: [{ at: FL, text: 'FRONT LEFT', sub: 'CIRCUIT 1', dx: -260, dy: -330 }, { at: RR, text: 'REAR RIGHT', sub: 'CIRCUIT 1', dx: 40, dy: -300 }] },
    { line: 7, view: 'A', cam: FULL, leak: [0, 1], o: { lit: { c1: 1 }, flow: 1 }, readout: 'CIRCUIT 2 LOST: CIRCUIT 1 STILL BRAKES',
      labels: [{ at: LEAK, text: 'LEAK', sub: 'ONE CIRCUIT EMPTIES', dx: -100, dy: 260 }] },
    { line: 8, view: 'B', cam: MC, leak: 0, press: 0.8, p: 1, stamp: '1,500 PSI', o: { lit: { pistons: 1 }, flow: 1 }, readout: 'A HARD STOP: ABOUT 100 BAR IN THE LINES',
      labels: [{ at: [-330, 0, 104], text: '24 MM BORE', sub: 'SMALL PISTON, HIGH PRESSURE', dx: -80, dy: 230 }] },
    { line: 9, ch: 3, view: 'C', cam: CAL, p: [0, 1], clamp: [0, 0.6], heat: 0, spd: 1, stamp: '6x', o: { lit: { piston: 1 } }, readout: 'FRONT CALIPER CUT IN HALF',
      labels: [{ at: [50, 0, 150], text: 'PISTON', sub: '60 MM: 6x THE AREA', dx: -60, dy: -300 }] },
    { line: 10, view: 'C', cam: CAL, p: 1, clamp: [0.6, 1], o: { lit: { pads: 1 } }, readout: 'PAD GAPS DRAWN ABOUT 10x REAL SIZE',
      labels: [{ at: [22, 0, 96], text: 'INNER PAD', sub: 'PUSHED BY THE PISTON', dx: -40, dy: 250 }] },
    { line: 10, word: 'whole', view: 'C', cam: DISCW, p: 1, clamp: 1, o: { lit: { caliper: 1 }, slide: 1 }, readout: 'A FLOATING CALIPER: PISTON ON ONE SIDE ONLY',
      labels: [{ at: [-40, 0, 186], text: 'SLIDES ON PINS', sub: 'PULLS THE OUTER PAD IN', dx: -60, dy: -280 }] },
    { line: 11, view: 'C', cam: DISCW, clamp: 1, heat: [0, 1], spd: [1, 0.3], o: { lit: { disc: 1 } }, readout: 'VENTED DISC: AIR PUMPS OUT THROUGH THE VANES',
      labels: [{ at: [0, 0, -115], text: 'DISC', sub: 'SPEED BECOMES HEAT', dx: 60, dy: 230 }] },
    { line: 12, view: 'C', cam: SEALC, p: 0, clamp: [1, 0], heat: 0.3, spd: 0.4, o: { lit: { seal: 1 }, pull: 1 }, readout: 'PRESSURE OFF: THE SEAL UNTWISTS',
      labels: [{ at: [45, 0, 148], text: 'SQUARE SEAL', sub: 'PULLS THE PISTON BACK', dx: -200, dy: -260 }] },
    { line: 13, ch: 4, view: 'A', cam: FRONT, press: 1, p: 1, clamp: 1, heat: 0, spd: [0.6, 0], o: { lit: { abs: 1 }, flow: 1 }, readout: 'A LOCKED WHEEL SKIDS AND CAN\'T STEER',
      labels: [{ at: ABSA, text: 'ABS UNIT', sub: 'VALVES, PUMP AND MOTOR', dx: -360, dy: -300 }] },
    { line: 14, view: 'D', cam: ABSD, p: 1, spd: 0.4, abs: 1, absCycle: 1, o: { lit: { inlet: 1, outlet: 1 } }, readout: 'SHOWN SLOWED DOWN: REALLY UP TO 15 TIMES A SECOND',
      labels: [{ at: [70, 0, 200], text: 'HOLD', sub: 'INLET VALVE SHUTS', dx: -260, dy: -250 }, { at: [125, 0, 200], text: 'DUMP', sub: 'OUTLET VALVE OPENS', dx: 40, dy: -320 }] },
    { line: 14, word: 'pump', view: 'D', cam: ABSD, abs: 1, absCycle: 1, o: { lit: { pump: 1 } },
      labels: [{ at: [130, 0, 46], text: 'PUMP', sub: 'BACK UP TO THE MASTER CYLINDER', dx: -300, dy: 260 }] },
    { line: 15, view: 'B', cam: PEDALB, abs: 0, buzz: 1, press: 0.7, p: 1, o: { lit: { pedal: 1 }, flow: 1 }, readout: 'EACH PULSE KICKS BACK UP THE LINE',
      labels: [{ at: [150, 0, -60], text: 'BUZZ', sub: 'THAT\'S THE ABS WORKING', dx: -330, dy: 120 }] },
    { line: 16, ch: 5, view: 'A', cam: FULL, buzz: 0, press: 0.6, p: 1, clamp: 1, heat: 0.5, spd: 0.35, stamp: '1921', o: { flow: 1 }, readout: 'DUESENBERG MODEL A: HYDRAULIC BRAKES ON ALL 4 WHEELS' },
    { line: 17, view: 'A', cam: FULL, press: 0.6, p: 1, clamp: 1, heat: 0.5, spd: 0.35, o: { flow: 1 }, cta: 1, tease: 1 }, // ends on the opening shot, for the loop
  ];
  const api = { BEATS, CH };
  if (typeof module !== 'undefined') module.exports = api; else { root.BEATS = BEATS; root.CH = CH; }
})(this);
