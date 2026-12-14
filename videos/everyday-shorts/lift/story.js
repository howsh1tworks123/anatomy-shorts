// Hydraulic lift Short (vertical): one beat per narration line of scripts/everyday-shorts/lift.md. View L from everyday.js.
(function (root) {
  const LF = { p: [300, -3000], w: 15000 }, LP = { p: [2600, -800], w: 5200 }, LC = { p: [600, 1500], w: 12000 }, LW = { p: [0, -1100], w: 21000 };
  const CH = ['HYDRAULIC LIFT', 'GOING UP', 'GOING DOWN', 'THE CATCH'];
  const META = { tag: 'HYDRAULICS  /  LIFT', title: 'HYDRAULIC LIFT', big1: 'HYDRAULIC', big2: 'LIFT', sub: 'NO CABLES, NO COUNTERWEIGHT', titleBeats: 2 };
  const BEATS = [
    { line: 0, ch: 0, view: 'L', cam: LF, car: 0 },
    { line: 1, view: 'L', cam: LC, car: 0, o: { lit: { plunger: 1 } },
      labels: [{ at: [0, 0, -3000], text: 'PISTON', sub: 'IN A CYLINDER SUNK IN THE GROUND', dx: 60, dy: -200 }] },
    { line: 2, view: 'L', cam: LF, car: 0, readout: 'A HYDRAULIC LIFT, CUT IN HALF' },
    { line: 3, ch: 1, view: 'L', cam: LP, car: 0, o: { lit: { pump: 1, motor: 1 } },
      labels: [{ at: [3000, 0, 200], text: 'PUMP', sub: 'IN THE OIL TANK', dx: -200, dy: -220 }] },
    { line: 4, view: 'L', cam: LP, car: [0, 0.2], rampD: 5, o: { lit: { pump: 1, motor: 1 } }, readout: 'OIL DOWN A PIPE INTO THE CYLINDER' },
    { line: 5, view: 'L', cam: LW, car: [0.2, 1], rampD: 4, o: { lit: { car: 1, plunger: 1 } } },
    { line: 6, view: 'L', cam: LW, car: 1, readout: 'NOTHING ABOVE THE CAR' },
    { line: 7, ch: 2, view: 'L', cam: LW, car: 1, o: { lit: { valve: 1 } }, stamp: 'PUMP OFF' },
    { line: 8, view: 'L', cam: LW, car: [1, 0.45], rampD: 4, o: { lit: { valve: 1 }, weight: 1 }, readout: 'THE CAR\'S WEIGHT PUSHES THE OIL BACK' },
    { line: 9, view: 'L', cam: LW, car: [0.45, 0], rampD: 4, o: { lit: { valve: 1 }, weight: 1 }, readout: 'THE VALVE SETS THE SPEED' },
    { line: 10, view: 'L', cam: LF, car: 0, readout: 'DOWN: NO POWER AT ALL' },
    { line: 11, ch: 3, view: 'L', cam: LC, car: 0, o: { lit: { plunger: 1 } } },
    { line: 12, view: 'L', cam: LC, car: 0, o: { lit: { plunger: 1 } }, readout: 'AS LONG AS THE TRIP IS HIGH' },
    { line: 13, view: 'L', cam: LP, car: 0, o: { lit: { tank: 1 } }, readout: 'LOTS OF OIL TO HEAT AND PUMP' },
    { line: 14, view: 'L', cam: LF, car: 0, stamp: '~18 M', readout: 'TALLER: CABLES AND COUNTERWEIGHTS' },
    { line: 15, view: 'L', cam: LF, car: 0, cta: 1 },
  ];
  const api = { BEATS, CH, META };
  if (typeof module !== 'undefined') module.exports = api; else { root.BEATS = BEATS; root.CH = CH; root.META = META; }
})(this);
