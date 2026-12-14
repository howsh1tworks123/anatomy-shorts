// Office chair Short (vertical): one beat per narration line of scripts/everyday-shorts/chair.md. View O from everyday.js.
(function (root) {
  const OF = { p: [-230, -620], w: 1800 }, OT = { p: [0, -520], w: 900 }, OV = { p: [0, -620], w: 520 };
  const CH = ['OFFICE CHAIR', 'GAS LIFT', 'THE VALVE', 'GAS SPRING'];
  const META = { tag: 'GAS SPRINGS  /  OFFICE CHAIR', title: 'OFFICE CHAIR', big1: 'OFFICE', big2: 'CHAIR', sub: 'NOT HYDRAULIC AT ALL', titleBeats: 2 };
  const BEATS = [
    { line: 0, ch: 0, view: 'O', cam: OF, h: 0.4, valve: 0 },
    { line: 1, view: 'O', cam: OF, h: 0.4, o: { lit: { seat: 1 } } },
    { line: 2, ch: 1, view: 'O', cam: OT, h: 0.4, readout: 'OFFICE CHAIR, GAS LIFT CUT IN HALF' },
    { line: 3, view: 'O', cam: OT, h: 0.4, readout: 'COMPRESSED NITROGEN',
      labels: [{ at: [0, 0, 600], text: 'NITROGEN', sub: 'SQUEEZED GAS, NOT OIL', dx: 60, dy: -200 }] },
    { line: 4, view: 'O', cam: OT, h: 0.4, readout: 'A LITTLE OIL, JUST FOR THE SEALS' },
    { line: 5, view: 'O', cam: OT, h: 0.4, o: { lit: { piston: 1, rod: 1 } }, readout: 'PISTON: GAS ABOVE, GAS BELOW' },
    { line: 6, ch: 2, view: 'O', cam: OV, valve: 1, o: { lit: { valve: 1, lever: 1 } }, readout: 'LEVER PRESSES THE VALVE PIN',
      labels: [{ at: [0, 0, 720], text: 'VALVE', sub: 'JOINS BOTH SIDES OF THE PISTON', dx: -200, dy: -200 }] },
    { line: 7, view: 'O', cam: OT, valve: 1, h: [0.4, 0.9], o: { lit: { piston: 1 } }, readout: 'NO WEIGHT: THE GAS PUSHES IT UP' },
    { line: 8, view: 'O', cam: OT, valve: 1, h: [0.9, 0.3], rampD: 2.5, o: { lit: { seat: 1 } }, readout: 'YOUR WEIGHT PUSHES THE GAS BACK' },
    { line: 9, view: 'O', cam: OV, valve: [1, 0], rampD: 0.4, h: 0.3, o: { lit: { valve: 1 } }, stamp: 'SNAP' },
    { line: 10, view: 'O', cam: OT, valve: 0, h: 0.3, readout: 'NO OIL HOLDS YOU UP, JUST TRAPPED GAS' },
    { line: 11, view: 'O', cam: OT, valve: 0, h: 0.3, o: { lit: { piston: 1 } }, readout: 'VALVE SHUT: THE SEAT LOCKS WHERE IT IS' },
    { line: 12, ch: 3, view: 'O', cam: OF, valve: 0, h: 0.3, stamp: 'NOT A RAM' },
    { line: 13, view: 'O', cam: OF, valve: 0, h: [0.3, 0.1], rampD: 5, o: { lit: { seat: 1 } }, readout: 'A SINKING CHAIR = A WORN SEAL' },
    { line: 14, view: 'O', cam: OT, valve: 0, h: 0.1, o: { lit: { piston: 1 } }, readout: 'THE GAS LEAKS PAST THE PISTON' },
    { line: 15, view: 'O', cam: OF, h: 0.4, valve: 0, cta: 1 },
  ];
  const api = { BEATS, CH, META };
  if (typeof module !== 'undefined') module.exports = api; else { root.BEATS = BEATS; root.CH = CH; root.META = META; }
})(this);
