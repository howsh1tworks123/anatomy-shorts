// Barber chair Short (vertical): one beat per narration line of scripts/everyday-shorts/barber.md. Views R (everyday.js) and A (press.js).
(function (root) {
  const RF = { p: [40, -700], w: 1500 }, RP = { p: [40, -200], w: 720 }, PF = { p: [290, -1208], w: 3000 };
  const CH = ['BARBER CHAIR', 'THE PUMP', 'THE RAM', 'GOING DOWN'];
  const META = { tag: 'HYDRAULICS  /  BARBER CHAIR', title: 'BARBER CHAIR', q: 'HOW DOES A', big1: 'BARBER CHAIR', big2: 'WORK?', sub: '', titleBeats: 1 };
  const BEATS = [
    { line: 0, ch: 0, view: 'R', cam: RF, bpump: 1, bh: [0, 0.3], rampD: 4, release: 0 },
    { line: 1, view: 'R', cam: RF, bpump: 1, bh: 0.3, stamp: 'NO MOTOR' },
    { line: 2, view: 'R', cam: RF, bpump: 0, bh: 0.3, readout: 'BARBER CHAIR BASE, CUT IN HALF' },
    { line: 3, ch: 1, view: 'R', cam: RP, bpump: 1, bh: 0.3, o: { lit: { pedal: 1, pump: 1 } } },
    { line: 4, view: 'R', cam: RP, bpump: 1, bh: 0.3, o: { lit: { pump: 1 } },
      labels: [{ at: [92, 0, 200], text: 'PUMP', sub: 'A LITTLE OIL EACH STROKE', dx: 40, dy: -220 }] },
    { line: 5, view: 'R', cam: RP, bpump: 1, bh: 0.3, o: { lit: { balls: 1 } }, readout: 'TWO BALLS: ONE-WAY VALVES' },
    { line: 6, ch: 2, view: 'R', cam: RF, bpump: 1, bh: 0.3, o: { lit: { ram: 1 } }, readout: 'UNDER THE BIG PISTON' },
    { line: 7, view: 'R', cam: RF, bpump: 1, bh: [0.3, 0.6], o: { lit: { ram: 1 } }, readout: 'FORCE = PRESSURE x AREA' },
    { line: 8, view: 'A', cam: PF, ram: 0.74, p: 0.85, pump: 1, bpump: 0, readout: 'THE 20-TON SHOP PRESS: SAME TRICK' },
    { line: 9, view: 'R', cam: RF, pump: 0, bpump: 1, bh: [0.6, 0.9], o: { lit: { pedal: 1 } }, readout: 'MANY SHORT STROKES, ONE SLOW LIFT' },
    { line: 10, view: 'R', cam: RP, bpump: 0, bh: 0.9, o: { lit: { balls: 1 } }, readout: 'BALLS SHUT: THE OIL CAN\'T GET BACK' },
    { line: 11, view: 'R', cam: RF, bpump: 0, bh: 0.9, o: { lit: { ram: 1 } }, readout: 'NO POWER NEEDED TO STAY UP' },
    { line: 12, ch: 3, view: 'R', cam: RF, bh: 0.9, o: { lit: { pedal: 1 } } },
    { line: 13, view: 'R', cam: RF, release: 1, bh: [0.9, 0.45], o: { lit: { release: 1 } }, readout: 'RELEASE VALVE OPEN: YOUR WEIGHT LOWERS IT' },
    { line: 14, view: 'R', cam: RF, release: 1, bh: [0.45, 0], o: { lit: { release: 1 } }, readout: 'SLOWLY, ON PURPOSE' },
    { line: 15, view: 'R', cam: RF, release: 0, bh: 0, bpump: 1, cta: 1 },
  ];
  const api = { BEATS, CH, META };
  if (typeof module !== 'undefined') module.exports = api; else { root.BEATS = BEATS; root.CH = CH; root.META = META; }
})(this);
