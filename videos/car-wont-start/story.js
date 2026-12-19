// Beats for "Why won't my car start?" (16:9): one beat per narration line (scripts/car-wont-start.md), some on a word.
// Views (start.js): O the whole Camry XV20 with the starting circuit on top, B battery, S starter, A alternator, P fuel
// tank and pump, I coil and plug, K key and immobiliser, J jump start, D dashboard. cam: {p:[x,y], w} a projected centre
// and frame width, or {fit:1}. State keys ease to their targets; [from, to] eases over the line. spinV is degrees per
// second (engine crank in O, armature in S, pulley in A). In CH0 (the intro, cropped to a Short) every key part stays
// inside the middle third of the frame, so cameras there are three times wider than the part they show.
(function (root) {
  const S = root.Start, KD = root.Pads.KD;
  const K = { O: S.KO, B: S.KB, S: S.KS, A: S.KA, P: S.KP, I: S.KI, K: S.KK, J: S.KJ, D: KD };
  const at = (v, p, w) => ({ p: K[v].P(p), w });
  const pr = (p, w) => ({ p, w });
  // cameras
  const CAR = { fit: 1 }, BAY = pr([480, -330], 1900), BAYC = pr([560, -300], 3400);
  const CARB = at('O', S.OP.battery, 1100), CARKEY = at('O', S.OP.key, 1500), CARTANK = at('O', S.OP.tank, 1800), CARST = at('O', S.OP.starter, 1100);
  const BATT = pr([60, -150], 1050), BATTC = pr([60, -170], 1500), CELLS = at('B', S.BP.plates, 560), POSTS = pr([40, -290], 560), METER = pr([-20, -170], 900);
  const STR = pr([45, -60], 780), STRC = pr([30, -60], 1100), SOL = at('S', S.SP.sol, 380), BRUSH = at('S', S.SP.comm, 300), PIN = pr([-70, 10], 360);
  const ALT = pr([10, 110], 1150), ALTB = pr([40, -30], 480);
  const TANK = pr([68, -147], 1180), PUMP = pr([104, -150], 620);
  const IGN = pr([20, -100], 1150), COIL = at('I', S.IP.core, 460), GAP = at('I', S.IP.gap, 280);
  const KEY = pr([-60, -10], 560), KEYC = pr([-40, -10], 1100), PUMPC = at('P', S.PP.pump, 950);
  const JMP = pr([282, -150], 1700), JFLAT = at('J', S.JP.flatPos, 620), JGOOD = pr([530, -400], 620), JGND = at('J', S.JP.ground, 620);
  const DASH = at('D', [0, 199, 165], 620), DASHW = at('D', [0, 199, 170], 1100);
  const CH = ['NO START', 'WHAT STARTING TAKES', 'THE BATTERY', 'TEST IT', 'THE SOUNDS', 'THE STARTER', 'CHARGING', "CRANKS, WON'T START", 'JUMP START', 'THE CHECKLIST'];
  const ALLF = { fStart: 0, fKey: 0, fS: 0, fAlt: 0, fFuel: 0, fSpark: 0, fGnd: 0 };
  const BEATS = [
    // CH0 hook: the whole car under the question from frame 0, then one quick shot per suspect
    { line: 0, ch: 0, view: 'O', cam: CAR, spinV: 0, wires: 1, ...ALLF },
    { line: 1, view: 'K', cam: KEYC, turn: [0, 90], ins: 1, talk: 0, o: { lit: { lock: 1 } } },
    { line: 2, view: 'S', cam: STRC, click: true, spinV: 0, flow: 0, sflow: 0.6 },
    { line: 3, view: 'O', cam: BAYC, spinV: 360, E: { starter: 1 } },
    { line: 4, view: 'O', cam: BAYC, spinV: 0, fStart: 1, fKey: 1, fS: 1, fAlt: 1, fFuel: 1, fSpark: 1, fGnd: 1 },
    { line: 5, word: 'battery', view: 'B', cam: BATTC, cut: 1, cells: [0, 6], flow: 0 },
    { line: 5, word: 'starter', view: 'S', cam: STRC, pull: 1, spinV: 400, sflow: 0, flow: 1 },
    { line: 5, word: 'alternator', view: 'A', cam: ALT, spinV: 600, field: 1, flow: 1 },
    { line: 5, word: 'fuel', view: 'P', cam: PUMPC, hum: 1, flow: 1, level: 0.45 },
    { line: 5, word: 'spark', view: 'I', cam: IGN, spark: 1, worn: 0, flow: 1 },
    { line: 5, word: 'key', view: 'K', cam: KEYC, turn: 60, talk: 1, flow: 0 },
    { line: 6, view: 'O', cam: BAYC, spinV: 0, talk: 0, spark: 0, hum: 0, ...ALLF, fStart: [0, 1], fSpark: [0, 1] },
    // CH1 what starting takes
    { line: 7, ch: 1, view: 'O', cam: CAR, ...ALLF, readout: 'TOYOTA CAMRY XV20 · 1997–2001 · 2.2 L 5S-FE',
      labels: [{ at: [215, 120, 400], text: 'ENGINE', sub: 'MOUNTED SIDEWAYS', dx: -120, dy: -260 }] },
    { line: 8, view: 'O', cam: BAY, stamp: '× 3' },
    { line: 9, view: 'O', cam: BAY, spinV: 240, E: { starter: 1, fuel: 1, plugs: 1 },
      labels: [{ at: S.OP.flywheel, text: 'SPIN', dx: 120, dy: 140 }, { at: [300, 60, 330], text: 'FUEL', dx: -360, dy: -200 }, { at: S.OP.coil, text: 'SPARK', dx: -200, dy: -260 }] },
    { line: 10, view: 'O', cam: BAY, spinV: 0, E: { battery: 1 } },
    { line: 11, view: 'O', cam: CARKEY, fKey: 1, E: { battery: 1 }, labels: [{ at: S.OP.key, text: 'IGNITION SWITCH', sub: 'A FEW AMPS', dx: 120, dy: -220 }] },
    { line: 12, view: 'O', cam: CARST, fKey: 0, fS: 1, fStart: 1, fGnd: 1, E: { battery: 1, starter: 1 },
      labels: [{ at: S.OP.starter, text: 'STARTER MOTOR', sub: 'ON THE BELL HOUSING', dx: 120, dy: 160 }] },
    { line: 13, view: 'O', cam: BAY, spinV: 300, E: { starter: 1, fuel: 1, plugs: 1 }, fS: 0, fFuel: 1, fSpark: 1 },
    { line: 14, view: 'O', cam: CAR, spinV: 0, ...ALLF, fStart: [1, 0], fKey: [1, 0] },
    // CH2 the battery
    { line: 15, ch: 2, view: 'O', cam: CARB, E: { battery: 1 }, labels: [{ at: S.OP.battery, text: 'BATTERY', sub: '12 V LEAD-ACID', dx: -420, dy: -230 }] },
    { line: 16, view: 'B', cam: BATT, cut: [0, 1], cells: 0, flow: 0, meter: 0, crust: 0, sulf: 0, labels: [{ at: S.BP.case, text: 'PLASTIC CASE', dx: 160, dy: 120 }] },
    { line: 17, view: 'B', cam: CELLS, cells: 1, o: { lit: { plates: 1 } }, stamp: '2.1 V',
      labels: [{ at: S.BP.plates, text: 'LEAD PLATES', sub: 'IN SULPHURIC ACID', dx: 140, dy: 150 }] },
    { line: 18, view: 'B', cam: BATT, cells: [1, 6], stamp: '12.6 V', readout: '6 CELLS × 2.1 V = 12.6 V' },
    { line: 19, view: 'B', cam: BATT, cells: 6 },
    { line: 20, view: 'B', cam: BATT, flow: 1, stamp: '150 A+', o: { lit: { posCable: 1 } }, readout: 'CRANKING: 150 A OR MORE' },
    { line: 21, view: 'B', cam: BATT, flow: 1, readout: 'A PHONE CHARGER: ABOUT 1–2 A' },
    { line: 22, view: 'B', cam: BATT, flow: 0.4, cells: 6 },
    { line: 23, view: 'B', cam: BATT, flow: 0.25, cells: [6, 2.5], stamp: '−18 °C', readout: 'AT −18 °C: UNDER HALF THE CRANKING POWER' },
    { line: 24, view: 'O', cam: CAR, flow: 0, cells: 2.5, popup: 2 },
    { line: 25, view: 'O', cam: CAR, readout: 'TYPICAL LIFE: 3–5 YEARS' },
    { line: 26, view: 'B', cam: CELLS, cells: 0, sulf: [0, 1], labels: [{ at: S.BP.plates, text: 'SULPHATION', sub: 'HARD CRYSTALS ON THE PLATES', dx: 140, dy: 150 }] },
    // CH3 test it
    { line: 27, ch: 3, view: 'B', cam: METER, sulf: 0, cut: 0, meter: [0, 1], o: { volts: '0.00' }, labels: [{ at: S.BP.meter, text: 'MULTIMETER', dx: -330, dy: 200 }] },
    { line: 28, view: 'B', cam: METER, meter: 1, o: { volts: '12.60', lit: { meter: 1 } }, readout: 'DC VOLTS · RED ON + · BLACK ON − · ENGINE OFF' },
    { line: 29, view: 'B', cam: METER, o: { volts: '12.60' }, stamp: 'FULL', cells: 6 },
    { line: 30, view: 'B', cam: METER, o: { volts: '12.40' }, stamp: '75 %', cells: 4.5 },
    { line: 31, view: 'B', cam: METER, o: { volts: '12.00' }, stamp: 'FLAT', cells: 1 },
    { line: 32, view: 'B', cam: POSTS, meter: [1, 0], cells: 0, crust: [0, 1] },
    { line: 33, view: 'B', cam: POSTS, crust: 1, labels: [{ at: S.BP.crust, text: 'CORROSION', sub: 'BLOCKS THE CURRENT', dx: -380, dy: -170 }] },
    { line: 34, view: 'B', cam: POSTS, crust: [1, 0], o: { lit: { pos: 1, neg: 1 } } },
    // CH4 the sounds
    { line: 35, ch: 4, view: 'D', cam: DASHW, batLight: 0, secLight: 0, cel: 0 },
    { line: 36, view: 'B', cam: BATT, cut: 1, cells: 0, flow: 0, o: { lit: { pos: 1 } }, stamp: 'SILENCE', readout: 'NO LIGHTS, NO CLICK: FLAT BATTERY OR LOOSE TERMINAL' },
    { line: 37, view: 'D', cam: DASH, batLight: [1, 0.35], cel: [1, 0.35], readout: 'LIGHTS DIM WITH THE KEY: WEAK BATTERY' },
    { line: 38, view: 'S', cam: STR, batLight: 0, cel: 0, click: true, sflow: 0.6, flow: 0, stamp: 'CLICK CLICK' },
    { line: 39, view: 'S', cam: STR, pull: 0, sflow: 0 },
    { line: 40, view: 'S', cam: SOL, o: { lit: { coil: 1 } }, labels: [{ at: S.SP.sol, text: 'SOLENOID', sub: 'A STRONG ELECTROMAGNET', dx: 150, dy: -150 }] },
    { line: 41, view: 'S', cam: SOL, sflow: 1, pull: [0, 1], o: { lit: { coil: 1, plunger: 1 } }, labels: [{ at: S.SP.plunger, text: 'PLUNGER', dx: -330, dy: 120 }] },
    { line: 42, view: 'S', cam: STR, pull: 1, o: { lit: { fork: 1, pinion: 1, contacts: 1 } },
      labels: [{ at: S.SP.pinion, text: 'PINION', dx: -260, dy: 130 }, { at: S.SP.contacts, text: 'CONTACTS', dx: 140, dy: -160 }] },
    { line: 43, view: 'S', cam: STR, flow: 1, spinV: 500, stamp: '150 A+' },
    { line: 44, view: 'S', cam: STR, flow: 0.4, spinV: 0, pull: [1, 0], readout: 'VOLTAGE SAGS · THE SOLENOID LETS GO' },
    { line: 45, view: 'S', cam: STR, click: true, flow: 0.2 },
    { line: 46, view: 'S', cam: STRC, click: true, stamp: 'CLICK CLICK CLICK' },
    { line: 47, view: 'O', cam: BAYC, spinV: 70, flow: 0, sflow: 0, pull: 0, E: { starter: 1 }, readout: 'SLOW CRANK: WEAK BATTERY, BAD CABLE, COLD OIL' },
    // CH5 the starter
    { line: 48, ch: 5, view: 'S', cam: STR, spinV: 0, clickOnce: true, sflow: 1, stamp: 'CLICK' },
    { line: 49, view: 'S', cam: BRUSH, pull: 0, sflow: 0, flow: 0.6, spinV: 120, wear: 0, o: { lit: { brush: 1, comm: 1 } },
      labels: [{ at: S.SP.brush, text: 'CARBON BRUSHES', dx: 120, dy: -170 }, { at: S.SP.comm, text: 'COMMUTATOR', sub: 'COPPER SEGMENTS', dx: 100, dy: 140 }] },
    { line: 50, view: 'S', cam: BRUSH, wear: [0, 1], flow: 0, spinV: 0, o: { burnt: 1, lit: { brush: 1 } } },
    { line: 51, view: 'S', cam: PIN, wear: 1, pull: 1, spinV: 300, o: { lit: { pinion: 1, clutch: 1, ring: 1 } }, readout: 'GRINDS OR WHIRS: WORN GEAR OR SLIPPING CLUTCH' },
    { line: 52, view: 'O', cam: CAR, wear: 0, pull: 0, spinV: 0 },
    { line: 53, view: 'O', cam: CARKEY, E: { pedal: 1, clutch: 1 }, readout: 'AUTOMATIC: P OR N · MANUAL: CLUTCH DOWN' },
    { line: 54, view: 'O', cam: CARKEY, E: { pedal: 1, clutch: 1 }, stamp: 'TRY N' },
    // CH6 charging
    { line: 55, ch: 6, view: 'O', cam: BAY, spinV: 240, fAlt: 1, E: { alternator: 1 }, labels: [{ at: S.OP.alternator, text: 'ALTERNATOR', dx: -100, dy: -250 }] },
    { line: 56, view: 'A', cam: ALT, fAlt: 0, spinV: 600, field: 1, flow: 0, o: { lit: { belt: 1 } },
      labels: [{ at: S.AP.crank, text: 'CRANKSHAFT', dx: 140, dy: -20 }, { at: S.AP.pulley, text: 'PULLEY', dx: -340, dy: -120 }] },
    { line: 57, view: 'A', cam: ALTB, flow: 1, o: { lit: { stator: 1, rotor: 1 } }, stamp: '13.7–14.7 V', readout: 'ENGINE RUNNING: 13.7–14.7 V ACROSS THE BATTERY' },
    { line: 58, view: 'B', cam: METER, spinV: 0, flow: 0, cut: 0, meter: 1, crust: 0, o: { volts: '12.30', lit: { meter: 1 } }, stamp: 'NOT CHARGING' },
    { line: 59, view: 'D', cam: DASH, meter: 0, batLight: 1 },
    { line: 60, view: 'B', cam: BATT, batLight: 0, cut: 1, cells: [6, 0] },
    { line: 61, view: 'A', cam: ALT, spinV: 200, field: 0.3, readout: 'ALTERNATOR · SLIPPING BELT · SOMETHING LEFT ON' },
    // CH7 cranks but won't start
    { line: 62, ch: 7, view: 'O', cam: CAR, spinV: 0, field: 0, cells: 0 },
    { line: 63, view: 'O', cam: BAYC, spinV: 300, E: { starter: 1 } },
    { line: 64, view: 'O', cam: CAR, spinV: 300, fFuel: 1, fSpark: 1, readout: 'NO FUEL, OR NO SPARK' },
    { line: 65, view: 'O', cam: CARTANK, spinV: 0, fSpark: 0, fFuel: 1, E: { tank: 1, fuel: 1 } },
    { line: 66, view: 'P', cam: TANK, fFuel: 0, cut: 1, level: 0.45, hum: 0, flow: 0, labels: [{ at: S.PP.pump, text: 'FUEL PUMP', sub: 'INSIDE THE TANK', dx: 140, dy: -140 }] },
    { line: 67, view: 'P', cam: PUMP, hum: 1, flow: 1, stamp: '2 S', readout: 'KEY TO ON: A 2-SECOND HUM' },
    { line: 68, view: 'P', cam: PUMP, hum: 0, flow: 0, readout: 'NO HUM: PUMP, FUSE OR RELAY' },
    { line: 69, view: 'P', cam: TANK, level: [0.45, 0.04], labels: [{ at: S.PP.float, text: 'FLOAT', sub: 'FOR THE GAUGE', dx: -320, dy: -150 }] },
    { line: 70, view: 'I', cam: IGN, level: 0.45, spark: 0, worn: 0, flow: 0 },
    { line: 71, view: 'I', cam: IGN, flow: 1, spark: 1, o: { lit: { primary: 1, secondary: 1 } }, stamp: '12 V → 30,000 V',
      labels: [{ at: S.IP.core, text: 'IGNITION COIL', dx: 160, dy: -100 }, { at: S.IP.gap, text: 'SPARK GAP', dx: 120, dy: -20 }] },
    { line: 72, view: 'I', cam: GAP, flow: 0, spark: 0, worn: [0, 1], readout: 'WORN PLUG: THE GAP GROWS TOO WIDE TO JUMP' },
    { line: 73, view: 'K', cam: KEYC, worn: 0, turn: 0, talk: 0, ins: [0, 1] },
    { line: 74, view: 'K', cam: KEY, turn: 60, talk: 1, o: { lit: { chip: 1, coil: 1 } },
      labels: [{ at: S.KP_.chip, text: 'TRANSPONDER CHIP', dx: 100, dy: 140 }, { at: S.KP_.coil, text: 'ANTENNA COIL', dx: -340, dy: -170 }] },
    { line: 75, view: 'K', cam: KEYC, talk: 1, o: { bad: 1 }, labels: [{ at: S.KP_.ecu, text: 'IMMOBILISER', sub: 'NO FUEL, NO SPARK', dx: -200, dy: -200 }] },
    { line: 76, view: 'D', cam: DASH, talk: 0, secLight: 1, o: { secFlash: 1 }, stamp: 'TRY THE SPARE' },
    // CH8 jump start
    { line: 77, ch: 8, view: 'J', cam: JMP, secLight: 0, step: 0, spark: 0, gas: 0, flow: 0 },
    { line: 78, view: 'J', cam: JFLAT, step: 1, stamp: '1', labels: [{ at: S.JP.flatPos, text: 'RED ON + (FLAT)', dx: 120, dy: -170 }] },
    { line: 79, view: 'J', cam: JGOOD, step: 2, stamp: '2', labels: [{ at: S.JP.goodPos, text: 'RED ON + (GOOD)', dx: -420, dy: -170 }] },
    { line: 80, view: 'J', cam: JGOOD, step: 3, stamp: '3', labels: [{ at: S.JP.goodNeg, text: 'BLACK ON − (GOOD)', dx: -200, dy: 170 }] },
    { line: 81, view: 'J', cam: JGND, step: 4, stamp: '4', labels: [{ at: S.JP.ground, text: 'BARE METAL', sub: 'ON THE ENGINE, AWAY FROM THE BATTERY', dx: 120, dy: 150 }] },
    { line: 82, view: 'J', cam: JMP, spark: 1, gas: 1, readout: 'BATTERIES VENT HYDROGEN · THE LAST CLAMP CAN SPARK',
      labels: [{ at: S.JP.gas, text: 'HYDROGEN', dx: 140, dy: -160 }] },
    { line: 83, view: 'J', cam: JMP, spark: 0, gas: 0, flow: 1 },
    { line: 84, view: 'J', cam: JMP, flow: 0, step: [4, 0], readout: 'OFF IN REVERSE ORDER: 4, 3, 2, 1' },
    { line: 85, view: 'O', cam: CAR, step: 0, spinV: 300, fAlt: 1, E: { alternator: 1 }, readout: 'DRIVE 30+ MIN, OR GET THE BATTERY TESTED' },
    // CH9 the checklist
    { line: 86, ch: 9, view: 'O', cam: CAR, spinV: 0, fAlt: 0 },
    { line: 87, view: 'B', cam: BATT, cut: 1, cells: 6, o: { lit: { pos: 1, neg: 1 } }, stamp: 'BATTERY' },
    { line: 88, view: 'S', cam: STR, cells: 0, pull: 1, o: { lit: { sol: 1, brush: 1 } }, stamp: 'STARTER' },
    { line: 89, view: 'O', cam: CAR, pull: 0, fFuel: 1, fSpark: 1, fKey: 1, stamp: 'FUEL · SPARK · KEY' },
    { line: 90, view: 'A', cam: ALT, ...ALLF, spinV: 600, field: 1, flow: 1, stamp: 'ALTERNATOR' },
    { line: 91, view: 'O', cam: CAR, spinV: 240, field: 0, flow: 0, cta: true }
  ];
  root.CH = CH; root.BEATS = BEATS; root.INTRO_END = 6;
})(typeof window !== 'undefined' ? window : globalThis);
