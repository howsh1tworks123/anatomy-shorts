// Soft-close seat Short (vertical): one beat per narration line of scripts/everyday-shorts/seat.md.
// Views from everyday.js: S soft-close seat, T dashpot, D door closer. cam {p:[x,y], w} is the projected centre and frame width.
(function (root) {
  const SF = { p: [15, -20], w: 950 }, SH = { p: [0, 0], w: 130 };
  const TF = { p: [210, 0], w: 520 }, DF = { p: [20, 20], w: 430 };
  const CH = ['SOFT-CLOSE SEAT', 'THE DAMPER', 'THE TRICK', 'SAME TRICK'];
  const META = { tag: 'HYDRAULICS  /  SOFT-CLOSE SEAT', title: 'SOFT-CLOSE SEAT', big1: 'SOFT', big2: 'CLOSE', sub: 'WHY THE SEAT NEVER SLAMS', titleBeats: 2 };
  const BEATS = [
    { line: 0, ch: 0, view: 'S', cam: SF, lid: 1, tpush: 0, tspeed: 0, cold: 0, door: 0 },
    { line: 1, view: 'S', cam: SF, lid: [1, 0], rampD: 4, o: { lit: { lid: 1 } }, stamp: 'NO MOTOR' },
    { line: 2, view: 'S', cam: SF, lid: 0, readout: 'SOFT-CLOSE SEAT, CUT DOWN THE MIDDLE',
      labels: [{ at: [0, 0, 0], text: 'HINGE', sub: 'A DAMPER HIDES IN HERE', dx: -60, dy: -260 }] },
    { line: 3, ch: 1, view: 'S', cam: SH, lid: 1, o: { lit: { oil: 1 } }, readout: 'ROTARY DAMPER, CUT ACROSS THE HINGE',
      labels: [{ at: [0, 0, 12], text: 'SILICONE OIL', sub: 'THICK AS HONEY', dx: 40, dy: -260 }] },
    { line: 4, view: 'S', cam: SH, lid: 1, o: { lit: { vane: 1 } },
      labels: [{ at: [10, 0, -10], text: 'VANE', sub: 'TURNS WITH THE SEAT', dx: 60, dy: 200 }] },
    { line: 5, view: 'S', cam: SH, lid: [1, 0], rampD: 4.5, o: { lit: { vane: 1, oil: 1 } }, readout: 'THE VANE SHOVES OIL THROUGH NARROW GAPS' },
    { line: 6, ch: 2, view: 'T', cam: TF, tpush: [0, 1], tspeed: 1, o: { lit: { piston: 1 }, jet: 1, force: 1 }, readout: 'SAME IDEA, IN A STRAIGHT TUBE',
      labels: [{ at: [150, 0, 0], text: 'SMALL HOLE', sub: 'OIL CAN\'T BE RUSHED', dx: -260, dy: -260 }] },
    { line: 7, view: 'T', cam: TF, tpush: [1, 0.2], tspeed: 1, o: { jet: 1, force: 1, lit: { piston: 1 } }, stamp: 'FASTER = HARDER', readout: 'PUSH FASTER, IT PUSHES BACK HARDER' },
    { line: 8, view: 'S', cam: SF, lid: [1, 0], rampD: 3.5, tpush: 0, tspeed: 0, o: { lit: { lid: 1 } }, readout: 'FAST OR SLOW, IT LANDS GENTLY' },
    { line: 9, view: 'S', cam: SF, lid: 0 },
    { line: 10, view: 'S', cam: SF, lid: [0, 1], rampD: 1.5, readout: 'ONE-WAY DAMPER: LIFTS FREELY' },
    { line: 11, view: 'S', cam: SH, lid: 1, cold: 1, o: { lit: { oil: 1 } }, stamp: 'COLD', readout: 'COLD OIL IS THICKER' },
    { line: 12, view: 'S', cam: SF, lid: [1, 0], rampD: 5.5, cold: 1, o: { lit: { lid: 1 } }, readout: 'WINTER MORNING: AN EVEN SLOWER CLOSE' },
    { line: 13, view: 'S', cam: SH, lid: 0, cold: 0, o: { lit: { oil: 1 } }, readout: 'LEAKED OIL = A SEAT THAT SLAMS' },
    { line: 14, ch: 3, view: 'D', cam: DF, door: [0.3, 0], rampD: 4, o: { lit: { sweep: 1 } }, readout: 'OFFICE DOOR CLOSER: OIL THROUGH A VALVE' },
    { line: 15, view: 'S', cam: SF, lid: 1, door: 0, cta: 1 },
  ];
  const api = { BEATS, CH, META };
  if (typeof module !== 'undefined') module.exports = api; else { root.BEATS = BEATS; root.CH = CH; root.META = META; }
})(this);
