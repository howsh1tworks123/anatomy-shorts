// Beats for the 3D printer Short (scripts/everyday-shorts/printer.md). Drawings in printer.js: P (and Q, the same
// drawing for a second shot of it) the whole printer, S the model in the slicer, H the hot end cut open, L a corner of
// the print up close.
(function (root) {
  const O = root.Printer, P = (v, q) => O['K' + v].P(q);
  const LN = p => { const i = root.TIMING.findIndex(x => x.text.startsWith(p)); if (i < 0) throw new Error('no line ' + p); return i; };
  const at = (v, q, w) => ({ p: P(v, q), w });
  // cameras; sh slides one in screen units so the subject clears the live print, bottom left
  const sh = (c, dx, dy) => ({ p: [c.p[0] - dx, c.p[1] - dy], w: c.w });
  const FULLP = { fit: 'P', pad: 0.16, dy: -0.17 };
  const QBED = at('Q', [0, -60, 105], 330), PSPOOL = at('P', [-75, 25, 505], 320), PGANT = at('P', [-90, -60, 180], 470), PMOTOR = sh(at('P', [-232, -52, 186], 155), 14, -16), PBOAT = at('P', [0, -60, 150], 320);
  const SBOAT = sh(at('S', [0, 0, 22], 126), 12, -11), SLIFT = sh(at('S', [50, 0, 22], 190), 0, -32), SCODE = sh(at('S', [-85, 47, 52], 140), 20, -12);
  const HGEAR = at('H', [0, 0, 78], 70), HBLOCK = at('H', [3, 0, 14], 62), HNECK = at('H', [-4, 0, 38], 90), HTIP = at('H', [3, 0, 1], 22), HALL = { fit: 'H', pad: 0.03 };
  const LTOP = at('L', [3.2, 2.2, 0.4], 10), LWIDE = at('L', [3.8, 3.8, 0.2], 13);
  const CH = ['3D PRINTER', 'THE PLAN', 'THE HOT END', 'THE MOVES', 'LAYER BY LAYER'];
  const META = { tag: 'MAKING  /  3D PRINTER', title: '3D PRINTER', q: 'HOW DOES A', big1: '3D PRINTER', big2: 'WORK?', sub: '', titleBeats: 1 };
  // the hook: a time-lapse, printing from the very first frame, the whole boat done by the word 'boat' (PRINT.hook)
  const HOOK = { view: 'P', cam: sh(at('P', [0, -75, 105], 290), 22, 58), park: 0, spd: 110, feed: 1, air: 0, readout: 'SPED UP: ABOUT AN HOUR OF PRINTING', o: { lit: { print: 1 } } };
  // the last shot: the finished boat on the bed, the head parked; it fades into frame 0, where the next print is under way
  const DONE = { view: 'P', cam: FULLP, hp: 48, park: 1, spd: 0, feed: 0, air: 0 };
  // the print runs through the whole video on one clock: layer 8 at 'It draws', layer 240 on the word 'boat'. Printer shots show
  // it at its real height; the close-ups (pip) keep it going in a small live view in the corner
  root.PRINT = { hook: { hp: [5, 48], to: { line: 0, word: 'boat' } }, from: { line: LN('It draws') }, to: { line: LN('240'), word: 'boat' }, hp: [1.6, 48], cam: { p: P('P', [0, -75, 107]), w: 135 } };
  const BEATS = [
    // CH0 hook
    Object.assign({ line: 0, ch: 0 }, HOOK),
    { line: LN('It draws'), view: 'Q', cam: QBED, park: 0, spd: 60, readout: 'ONE THIN LAYER AT A TIME' },
    // CH1 the plan
    { line: LN('First, a program'), ch: 1, view: 'S', pip: 1, cam: SBOAT, slice: [0, 1], readout: 'THE SLICER: A 3D MODEL IN, LAYERS OUT',
      labels: [{ at: [26, -10, 30], text: 'SLICES', sub: '1 LINE HERE = 5 LAYERS', dx: 60, dy: -330 }] },
    { line: LN('For this little'), view: 'S', pip: 1, cam: SBOAT, slice: 1, readout: '48 MM TALL \u00F7 0.2 MM = 240 LAYERS', stamp: '240' },
    { line: LN('Then it writes'), view: 'S', pip: 1, cam: SLIFT, slice: 1, lift: 1, gcode: 1, path: [0, 0.35], readout: 'EVERY LAYER BECOMES A PATH FOR THE NOZZLE' },
    { line: LN('Then it writes'), word: 'go', view: 'S', pip: 1, cam: SCODE, lift: 1, gcode: 1, path: [0.35, 1], rampD: 3.2, readout: 'X, Y: WHERE TO GO.  E: HOW MUCH PLASTIC', o: { lit: { gcode: 1 } } },
    // CH2 the hot end
    { line: LN('The plastic comes'), ch: 2, view: 'P', pip: 1, cam: PSPOOL, feed: 1, readout: 'FILAMENT: A 1.75 MM PLASTIC THREAD', o: { nobrand: 1, lit: { filament: 1 } },
      labels: [{ at: [-10, -84, 540], text: 'FILAMENT', sub: '1.75 MM', dx: -420, dy: 160 }] },
    { line: LN('Two gears'), view: 'H', pip: 1, cam: HGEAR, feed: 1, heat: 1, readout: 'THE EXTRUDER PUSHES IT DOWN', o: { lit: { gears: 1 } },
      labels: [{ at: [-7.6, -0.4, 80], text: 'DRIVE GEARS', dx: -300, dy: -330 }] },
    { line: LN('Two gears'), word: 'hot', view: 'H', pip: 1, cam: HALL, feed: 1, readout: 'THE HOT END', o: { lit: { filament: 1 } } },
    { line: LN('At the bottom'), view: 'H', pip: 1, cam: HBLOCK, feed: 1, readout: 'HEATER AND TEMPERATURE SENSOR IN THE BLOCK', o: { lit: { block: 1 } },
      labels: [{ at: [12, 0, 21], text: 'HEATER BLOCK', dx: -60, dy: -360 }] },
    { line: LN('At the bottom'), word: '210', view: 'H', pip: 1, cam: HBLOCK, feed: 1, readout: 'ABOUT 210 \u00B0C FOR PLA', stamp: '210\u00B0C', o: { lit: { heater: 1, thermistor: 1 } } },
    { line: LN('At the bottom'), word: 'melt', view: 'H', pip: 1, cam: HBLOCK, feed: 1, readout: 'THE PLASTIC MELTS INSIDE THE NOZZLE', o: { lit: { melt: 1 } } },
    { line: LN('Just above'), view: 'H', pip: 1, cam: HNECK, feed: 1, air: 0, readout: 'A THIN STEEL NECK: HEAT CAN\u2019T CREEP UP', o: { lit: { neck: 1 } },
      labels: [{ at: [-1.7, 0, 26], text: 'HEAT BREAK', dx: -400, dy: -12 }] },
    { line: LN('Just above'), word: 'cooling', view: 'H', pip: 1, cam: HNECK, feed: 1, air: 1, readout: 'A FAN BLOWS THROUGH THE FINS', o: { lit: { fins: 1, fan: 1 } } },
    { line: LN('Just above'), word: 'jam', view: 'H', pip: 1, cam: HNECK, feed: 1, air: 1, readout: 'SOFT TOO HIGH UP, IT WOULD CLOG', o: { lit: { filament: 1 } } },
    { line: LN('And out of'), view: 'H', pip: 1, cam: HTIP, feed: 1, air: 0, readout: 'A 0.4 MM HOLE', o: { lit: { nozzle: 1 } },
      labels: [{ at: [0, 0, 0.3], text: '0.4 MM', dx: 130, dy: 240 }] },
    { line: LN('And out of'), word: 'line', view: 'H', pip: 1, cam: HTIP, feed: 1, readout: 'A LINE 0.45 MM WIDE, 0.2 MM TALL', o: { lit: { line: 1 } } },
    // CH3 the moves
    { line: LN('Motors pull'), ch: 3, view: 'P', pip: 0, cam: PGANT, feed: 0, readout: 'X: THE HEAD MOVES LEFT AND RIGHT', o: { lit: { xmotor: 1, xbelt: 1, head: 1 } },
      labels: [{ at: [-240, -52, 183], text: 'MOTOR', sub: 'AND BELT', dx: -30, dy: -330 }] },
    { line: LN('Motors pull'), word: 'bed', view: 'P', pip: 0, cam: PGANT, readout: 'Y: THE BED MOVES BACK AND FORTH', o: { lit: { bed: 1, ybelt: 1 } } },
    { line: LN('They turn'), view: 'P', pip: 1, cam: PMOTOR, steps: 1, readout: '200 STEPS A TURN, EACH SPLIT INTO 16', o: { lit: { xmotor: 1 } } },
    { line: LN('They turn'), word: 'hundredth', view: 'P', pip: 1, cam: PMOTOR, steps: 1, readout: '0.0125 MM A STEP', stamp: '0.0125 MM', o: { lit: { xbelt: 1 } } },
    // CH4 layer by layer
    { line: LN('A fan cools'), ch: 4, view: 'L', pip: 1, cam: LTOP, lp: [5.1, 5.55], air: 1, readout: 'PART-COOLING FAN: THE LINE SETS AT ONCE', o: { lit: {} },
      labels: [{ at: [4.5, 0.3, 1.3], text: 'FRESH LINE', dx: 40, dy: 250 }] },
    { line: LN('When a layer'), view: 'L', pip: 1, cam: LTOP, lp: [5.62, 6.18], air: 1, readout: 'LAYER DONE: UP 0.2 MM', stamp: '+0.2 MM' },
    { line: LN('Solid walls'), view: 'L', pip: 1, cam: LWIDE, lp: [6.18, 6.4], air: 0.5, readout: 'WALLS: TWO LINES ON THE OUTSIDE', o: { lit: { walls: 1 } } },
    { line: LN('Solid walls'), word: 'inside', view: 'L', pip: 1, cam: LWIDE, lp: [6.4, 6.55], readout: 'INFILL: MOSTLY AIR, A CRISS-CROSS GRID', o: { lit: { infill: 1 } } },
    { line: LN('240'), view: 'P', pip: 0, cam: PBOAT, air: 0, readout: 'LAYER AFTER LAYER, FOR ABOUT AN HOUR' },
    { line: LN('240'), word: 'boat', view: 'P', pip: 0, cam: PBOAT, park: [0, 1], rampD: 1.2, spd: 0, readout: '240 LAYERS: ONE BOAT', o: { lit: { print: 1 } } },
    // like / subscribe over the finished print
    Object.assign({ line: LN('Like and subscribe'), cta: 1 }, DONE),
  ];
  root.BEATS = BEATS; root.CH = CH; root.META = META;
})(window);
