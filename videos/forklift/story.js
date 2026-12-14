// Beats for the forklift video (16:9): one beat per narration line (scripts/forklift.md), some on a word.
// Views: F the truck cut in half, H the hydraulic circuit, P from above (stability triangle).
// cam: {p:[x,y], w} a projected centre and frame width. State keys follow their targets smoothly; [from, to] eases
// over the line. F fork height (mm), tilt (deg, + = back), tip (deg, + = back wheels up), load 0..1, seesaw/lc/cg/tri
// overlays 0..1, lift (H piston 0..1), sp0..sp2 the lift/tilt/shift spools (-1, 0, 1), relief, fuse, steer (deg),
// turn (arcs), side (mm, the centre of gravity's sideways swing), drive (wheel roll), inch/brake (pedals down).
(function (root) {
  const WF = { p: [-250, -1250], w: 5600 }, WT = { p: [-150, -3050], w: 13000 };
  const MAST = { p: [330, -1150], w: 4300 }, FREE = { p: [280, -1450], w: 2500 }, MTOP = { p: [300, -2200], w: 3400 };
  const CAB = { p: [-520, -1250], w: 2900 }, ENG = { p: [-850, -720], w: 2300 }, CWC = { p: [-1550, -1000], w: 2700 };
  const REAR = { p: [-1400, -480], w: 1700 }, FRONT = { p: [-60, -430], w: 1900 }, VALVE = { p: [-120, -980], w: 1500 };
  const PED = { p: [-330, -820], w: 1300 }, TILT = { p: [180, -760], w: 2700 }, LOADC = { p: [640, -330], w: 2500 };
  const HW = { p: [1400, -1150], w: 5400 }, HPUMP = { p: [640, -470], w: 1900 }, HVALVE = { p: [1250, -830], w: 1900 };
  const HLIFT = { p: [2150, -1150], w: 2800 }, HTILT = { p: [1450, -420], w: 1700 }, HREL = { p: [640, -640], w: 1000 }, HREG = { p: [2200, -300], w: 1100 };
  const PW = { p: [-380, -120], w: 4800 }, PT = { p: [-700, 900], w: 9000 };
  const CH = ['FORKLIFT', 'THE MACHINE', 'THE SEESAW', 'THE MAST', 'THE OIL', 'THE TRIANGLE', 'DRIVING', 'SO THAT\'S A FORKLIFT'];
  const BEATS = [
    // CH0 hook: the question on screen from frame 0
    { line: 0, ch: 0, view: 'F', cam: WF, F: 150, tilt: 3, load: 1 },
    { line: 1, view: 'F', cam: WT, F: [150, 3600], tilt: 4, readout: '2,500 KG (5,000 LB) AT A 600 MM (24 IN) LOAD CENTRE' },
    { line: 2, view: 'F', cam: WF, F: [3600, 300], tilt: 3, o: { lit: { cw: 1, chain: 1, free: 1 } } },
    { line: 3, view: 'F', cam: WF, F: 300, readout: 'A COUNTERBALANCE FORKLIFT, CUT DOWN THE MIDDLE' },
    // CH1 the machine
    { line: 4, ch: 1, view: 'F', cam: WF, F: 150, stamp: '2.5 T' },
    { line: 5, view: 'F', cam: MAST, F: [150, 700], o: { lit: { outer: 1, inter: 1, inner: 1 } },
      labels: [{ at: [340, 380, 1900], text: 'MAST', sub: 'THREE STEEL STAGES', dx: 160, dy: -160 }] },
    { line: 6, view: 'F', cam: MAST, F: [700, 1100], o: { lit: { carriage: 1, fork: 1 } },
      labels: [{ at: [450, 0, 1050], text: 'CARRIAGE', sub: 'ROLLS UP THE MAST', dx: 220, dy: -220 }] },
    { line: 7, view: 'F', cam: CAB, F: [1100, 300], o: { lit: { guard: 1 } },
      labels: [{ at: [-700, 230, 2150], text: 'OVERHEAD GUARD', sub: 'A STEEL ROOF OVER THE DRIVER', dx: -160, dy: 120 }] },
    { line: 8, view: 'F', cam: ENG, o: { lit: { engine: 1, gas: 1 } }, readout: '2.5 L FOUR-CYLINDER ENGINE ON PROPANE (LPG)',
      labels: [{ at: [-1060, 0, 700], text: 'ENGINE', sub: 'UNDER THE SEAT', dx: 120, dy: -330 }] },
    { line: 8, word: 'tank', view: 'F', cam: CWC, o: { lit: { gas: 1 } },
      labels: [{ at: [-1760, 200, 1600], text: 'PROPANE TANK', sub: 'LIQUID BELOW, GAS ON TOP', dx: 160, dy: -200 }] },
    { line: 9, view: 'F', cam: CWC, o: { lit: { cw: 1 } }, readout: 'CAST IRON, SOLID ALL THE WAY THROUGH' },
    { line: 10, view: 'F', cam: WF, o: { lit: { cw: 1 } }, stamp: 'COUNTERWEIGHT',
      labels: [{ at: [-1800, 0, 700], text: 'COUNTERWEIGHT', sub: 'ABOUT 1.5 TONNES OF IRON', dx: 120, dy: -380 }] },
    // CH2 the seesaw
    { line: 11, ch: 2, view: 'F', cam: WF, F: 300, seesaw: 1, popup: 2 },
    { line: 12, view: 'F', cam: FRONT, seesaw: 1, o: { lit: { drive: 1 } },
      labels: [{ at: [0, 0, 0], text: 'PIVOT', sub: 'THE FRONT WHEELS', dx: -380, dy: -260 }] },
    { line: 13, view: 'F', cam: WF, seesaw: 1, o: { lit: { load: 1, cw: 1 } } },
    { line: 14, view: 'F', cam: WF, seesaw: 1, o: { lit: { cw: 1 } }, readout: 'BACK PUSHES DOWN HARDER: ALL FOUR WHEELS STAY DOWN' },
    { line: 15, view: 'F', cam: WF, seesaw: 1 },
    { line: 16, view: 'F', cam: WF, seesaw: 1, readout: 'TIPPING MOMENT = WEIGHT x DISTANCE FROM THE FRONT AXLE' },
    { line: 17, view: 'F', cam: WF, seesaw: 1, stamp: '8,000 LB', readout: 'TRUCK ~3,600 KG (8,000 LB), LIFTS 2,270 KG (5,000 LB)' },
    { line: 18, view: 'F', cam: CAB, seesaw: 0, o: { lit: { valve: 1 } }, readout: 'DATA PLATE: 5,000 LB @ 24 IN LOAD CENTRE',
      labels: [{ at: [150, 0, 1200], text: 'DATA PLATE', sub: 'CAPACITY AND LOAD CENTRE', dx: 120, dy: -260 }] },
    { line: 19, view: 'F', cam: LOADC, lc: 1, o: { lit: { fork: 1 } }, stamp: '24 IN',
      labels: [{ at: [1115, 0, 400], text: 'LOAD CENTRE', sub: '600 MM FROM THE FORK FACE', dx: 120, dy: -260 }] },
    { line: 20, view: 'F', cam: WF, lc: 0, seesaw: 1, o: { lit: { load: 1 } }, readout: 'SAME LOAD, LONGER ARM: MORE TIPPING MOMENT' },
    { line: 21, view: 'F', cam: WF, seesaw: 1, load: [1, 0.6] , readout: 'A LONGER LOAD MUST BE LIGHTER' },
    { line: 22, view: 'F', cam: WF, seesaw: 1, load: 1, tip: [0, 8], o: { lit: { load: 1 } }, readout: 'TOO HEAVY: THE BACK WHEELS LEAVE THE FLOOR' },
    { line: 22, word: 'lose', view: 'F', cam: REAR, tip: 8, o: { lit: { steer: 1 } } },
    // CH3 the mast
    { line: 23, ch: 3, view: 'F', cam: MAST, tip: 0, seesaw: 0, F: 150 },
    { line: 24, view: 'F', cam: MAST, F: [150, 2600], o: { lit: { outer: 1, inter: 1, inner: 1 } }, readout: 'NESTED STEEL CHANNELS' },
    { line: 25, view: 'F', cam: MAST, F: [2600, 150], stamp: 'TRIPLEX', o: { lit: { inter: 1 } },
      labels: [{ at: [340, 380, 1700], text: 'OUTER', sub: 'FIXED', dx: -420, dy: -60 }, { at: [345, 335, 1300], text: 'INTERMEDIATE', dx: -500, dy: 120 }, { at: [360, 290, 900], text: 'INNER', dx: -380, dy: 180 }] },
    { line: 26, view: 'F', cam: FREE, F: 150, o: { lit: { inner: 1 } }, readout: 'ROLLERS ON EVERY STAGE' },
    { line: 27, view: 'F', cam: FREE, o: { lit: { free: 1 } },
      labels: [{ at: [250, 0, 800], text: 'FREE-LIFT CYLINDER', sub: 'CUT IN HALF', dx: -520, dy: -200 }] },
    { line: 28, view: 'F', cam: FREE, F: [150, 900], o: { lit: { free: 1 } }, flowP: 1, readout: 'OIL IN UNDER THE PISTON' },
    { line: 29, view: 'F', cam: FREE, F: 900, o: { lit: { sheave: 1, chain: 1 } }, flowP: 0,
      labels: [{ at: [250, 0, 1820], text: 'SHEAVE', sub: 'A PULLEY ON THE ROD', dx: -460, dy: -140 }] },
    { line: 30, view: 'F', cam: FREE, o: { lit: { chain: 1 } },
      labels: [{ at: [210, 0, 1250], text: 'ANCHOR', sub: 'BOLTED TO THE MAST', dx: -460, dy: 80 }] },
    { line: 31, view: 'F', cam: FREE, o: { lit: { chain: 1, carriage: 1 } } },
    { line: 32, view: 'F', cam: MAST, F: [900, 1250], o: { lit: { free: 1, carriage: 1 } }, readout: 'ROD +1, FORKS +2', stamp: '2 : 1' },
    { line: 33, view: 'F', cam: MAST, o: { lit: { chain: 1 } }, readout: 'TWICE THE TRAVEL, TWICE THE SPEED, TWICE THE LOAD ON THE ROD' },
    { line: 34, view: 'F', cam: MAST, F: [150, 1250], o: { lit: { carriage: 1 } }, readout: 'FREE LIFT: THE MAST STAYS AT FULL-DOWN HEIGHT' },
    { line: 35, view: 'F', cam: MAST, F: 1250, stamp: 'FREE LIFT', readout: 'ABOUT 1.25 M (49 IN) BEFORE THE MAST GROWS' },
    { line: 36, view: 'F', cam: MTOP, F: [1250, 2400], o: { lit: { main: 1 } },
      labels: [{ at: [210, 300, 1500], text: 'MAIN LIFT CYLINDERS', sub: 'ONE EACH SIDE', dx: -560, dy: -120 }] },
    { line: 37, view: 'F', cam: WT, F: [2400, 4200], o: { lit: { inter: 1, inner: 1, chain2: 1 } } },
    { line: 38, view: 'F', cam: WT, F: [4200, 4750], stamp: '4.75 M', readout: 'TOP OF THE FORKS ABOUT 4.75 M (15.5 FT)' },
    { line: 39, view: 'F', cam: WF, F: [4750, 150], o: { lit: { guard: 1, outer: 1 } }, readout: 'COLLAPSED: ABOUT 2.15 M, JUST ABOVE THE GUARD' },
    // CH4 the oil
    { line: 40, ch: 4, view: 'H', cam: HW, lift: 0.2, sp0: 0 },
    { line: 41, view: 'H', cam: HPUMP, o: { lit: { pump: 1, tank: 1 } },
      labels: [{ at: [800, 0, 220], text: 'GEAR PUMP', sub: 'TURNED BY THE ENGINE', dx: 160, dy: -330 }, { at: [280, 0, 200], text: 'TANK', dx: -60, dy: -360 }] },
    { line: 42, view: 'H', cam: HVALVE, sp0: [0, 1], o: { lit: { valve: 1, levers: 1 } },
      labels: [{ at: [1380, 0, 1000], text: 'SPOOL', sub: 'SLIDES AND OPENS A PATH', dx: 140, dy: -300 }] },
    { line: 43, view: 'H', cam: HW, sp0: 1, lift: [0.2, 0.85], o: { lit: { lift: 1 } }, readout: 'ABOUT 2,000 TO 3,000 PSI IN THE LIFT CIRCUIT' },
    { line: 44, view: 'H', cam: HW, sp0: 1, spd: [1, 2.6], lift: [0.85, 1], o: { lit: { pump: 1 } }, readout: 'ENGINE FASTER, PUMP FASTER, FORKS FASTER' },
    { line: 45, view: 'H', cam: HREL, sp0: 1, spd: 1, relief: 1, o: { lit: { relief: 1 } },
      labels: [{ at: [660, 0, 700], text: 'RELIEF VALVE', sub: 'SPRING GIVES WAY AT THE LIMIT', dx: 160, dy: -300 }] },
    { line: 46, view: 'H', cam: HW, relief: 0, sp0: 0, pump: [1, 0.15], readout: 'LOWERING: NO PUMP NEEDED' },
    { line: 47, view: 'H', cam: HW, sp0: -1, lift: [1, 0.55], o: { lit: { lift: 1 } } },
    { line: 48, view: 'H', cam: HREG, sp0: -1, lift: [0.55, 0.35], o: { lit: { regulator: 1 } },
      labels: [{ at: [2250, 0, 150], text: 'FLOW REGULATOR', sub: 'A NARROW, SPRUNG PATH', dx: -620, dy: -220 }] },
    { line: 49, view: 'H', cam: HREG, sp0: 0, fuse: [0, 1], o: { lit: { regulator: 1 } }, readout: 'VELOCITY FUSE: TOO FAST A FLOW SLAMS IT SHUT' },
    { line: 50, view: 'F', cam: TILT, fuse: 0, pump: 1, F: 400, o: { lit: { tilt: 1 } },
      labels: [{ at: [50, 470, 970], text: 'TILT CYLINDERS', sub: 'FRAME TO MAST, BOTH SIDES', dx: -620, dy: -260 }] },
    { line: 51, view: 'F', cam: WF, F: 400, tilt: [0, -6], o: { lit: { tilt: 1 } }, readout: 'ABOUT 6° FORWARD', stamp: '−6°' },
    { line: 51, word: 'ten', view: 'F', cam: WF, tilt: [-6, 10], o: { lit: { tilt: 1 } }, readout: 'ABOUT 10° BACK', stamp: '+10°' },
    { line: 52, view: 'H', cam: HVALVE, tilt: 4, sp2: 1, o: { lit: { valve: 1 } }, readout: 'SIDE SHIFTER: A THIRD VALVE SECTION' },
    { line: 53, view: 'H', cam: HW, sp2: 0, sp0: 0, lift: 0.3, o: { lit: { pump: 1, valve: 1 } }, readout: 'FREE LIFT 1, MAIN LIFT 2, TILT 2, SIDE SHIFT 1' },
    // CH5 the triangle
    { line: 54, ch: 5, view: 'P', cam: PW, F: 150, load: 0, xray: 0.6, tri: 0, cg: 0 },
    { line: 55, view: 'P', cam: PW, o: { lit: { front: 1 } }, readout: 'FRONT AXLE: BOLTED TO THE FRAME' },
    { line: 56, view: 'P', cam: PW, o: { lit: { axle: 1, pivot: 1 } }, readout: 'STEER AXLE: ONE PIN, AT ITS MIDDLE',
      labels: [{ at: [-1650, 0, 330], text: 'PIVOT PIN', sub: 'THE AXLE ROCKS ON IT', dx: -120, dy: -300 }] },
    { line: 57, view: 'P', cam: PW, tri: 0.5, o: { lit: { pivot: 1, front: 1 } } },
    { line: 58, view: 'P', cam: PW, tri: 1, stamp: 'STABILITY TRIANGLE' },
    { line: 59, view: 'P', cam: PW, tri: 1, cg: 1 },
    { line: 60, view: 'P', cam: PW, tri: 1, cg: 1, readout: 'CENTRE OF GRAVITY INSIDE THE TRIANGLE: UPRIGHT' },
    { line: 61, view: 'P', cam: PW, load: 0, readout: 'EMPTY: CLOSE TO THE BACK' },
    { line: 62, view: 'P', cam: PW, load: [0, 1], readout: 'LOADED: IT SLIDES FORWARD' },
    { line: 63, view: 'P', cam: PW, F: [150, 3600], side: [0, 380], readout: 'HIGH UP, A LEAN OR A FAST TURN SWINGS IT SIDEWAYS' },
    { line: 64, view: 'F', cam: WF, F: [3600, 200], side: 0, tilt: [0, 8], readout: 'FORKS LOW, MAST BACK' },
    // CH6 driving
    { line: 65, ch: 6, view: 'F', cam: ENG, F: 200, tilt: 4, drive: 1, o: { lit: { drive: 1, engine: 1 } }, readout: 'ENGINE, TORQUE CONVERTER, GEARBOX, DIFFERENTIAL',
      labels: [{ at: [-765, 0, 470], text: 'TORQUE CONVERTER', sub: 'A FLUID COUPLING', dx: 80, dy: -380 }] },
    { line: 66, view: 'P', cam: PW, drive: 0, steer: [0, 50], load: 1, tri: 0, cg: 0, o: { lit: { rear: 1 } } },
    { line: 67, view: 'P', cam: PT, steer: 50, turn: 1, readout: 'TURNS ABOUT A POINT ON THE FRONT AXLE LINE' },
    { line: 68, view: 'P', cam: PT, steer: 50, turn: 1, o: { lit: { cw: 1 } }, readout: 'TAIL SWING: THE COUNTERWEIGHT SWEEPS THE WIDEST CIRCLE' },
    { line: 69, view: 'F', cam: REAR, steer: 0, turn: 0, readout: 'NO SPRINGS: THE AXLES BOLT STRAIGHT TO THE FRAME' },
    { line: 70, view: 'F', cam: FRONT, readout: 'CUSHION TYRES: SOLID RUBBER ON A STEEL BAND', drive: 0.4 },
    { line: 71, view: 'F', cam: PED, drive: 0, inch: 1, o: { lit: { inch: 1 } },
      labels: [{ at: [-330, 260, 740], text: 'INCHING PEDAL', sub: 'LEFT OF THE BRAKE', dx: -120, dy: -300 }] },
    { line: 72, view: 'F', cam: WF, inch: 1, drive: 0.15, readout: 'TRANSMISSION SLIPS: THE TRUCK CREEPS' },
    { line: 73, view: 'F', cam: WF, inch: 1, drive: 0.15, spd: 2.4, F: [200, 1400], o: { lit: { pump: 1, free: 1 } }, flowP: 1 },
    // CH7 end
    { line: 74, ch: 7, view: 'F', cam: WF, inch: 0, drive: 0, spd: 1, flowP: 0, F: [1400, 300] },
    { line: 75, view: 'F', cam: WF, F: 300, seesaw: 1, o: { lit: { cw: 1, chain: 1, free: 1 } } },
    { line: 76, view: 'F', cam: CWC, seesaw: 0 },
    { line: 77, view: 'F', cam: CWC, o: { lit: { cw: 1 } } },
    { line: 78, view: 'F', cam: WF, cta: 1 },
  ];
  const api = { BEATS, CH };
  if (typeof module !== 'undefined') module.exports = api; else { root.BEATS = BEATS; root.CH = CH; }
})(this);
