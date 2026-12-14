// Door closer Short (vertical): one beat per narration line of scripts/everyday-shorts/door.md. View D from everyday.js.
(function (root) {
  const DF = { p: [-10, -90], w: 340 }, DL = { p: [-115, 30], w: 190 };
  const CH = ['DOOR CLOSER', 'THE SPRING', 'THREE VALVES'];
  const META = { tag: 'HYDRAULICS  /  DOOR CLOSER', title: 'DOOR CLOSER', big1: 'DOOR', big2: 'CLOSER', sub: 'THE BOX AT THE TOP OF THE DOOR', titleBeats: 2 };
  const BEATS = [
    { line: 0, ch: 0, view: 'D', cam: DF, door: 0 },
    { line: 1, view: 'D', cam: DF, door: [0.5, 0], rampD: 4, o: { lit: { arm: 1 } } },
    { line: 2, view: 'D', cam: DF, door: 0, o: { lit: { piston: 1 } }, readout: 'DOOR CLOSER, SEEN FROM ABOVE, TOP CUT AWAY' },
    { line: 3, ch: 1, view: 'D', cam: DF, door: [0, 0.3], o: { lit: { pinion: 1 } },
      labels: [{ at: [0, 0, 0], text: 'PINION', sub: 'ON THE ARM SHAFT', dx: -60, dy: -260 }] },
    { line: 4, view: 'D', cam: DF, door: [0.3, 0.6], o: { lit: { rack: 1, piston: 1 } },
      labels: [{ at: [-60, -14, 0], text: 'RACK', sub: 'TEETH ON THE PISTON', dx: -100, dy: 220 }] },
    { line: 5, view: 'D', cam: DF, door: [0.6, 1], o: { lit: { spring: 1 } },
      labels: [{ at: [110, 0, 0], text: 'SPRING', sub: 'SQUEEZED AS THE DOOR OPENS', dx: -200, dy: -260 }] },
    { line: 6, view: 'D', cam: DF, door: [1, 0.85], o: { lit: { spring: 1 } }, readout: 'THE SPRING CLOSES THE DOOR' },
    { line: 7, ch: 2, view: 'D', cam: DF, door: [0.85, 0.5], rampD: 4, o: { lit: { sweep: 1 } },
      labels: [{ at: [-132, -40, 0], text: 'SWEEP VALVE', sub: 'OIL SQUEEZES THROUGH', dx: -40, dy: 220 }] },
    { line: 8, view: 'D', cam: DF, door: [0.5, 0.12], rampD: 5, o: { lit: { sweep: 1 } }, readout: 'TURN THE SCREW: FASTER OR SLOWER' },
    { line: 9, view: 'D', cam: DL, door: [0.12, 0.04], o: { lit: { latch: 1 } }, readout: 'LAST FEW DEGREES: THE PORT IS COVERED' },
    { line: 10, view: 'D', cam: DL, door: 0.04, o: { lit: { latch: 1 } },
      labels: [{ at: [-141, -40, 0], text: 'LATCH VALVE', sub: 'THE LAST FEW DEGREES', dx: -40, dy: 200 }] },
    { line: 11, view: 'D', cam: DF, door: [0.04, 0], rampD: 1, o: { lit: { latch: 1 } }, stamp: 'CLICK' },
    { line: 12, view: 'D', cam: DF, door: [0, 1], rampD: 1.2, o: { lit: { backcheck: 1 } },
      labels: [{ at: [108, -40, 0], text: 'BACKCHECK', sub: 'BRAKES A FLUNG-OPEN DOOR', dx: -200, dy: 200 }] },
    { line: 13, view: 'D', cam: DF, door: [1, 0], rampD: 5.5, readout: 'THREE VALVES, ONE SPRING, SOME OIL' },
    { line: 14, view: 'D', cam: DF, door: 0, cta: 1 },
  ];
  const api = { BEATS, CH, META };
  if (typeof module !== 'undefined') module.exports = api; else { root.BEATS = BEATS; root.CH = CH; root.META = META; }
})(this);
