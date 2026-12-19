// Beats for "AC, fridge, heat pump: one machine" (16:9): one beat per narration line (scripts/cold-machines.md), some on a word.
// Views (cold.js): L the loop on a board, U outdoor unit, A indoor air handler, F fridge cut in half, H the house,
// T thermostat and breaker panel. cam: {p:[x,y], w} a projected centre and frame width. State keys ease to their
// targets; [from, to] eases over the line. spinV is degrees per second (fans and the blower wheel). In CH0 (the intro,
// cropped to a Short) the key part of each shot stays inside the middle third of the frame.
(function (root) {
  const C = root.Cold;
  const K = { L: C.KL, U: C.KU, A: C.KA, F: C.KF, H: C.KH, T: C.KT };
  const at = (v, p, w) => ({ p: K[v].P(p), w });
  const pr = (p, w) => ({ p, w });
  // cameras
  const LALL = pr([0, -90], 2150), LEVAP = pr([-540, -60], 1000), LCOMP = pr([200, -330], 900), LCOND = pr([560, -280], 1000), LVALVE = pr([-80, 120], 800), LLOW = pr([-280, 60], 1500);
  const LE0 = pr([-566, -40], 1500), LE1 = pr([-566, -40], 1250), LC0 = pr([196, -300], 2200), LC1 = pr([0, -120], 2150), LC6 = pr([-60, 120], 1500);
  const UALL = pr([111, -640], 2900), UCOMP = pr([50, -480], 1100), UCAP = pr([540, -780], 620), UFAN = pr([108, -980], 1500), UVALVE = pr([200, -740], 760), UCOIL = pr([250, -700], 2000);
  const U0 = pr([111, -820], 4500);
  const AUP = pr([180, -1000], 2400), AFILT = pr([200, -260], 1700), ACOIL = pr([140, -1030], 1500), APAN = pr([320, -760], 1400), ATRAP = pr([500, -620], 900), A0 = pr([140, -980], 2100);
  const FUP = pr([-60, -1450], 2000), FEVAP = pr([-250, -1600], 1000), FMACH = pr([-160, -420], 1100), FFRESH = pr([-50, -1050], 2600), FDAMP = pr([-250, -1330], 900), F0 = pr([-60, -1300], 2700);
  const HALL = pr([550, -2000], 5600), HOUT = pr([2500, -900], 2700), HIN = pr([1050, -2100], 3600), H0 = pr([1250, -1900], 6200);
  const TALL = pr([400, -180], 1300), TSTAT = pr([75, -84], 520), TPANEL = pr([560, -260], 1050);
  const CH = ['WARM AIR?', 'ONE LOOP', 'AC BLOWING WARM', 'FROZEN AND LEAKING', 'THE FRIDGE', 'THE HEAT PUMP', 'CALL A PRO?', 'THE CHECKLIST'];
  const RESET = { frost: 0, ofrost: 0, efrost: 0, eice: 0, dirt: 0, ice: 0, steam: 0, bulge: 0, clog: 0, leak: 0, water: 0.2, defrost: 0, trip: 0, snow: 0, heat: 0, boil: 0, damper: 0.7, ghost: 1 };
  const L = C.LP, U = C.UP, A = C.AP, F = C.FP, H = C.HP, T = C.TP;
  const BEATS = [
    // CH0 hook: a warm AC, a warm fridge, an iced heat pump, then the one loop behind all three
    { line: 0, ch: 0, view: 'U', cam: U0, ...RESET, run: 1, spinV: 900, air: 1, flow: 1 },
    { line: 1, view: 'F', cam: F0, spinV: 300, air: 0.35, run: 1 },
    { line: 1, word: 'heat', view: 'U', cam: U0, spinV: 0, run: 0, air: 0, frost: 1, ice: 1, heat: 1 },
    { line: 2, view: 'H', cam: H0, ...RESET, air: 1, spinV: 500, flow: 1 },
    { line: 3, view: 'L', cam: LC0, flow: 0.6, air: 0.6, spinV: 400, o: { lit: { comp: 1 } } },
    { line: 4, view: 'L', cam: LC1, flow: 1, air: 1, boil: 1 },
    { line: 5, view: 'A', cam: A0, spinV: 200, air: 0.3, ice: 1, frost: 1, boil: 0 },
    { line: 6, view: 'L', cam: LC6, ...RESET, flow: 1, air: 1, spinV: 400 },
    // CH1 the loop
    { line: 7, ch: 1, view: 'L', cam: LE0, flow: 0, air: 0, spinV: 0 },
    { line: 8, view: 'L', cam: LE0, air: 1, spinV: 400 },
    { line: 9, view: 'L', cam: LE1, boil: 1, flow: 0.5 },
    { line: 10, view: 'L', cam: LE1, boil: 1, labels: [{ at: [-620, -125, 260], text: 'BOILING', sub: 'SOAKS UP HEAT', dx: -120, dy: -200 }] },
    { line: 11, view: 'L', cam: LEVAP, stamp: '−50 °C', readout: 'R-410A BOILS AT ABOUT −51 °C' },
    { line: 12, view: 'L', cam: LEVAP, flow: 1, o: { lit: { evap: 1 } }, labels: [{ at: [-760, -125, 330], text: 'EVAPORATOR', sub: 'THE COLD COIL', dx: 130, dy: -200 }] },
    { line: 13, view: 'L', cam: LCOMP, boil: 0, o: { lit: { comp: 1, discharge: 1 } }, labels: [{ at: [330, 150, 230], text: 'COMPRESSOR', sub: 'SQUEEZING MAKES IT HOT', dx: -470, dy: 120 }] },
    { line: 14, view: 'L', cam: LCOND, o: { lit: { cond: 1 } }, labels: [{ at: [480, -125, 300], text: 'CONDENSER', sub: 'GIVES ITS HEAT AWAY', dx: -480, dy: -120 }] },
    { line: 15, view: 'L', cam: LVALVE, o: { lit: { valve: 1 } }, labels: [{ at: [-200, -330, 104], text: 'EXPANSION VALVE', sub: 'A TINY OPENING', dx: 90, dy: -230 }] },
    { line: 16, view: 'L', cam: LLOW, boil: 1, o: { lit: { after: 1 } } },
    { line: 17, view: 'L', cam: LALL, boil: 0, o: { lit: { evap: 1 } } },
    { line: 17, word: 'compressor', view: 'L', cam: LALL, o: { lit: { comp: 1 } } },
    { line: 17, word: 'condenser', view: 'L', cam: LALL, o: { lit: { cond: 1 } } },
    { line: 17, word: 'expansion', view: 'L', cam: LALL, o: { lit: { valve: 1 } } },
    { line: 18, view: 'L', cam: LALL, labels: [{ at: [-620, -420, 0], text: 'COLD SIDE', sub: 'HEAT GOES IN', dx: -160, dy: 60 }, { at: [620, -430, 0], text: 'HOT SIDE', sub: 'HEAT COMES OUT', dx: -100, dy: 80 }] },
    { line: 19, view: 'H', cam: HIN, spinV: 500, o: { lit: { handler: 1 } }, labels: [{ at: [2300, 1800, 1300], text: 'COLD COIL', sub: 'IN THE AIR HANDLER', dx: -480, dy: -150 }] },
    { line: 20, view: 'H', cam: HOUT, o: { lit: { out: 1 } }, labels: [{ at: [2300, -1100, 600], text: 'HOT COIL', sub: 'THE BOX OUTSIDE', dx: -480, dy: -200 }] },
    // CH2 AC blowing warm air
    { line: 21, ch: 2, view: 'H', cam: HALL, popup: 1 },
    { line: 22, view: 'T', cam: TSTAT, o: { lit: { screen: 1 }, mode: 'COOL', set: 72, now: 78 } },
    { line: 22, word: 'breakers', view: 'T', cam: TPANEL, trip: [1, 0], o: { lit: { ac: 1 } }, labels: [{ at: [630, -100, 230], text: 'AC BREAKER', sub: 'ON?', dx: 150, dy: -60 }] },
    { line: 23, view: 'A', cam: AFILT, spinV: 600, air: 1, o: { lit: { filter: 1 } } },
    { line: 24, view: 'A', cam: AFILT, dirt: 1, air: 0.35, labels: [{ at: [150, 10, 72], text: 'CLOGGED FILTER', sub: 'CHOKES THE AIRFLOW', dx: 120, dy: -330 }] },
    { line: 25, view: 'U', cam: UALL, dirt: 0, air: 1, run: 1, spinV: 900, flow: 1 },
    { line: 26, view: 'U', cam: UFAN, o: { lit: { fan: 1 } } },
    { line: 26, word: 'compressor', view: 'U', cam: UCOMP, o: { lit: { comp: 1 } } },
    { line: 27, view: 'U', cam: UFAN, spinV: 0, air: 0 },
    { line: 27, word: 'run', view: 'U', cam: UCAP, o: { lit: { cap: 1 } }, labels: [{ at: [716, 4, 640], text: 'RUN CAPACITOR', sub: 'STARTS THE MOTORS', dx: -560, dy: 60 }] },
    { line: 28, view: 'U', cam: UCAP, o: { lit: { cap: 1, contactor: 1 } } },
    { line: 29, view: 'U', cam: UCAP, bulge: 1, labels: [{ at: [716, 30, 730], text: 'BULGED TOP', sub: 'A BAD SIGN', dx: -520, dy: -90 }] },
    { line: 30, view: 'U', cam: UCAP, readout: 'STORES A CHARGE, EVEN WITH THE POWER OFF', stamp: 'PRO JOB' },
    { line: 31, view: 'L', cam: LALL, bulge: 0, flow: 0.25, air: 0.5, spinV: 400 },
    { line: 32, view: 'L', cam: LLOW, o: { lit: { suction: 1 } }, labels: [{ at: [-300, 330, 80], text: 'LOW = A LEAK', sub: 'IT NEVER GETS USED UP', dx: 60, dy: -260 }] },
    // CH3 frozen coil and water on the floor
    { line: 33, ch: 3, view: 'A', cam: ACOIL, ...RESET, flow: 0.6, air: 0.5, spinV: 400, ice: [0, 1] },
    { line: 34, view: 'A', cam: ACOIL, air: 0.2, readout: 'TOO LITTLE HEAT REACHES THE COIL' },
    { line: 35, view: 'A', cam: AFILT, dirt: 1, labels: [{ at: [150, 10, 72], text: 'DIRTY FILTER', sub: 'OR A BLOCKED RETURN', dx: 120, dy: -330 }] },
    { line: 36, view: 'A', cam: ACOIL, frost: 1, readout: 'COIL BELOW 0 °C: WATER FREEZES ON THE FINS' },
    { line: 37, view: 'L', cam: LEVAP, dirt: 0, flow: 0.25, efrost: 1, eice: 0.6, o: { lit: { evap: 1 } } },
    { line: 38, efrost: 0, eice: 0, view: 'T', cam: TSTAT, ice: 1, frost: 1, o: { lit: { screen: 1 }, mode: 'OFF', set: 72, now: 79 } },
    { line: 38, word: 'fan', view: 'A', cam: ACOIL, spinV: 600, air: 1, flow: 0, ice: [1, 0], frost: [1, 0], o: { lit: { wheel: 1 } } },
    { line: 39, view: 'A', cam: APAN, ice: 0, frost: 0, leak: 1, water: 1 },
    { line: 40, view: 'A', cam: APAN, leak: 0, water: 0.5, readout: 'SEVERAL LITRES ON A HUMID DAY' },
    { line: 41, view: 'A', cam: APAN, o: { lit: { pan: 1 } }, labels: [{ at: [60, 40, 812], text: 'DRAIN PAN', dx: -60, dy: -260 }] },
    { line: 41, word: 'drain', view: 'A', cam: APAN, o: { lit: { drain: 1 } }, labels: [{ at: [640, 100, 600], text: 'DRAIN LINE', dx: 80, dy: -220 }] },
    { line: 42, view: 'A', cam: ATRAP, clog: 1, labels: [{ at: [700, 100, 392], text: 'ALGAE', sub: 'CLOGS THE TRAP', dx: 90, dy: 60 }] },
    { line: 42, word: 'pan', view: 'A', cam: APAN, leak: 1, water: 1 },
    { line: 43, view: 'A', cam: ATRAP, clog: [1, 0], leak: 0, water: 0.3, o: { lit: { drain: 1 } } },
    // CH4 the fridge
    { line: 44, ch: 4, view: 'F', cam: FFRESH, ...RESET, flow: 1, spinV: 700, air: 1, run: 1 },
    { line: 45, view: 'F', cam: FUP, o: { lit: { panel: 1 } } },
    { line: 45, word: 'evaporator', view: 'F', cam: FEVAP, o: { lit: { evap: 1 } }, labels: [{ at: [390, 575, 1420], text: 'EVAPORATOR', sub: 'BEHIND THE PANEL', dx: 140, dy: 120 }] },
    { line: 46, view: 'F', cam: FUP, o: { lit: { fan: 1 } } },
    { line: 46, word: 'vent', view: 'F', cam: FDAMP, o: { lit: { damper: 1 } }, labels: [{ at: [400, 600, 1120], text: 'VENT', sub: 'INTO THE FRIDGE', dx: 140, dy: 80 }] },
    { line: 47, view: 'F', cam: FMACH, o: { lit: { comp: 1 } }, labels: [{ at: [560, 400, 240], text: 'COMPRESSOR', dx: 120, dy: -230 }] },
    { line: 47, word: 'condenser', view: 'F', cam: FMACH, o: { lit: { cond: 1 } }, labels: [{ at: [400, 600, 230], text: 'CONDENSER', dx: -380, dy: -230 }] },
    { line: 48, view: 'F', cam: FMACH, readout: 'THE HEAT FROM INSIDE COMES OUT HERE' },
    { line: 49, view: 'F', cam: FMACH, o: { lit: { cond: 1 } } },
    { line: 50, view: 'F', cam: FMACH, dirt: 1, labels: [{ at: [400, 600, 200], text: 'DUST + PET HAIR', sub: 'HEAT CAN’T GET OUT', dx: -440, dy: -260 }] },
    { line: 51, view: 'F', cam: FMACH, dirt: [1, 0] },
    { line: 52, view: 'F', cam: FFRESH, dirt: 0, air: 0.25 },
    { line: 53, view: 'F', cam: FEVAP, o: { lit: { fan: 1 } } },
    { line: 54, view: 'F', cam: FEVAP, spinV: 0, labels: [{ at: [500, 600, 1630], text: 'FAN QUIET?', sub: 'IT MAY HAVE FAILED', dx: 140, dy: 60 }] },
    { line: 55, view: 'F', cam: FEVAP, spinV: 700, frost: 1 },
    { line: 56, view: 'F', cam: FEVAP, defrost: 1, frost: [1, 0.15], o: { lit: { heater: 1 } }, labels: [{ at: [390, 590, 1282], text: 'DEFROST HEATER', sub: '1–2 TIMES A DAY', dx: 150, dy: 100 }] },
    { line: 57, view: 'F', cam: FEVAP, defrost: 0, frost: 1, air: 0.15 },
    { line: 58, view: 'F', cam: FDAMP, frost: 0, air: 1, damper: 1, o: { lit: { damper: 1 } }, labels: [{ at: [400, 600, 1120], text: 'DAMPER', sub: 'STUCK OPEN', dx: 140, dy: 80 }] },
    // CH5 the heat pump
    { line: 59, ch: 5, view: 'U', cam: UALL, ...RESET, run: 1, spinV: 900, air: 1, flow: 1 },
    { line: 60, view: 'U', cam: UVALVE, heat: [0, 1], o: { lit: { valve: 1 } }, labels: [{ at: [440, 276, 610], text: 'REVERSING VALVE', sub: 'SWAPS THE FLOW', dx: 120, dy: -230 }] },
    { line: 61, view: 'L', cam: LALL, heat: 1, spinV: 400, o: { lit: { cond: 1 } }, labels: [{ at: [480, -125, 300], text: 'NOW THE COLD SIDE', sub: 'PULLS HEAT FROM OUTSIDE', dx: -560, dy: -150 }] },
    { line: 62, view: 'L', cam: LALL, o: { lit: { evap: 1 } }, labels: [{ at: [-760, -125, 330], text: 'NOW THE HOT SIDE', sub: 'WARMS THE HOUSE', dx: 100, dy: -170 }] },
    { line: 63, view: 'H', cam: HALL, snow: 1, spinV: 500 },
    { line: 64, view: 'H', cam: HALL, stamp: '1 IN, 3 OUT', readout: 'ABOUT 3 UNITS OF HEAT PER UNIT OF ELECTRICITY' },
    { line: 65, view: 'U', cam: UCOIL, spinV: 900, frost: [0, 1] },
    { line: 66, view: 'U', cam: UVALVE, heat: [1, 0], o: { lit: { valve: 1 } }, readout: 'DEFROST: EVERY 30–90 MINUTES OF RUNNING' },
    { line: 67, view: 'U', cam: UALL, spinV: 0, air: 0, steam: 1, frost: [1, 0] },
    { line: 68, view: 'U', cam: UALL, steam: 0.6, stamp: 'NORMAL' },
    { line: 69, view: 'U', cam: UALL, steam: 0, heat: 1, frost: 1, ice: [0, 1] },
    { line: 70, view: 'U', cam: UCOIL, o: { lit: { coil: 1 } } },
    { line: 70, word: 'reversing', view: 'U', cam: UVALVE, o: { lit: { valve: 1 } } },
    { line: 70, word: 'fan', view: 'U', cam: UFAN, o: { lit: { fan: 1 } } },
    { line: 70, word: 'low', view: 'U', cam: UALL, o: { lit: { lineset: 1 } } },
    { line: 71, view: 'H', cam: HOUT, frost: 1, snow: 1, stamp: 'NEVER CHIP IT' },
    // CH6 what is yours, what is a pro's
    { line: 72, ch: 6, view: 'H', cam: HALL, ...RESET, air: 1, flow: 1, spinV: 500 },
    { line: 73, view: 'A', cam: AFILT, o: { lit: { filter: 1 } } },
    { line: 73, word: 'clean', view: 'F', cam: FMACH, o: { lit: { cond: 1 } } },
    { line: 73, word: 'drain', view: 'A', cam: APAN, o: { lit: { drain: 1 } } },
    { line: 73, word: 'checking', view: 'T', cam: TALL, o: { lit: { ac: 1, screen: 1 }, mode: 'COOL', set: 72, now: 74 } },
    { line: 74, view: 'L', cam: LALL, spinV: 400, o: { lit: { suction: 1, liquid: 1, after: 1, discharge: 1 } }, stamp: 'SEALED' },
    { line: 75, view: 'L', cam: LALL, readout: 'REFRIGERANT WORK: A CERTIFIED TECHNICIAN' },
    { line: 76, view: 'T', cam: TPANEL, o: { lit: { main: 1 } }, labels: [{ at: [550, -100, 370], text: 'POWER OFF FIRST', dx: 150, dy: -40 }] },
    // CH7 the checklist
    { line: 77, ch: 7, view: 'L', cam: LALL, flow: 1, air: 1 },
    { line: 78, view: 'A', cam: AFILT, dirt: 1, air: 0.4, spinV: 600, o: { lit: { filter: 1 } }, stamp: 'FILTER' },
    { line: 79, view: 'U', cam: UCAP, dirt: 0, spinV: 0, air: 0, bulge: 1, o: { lit: { cap: 1 } }, stamp: 'CAPACITOR' },
    { line: 80, view: 'A', cam: ACOIL, bulge: 0, ice: 1, frost: 1, air: 0.3, spinV: 300, stamp: 'AIR OR REFRIGERANT' },
    { line: 81, view: 'A', cam: ATRAP, ice: 0, frost: 0, clog: 1, o: { lit: { drain: 1 } }, stamp: 'DRAIN' },
    { line: 82, view: 'F', cam: FMACH, clog: 0, dirt: 1, run: 1, spinV: 700, o: { lit: { cond: 1 } }, stamp: 'COILS' },
    { line: 82, word: 'listen', view: 'F', cam: FEVAP, dirt: 0, o: { lit: { fan: 1 } }, stamp: 'FAN' },
    { line: 83, view: 'U', cam: UALL, heat: 1, frost: 1, spinV: 900, air: 1, stamp: 'FROST: FINE' },
    { line: 83, word: 'block', view: 'U', cam: UALL, ice: 1, spinV: 0, air: 0, stamp: 'ICE: NOT' },
    { line: 84, view: 'H', cam: HALL, ...RESET, air: 1, flow: 1, spinV: 500, cta: 1 },
  ];
  root.BEATS = BEATS; root.CH = CH; root.INTRO_END = 10;
})(typeof window !== 'undefined' ? window : globalThis);
