// Beats for the oil and filter change Short (scripts/everyday-shorts/oil-change.md). Drawings in oil.js: U under the
// engine (sump, drain plug, filter, drain pan), F the filter cut in half, T the top of the engine (filler, dipstick,
// funnel, jug), J the jug, K the dipstick tip, M a crank bearing with its oil film, D the driver's view with the oil
// light, E the engine cut in half, W the wheel corner with jack and axle stand.
(function (root) {
  const O = root.Oil, P = (v, q) => O['K' + v].P(q);
  const LN = p => { const i = root.TIMING.findIndex(x => x.text.startsWith(p)); if (i < 0) throw new Error('no line ' + p); return i; };
  const at = (v, q, w) => ({ p: P(v, q), w });
  const UP = O.UP, FP = O.FP, TP = O.TP, JP = O.JP, KP = O.KP, MP = O.MP, DP = O.DP;
  // cameras
  const FULLU = { fit: 'U', pad: 0.03 }, FULLF = { fit: 'F', pad: 0.06 }, FULLT = { fit: 'T', pad: 0.04 }, FULLE = { fit: 'E', pad: 0.03 }, FULLD = { fit: 'D', pad: 0.03 };
  const FULLW = { fit: 'W', pad: 0.03 }, FULLJ = { fit: 'J', pad: 0.12 };
  const HOOK = at('U', [-40, -230, -150], 900), PLUG = at('U', [-70, -160, -150], 420), FILT = at('U', [150, -230, 40], 520), DRAIN = at('U', [-20, -250, -360], 950);
  const DIPK = at('K', [215, 0, 0], 260), BEAR = at('M', [0, 0, 20], 520), TOPT = at('T', [120, -100, 60], 640), POUR = at('T', [-260, -40, 260], 1050), SUMPU = at('U', [20, -150, -60], 760), JUGC = at('J', [0, -40, 140], 430), JUGT = at('T', [300, -60, -60], 900);
  const CH = ['OIL CHANGE', 'WHY', 'THE JOB', 'FILLING UP'];
  const META = { tag: 'CARS  /  OIL CHANGE', title: 'OIL CHANGE', q: 'HOW DO YOU', big1: 'CHANGE', big2: 'YOUR OIL?', sub: '', titleBeats: 1 };
  // the drain plug out, old oil pouring into the pan: hook and last shot
  const HOOKS = { plugOut: 1, flow: 1, spanner: 0, pan: 1, panLvl: 0.35, panOld: 1, old: 1, filter: 1, filterOff: 0, wrench: 0, drip: 0, arrow: 0, oldInPan: 0, sealStuck: 0 };
  const BEATS = [
    // CH0 hook
    Object.assign({ line: 0, ch: 0, view: 'U', cam: HOOK, o: { lit: { stream: 1 } } }, HOOKS),
    { line: LN('And how do you know'), view: 'K', cam: DIPK, dipLvl: 0.75, old: 0.85, grit: 0, readout: 'THE DIPSTICK TELLS YOU',
      labels: [{ at: KP.film, text: 'DIPSTICK', sub: 'LEVEL AND COLOUR', dx: -360, dy: -260 }] },
    // CH1 why
    { line: LN('Oil keeps'), ch: 1, view: 'E', cam: FULLE, oil: 1, spd: 60, old: 0, readout: 'PUMPED TO EVERY BEARING' },
    { line: LN('Oil keeps'), word: 'film', view: 'M', cam: BEAR, spd: 60, old: 0, o: { lit: { film: 1 } }, readout: 'THINNEST FILM: A FEW THOUSANDTHS OF A MM',
      labels: [{ at: MP.film, text: 'OIL FILM', sub: 'DRAWN 30x TOO THICK', dx: 120, dy: 150 }] },
    { line: LN('It also carries'), view: 'E', cam: FULLE, oil: 1, spd: 60, readout: 'IT COOLS THE PISTONS AND HOLDS THE DIRT' },
    { line: LN('But heat'), view: 'M', cam: BEAR, oil: 0, spd: 60, old: [0, 0.9], dirt: 0, readout: 'HEAT WEARS IT OUT' },
    { line: LN('But heat'), word: 'soot', view: 'M', cam: BEAR, old: 0.9, dirt: 1, readout: 'SOOT, FUEL, WATER AND FINE METAL',
      labels: [{ at: [0, -60, 85], text: 'DIRT', sub: 'RIDING IN THE OIL', dx: -360, dy: -260 }] },
    { line: LN('The filter catches'), view: 'F', cam: FULLF, dirt: 1, old: 0.5, clog: [0.05, 0.9], bypass: 0, readout: 'PLEATED PAPER: IN FROM THE OUTSIDE, OUT UP THE MIDDLE',
      labels: [{ at: FP.paper, text: 'FILTER PAPER', dx: 150, dy: 120 }] },
    { line: LN('Then a valve'), view: 'F', cam: FULLF, clog: 1, bypass: 1, o: { lit: { bypass: 1 } }, readout: 'THE BYPASS: NEVER STARVED, BUT NOT FILTERED',
      labels: [{ at: FP.bypass, text: 'BYPASS VALVE', sub: 'OPENS WHEN IT CLOGS', dx: 160, dy: 140 }] },
    { line: LN('Most cars'), view: 'T', cam: FULLT, clog: 0, bypass: 0, old: 0, stamp: '1 YEAR', readout: 'OFTEN 1 YEAR OR 15,000 KM, WHICHEVER COMES FIRST' },
    { line: LN('Your service book'), view: 'T', cam: FULLT, readout: 'SOME CARS LESS, SOME MORE: CHECK YOURS' },
    { line: LN('Check the dipstick'), view: 'T', cam: TOPT, dipUp: 1, o: { lit: { dip: 1 } }, readout: 'ENGINE OFF, CAR LEVEL',
      labels: [{ at: TP.dipUp, text: 'DIPSTICK', dx: 80, dy: -200 }] },
    { line: LN('Check the dipstick'), word: 'black', view: 'K', cam: DIPK, dipUp: 0, dipLvl: 0.7, old: 1, grit: 1, o: { lit: { film: 1 } }, readout: 'BLACK AND GRITTY: CHANGE IT NOW' },
    { line: LN('And if the oil light'), view: 'D', cam: FULLD, grit: 0, oilLight: 1, speed: 80, readout: 'LOW OIL PRESSURE: STOP, OR THE ENGINE CAN SEIZE',
      labels: [{ at: DP.light, text: 'OIL LIGHT', dx: 120, dy: -230 }] },
    // CH2 the job
    { line: LN('Run the engine'), ch: 2, view: 'E', cam: FULLE, oilLight: 0, speed: 0, oil: 1, spd: 90, old: 1, readout: 'WARM, NOT HOT: HOT OIL BURNS' },
    { line: LN('Then raise'), view: 'W', cam: FULLW, oil: 0, spd: 40, lift: 1, jack: 1, stand: 1, readout: 'RAMPS OR AXLE STANDS, ON FIRM LEVEL GROUND' },
    { line: LN('Never work'), view: 'W', cam: FULLW, o: { lit: { stand: 1 } }, readout: 'A JACK ONLY LIFTS. A STAND HOLDS',
      labels: [{ at: O.WP.stand, text: 'AXLE STAND', dx: 100, dy: -260 }] },
    { line: LN('Put a drain pan'), view: 'U', cam: FULLU, lift: 0, jack: 0, stand: 0, pan: [0, 1], panLvl: 0, plugOut: 0, flow: 0, filter: 1, o: { lit: { pan: 1 } }, readout: 'A PAN BIGGER THAN THE OIL: 5 LITRES OR MORE',
      labels: [{ at: UP.pan, text: 'DRAIN PAN', dx: 120, dy: 140 }] },
    { line: LN('Put a drain pan'), word: 'undo', view: 'U', cam: PLUG, pan: 1, spanner: 1, spin: [0, 1], plugOut: [0, 0.2], o: { lit: { spanner: 1 } }, readout: 'A RING SPANNER WON\u2019T ROUND THE HEAD',
      labels: [{ at: UP.plug, text: 'DRAIN PLUG', dx: 100, dy: -260 }] },
    { line: LN('Do the last turns'), view: 'U', cam: PLUG, spanner: 0, plugOut: 0.45, o: { lit: { plug: 1 } }, readout: 'GLOVES: IT CAN BE HOT' },
    { line: LN('Do the last turns'), word: 'pull', view: 'U', cam: DRAIN, plugOut: 1, flow: 1, panLvl: [0, 0.2], old: 1, o: { lit: { stream: 1 } }, readout: 'PULL IT AWAY SIDEWAYS, FAST' },
    { line: LN('Let it drain'), view: 'U', cam: DRAIN, flow: [1, 0.25], panLvl: [0.2, 0.45], stamp: '10 MIN', readout: 'WARM OIL CARRIES THE DIRT OUT WITH IT' },
    { line: LN('Fit a new washer'), view: 'U', cam: PLUG, flow: 0, plugOut: [0.4, 0], panLvl: 0.45, o: { lit: { washer: 1 } }, readout: 'OFTEN 25 TO 40 NM: CHECK YOUR MANUAL',
      labels: [{ at: UP.washer, text: 'NEW WASHER', sub: 'COPPER OR ALUMINIUM', dx: 100, dy: -260 }] },
    { line: LN('The threads'), view: 'U', cam: PLUG, plugOut: 0, o: { lit: { plug: 1 } }, readout: 'AN ALUMINIUM SUMP: SNUG, NOT HEAVY' },
    { line: LN('Next, unscrew'), view: 'U', cam: FILT, wrench: 1, filterOff: [0, 0.25], o: { lit: { wrench: 1 } }, readout: 'A BAND OR CUP FILTER WRENCH',
      labels: [{ at: UP.filter, text: 'OIL FILTER', dx: -380, dy: -240 }] },
    { line: LN("It's full of oil"), view: 'U', cam: FILT, wrench: 0, filterOff: 1, drip: 1, readout: 'TIP IT INTO THE PAN' },
    { line: LN('Check that the old'), view: 'U', cam: FILT, drip: 0.3, o: { lit: { seal: 1 } }, readout: 'TWO SEALS ON THE BLOCK: A BIG LEAK',
      labels: [{ at: UP.sealOff, text: 'OLD SEAL', sub: 'ON THE FILTER, NOT THE BLOCK', dx: -420, dy: -230 }] },
    { line: LN('Wipe a little'), view: 'U', cam: FILT, drip: 0, filterOff: [1, 0.15], o: { lit: { seal: 1 } }, readout: 'CLEAN OIL ON THE NEW SEAL: IT SEATS WITHOUT TEARING' },
    { line: LN('When the seal'), view: 'U', cam: FILT, filterOff: 0, arrow: 1, o: { lit: { filter: 1 } }, readout: 'HAND TIGHT: NO WRENCH NEEDED', stamp: '3/4 TURN' },
    // CH3 filling up
    { line: LN('Find the grade'), ch: 3, view: 'J', cam: JUGC, arrow: 0, readout: 'GRADE AND SPEC: BOTH IN THE MANUAL', stamp: '5W-30' },
    { line: LN('The first number'), view: 'J', cam: JUGC, o: { lit: { w5: 1 } }, readout: 'W IS FOR WINTER: HOW IT FLOWS COLD' },
    { line: LN('The first number'), word: 'second', view: 'J', cam: JUGC, o: { lit: { n30: 1 } }, readout: '30: HOW THICK IT STAYS AT 100 C' },
    { line: LN('Pour it in'), view: 'T', cam: POUR, capOff: 1, funnel: 1, pour: 1, old: 0, o: { lit: { funnel: 1 } }, readout: 'A TYPICAL 4-CYLINDER: ABOUT 4 TO 5 LITRES',
      labels: [{ at: TP.funnel, text: 'FILLER', dx: 120, dy: -120 }] },
    { line: LN('Wait a minute'), view: 'K', cam: DIPK, pour: 0, old: 0, grit: 0, dipLvl: [0.6, 1], o: { lit: { marks: 1 } }, readout: 'TOO MUCH, AND THE CRANK WHIPS IT INTO FOAM' },
    { line: LN('Start the engine'), view: 'D', cam: FULLD, funnel: 0, capOff: 0, oilLight: 1, readout: 'THE PUMP NEEDS A MOMENT TO FILL THE NEW FILTER' },
    { line: LN('The oil light'), view: 'D', cam: FULLD, oilLight: 0, rampD: 1.2, readout: 'LIGHT OUT: PRESSURE IS UP' },
    { line: LN('Check for leaks'), view: 'U', cam: SUMPU, plugOut: 0, flow: 0, filterOff: 0, filter: 1, panLvl: 0.45, o: { lit: { plug: 1, filter: 1 } }, readout: 'DRY AT THE PLUG AND THE FILTER' },
    { line: LN('Check for leaks'), word: 'level', view: 'K', cam: DIPK, dipLvl: 0.92, old: 0, o: { lit: { marks: 1 } }, readout: 'THE NEW FILTER HOLDS SOME: TOP UP' },
    { line: LN('Old oil and'), view: 'U', cam: DRAIN, panLvl: 0.5, oldInPan: 1, o: { lit: { pan: 1 } }, readout: 'BOTH CAN BE RECYCLED. NEVER DOWN A DRAIN' },
    // CTA: back to the opening shot so the Short loops
    Object.assign({ line: LN('Like and subscribe'), view: 'U', cam: HOOK, cta: 1, o: { lit: { stream: 1 } } }, HOOKS),
  ];
  root.BEATS = BEATS; root.META = META; root.CH = CH;
})(typeof window !== 'undefined' ? window : globalThis);
