// Beats for the hydraulic press Short: one beat per narration line (scripts/hydraulic-press.md), a few split on a word.
// Views (press.js): A whole press, B pump cut in half, C ram cut in half, D gauge opened, E the idea (thin and fat cylinder).
// cam: {p:[x,y], w} a projected centre and width. State keys ph / ram / p / lp / unload / relief / release / push / press /
// forces carry on until a beat changes them; [from, to] eases over the spoken line; pump: 1 works the handle up and down.
(function (root) {
  const FULL = { p: [290, -1208], w: 2560 }, RAMA = { p: [60, -1000], w: 1150 }, BALLS = { p: [84, -122], w: 150 };
  const PUMPB = { p: [72, -168], w: 250 }, WIDEB = { p: [215, -185], w: 640 };
  const RAMC = { p: [0, -150], w: 560 }, RAMUP = { p: [0, -250], w: 430 }, SEALC = { p: [0, -150], w: 300 }, GAUGE = { p: [0, 22], w: 205 }, IDEA = { p: [135, -160], w: 450 };
  const CH = ['HYDRAULIC PRESS', 'THE TRICK', 'THE PUMP', 'RAM, GAUGE, RELIEF', 'LETTING GO'];
  const GRIP = [1060, -260, 300], SADDLE = [0, -34, 862], GAUGEA = [-40, -16, 1700];
  const BEATS = [
    { line: 0, ch: 0, view: 'A', cam: FULL, pump: 1, ram: [0.74, 1.0], p: 0.85, lp: 0, unload: 1, relief: 0, release: 0, push: 0, press: 0, forces: 0, ph: 0 },
    { line: 1, view: 'A', cam: FULL, pump: 1, ram: 1.02, p: 0.95,
      labels: [{ at: GRIP, text: '42 KG', sub: 'ON THE HANDLE', dx: -260, dy: -300 }, { at: SADDLE, text: '18 TONNES', sub: 'ON THE RAM', dx: -330, dy: 250 }] },
    { line: 2, ch: 1, view: 'E', cam: IDEA, ph: 0, ram: 0, p: 0, push: 0, readout: 'A THIN CYLINDER AND A FAT ONE, JOINED BY OIL',
      labels: [{ at: [100, 0, -27], text: 'OIL', sub: 'NO AIR, NO GAPS', dx: -60, dy: 150 }] },
    { line: 3, view: 'E', cam: IDEA, push: [0, 0.45], p: 1, press: 1, o: { lit: { small: 1 } }, readout: 'PASCAL: THE SAME PRESSURE EVERYWHERE INSIDE',
      labels: [{ at: [0, 0, 120], text: 'PUSH HERE', sub: 'FEEL IT EVERYWHERE', dx: 90, dy: -250 }] },
    { line: 4, view: 'E', cam: IDEA, push: [0.45, 0.7], press: 0.6, stamp: '1 : 26',
      labels: [{ at: [0, 0, 175], text: 'THIN', sub: '11 MM ACROSS', dx: 70, dy: -300 }, { at: [300, 0, 160], text: 'FAT', sub: '57 MM: 26x THE AREA', dx: -340, dy: 180 }] },
    { line: 5, view: 'E', cam: IDEA, push: [0.7, 1], press: 0.4, forces: 1, stamp: '26x', o: { lit: { big: 1 } }, readout: 'FORCE = PRESSURE x AREA',
      labels: [{ at: [260, 0, 260], text: '26x THE FORCE', sub: '1/26 OF THE TRAVEL', dx: -420, dy: -220 }] },
    { line: 5, word: 'handle', view: 'B', cam: WIDEB, pump: 1, pumpT: 2.2, push: 0, press: 0, forces: 0, p: 0.3, lp: 0, unload: 1, stamp: '16x', o: { lit: { handle: 1 } },
      readout: '42 KG  x  16  x  26  =  ABOUT 18 TONNES',
      labels: [{ at: [430, 0, 310], text: 'LEVER', sub: '480 MM : 30 MM', dx: -120, dy: -300 }] },
    { line: 6, ch: 2, view: 'B', cam: BALLS, ph: [0, 1], p: 0.3, lp: 0, unload: 1, o: { lit: { ballIn: 1 } }, readout: 'PUMP CUT IN HALF   /   LIFT',
      labels: [{ at: [110, 0, 92], text: 'INLET BALL', sub: 'LIFTS: OIL COMES IN', dx: -60, dy: 190 }] },
    { line: 7, view: 'B', cam: BALLS, ph: [1, 0], o: { lit: { ballIn: 1, ballOut: 1 } }, readout: 'PUMP CUT IN HALF   /   PUSH',
      labels: [{ at: [110, 0, 92], text: 'SHUT', sub: 'INLET BALL ON ITS SEAT', dx: 40, dy: 200 }, { at: [75, 0, 113], text: 'OPEN', sub: 'OUTLET BALL', dx: -260, dy: -330 }] },
    { line: 8, view: 'B', cam: BALLS, ph: [0, 1], o: { lit: { ballOut: 1 } }, readout: 'PUMP CUT IN HALF   /   LIFT',
      labels: [{ at: [75, 0, 112], text: 'DROPS SHUT', sub: 'OIL CAN\'T COME BACK', dx: -300, dy: -330 }] },
    { line: 9, view: 'C', cam: RAMC, pump: 1, ram: [0.3, 0.33], p: 0.2, stamp: '1 MM', readout: 'ONE STROKE: 2.5 CM³ OF OIL INTO THE RAM',
      labels: [{ at: [-28, 0, 268], text: '1 MM', sub: 'PER STROKE', dx: -330, dy: -260 }] },
    { line: 10, view: 'B', cam: WIDEB, pump: 1, pumpT: 1.3, p: 0.12, lp: 1, unload: 0, o: { lit: { lpPiston: 1 } }, readout: 'UNDER 200 PSI: BOTH PISTONS FEED THE RAM',
      labels: [{ at: [110, 0, 172], text: 'FAT PISTON', sub: '6x THE OIL PER STROKE', dx: -400, dy: -330 }] },
    { line: 10, word: 'until', view: 'A', cam: RAMA, pump: 1, pumpT: 1.3, ram: [0.33, 0.76], rampD: 2.2, p: [0.02, 0.2],
      labels: [{ at: [0, -160, 870], text: 'IT HITS THE PIPE', sub: 'PRESSURE STARTS TO CLIMB', dx: -380, dy: 260 }] },
    { line: 11, view: 'B', cam: PUMPB, pump: 1, pumpT: 1.6, unload: [0, 1], lp: [1, 0], p: 0.35, o: { lit: { unload: 1 } }, readout: 'OVER 200 PSI: ONLY THE THIN PLUNGER PUMPS',
      labels: [{ at: [150, 0, 166], text: 'UNLOADING VALVE', sub: 'SENDS THE FAT PISTON\'S OIL HOME', dx: -10, dy: -300 }] },
    { line: 12, ch: 3, view: 'C', cam: SEALC, pump: 1, ram: 0.86, p: 1, lp: 0, unload: 1, stamp: '10,000 PSI', o: { lit: { seal: 1 } }, readout: 'RAM CUT IN HALF   /   700 BAR',
      labels: [{ at: [28.5, 0, 129], text: 'U-CUP SEAL', sub: 'PRESSURE PUSHES ITS LIPS TIGHTER', dx: 60, dy: -260 }] },
    { line: 13, view: 'D', cam: GAUGE, p: [0.15, 0.92], o: { lit: { tube: 1 } }, readout: 'GAUGE OPENED UP   /   0 TO 10,000 PSI',
      labels: [{ at: [-32, 13, 14], text: 'BOURDON TUBE', sub: 'A FLAT TUBE BENT IN A C', dx: -40, dy: -300 }] },
    { line: 13, word: 'swings', view: 'D', cam: GAUGE, p: [0.92, 0.6], rampD: 1.6, o: { lit: { sector: 1, needle: 1, link: 1 } },
      labels: [{ at: [8, 10, -14], text: 'SECTOR AND PINION', sub: 'TURN A FEW MM INTO A SWING', dx: -60, dy: 250 }] },
    { line: 14, view: 'B', cam: PUMPB, pump: 1, pumpT: 1.4, p: 1, relief: [0, 1], rampD: 1.4, o: { lit: { relief: 1 } }, readout: 'RELIEF VALVE SET JUST OVER 10,000 PSI',
      labels: [{ at: [35, 0, 88], text: 'RELIEF VALVE', sub: 'SPRING GIVES WAY, OIL SPILLS HOME', dx: 30, dy: 230 }] },
    { line: 15, ch: 4, view: 'B', cam: PUMPB, ph: 0, relief: 0, release: 1, p: 0, o: { lit: { release: 1 } }, readout: 'RELEASE VALVE OPEN',
      labels: [{ at: [-24, 0, 106], text: 'RELEASE VALVE', sub: 'A NEEDLE OFF ITS SEAT', dx: 20, dy: 230 }] },
    { line: 15, word: 'spring', view: 'C', cam: RAMUP, ram: 0.05, p: 0, release: 1, o: { lit: { spring: 1 }, home: 1 },
      labels: [{ at: [8, 0, 190], text: 'RETURN SPRING', sub: 'SQUEEZED ON THE WAY DOWN', dx: 80, dy: -260 }] },
    { line: 16, view: 'A', cam: FULL, newPipe: 1, pump: 1, pumpT: 1.3, release: 0, ram: [0.05, 0.72], p: 0.1, lp: 1, unload: 0, stamp: '1795', readout: 'JOSEPH BRAMAH, BRITISH PATENT No. 2045' },
    { line: 17, view: 'A', cam: FULL, pump: 1, ram: 0.74, p: 0.85, lp: 0, unload: 1, cta: 1, tease: 1 }, // ends on the opening shot, for the loop
  ];
  const api = { BEATS, CH };
  if (typeof module !== 'undefined') module.exports = api; else { root.BEATS = BEATS; root.CH = CH; }
})(this);
