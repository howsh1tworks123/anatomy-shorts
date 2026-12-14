// Shock absorber Short (vertical): one beat per narration line of scripts/everyday-shorts/shock.md. View K from everyday.js.
(function (root) {
  const KF = { p: [-90, -260], w: 600 }, KP = { p: [0, -200], w: 400 };
  const CH = ['SHOCK ABSORBER', 'THE SPRING', 'THE DAMPER', 'HEAT'];
  const META = { tag: 'HYDRAULICS  /  SHOCK ABSORBER', title: 'SHOCK ABSORBER', q: 'HOW DOES A', big1: 'SHOCK ABSORBER', big2: 'WORK?', sub: '', titleBeats: 1 };
  const BEATS = [
    { line: 0, ch: 0, view: 'K', cam: KF, bumps: 0, kheat: 0 },
    { line: 1, view: 'K', cam: KF, bumps: 0, stamp: 'NOT THE SPRING' },
    { line: 2, view: 'K', cam: KF, bumps: 1, readout: 'SHOCK ABSORBER AND SPRING, CUT IN HALF' },
    { line: 3, ch: 1, view: 'K', cam: KF, bumps: 1, o: { lit: { spring: 1 } },
      labels: [{ at: [62, 0, 330], text: 'SPRING', sub: 'HOLDS THE CAR UP', dx: 60, dy: -240 }] },
    { line: 4, view: 'K', cam: KF, bumps: 1, o: { lit: { spring: 1 } }, readout: 'A SPRING ALONE KEEPS BOUNCING' },
    { line: 5, ch: 2, view: 'K', cam: KP, bumps: 1, o: { lit: { rod: 1 }, spring: 0 }, readout: 'OIL TUBE INSIDE (SPRING HIDDEN)' },
    { line: 6, view: 'K', cam: KP, bumps: 1, o: { lit: { piston: 1 }, spring: 0 },
      labels: [{ at: [0, 0, 220], text: 'PISTON', sub: 'FULL OF TINY VALVES', dx: 60, dy: -220 }] },
    { line: 7, view: 'K', cam: KP, bumps: 1, o: { lit: { piston: 1 }, spring: 0 }, readout: 'OIL FORCED THROUGH THE VALVES' },
    { line: 8, view: 'K', cam: KF, bumps: 1, o: { lit: { piston: 1 } }, readout: 'EACH BOUNCE DIES AWAY' },
    { line: 9, view: 'K', cam: KP, bumps: 1, o: { lit: { piston: 1 }, spring: 0 }, readout: 'EASIER ONE WAY THAN THE OTHER' },
    { line: 10, view: 'K', cam: KP, bumps: 1, o: { lit: { rod: 1 }, spring: 0 }, readout: 'THE ROD TAKES UP ROOM' },
    { line: 11, view: 'K', cam: KP, bumps: 1, o: { lit: { rod: 1 }, spring: 0 }, readout: 'BASE VALVE: OIL TO THE OUTER TUBE AND BACK' },
    { line: 12, ch: 3, view: 'K', cam: KP, bumps: 1, kheat: [0, 0.6], o: { lit: { piston: 1 }, spring: 0 }, readout: 'BOUNCE IN, HEAT OUT' },
    { line: 13, view: 'K', cam: KF, bumps: 1, kheat: 1, readout: 'WARM AFTER A ROUGH ROAD' },
    { line: 14, view: 'K', cam: KF, bumps: 1, kheat: 0, o: { lit: { spring: 1 } }, readout: 'OIL GONE: BOUNCE AND WALLOW' },
    { line: 15, view: 'K', cam: KF, bumps: 0, kheat: 0, cta: 1 },
  ];
  const api = { BEATS, CH, META };
  if (typeof module !== 'undefined') module.exports = api; else { root.BEATS = BEATS; root.CH = CH; root.META = META; }
})(this);
