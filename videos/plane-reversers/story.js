// Beats for the thrust-reverser Short: one beat per narration line (scripts/plane-reversers.md).
// Views: A = the 737 from low (KA), E = the engine cut in half along its axis (KE).
// cam: {p:[x,y], w} a projected centre and width. Values given as [from, to] ease over the spoken line,
// and rev / blast / flow / spoiler / slat / flap carry on until a beat changes them.
(function (root) {
  const AIR = { p: [15550, -11600], w: 34000 }, LAND = { p: [17000, -3600], w: 21000 }, ENG = { p: [13450, -2300], w: 6800 };
  const SEC = { p: [2150, 0], w: 4700 }, TOP = { p: [2150, -560], w: 3600 };
  const CH = ['THRUST REVERSERS', 'HOW THEY WORK', 'ON THE RUNWAY', 'SAFETY', 'NEXT'];
  const air = { air: 1, gearUp: 1, fanSpin: 1 };
  const SLEEVE = [13700, -5900, 1350], GEAR = [19850, -2860, 300], SPOIL = [19700, -6460, 2700];
  const BEATS = [
    { line: 0, ch: 0, view: 'A', cam: LAND, roll: 5200, rev: 1, blast: 1, spoiler: 1, flap: 1, slat: 1, o: { brake: 1, fanSpin: 1 } },
    { line: 1, view: 'E', cam: SEC, rev: 0, flow: 1, o: { fanSpin: 1, lit: { fan: 1 } },
      labels: [{ at: [600, 0, -700], text: 'THE FAN', sub: 'ALWAYS SPINS THE SAME WAY', dx: -120, dy: 300 }] },
    { line: 2, view: 'A', cam: ENG, roll: 0, rev: 0, blast: 0, spoiler: 0, flap: 0, slat: 0, o: { fanSpin: 1 },
      labels: [{ at: [11650, -5800, 1480], text: 'CFM56-7B', sub: 'FROM OUR FIRST VIDEO', dx: -120, dy: 280 }] },
    { line: 3, ch: 1, view: 'E', cam: SEC, flow: 1, o: { fanSpin: 1 }, stamp: '5 : 1', readout: 'ENGINE CUT IN HALF   /   NORMAL THRUST',
      labels: [{ at: [2900, 0, 640], text: 'BYPASS DUCT', sub: '5x MORE AIR GOES HERE', dx: -360, dy: -360 }, { at: [2200, 0, -330], text: 'CORE', sub: 'BURNS FUEL', dx: -300, dy: 330 }] },
    { line: 4, view: 'E', cam: TOP, rev: [0, 0.55], o: { fanSpin: 1, lit: { sleeve: 1 } }, readout: 'ENGINE CUT IN HALF   /   REVERSING',
      labels: [{ at: [2600, 0, 900], text: 'SLEEVE', sub: 'SLIDES BACK', dx: -80, dy: -300 }] },
    { line: 5, view: 'E', cam: TOP, rev: [0.55, 1], o: { fanSpin: 1, lit: { door: 1 } }, readout: 'ENGINE CUT IN HALF   /   REVERSING',
      labels: [{ at: [2350, 0, 680], text: 'BLOCKER DOORS', sub: 'CLOSE THE DUCT', dx: 60, dy: 230 }] },
    { line: 6, view: 'E', cam: TOP, o: { fanSpin: 1, lit: { cascade: 1 } }, readout: 'ENGINE CUT IN HALF   /   REVERSING',
      labels: [{ at: [1900, 0, 930], text: 'CASCADES', sub: 'ROWS OF CURVED VANES', dx: -420, dy: -280 }] },
    { line: 7, view: 'E', cam: SEC, o: { fanSpin: 1, lit: { flow: 1, cascade: 1 } }, readout: 'ENGINE CUT IN HALF   /   REVERSING',
      labels: [{ at: [1450, 0, 1600], text: 'OUT AND FORWARD', sub: 'PUSHES AGAINST THE MOTION', dx: 120, dy: -80 }] },
    { line: 8, ch: 2, view: 'A', cam: LAND, roll: 5200, rev: [0, 1], blast: 1, spoiler: [0, 1], flow: 0, o: { brake: 1, fanSpin: 1, lit: { rev: 1 } },
      labels: [{ at: SLEEVE, text: 'REVERSERS', dx: -200, dy: 260 }, { at: SPOIL, text: 'SPOILERS', dx: -330, dy: -300 }, { at: GEAR, text: 'BRAKES', dx: 40, dy: 230 }] },
    { line: 9, view: 'A', cam: LAND, o: { brake: 1, fanSpin: 1 }, stamp: 'DRY: A LITTLE', readout: 'CERTIFIED LANDING DISTANCE: NO REVERSE THRUST' },
    { line: 10, view: 'A', cam: ENG, o: { brake: 1, fanSpin: 1, lit: { rev: 1 } }, stamp: 'WET OR ICY: A LOT',
      labels: [{ at: SLEEVE, text: 'REAL HELP', sub: 'WHEN THE TIRES SLIP', dx: -160, dy: 300 }] },
    { line: 11, view: 'A', cam: LAND, roll: 1600, blast: [1, 0.25], o: { brake: 1, fanSpin: 1 }, readout: 'BACK TO REVERSE IDLE BY ABOUT 60 KNOTS',
      labels: [{ at: SLEEVE, text: 'THROTTLED BACK', sub: 'NO DIRT KICKED INTO THE ENGINES', dx: -200, dy: 280 }] },
    { line: 12, ch: 3, view: 'A', cam: AIR, roll: 0, rev: 0, blast: 0, spoiler: 0, flap: 0, slat: 0, o: air,
      labels: [{ at: [12600, -5900, 1480], text: 'IN FLIGHT', sub: 'IT MUST STAY SHUT', dx: -150, dy: 300 }] },
    { line: 13, view: 'A', cam: AIR, o: air, stamp: '1991', readout: 'LAUDA AIR FLIGHT 004   /   BOEING 767' },
    { line: 14, view: 'E', cam: SEC, flow: 1, o: { fanSpin: 1, lit: { sleeve: 1 } }, readout: 'UNLOCKS ONLY WHEN THE PLANE SENSES THE GROUND',
      labels: [{ at: [2300, 0, 990], text: 'EXTRA LOCKS', sub: 'HOLD IT SHUT IN THE AIR', dx: -300, dy: -330 }] },
    { line: 15, ch: 4, view: 'A', cam: LAND, roll: 4200, rev: 1, blast: 0.6, spoiler: 1, flap: 1, slat: 1, flow: 0, o: { brake: 1, fanSpin: 1 },
      labels: [{ at: SPOIL, text: 'SPOILERS', sub: 'OUR WINGS VIDEO', dx: -330, dy: -330 }, { at: GEAR, text: 'BRAKES', sub: 'OUR BRAKES VIDEO', dx: -60, dy: 230 }] },
    { line: 16, view: 'A', cam: LAND, roll: 5200, rev: 1, blast: 1, spoiler: 1, flap: 1, slat: 1, cta: 1, tease: 1, o: { brake: 1, fanSpin: 1 } }, // ends on the opening shot, for the loop
  ];
  const api = { BEATS, CH };
  if (typeof module !== 'undefined') module.exports = api; else { root.BEATS = BEATS; root.CH = CH; }
})(this);
