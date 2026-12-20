// Beats for the AC run capacitor Short (scripts/everyday-shorts/capacitor.md). Drawings in cap.js: C the capacitor
// close-up, M the PSC motor cut open, D the outdoor disconnect; from cold.js: U the outdoor unit, T the breaker panel.
(function (root) {
  const O = root.Cap, P = (v, q) => O['K' + v].P(q);
  const LN = p => { const i = root.TIMING.findIndex(x => x.text.startsWith(p)); if (i < 0) throw new Error('no line ' + p); return i; };
  const at = (v, q, w) => ({ p: P(v, q), w });
  const UP = O.UP, CP = O.CP, MP = O.MP, DP = O.DP;
  // cameras
  const FULLU = { fit: 'U', pad: 0.05, dy: -0.06 }, FULLM = { fit: 'M', pad: 0.04 }, FULLD = { fit: 'D', pad: 0.02 };
  const UBOX = at('U', [690, 40, 650], 560), UFAN = at('U', [440, 400, 700], 1500);
  const CCAN = at('C', [10, -10, 75], 330), CTOP = at('C', [0, -5, 128], 170), CWIDE = at('C', [10, -10, 90], 440), CMET = at('C', [-90, -40, 90], 440), CCUT = at('C', [0, -10, 65], 250);
  const MBORE = at('M', [0, -20, 0], 380), MSCOPE = at('M', [0, 130, 240], 470), MCAP = at('M', [120, -10, -30], 520);
  const TPAN = { p: [560, -260], w: 1050 }, DBOX = at('D', [-20, -80, 120], 560);
  const CH = ['RUN CAPACITOR', 'WHAT IT DOES', 'WHY IT DIES', 'THE SIGNS', 'SAFETY'];
  const META = { tag: 'HOME  /  AC CAPACITOR', title: 'RUN CAPACITOR', q: 'WHY IS YOUR', big1: 'AC FAN', big2: 'NOT SPINNING?', sub: '', titleBeats: 1 };
  // the hook and the last shot: the outdoor unit, fan stopped, compressor humming
  const HOOK = { view: 'U', cam: FULLU, spd: 0, run: 1, air: 0, bulge: 0, o: { lit: { fan: 1 } } };
  const BEATS = [
    // CH0 hook
    Object.assign({ line: 0, ch: 0 }, HOOK),
    { line: LN('Very often'), view: 'U', cam: UBOX, run: 0, o: { lit: { cap: 1 } },
      labels: [{ at: [716, 4, 640], text: 'RUN CAPACITOR', sub: 'IN THE CONTROL BOX', dx: -560, dy: 120 }] },
    { line: LN('Very often'), word: 'capacitor', view: 'C', cam: CCAN, o: { lit: { can: 1 } }, readout: 'A DUAL RUN CAPACITOR: 45 + 5 MICROFARADS' },
    // CH1 what it does
    { line: LN('Your house'), ch: 1, view: 'M', cam: FULLM, phase: 0, hum: 0.5, spd: 0, o: { lit: { supply: 1 } }, readout: 'SINGLE-PHASE: ONE WAVE ON TWO WIRES',
      labels: [{ at: [-200, -25, 50], text: 'POWER IN', dx: -60, dy: -330 }] },
    { line: LN('And on its own'), view: 'M', cam: MBORE, phase: 0, hum: 0.5, o: { lit: { field: 1, main: 1 } }, readout: 'ONE WINDING: THE FIELD ONLY FLIPS',
      labels: [{ at: MP.main, text: 'MAIN WINDING', dx: 60, dy: -260 }] },
    { line: LN("It can't tell"), view: 'M', cam: FULLM, hum: 1, o: { lit: { rotor: 1 } }, readout: 'NO PUSH EITHER WAY: IT HUMS AND HEATS UP',
      labels: [{ at: MP.rotor, text: 'ROTOR', sub: 'STUCK, BUZZING', dx: 180, dy: 300 }] },
    { line: LN('So each motor'), view: 'M', cam: MCAP, hum: 1, o: { lit: { aux: 1, cap: 1 } }, readout: 'THE CAPACITOR SITS IN SERIES WITH IT',
      labels: [{ at: MP.aux, text: '2ND WINDING', dx: -420, dy: -300 }, { at: [230, 0, -20], text: 'CAPACITOR', dx: -200, dy: 230 }] },
    { line: LN('The capacitor pushes'), view: 'M', cam: MSCOPE, hum: 0.6, phase: [0, 1], o: { lit: { scope: 1 } }, readout: 'ABOUT A QUARTER OF A CYCLE LATER',
      labels: [{ at: [60, 130, 200], text: 'OUT OF STEP', dx: -300, dy: 230 }] },
    { line: LN('Now the two'), view: 'M', cam: FULLM, phase: 1, hum: 0, spd: 0, o: { lit: { field: 1 } }, readout: 'TWO PULLS IN TURN: A TURNING FIELD' },
    { line: LN('Now the two'), word: 'drags', view: 'M', cam: FULLM, phase: 1, spd: 220, o: { lit: { rotor: 1 } }, readout: 'THE ROTOR CHASES THE FIELD' },
    { line: LN('One can'), view: 'C', cam: CWIDE, spd: 0, phase: 0, o: { lit: { herm: 1, hermWire: 1 } }, readout: 'C IS COMMON TO BOTH',
      labels: [{ at: [-17, 6, 140], text: 'HERM', sub: 'TO THE COMPRESSOR', dx: -360, dy: -260 }] },
    { line: LN('One can'), word: 'fan', view: 'C', cam: CWIDE, o: { lit: { fan: 1, fanWire: 1 } }, readout: '45 \u00B5F COMPRESSOR, 5 \u00B5F FAN',
      labels: [{ at: [17, 6, 140], text: 'FAN', sub: 'TO THE FAN MOTOR', dx: 60, dy: -300 }] },
    // CH2 why it dies
    { line: LN('Inside are'), ch: 2, view: 'C', cam: CCUT, cut: 1, o: { lit: { roll: 1 } }, readout: 'METAL-COATED PLASTIC FILM, WOUND TIGHT',
      labels: [{ at: CP.roll, text: 'FILM ROLL', sub: 'SOAKED IN OIL', dx: -400, dy: 160 }] },
    { line: LN('Heat slowly'), view: 'C', cam: CCAN, cut: 0, heat: 1, readout: 'HEAT IS WHAT WEARS IT OUT' },
    { line: LN('Heat slowly'), word: 'summer', view: 'U', cam: FULLU, heat: 0, spd: 300, air: 1, run: 1, o: { lit: { box: 1 } }, readout: 'A METAL BOX IN THE SUN, ALL SUMMER' },
    { line: LN('As it weakens'), view: 'U', cam: UFAN, air: [1, 0], spd: [300, 0], run: 1, readout: 'WEAKER: THE FAN SLOWS, THEN ONLY HUMS' },
    // CH3 the signs
    { line: LN('So if'), ch: 3, view: 'U', cam: FULLU, spd: 0, air: 0, run: 1, o: { lit: { fan: 1 } }, readout: 'FAN STOPPED, UNIT HUMMING, AIR INSIDE WARM' },
    { line: LN('So if'), word: 'check', view: 'U', cam: UBOX, run: 0, o: { lit: { cap: 1 } } },
    { line: LN('A healthy one'), view: 'C', cam: CTOP, bulge: 0, o: { lit: { top: 1 } }, readout: 'FLAT TOP: GOOD',
      labels: [{ at: [0, 0, 122], text: 'FLAT TOP', dx: -330, dy: -260 }] },
    { line: LN('A bad one'), view: 'C', cam: CTOP, bulge: 1, o: { lit: { top: 1 } }, readout: 'A SWOLLEN TOP: REPLACE IT',
      labels: [{ at: [0, 0, 133], text: 'BULGING', dx: -330, dy: -280 }] },
    { line: LN('A bad one'), word: 'leaks', view: 'C', cam: CCAN, bulge: 1, leak: 1, readout: 'LEAKING OIL: REPLACE IT' },
    { line: LN('A technician checks'), view: 'C', cam: CMET, bulge: 0, leak: 0, meter: 1, o: { read: '- - -', lit: { meter: 1 } }, readout: 'A METER THAT MEASURES MICROFARADS' },
    { line: LN('A technician checks'), word: 'forty', view: 'C', cam: CMET, meter: 1, o: { read: '- - -', lit: { can: 1 } }, readout: 'THE LABEL SAYS 45 \u00B5F, \u00B16%' },
    { line: LN('A technician checks'), word: 'thirty', view: 'C', cam: CMET, meter: 1, o: { read: '38.1', lit: { read: 1 } }, readout: '15% LOW: TOO WEAK, REPLACE IT', stamp: '38.1' },
    { line: LN('The part itself'), view: 'C', cam: CCAN, meter: 0, o: { read: '38.1', lit: { can: 1 } }, readout: 'OFTEN $10 TO $40 FOR THE PART' },
    // CH4 safety
    { line: LN("But don't touch"), ch: 4, view: 'C', cam: CTOP, readout: 'IT STORES ENERGY, LIKE A SPRING', o: { lit: { herm: 1, c: 1, fan: 1 } } },
    { line: LN('Even with the power'), view: 'C', cam: CTOP, zap: 1, readout: 'IT CAN STAY CHARGED AFTER THE POWER IS OFF', stamp: 'DANGER' },
    { line: LN('Switch off'), view: 'T', cam: TPAN, zap: 0, trip: 1, o: { lit: { ac: 1 } }, readout: 'THE AC BREAKER IN THE PANEL',
      labels: [{ at: [630, -100, 230], text: 'BREAKER', sub: 'OFF', dx: 150, dy: -60 }] },
    { line: LN('Switch off'), word: 'disconnect', view: 'D', cam: DBOX, pulled: [0, 1], o: { lit: { block: 1 } }, readout: 'AND THE DISCONNECT BY THE UNIT',
      labels: [{ at: DP.handle, text: 'PULL OUT', sub: 'POWER OFF', dx: 80, dy: -330 }] },
    { line: LN('Switch off'), word: 'technician', view: 'C', cam: CCAN, pulled: 1, o: { lit: { can: 1 } }, readout: 'A PRO DISCHARGES IT, THEN SWAPS IT' },
    // like / subscribe over the opening shot, so the loop back to frame 0 is seamless
    Object.assign({ line: LN('Like and subscribe'), cta: 1 }, HOOK, { pulled: 0, trip: 0 }),
  ];
  root.BEATS = BEATS; root.CH = CH; root.META = META;
})(window);
