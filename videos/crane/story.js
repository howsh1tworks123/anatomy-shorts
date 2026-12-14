// Beats for the tower crane video (16:9): one beat per narration line (scripts/crane.md), some on a word.
// Views: C the whole crane, V from high up, G the load chart. cam: {p:[x,y], w} a projected centre and frame width.
// State keys follow their targets smoothly; [from, to] eases over the line. sl slew (deg), r trolley radius (cm),
// hk hook height (cm), ld load (t), f4 four falls 0/1, lever/wind/mom/zone overlays 0..1, grow sections added by
// climbing (continuous; see Crane.climbOf), bld building floors, tie collar 0..1. o.rail: a new section on the rail;
// o.carry: the hook carries a new section.
(function (root) {
  const Cr = root.Crane, Hs = Cr.CR.Hs, N0 = Cr.CR.N0;
  // a camera on a world point of the crane, for g sections climbed (the top rides up with them)
  const at = (x, y, z, w, g = 0, top = true) => ({ p: Cr.KC.P([x, y, z + (top ? g * Hs : 0)]), w });
  const zT = N0 * Hs;
  const WIDE = g => ({ p: Cr.KC.P([1700, 0, (zT + g * Hs + 1250) / 2 - 250]), w: (zT + g * Hs + 2300) / 0.439 }); // whole crane
  const TOP = g => at(100, 0, zT + 700, 3400, g), HEAD = g => at(0, 0, zT + 1150, 1300, g), APEX = g => at(0, 0, zT + 1220, 650, g);
  const SLEW = g => at(0, 0, zT + 30, 1000, g), CAB = g => at(150, -255, zT + 300, 950, g);
  const CJ = g => at(-1050, 0, zT + 250, 2500, g), WINCH = g => at(-1150, 60, zT + 230, 650, g), BRAKE = g => at(-1150, 250, zT + 220, 380, g);
  const JIB = g => at(3000, 0, zT + 250, 7600, g), TROL = (r, g) => at(r, 0, zT + 90, 700, g), ROOT = g => at(250, 0, zT + 200, 1500, g);
  const HOOK = (r, hk) => at(r, 0, hk + 120, 760, 0, false), LOADS = (r, hk) => at(r, 0, hk, 1700, 0, false);
  const MASTS = at(0, 0, 900, 2600, 0, false), BASE = at(0, 0, -60, 1700, 0, false), PAD = at(0, -100, -110, 1050, 0, false);
  const CLIMB = g => at(250, 0, zT - 250, 2300, g, false), CLIMBW = g => at(500, 0, zT - 100, 3800, g, false);
  const LEVER = g => ({ p: Cr.KC.P([1700, 0, zT + g * Hs - 900]), w: 9600 });
  const VW = { p: [300, -2700], w: 15000 }, GW = { p: [2900, -2300], w: 14800 };
  const CH = ['TOWER CRANE', 'THE CRANE', 'THE LEVER', 'THE ROPE', 'STAYING SAFE', 'CLIMBING', 'THE BASE', "SO THAT'S A TOWER CRANE"];
  const O = 360;   // after the first full turn, slew angles are counted from here
  const BEATS = [
    // CH0 hook: the question on screen from frame 0
    { line: 0, ch: 0, view: 'C', cam: WIDE(0), sl: 25, r: 3200, hk: 1500, ld: 4, bld: 4 },
    { line: 1, view: 'C', cam: WIDE(0), sl: [25, 0], readout: 'ABOUT 68 M TALL, ON A 6.8 M SQUARE CONCRETE PAD' },
    { line: 2, view: 'C', cam: WIDE(0), sl: [0, -40], r: [3200, 1800], hk: [1500, 3200], o: { lit: { load: 1 } } },
    { line: 3, view: 'C', cam: WIDE(1), sl: -40, grow: [0, 1], bld: [4, 7], o: { lit: { frame: 1, ram: 1 } } },
    { line: 4, view: 'C', cam: WIDE(1), sl: [-40, 0], r: 2500, hk: 1500, readout: 'A HAMMERHEAD TOWER CRANE' },
    // CH1 the crane
    { line: 5, ch: 1, view: 'C', cam: WIDE(1), stamp: '12 T' },
    { line: 6, view: 'C', cam: MASTS, o: { lit: { mast: 1 } }, readout: 'SECTIONS 2 M SQUARE, 5 M TALL',
      labels: [{ at: [100, -100, 1300], text: 'MAST', sub: 'STEEL LATTICE SECTIONS', dx: 160, dy: -120 }] },
    { line: 7, view: 'C', cam: SLEW(1), sl: [0, O], o: { lit: { slew: 1 } },
      labels: [{ at: [0, -135, zT + 560], text: 'SLEWING RING', sub: 'A GIANT BALL BEARING', dx: 140, dy: 120 }] },
    { line: 8, view: 'C', cam: CAB(1), sl: O, o: { lit: { cab: 1 } },
      labels: [{ at: [150, -330, zT + 780], text: 'CAB', sub: 'TWO JOYSTICKS, ONE OPERATOR', dx: -460, dy: -200 }] },
    { line: 9, view: 'C', cam: JIB(1), o: { lit: { jib: 1 } }, readout: 'JIB: 60 M LONG',
      labels: [{ at: [4200, -75, zT + 650], text: 'JIB', sub: 'REACHES ABOUT 60 M', dx: 60, dy: 140 }] },
    { line: 10, view: 'C', cam: CJ(1), o: { lit: { cj: 1, cw: 1 } }, readout: 'CONCRETE SLABS, ABOUT 20 TONNES IN ALL',
      labels: [{ at: [-1650, -150, zT + 600], text: 'COUNTERWEIGHT', sub: 'CONCRETE SLABS', dx: 120, dy: 180 }] },
    { line: 11, view: 'C', cam: TOP(1), o: { lit: { head: 1, pend: 1 } },
      labels: [{ at: [0, 0, zT + 1300], text: 'TOWER HEAD', sub: 'STEEL TIES HOLD BOTH ARMS', dx: 120, dy: -40 }] },
    { line: 12, view: 'C', cam: APEX(1), o: { lit: { anem: 1, light: 1 } },
      labels: [{ at: [0, 0, zT + 1760], text: 'ANEMOMETER', sub: 'CUPS THAT SPIN IN THE WIND', dx: -560, dy: -140 }, { at: [45, 0, zT + 1690], text: 'AIRCRAFT LIGHT', dx: 150, dy: 60 }] },
    // CH2 the lever
    { line: 13, ch: 2, view: 'C', cam: LEVER(1), lever: 1, popup: 2 },
    { line: 14, view: 'C', cam: LEVER(1), lever: 1, readout: 'THE PIVOT: THE TOP OF THE MAST' },
    { line: 15, view: 'C', cam: LEVER(1), lever: 1, o: { lit: { load: 1, cw: 1 } } },
    { line: 16, view: 'C', cam: CJ(1), lever: 0, o: { lit: { cw: 1 } }, readout: 'THE COUNTERWEIGHT NEVER MOVES' },
    { line: 17, view: 'C', cam: LEVER(1), lever: 1, ld: [4, 0], r: [2500, 1200], hk: [1500, 4200], readout: 'NO LOAD: THE BLOCKS TIP IT BACKWARDS' },
    { line: 18, view: 'C', cam: LEVER(1), lever: 1, ld: 2.5, r: [1200, 5800], hk: 4200, o: { lit: { load: 1 } } },
    { line: 19, view: 'G', cam: GW, r: [5800, 1000], ld: 2.5, zone: 0 },
    { line: 20, view: 'G', cam: GW, r: 1200, ld: [2.5, 12], readout: 'UP TO 12.5 M OUT: 12 TONNES (FOUR FALLS)' },
    { line: 21, view: 'G', cam: GW, r: [1200, 6000], ld: 2.5, oc: 1, readout: 'AT 60 M: 2.5 TONNES' },
    { line: 22, view: 'G', cam: GW, r: [6000, 3000], ld: 2.5, oc: 0, mom: 1, readout: 'LOAD MOMENT = WEIGHT × DISTANCE' },
    { line: 23, view: 'G', cam: GW, r: 3000, ld: [2.5, 5], mom: 1, zone: 1, readout: '5 T × 30 M = 150 TONNE-METRES: THE LIMIT' },
    // CH3 the rope
    { line: 24, ch: 3, view: 'C', cam: WIDE(1), r: 2500, hk: [4200, 1500], ld: 4, lever: 0, mom: 0, zone: 0 },
    { line: 25, view: 'C', cam: WINCH(1), o: { lit: { winch: 1 } },
      labels: [{ at: [-1150, -110, zT + 280], text: 'HOIST WINCH', sub: 'A DRUM AND AN ELECTRIC MOTOR', dx: -200, dy: 150 }] },
    { line: 26, view: 'C', cam: WINCH(1), o: { lit: { rope: 1 } }, readout: 'STEEL WIRE ROPE, ABOUT 16 MM ACROSS' },
    { line: 27, view: 'C', cam: BRAKE(1), o: { lit: { brake: 1 } },
      labels: [{ at: [-1150, 270, zT + 280], text: 'BRAKE', sub: 'SPRINGS SHUT, POWER HOLDS IT OPEN', dx: -560, dy: -200 }] },
    { line: 28, view: 'C', cam: TOP(1), o: { lit: { rope: 1 } } },
    { line: 28, word: 'trolley', view: 'C', cam: TROL(2500, 1), o: { lit: { rope: 1, trolley: 1 } },
      labels: [{ at: [2500, -50, zT + 600], text: 'TROLLEY', dx: 140, dy: -200 }] },
    { line: 29, view: 'C', cam: HOOK(2500, 1500), o: { lit: { rope: 1, hook: 1 } },
      labels: [{ at: [2500, -22, 1730], text: 'HOOK BLOCK', sub: 'A PULLEY ON THE HOOK', dx: 130, dy: -140 }] },
    { line: 30, view: 'C', cam: HOOK(2500, 1500), o: { lit: { rope: 1 } }, readout: 'TWO FALLS: EACH ROPE CARRIES HALF' },
    { line: 31, view: 'C', cam: HOOK(2500, 1500), o: { lit: { rope: 1 }, f4: 1 }, readout: 'FOUR FALLS: EACH ROPE CARRIES A QUARTER' },
    { line: 32, view: 'C', cam: LOADS(2500, 1500), o: { f4: 1 }, ld: [4, 10], hk: [1500, 1900], readout: 'TWICE THE LOAD, HALF THE HOOK SPEED' },
    { line: 33, view: 'C', cam: JIB(1), o: { lit: { twinch: 1, trolley: 1 } }, r: [2500, 4500], ld: 4, hk: 1900 },
    { line: 34, view: 'C', cam: SLEW(1), sl: [O, O + 60], o: { lit: { slewm: 1, slew: 1 } },
      labels: [{ at: [-150, -95, zT + 720], text: 'SLEW MOTOR', sub: 'A SMALL GEAR ON A BIG RING', dx: -420, dy: -160 }] },
    { line: 35, view: 'C', cam: WIDE(1), sl: [O + 60, O - 20], r: [4500, 2000], hk: [1900, 3600], o: { lit: { winch: 1, twinch: 1, slewm: 1 } }, readout: 'HOIST, TROLLEY, SLEW' },
    // CH4 staying safe
    { line: 36, ch: 4, view: 'C', cam: CAB(1), sl: O - 20, o: { lit: { cab: 1 } } },
    { line: 37, view: 'C', cam: TOP(1), o: { lit: { loadcell: 1, twinch: 1 } },
      labels: [{ at: [-60, -26, zT + 380], text: 'LOAD CELL', sub: 'FEELS THE PULL', dx: -380, dy: -200 }, { at: [330, -50, zT + 90], text: 'POSITION SENSOR', sub: 'ON THE TROLLEY WINCH', dx: 100, dy: 140 }] },
    { line: 38, view: 'G', cam: GW, r: [3000, 4300], ld: 4.5, zone: 1, readout: 'OVER THE LINE: NO HOIST UP, NO TROLLEY OUT' },
    { line: 39, view: 'G', cam: GW, r: [4300, 2600], ld: 4.5, zone: 1, readout: 'STILL ALLOWED: DOWN, AND IN' },
    { line: 40, view: 'C', cam: JIB(1), r: [2000, 5600], ld: 2, hk: 3600, o: { lit: { limit: 1 } }, readout: 'LIMIT SWITCHES AT THE TOP, AND AT THE JIB\'S ENDS' },
    { line: 41, view: 'C', cam: WIDE(1), r: 2500, hk: 3000, ld: 0, wind: 1, windV: 3 },
    { line: 42, view: 'C', cam: APEX(1), wind: 1, windV: 6, o: { lit: { anem: 1 } }, readout: 'WORK STOPS AT ABOUT 20 M/S (72 KM/H)' },
    { line: 43, view: 'C', cam: CAB(1), wind: 1, windV: 6 },
    { line: 44, view: 'C', cam: SLEW(1), wind: 1, windV: 6, o: { lit: { slewm: 1 } }, readout: 'SLEW BRAKE RELEASED: THE TOP TURNS FREELY' },
    { line: 45, view: 'V', cam: VW, wind: 1, windV: 6, sl: [O + 95, O + 2], hk: 5000 },
    { line: 46, view: 'V', cam: VW, wind: 1, windV: 6, sl: O, readout: 'THE WIND PUSHES ON THE BACK, NOT THE WHOLE SIDE' },
    // CH5 climbing
    { line: 47, ch: 5, view: 'C', cam: WIDE(1), wind: 0, windV: 1, sl: O, grow: 1, r: 560, hk: 3000 },
    { line: 48, view: 'C', cam: CLIMBW(1), o: { lit: { frame: 1 } } },
    { line: 49, view: 'C', cam: CLIMB(1), o: { lit: { frame: 1, ram: 1 } },
      labels: [{ at: [0, 193, zT - 300], text: 'HYDRAULIC RAM', dx: 160, dy: 120 }, { at: [-165, -165, zT - 600], text: 'CLIMBING FRAME', dx: -560, dy: 150 }] },
    { line: 50, view: 'C', cam: CLIMBW(1), hk: [500, 5650], o: { carry: 1 } },
    { line: 50, word: 'hangs', view: 'C', cam: CLIMBW(1), hk: 5650, o: { rail: 1, lit: { nsec: 1 } } },
    { line: 51, view: 'C', cam: CLIMBW(1), r: 1500, hk: 4800, o: { rail: 1 }, readout: 'BALANCED, AND THE SLEWING LOCKED' },
    { line: 52, view: 'C', cam: CLIMB(1.5), grow: [1, 1.5], rampD: 4, o: { rail: 1, lit: { ram: 1 } }, readout: 'THE RAM LIFTS THE WHOLE TOP: ABOUT 5 M' },
    { line: 53, view: 'C', cam: CLIMB(1.5), grow: 1.5, o: { rail: 1 } },
    { line: 54, view: 'C', cam: CLIMB(1.5), grow: [1.5, 2], o: { rail: 1, lit: { nsec: 1 } } },
    { line: 55, view: 'C', cam: WIDE(4), grow: [2, 4], bld: [7, 15], rampD: 7 },
    { line: 56, view: 'C', cam: at(0, 300, 3500, 2200, 0, false), grow: 4, tie: 1, tieZ: 3500, o: { lit: { tie: 1 } },
      labels: [{ at: [0, 300, 3600], text: 'TIE COLLAR', sub: 'HOLDS THE MAST TO THE BUILDING', dx: 160, dy: -160 }] },
    // CH6 the base
    { line: 57, ch: 6, view: 'C', cam: BASE },
    { line: 58, view: 'C', cam: BASE, o: { lit: { pad: 1 } }, readout: 'ABOUT 6.8 × 6.8 × 2.2 M OF REINFORCED CONCRETE',
      labels: [{ at: [-200, -100, -150], text: 'CONCRETE PAD', dx: -420, dy: 80 }] },
    { line: 59, view: 'C', cam: PAD, o: { lit: { anchor: 1 } },
      labels: [{ at: [-100, -100, -60], text: 'ANCHORS', sub: 'CAST INTO THE CONCRETE', dx: -500, dy: -200 }] },
    { line: 60, view: 'C', cam: WIDE(4), grow: [4, 2], bld: 15, rampD: 6 },
    { line: 61, view: 'C', cam: WIDE(2), grow: 2 },
    // CH7 end
    { line: 62, ch: 7, view: 'C', cam: WIDE(2), sl: [O, O + 30], r: [560, 3000], hk: [3000, 1500], ld: 4 },
    { line: 63, view: 'C', cam: LEVER(2), lever: 1, o: { lit: { winch: 1, twinch: 1, slewm: 1, slew: 1 } } },
    { line: 64, view: 'C', cam: WIDE(2), lever: 0, wind: 1, sl: [O + 30, O], o: { lit: { frame: 1 } } },
    { line: 65, view: 'C', cam: CJ(2), wind: 0, o: { lit: { cw: 1 } } },
    { line: 66, view: 'C', cam: WIDE(2), cta: true }
  ];
  root.CH = CH; root.BEATS = BEATS;
})(typeof window !== 'undefined' ? window : globalThis);
