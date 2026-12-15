// Tower crane Short (vertical): one beat per narration line of scripts/everyday-shorts/crane.md, some on a word.
// Views C (crane.js, the crane cut open). Rendered by render-machines.js. The crane starts one section climbed (grow 1),
// as in the long video after its hook, so cameras and label heights match it; CH3 climbs it to 2, then grows it to 4.
(function (root) {
  const Cr = root.Crane, Hs = Cr.CR.Hs, N0 = Cr.CR.N0, zT = N0 * Hs;
  const at = (x, y, z, w, g = 0, top = true) => ({ p: Cr.KC.P([x, y, z + (top ? g * Hs : 0)]), w });
  // the whole crane in the tall frame: width set by the jib, height by the mast
  const WIDE = g => ({ p: Cr.KC.P([2100, 0, (zT + g * Hs) * 0.55]), w: Math.max(7800, (zT + g * Hs + 2600) / 1.0) });
  const HOOKW = { p: Cr.KC.P([2100, 0, (zT + Hs) * 0.55 + 2200]), w: 9400 };  // the hook shot: crane lower, under the title
  const SLEW = g => at(0, 0, zT + 30, 1300, g), CJ = g => at(-1050, 0, zT + 250, 2600, g), WINCH = g => at(-1150, 60, zT + 230, 900, g);
  const JIB = g => at(3000, 0, zT + 250, 7400, g), TOP = g => at(100, 0, zT + 700, 3400, g), TROL = (r, g) => at(r, 0, zT + 90, 1000, g);
  const HOOK = (r, hk) => at(r, 0, hk + 120, 1000, 0, false), MASTS = at(0, 0, 1200, 3000, 0, false);
  const CLIMB = g => at(250, 0, zT - 330, 2400, g), CLIMBW = g => at(500, 0, zT - 100, 3800, g, false);
  const CH = ['TOWER CRANE', 'THE PARTS', 'THREE MOTORS', 'CLIMBING'];
  const META = { tag: 'MACHINES  /  TOWER CRANE', title: 'TOWER CRANE', q: 'HOW DOES A', big1: 'TOWER CRANE', big2: 'WORK?', sub: '', titleBeats: 1 };
  const O = 360;   // after the first full turn, slew angles are counted from here
  const BEATS = [
    // CH0 hook: the question on screen from frame 0
    { line: 0, ch: 0, view: 'C', cam: HOOKW, grow: 1, bld: 7, sl: 25, r: 3200, hk: 1500, ld: 4 },
    { line: 1, view: 'C', cam: WIDE(1), sl: [25, 0], o: { lit: { winch: 1, twinch: 1, slewm: 1 } }, readout: 'HOIST, TROLLEY, SLEW, AND A CRANE THAT CLIMBS' },
    // CH1 the parts
    { line: 2, ch: 1, view: 'C', cam: MASTS, o: { lit: { mast: 1 } }, readout: 'SECTIONS 2 M SQUARE, 5 M TALL',
      labels: [{ at: [100, -100, 1300], text: 'MAST', sub: 'STEEL LATTICE SECTIONS', dx: 160, dy: -160 }] },
    { line: 3, view: 'C', cam: SLEW(1), sl: [0, O], o: { lit: { slew: 1 } },
      labels: [{ at: [0, -135, zT + 560], text: 'SLEWING RING', sub: 'A GIANT BALL BEARING', dx: 120, dy: 160 }] },
    { line: 4, view: 'C', cam: JIB(1), sl: O, o: { lit: { jib: 1 } }, readout: 'JIB: ABOUT 60 M LONG',
      labels: [{ at: [4200, -75, zT + 650], text: 'JIB', dx: 0, dy: 200 }] },
    { line: 4, word: 'short', view: 'C', cam: CJ(1), o: { lit: { cj: 1, cw: 1 } }, readout: 'CONCRETE SLABS, ABOUT 20 TONNES IN ALL',
      labels: [{ at: [-1650, -150, zT + 600], text: 'COUNTERWEIGHT', sub: 'CONCRETE SLABS', dx: 60, dy: 220 }] },
    // CH2 three motors
    { line: 5, ch: 2, view: 'C', cam: WINCH(1), o: { lit: { winch: 1 } }, stamp: '1',
      labels: [{ at: [-1150, -110, zT + 790], text: 'HOIST WINCH', sub: 'A DRUM AND AN ELECTRIC MOTOR', dx: -260, dy: 180 }] },
    { line: 6, view: 'C', cam: TOP(1), o: { lit: { rope: 1 } } },
    { line: 6, word: 'trolley', view: 'C', cam: TROL(3200, 1), o: { lit: { rope: 1, trolley: 1 } },
      labels: [{ at: [3200, -50, zT + 600], text: 'TROLLEY', dx: 100, dy: -220 }] },
    { line: 7, view: 'C', cam: HOOK(3200, 1500), o: { lit: { rope: 1, hook: 1 } }, readout: 'TWO FALLS: EACH ROPE CARRIES HALF',
      labels: [{ at: [3200, -22, 1730], text: 'HOOK BLOCK', sub: 'A PULLEY ON THE HOOK', dx: 120, dy: -200 }] },
    { line: 8, view: 'C', cam: JIB(1), r: [3200, 5000], stamp: '2', o: { lit: { twinch: 1, trolley: 1 } }, readout: 'THE TROLLEY WINCH: IN AND OUT' },
    { line: 9, view: 'C', cam: SLEW(1), sl: [O, O + 60], stamp: '3', o: { lit: { slewm: 1, slew: 1 } },
      labels: [{ at: [-150, -95, zT + 720], text: 'SLEW MOTOR', sub: 'A SMALL GEAR ON A BIG RING', dx: -420, dy: -200 }] },
    { line: 10, view: 'C', cam: WIDE(1), sl: [O + 60, O - 20], r: [5000, 2000], hk: [1500, 3600], o: { lit: { winch: 1, twinch: 1, slewm: 1 } }, readout: 'HOIST, TROLLEY, SLEW' },
    // CH3 climbing
    { line: 11, ch: 3, view: 'C', cam: WIDE(1), sl: O - 20, r: 560, hk: 3000 },
    { line: 13, view: 'C', cam: CLIMBW(1), hk: [500, 5650], o: { carry: 1 }, readout: 'A NEW 5 M MAST SECTION' },
    { line: 13, word: 'hangs', view: 'C', cam: CLIMBW(1), hk: 5650, o: { rail: 1, lit: { nsec: 1 } } },
    { line: 14, view: 'C', cam: CLIMB(1.5), r: 1500, hk: 4800, grow: [1, 1.5], rampD: 4, o: { rail: 1, lit: { ram: 1, frame: 1 } }, readout: 'THE RAM LIFTS THE WHOLE TOP: ABOUT 5 M',
      labels: [{ at: [0, 193, zT + 330 + Hs * 0.5], text: 'HYDRAULIC RAM', dx: 160, dy: 140 }] },
    { line: 15, view: 'C', cam: CLIMB(1.5), grow: [1.5, 2], o: { rail: 1, lit: { nsec: 1 } } },
    { line: 16, view: 'C', cam: WIDE(4), grow: [2, 4], bld: [7, 15], rampD: 3.5, readout: 'SECTION BY SECTION, AS THE BUILDING RISES' },
    { line: 17, view: 'C', cam: WIDE(4), cta: 1 },
  ];
  const api = { BEATS, CH, META };
  if (typeof module !== 'undefined') module.exports = api; else { root.BEATS = BEATS; root.CH = CH; root.META = META; }
})(this);
