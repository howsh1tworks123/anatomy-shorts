// Garbage truck Short (vertical): one beat per narration line of scripts/everyday-shorts/truck.md. View G from everyday.js.
(function (root) {
  const GF = { p: [3700, -3100], w: 9200 }, GT = { p: [900, -2450], w: 4600 };
  const CH = ['GARBAGE TRUCK', 'THE PUMP', 'THE PACKER', 'THE TIP'];
  const META = { tag: 'HYDRAULICS  /  GARBAGE TRUCK', title: 'GARBAGE TRUCK', big1: 'GARBAGE', big2: 'TRUCK', sub: 'A WHOLE STREET IN ONE BOX', titleBeats: 2 };
  const BEATS = [
    { line: 0, ch: 0, view: 'G', cam: GF, pack: 1, pump: 1, fill: 0.55, tip: 0, ej: 0 },
    { line: 1, view: 'G', cam: GF, pack: 1, pump: 1, readout: 'A REAR-LOADER, CUT IN HALF' },
    { line: 2, ch: 1, view: 'G', cam: GF, pack: 0, pump: 1, o: { lit: { pump: 1 } },
      labels: [{ at: [6350, -100, 800], text: 'PUMP', sub: 'DRIVEN BY THE ENGINE', dx: -300, dy: -300 }] },
    { line: 3, view: 'G', cam: GF, pump: 1, o: { lit: { hose: 1 } }, stamp: '~2,000 PSI', readout: 'OIL THROUGH HOSES TO THE BACK' },
    { line: 4, view: 'G', cam: GT, pump: 1, readout: 'EVERY MOVING PART: A HYDRAULIC CYLINDER' },
    { line: 5, view: 'G', cam: GT, pump: 1, readout: 'A LEVER AND VALVES PICK THE CYLINDER' },
    { line: 6, ch: 2, view: 'G', cam: GT, pump: 1, tip: [0, 1], o: { lit: { tipper: 1 } }, readout: 'BIN TIPPER' },
    { line: 7, view: 'G', cam: GT, pump: 1, tip: 0, o: { lit: { blade: 1 } }, stamp: 'PACKER' },
    { line: 8, view: 'G', cam: GT, pump: 1, pack: 1, o: { lit: { sweep: 1 } }, readout: 'SWEEP CYLINDERS: BLADE DOWN THROUGH THE RUBBISH' },
    { line: 9, view: 'G', cam: GT, pump: 1, pack: 1, o: { lit: { slide: 1 } },
      labels: [{ at: [1300, 0, 3400], text: 'SLIDE', sub: 'DRAGS THE BLADE INTO THE BODY', dx: 40, dy: -60 }] },
    { line: 10, view: 'G', cam: GT, pump: 1, pack: 1, fill: [0.55, 0.85], o: { lit: { blade: 1 } } },
    { line: 11, view: 'G', cam: GT, pump: 1, pack: 0, o: { lit: { blade: 1 } }, readout: 'STUCK: THE PRESSURE CLIMBS' },
    { line: 12, view: 'G', cam: GT, pump: 1, pack: 0, o: { lit: { blade: 1 } }, stamp: 'STOP', readout: 'PRESSURE LIMIT: THE BLADE STOPS' },
    { line: 13, view: 'G', cam: GT, pump: 1, pack: 1 },
    { line: 14, ch: 3, view: 'G', cam: GF, pump: 1, pack: 0, fill: 0.85, ej: [0, 0.45], o: { lit: { tailgate: 1 } } },
    { line: 15, view: 'G', cam: GF, pump: 1, ej: [0.45, 1], o: { lit: { ejector: 1 } }, readout: 'EJECTOR PANEL PUSHES THE LOAD OUT' },
    { line: 16, view: 'G', cam: GF, pack: 1, pump: 1, fill: 0.55, ej: 0, cta: 1 },
  ];
  const api = { BEATS, CH, META };
  if (typeof module !== 'undefined') module.exports = api; else { root.BEATS = BEATS; root.CH = CH; root.META = META; }
})(this);
