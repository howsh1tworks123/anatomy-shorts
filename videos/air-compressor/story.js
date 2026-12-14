// Beats for the air compressor Short: one beat per narration line (scripts/air-compressor.md), a few split on a word.
// Views: C the garage compressor cut in half (compressor.js), J the jet engine from the jet-engine Short (lit compressor).
// cam: {p:[x,y], w} a projected centre and width, or {fit:'C'} for the whole drawing. State keys carry on until a beat
// changes them; [from, to] eases over the spoken line. spd is crank turns a second as drawn (the real pump turns about
// 57 a second, far too fast to see, so the close-ups are slowed right down and say so).
(function (root) {
  const FULL = { fit: 'C' }, CYL = { p: [56, -964], w: 165 }, PUMPW = { p: [110, -880], w: 440 }, CHECK = { p: [228, -608], w: 250 };
  const SW = { p: [262, -592], w: 210 }, TANK = { p: [10, -560], w: 820 }, DRAIN = { p: [0, -150], w: 420 }, TUBE = { p: [170, -800], w: 380 };
  const MANI = { p: [-290, -350], w: 310 }, SAFE = { p: [-232, -470], w: 220 }, REG = { p: [-262, -380], w: 240 }, JET = { fit: 'J' };
  const CH = ['AIR COMPRESSOR', 'THE PUMP', 'THE TANK', 'THE SWITCH', 'SAME IDEA'];
  const X = (x, z, y = 0) => [x, y, z];
  const BEATS = [
    { line: 0, ch: 0, view: 'C', cam: FULL, psi: 110, spd: 3, run: 1, water: 0.4, sw: 0, unload: 0, pop: 0, use: 0, drain: 0, heat: 0, reg: 90 },
    { line: 1, view: 'C', cam: FULL, readout: 'AIR SQUEEZES INTO A SMALLER SPACE: OIL DOESN\'T' },
    { line: 2, view: 'C', cam: FULL, readout: 'A GARAGE AIR COMPRESSOR, CUT IN HALF' },
    { line: 3, ch: 1, view: 'C', cam: PUMPW, spd: 0.7, psi: 90, o: { lit: { crank: 1, rod: 1, piston: 1 } }, readout: 'SHOWN SLOWED DOWN: REALLY DOZENS OF STROKES A SECOND',
      labels: [{ at: X(60, 850), text: 'CRANK', sub: 'TURNED BY THE MOTOR', dx: -360, dy: 140 }, { at: X(60, 955), text: 'PISTON', sub: 'UP AND DOWN IN A FINNED CYLINDER', dx: -440, dy: -260 }] },
    { line: 4, view: 'C', cam: CYL, spd: 0.45, o: { lit: { intake: 1 } }, readout: 'INTAKE REED: A THIN STEEL FLAP',
      labels: [{ at: X(44, 978), text: 'INTAKE FLAP', sub: 'BENDS OPEN AS THE PISTON DROPS', dx: -360, dy: -380 }] },
    { line: 5, view: 'C', cam: CYL, spd: 0.45, o: { lit: { piston: 1 } }, readout: 'SAME AIR, LESS ROOM: THE PRESSURE CLIMBS',
      labels: [{ at: X(60, 970), text: 'SQUEEZE', sub: 'BOTH FLAPS SHUT', dx: -380, dy: 280 }] },
    { line: 6, view: 'C', cam: CYL, spd: 0.45, o: { lit: { discharge: 1 } }, readout: 'THE MORE AIR IN THE TANK, THE LATER IT OPENS',
      labels: [{ at: X(80, 988), text: 'DISCHARGE FLAP', sub: 'OPENS ONCE IT BEATS THE TANK', dx: -120, dy: -380 }] },
    { line: 7, ch: 2, view: 'C', cam: CHECK, spd: 0.9, o: { lit: { check: 1 } }, readout: 'CHECK VALVE: ONE WAY INTO THE TANK',
      labels: [{ at: X(200, 636), text: 'CHECK VALVE', sub: 'TANK PRESSURE HOLDS IT SHUT', dx: -440, dy: -330 }] },
    { line: 8, view: 'C', cam: TANK, spd: 2.5, psi: [20, 140], rampD: 3.5, stamp: '10x', o: { lit: { gauge: 1 } }, readout: '150 PSI IS ABOUT 10 TIMES THE AIR AROUND YOU',
      labels: [{ at: X(-344, 468, -14), text: 'TANK GAUGE', dx: 60, dy: -320 }] },
    { line: 9, view: 'C', cam: TUBE, psi: 140, heat: [0.3, 1], spd: 2.5, o: { lit: { tube: 1 } }, readout: 'THE OUTLET TUBE GETS TOO HOT TO TOUCH',
      labels: [{ at: X(200, 880), text: 'HOT TUBE', sub: 'SQUEEZING AIR HEATS IT', dx: -440, dy: 140 }] },
    { line: 10, view: 'C', cam: DRAIN, heat: 0, water: [0.25, 0.9], o: { condense: 1, lit: { water: 1 } }, readout: 'COOLING AIR CAN\'T HOLD ITS WATER',
      labels: [{ at: X(-80, 112), text: 'WATER', sub: 'DRAIN IT AFTER EVERY USE', dx: -200, dy: -380 }] },
    { line: 10, word: 'drain', view: 'C', cam: DRAIN, drain: 1, water: [0.9, 0.15], rampD: 2, o: { lit: { drain: 1 } },
      labels: [{ at: X(15, 84), text: 'DRAIN VALVE', dx: 60, dy: 150 }] },
    { line: 11, ch: 3, view: 'C', cam: SW, drain: 0, water: 0.15, psi: [140, 150], sw: 0, spd: 2.5, stamp: '150 PSI', o: { lit: { switch: 1, diaphragm: 1 } }, readout: 'CUT-OUT: 150 PSI',
      labels: [{ at: X(271, 529), text: 'DIAPHRAGM', sub: 'TANK PRESSURE PUSHES IT UP', dx: -440, dy: 260 }] },
    { line: 11, word: 'cuts', view: 'C', cam: SW, sw: 1, run: 0, spd: 0, o: { lit: { switch: 1 } },
      labels: [{ at: X(251, 578), text: 'CONTACTS', sub: 'SNAP OPEN: MOTOR OFF', dx: -440, dy: 240 }] },
    { line: 12, view: 'C', cam: SW, unload: [1, 0], rampD: 3, o: { lit: { unloader: 1 } }, readout: 'MOTORS CAN\'T START AGAINST A FULL CYLINDER',
      labels: [{ at: X(313, 615), text: 'UNLOADER', sub: 'VENTS THE PUMP SIDE ONLY', dx: -300, dy: -330 }] },
    { line: 13, view: 'C', cam: MANI, unload: 0, use: 1, psi: [150, 120], rampD: 2.6, readout: 'AIR OUT TO THE HOSE',
      labels: [{ at: X(-360, 300), text: 'COUPLER', sub: 'HOSE OUT TO THE TOOL', dx: 40, dy: 150 }] },
    { line: 13, word: 'switch', view: 'C', cam: SW, psi: 120, use: 1, sw: 0, run: 1, spd: 2.5, stamp: '120 PSI', o: { lit: { switch: 1, power: 1 } }, readout: 'CUT-IN: 120 PSI',
      labels: [{ at: X(285, 610), text: 'SPRING', sub: 'WINS BELOW 120: CONTACTS CLOSE', dx: -440, dy: 230 }] },
    { line: 14, view: 'C', cam: SAFE, use: 0, run: 1, psi: [130, 165], pop: [0, 1], rampD: 2.4, o: { lit: { safety: 1 } }, readout: 'SWITCH STUCK: THE SAFETY VALVE LETS GO',
      labels: [{ at: X(-245, 500), text: 'SAFETY VALVE', sub: 'SET JUST ABOVE THE CUT-OUT', dx: 120, dy: -330 }] },
    { line: 15, view: 'C', cam: REG, pop: 0, psi: 135, use: 1, reg: 90, o: { lit: { regulator: 1 } }, readout: 'TANK 135 PSI  /  HOSE 90 PSI',
      labels: [{ at: X(-245, 330), text: 'REGULATOR', sub: 'TURN THE KNOB TO SET IT', dx: 100, dy: 180 }] },
    { line: 16, ch: 4, view: 'J', cam: JET, use: 0, readout: 'JET ENGINE: ROWS OF BLADES SQUEEZE AIR ABOUT 30x' },
    { line: 17, view: 'C', cam: FULL, psi: 110, spd: 3, run: 1, sw: 0, use: 0, pop: 0, water: 0.4, heat: 0, cta: 1, tease: 1 }, // ends on the opening shot, for the loop
  ];
  const api = { BEATS, CH };
  if (typeof module !== 'undefined') module.exports = api; else { root.BEATS = BEATS; root.CH = CH; }
})(this);
