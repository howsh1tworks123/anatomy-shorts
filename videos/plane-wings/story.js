// Beats for the plane-wings Short: one beat per narration line (scripts/plane-wings.md).
// Views: A = the 737 from low (KA), C = a slice through the wing (KC), D = the 737 from high (KD).
// cam: {p:[x,y], w} a projected centre and width. Values given as [from, to] ease over the spoken line,
// and slat / flap / spoiler / alpha / fuel / flow / pressure / lift / vortex carry on until a beat changes them.
(function (root) {
  const AIR = { p: [15550, -11600], w: 34000 }, LAND = { p: [17000, -3600], w: 21000 };
  const HIGH = { p: [18000, -13000], w: 40000 }, WING = { p: [20000, -2200], w: 15000 }, TIP = { p: [29200, 300], w: 12500 };
  const SEC = { p: [1900, -650], w: 5200 }, SLOT = { p: [1700, -350], w: 4600 };
  const CRUISE = { slat: 0, flap: 0, spoiler: 0, flow: 0, pressure: 0, lift: 0, fuel: 0, vortex: 0 };
  const CH = ['PLANE WINGS', 'LIFT', 'CHANGING SHAPE', 'STEERING AND LANDING', 'NEXT'];
  const air = { air: 1, gearUp: 1, fanSpin: 1 };
  const BEATS = [
    Object.assign({ line: 0, ch: 0, view: 'A', cam: AIR, o: air }, CRUISE),
    { line: 1, view: 'D', cam: HIGH, o: Object.assign({ lit: { wing: 1 } }, air), stamp: '79 TONNES',
      labels: [{ at: [19000, -9000, 2700], text: 'THE WINGS', sub: 'CARRY THE WHOLE PLANE', dx: -120, dy: 260 }] },
    { line: 2, ch: 1, view: 'C', cam: SEC, alpha: [0, 4], readout: 'SLICE THROUGH THE WING   /   CRUISE',
      labels: [{ at: [1200, 0, 260], text: 'CURVED', sub: 'MORE ON TOP THAN BELOW', dx: -260, dy: -330 }, { at: [3900, 0, -260], text: 'TILTED UP', sub: 'A FEW DEGREES', dx: -330, dy: 260 }] },
    { line: 3, view: 'C', cam: SEC, flow: 1, readout: 'SLICE THROUGH THE WING   /   CRUISE',
      labels: [{ at: [5600, -30, -900], text: 'AIR TURNED DOWN', sub: 'BEHIND THE WING', dx: -380, dy: 220 }] },
    { line: 4, view: 'C', cam: SEC, lift: [0, 1], readout: 'SLICE THROUGH THE WING   /   CRUISE', stamp: 'LIFT' },
    { line: 5, view: 'C', cam: SEC, pressure: [0, 1], readout: 'SLICE THROUGH THE WING   /   CRUISE',
      labels: [{ at: [700, -40, 1300], text: 'LOW PRESSURE', sub: 'PULLS UP', dx: -200, dy: -260 }, { at: [1600, -40, -500], text: 'HIGHER PRESSURE', sub: 'PUSHES UP', dx: -300, dy: 220 }] },
    Object.assign({ line: 6, view: 'D', cam: HIGH, o: Object.assign({ lit: { wing: 1 } }, air), stamp: '125 M²',
      labels: [{ at: [19000, -9000, 2700], text: 'WING AREA', sub: 'ABOUT 125 SQUARE METERS', dx: -120, dy: 260 }] }, CRUISE),
    { line: 7, view: 'C', cam: SEC, fuel: [0, 1], o: { lit: { spar: 1 } }, readout: 'SLICE THROUGH THE WING',
      labels: [{ at: [700, -40, 150], text: 'SPARS', sub: 'TWO LONG BEAMS', dx: -200, dy: -330 }, { at: [1700, -40, -50], text: 'FUEL', sub: 'THE WING IS A TANK', dx: -100, dy: 300 }] },
    Object.assign({ line: 8, ch: 2, view: 'A', cam: AIR, o: air, stamp: '840 KM/H' }, CRUISE),
    { line: 9, view: 'D', cam: WING, o: air, slat: [0, 0.25], flap: [0, 0.2] },
    { line: 10, view: 'D', cam: WING, o: Object.assign({ lit: { slat: 1, flap: 1 } }, air), slat: [0.25, 1], flap: [0.2, 1],
      labels: [{ at: [18300, -11000, 2900], text: 'SLATS', sub: 'OUT OF THE FRONT', dx: -330, dy: 230 }, { at: [21300, -8000, 2500], text: 'FLAPS', sub: 'OUT THE BACK, DOWN', dx: 40, dy: -330 }] },
    { line: 11, view: 'C', cam: SEC, slat: [0, 1], flap: [0, 1], flow: 1, pressure: 1, lift: 0, fuel: 0, o: { lit: { slat: 1, flap: 1 } }, readout: 'SLICE THROUGH THE WING   /   LANDING', stamp: 'MORE LIFT' },
    { line: 12, view: 'C', cam: SLOT, pressure: 0, readout: 'SLICE THROUGH THE WING   /   LANDING',
      labels: [{ at: [480, -40, -40], text: 'GAP', sub: 'FAST AIR FROM BELOW', dx: -260, dy: 280 }, { at: [3050, -40, -260], text: 'GAP', sub: 'KEEPS THE FLOW ON TOP', dx: -330, dy: 300 }] },
    Object.assign({ line: 13, ch: 3, view: 'D', cam: WING, rock: 1, o: Object.assign({ lit: { ail: 1 } }, air),
      labels: [{ at: [22100, -14100, 3230], text: 'AILERON', sub: 'ONE UP, ONE DOWN', dx: -300, dy: 240 }] }, CRUISE),
    { line: 14, view: 'D', cam: WING, rock: 1, rockFade: [1.6, 0.6], spoilAt: 2.6, slat: 1, flap: 1, o: { lit: { spoiler: 1 }, fanSpin: 1, roll: 0 },
      labels: [{ at: [19700, -6460, 2700], text: 'SPOILERS', sub: 'HELP ROLL, THEN DUMP LIFT', dx: -330, dy: -330 }] },
    { line: 15, view: 'C', cam: SEC, slat: 1, flap: 1, spoiler: 1, flow: 1, pressure: 1, lift: 0.35, o: { lit: { spoiler: 1 } }, readout: 'SLICE THROUGH THE WING   /   TOUCHDOWN', stamp: 'LIFT DUMPED' },
    Object.assign({ line: 16, view: 'D', cam: TIP, vortex: 1, o: Object.assign({ lit: { winglet: 1 } }, air),
      labels: [{ at: [22900, -17750, 4300], text: 'WINGLET', sub: 'SMALLER TIP SWIRL, LESS FUEL', dx: -420, dy: -320 }] }, { slat: 0, flap: 0, spoiler: 0, flow: 0, pressure: 0, lift: 0, fuel: 0 }),
    { line: 17, ch: 4, view: 'A', cam: LAND, roll: 5200, vortex: 0, slat: 1, flap: 1, spoiler: 1, o: { brake: 1, fanSpin: 1 },
      labels: [{ at: [19850, -2860, 300], text: 'BRAKES', sub: 'OUR LAST VIDEO', dx: -330, dy: 260 }] },
    { line: 18, view: 'A', cam: AIR, roll: 0, slat: 0, flap: 0, spoiler: 0, cta: 1, tease: 1, o: air },
  ];
  const api = { BEATS, CH };
  if (typeof module !== 'undefined') module.exports = api; else { root.BEATS = BEATS; root.CH = CH; }
})(this);
