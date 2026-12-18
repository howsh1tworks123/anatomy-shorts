// Beats for the brake fluid Short (scripts/everyday-shorts/brake-fluid.md). Drawings in fluid.js: A the car with both
// brake circuits and the bleed order, C a caliper cut through with a thermometer, R the reservoir, B the bleed screw
// with spanner, tube and bottle, D the driver's view with the pedal.
(function (root) {
  const F = root.Fluid, P = (v, q) => F['K' + v].P(q);
  const LN = p => { const i = root.TIMING.findIndex(x => x.text.startsWith(p)); if (i < 0) throw new Error('no line ' + p); return i; };
  const at = (v, q, w) => ({ p: P(v, q), w });
  const AP = F.AP, CP = F.CP, RP = F.RP, BP = F.BP, DP = F.DP;
  // cameras
  const FULLA = { fit: 'A', pad: 0.03, o: { nums: 1 } }, FULLB = { fit: 'B', pad: 0.05, o: { tube: 1, spanner: 1 } }, FULLR = { fit: 'R', pad: 0.06 }, FULLD = { fit: 'D', pad: 0.03 };
  const FULLC = { fit: 'C', pad: 0.05, o: { therm: 1 } }, BORE = at('C', [95, 0, 120], 230);
  const RTOP = { fit: 'R', pad: 0.05, o: { capOff: 1, syringe: 1, tester: 1 } };
  const SCREW = at('B', [40, 0, 120], 330), HOOK = at('B', [150, 20, 170], 900), TOPB = at('B', [150, 20, 60], 700);
  const CH = ['BRAKE FLUID', 'WHY', 'THE JOB', 'FINISHING OFF'];
  const META = { tag: 'CARS  /  BRAKE FLUID', title: 'BRAKE FLUID', q: 'HOW DO YOU', big1: 'CHANGE', big2: 'BRAKE FLUID?', sub: '', titleBeats: 1 };
  // the bleed screw open, old fluid and air running down the tube: hook and last shot
  const HOOKS = { tube: 1, spanner: 1, turn: 1, arrow: 0, inTube: 1, open: 1, bubbles: 1, old: 1, bottle: 0.45, botOld: 1, press: 0, nums: 0, capOff: 0, syringe: 0, pour: 0, tester: 0, damp: 0 };
  const BEATS = [
    // CH0 hook
    Object.assign({ line: 0, ch: 0, view: 'B', cam: HOOK, o: { lit: { tube: 1 } } }, HOOKS),
    { line: LN('And why'), view: 'R', cam: FULLR, old: 1, level: 0.75, readout: 'DARK, TIRED FLUID',
      labels: [{ at: RP.fluid, text: 'OLD FLUID', sub: 'IT SHOULD BE CLEAR', dx: -330, dy: 170 }] },
    // CH1 why
    { line: LN('Brake fluid soaks'), ch: 1, view: 'R', cam: FULLR, damp: 1, old: 0.4, readout: 'IT ATTRACTS WATER: IT IS HYGROSCOPIC',
      labels: [{ at: RP.cap, text: 'WATER', sub: 'FROM DAMP AIR', dx: 70, dy: -230 }] },
    { line: LN('And water makes'), view: 'C', cam: FULLC, damp: 0, water: 1, therm: 1, temp: 20, p: 0, clamp: 1, readout: 'WATER IN THE FLUID BEHIND EVERY PISTON',
      labels: [{ at: CP.fluid, text: 'FLUID', sub: 'WITH WATER IN IT', dx: -360, dy: 260 }] },
    { line: LN('New fluid boils'), view: 'C', cam: FULLC, temp: 20, o: { marks: { dry: 1 } }, readout: 'DOT 4, NEW AND DRY: AT LEAST 230 C' },
    { line: LN('With a few'), view: 'C', cam: FULLC, o: { marks: { dry: 1, wet: 1 } }, readout: 'WITH ABOUT 3.7% WATER: ONLY 155 C' },
    { line: LN('Brake hard'), view: 'C', cam: FULLC, p: 1, heat: 1, temp: [20, 175], o: { marks: { wet: 1 }, lit: { therm: 1 } }, readout: 'THE DISC HEATS THE CALIPER, AND THE FLUID' },
    { line: LN('The water boils'), view: 'C', cam: BORE, p: 0, heat: 1, boil: 1, temp: 175, readout: 'STEAM IS A GAS: IT SQUASHES',
      labels: [{ at: [80, 0, 140], text: 'STEAM', sub: 'BUBBLES IN THE BORE', dx: -330, dy: -250 }] },
    { line: LN('The water boils'), word: 'pedal', view: 'D', cam: FULLD, press: 1, travel: 1, heat: 0, boil: 0, o: { lit: { pedal: 1 } }, readout: 'THE PEDAL PUSHES STEAM INSTEAD OF THE PADS',
      labels: [{ at: DP.pedal, text: 'TO THE FLOOR', dx: 80, dy: -200 }] },
    { line: LN("That's why"), view: 'R', cam: FULLR, press: 0, travel: 0, old: 0.6, water: 0, temp: 20, readout: 'EVERY 2 YEARS: CHECK YOUR SERVICE BOOK', stamp: '2 YEARS' },
    { line: LN('Change it sooner'), view: 'R', cam: FULLR, old: 1, o: { lit: { fluid: 1 } }, readout: 'NEW FLUID IS CLEAR TO PALE AMBER' },
    { line: LN('Change it sooner'), word: 'pedal', view: 'D', cam: FULLD, press: 0.8, travel: 0.7, o: { lit: { pedal: 1 } }, readout: 'SOFT, SPONGY, OR SINKING' },
    { line: LN('Change it sooner'), word: 'tester', view: 'R', cam: RTOP, press: 0, travel: 0, tester: 1, test: [0, 1], o: { lit: { tester: 1 } }, readout: 'A CHEAP PEN TESTER: 3% WATER OR MORE, CHANGE IT',
      labels: [{ at: RP.tester, text: 'TESTER', sub: 'DIP IT IN THE RESERVOIR', dx: 70, dy: -120 }] },
    // CH2 the job
    { line: LN('Use the type'), ch: 2, view: 'R', cam: FULLR, tester: 0, test: 0, old: 1, o: { lit: { cap: 1 } }, readout: 'THE RIGHT TYPE IS ON THE CAP',
      labels: [{ at: RP.cap, text: 'DOT 4', sub: 'GLYCOL BASED', dx: 70, dy: -230 }] },
    { line: LN('Never DOT'), view: 'R', cam: FULLR, o: { lit: { cap: 1 } }, readout: 'DOT 3, 4 AND 5.1 MIX. DOT 5 IS SILICONE: NEVER' },
    { line: LN('And wipe up'), view: 'R', cam: FULLR, spill: 1, readout: 'IT LIFTS PAINT: RINSE SPILLS WITH WATER AT ONCE',
      labels: [{ at: [0, -141, 80], text: 'SPILLS', sub: 'WATER, NOT A DRY RAG', dx: -360, dy: 180 }] },
    { line: LN('Suck most'), view: 'R', cam: RTOP, spill: 0, capOff: 1, syringe: 1, sFill: [0, 1], level: [0.75, 0.12], o: { lit: { syringe: 1 } }, readout: 'A SYRINGE OR TURKEY BASTER',
      labels: [{ at: RP.syringe, text: 'OLD FLUID OUT', dx: -420, dy: 40 }] },
    { line: LN('Suck most'), word: 'fill', view: 'R', cam: RTOP, syringe: 0, pour: 1, level: [0.12, 0.9], old: 0, o: { lit: { bottle: 1 } }, readout: 'FRESH FLUID FROM A SEALED BOTTLE' },
    { line: LN('Start at the wheel'), view: 'A', cam: FULLA, pour: 0, capOff: 0, nums: 1, mcRing: 0, o: { cur: 0, done: 0 }, readout: 'THE LONGEST PIPE FIRST' },
    { line: LN('Start at the wheel'), word: 'master', view: 'A', cam: FULLA, mcRing: 1, o: { cur: 0, done: 0 }, readout: 'MASTER CYLINDER: UNDER THE RESERVOIR' },
    { line: LN('Start at the wheel'), word: 'rear', view: 'A', cam: FULLA, mcRing: 0, o: { cur: 1, done: 0 }, readout: 'LEFT-HAND DRIVE: USUALLY REAR RIGHT FIRST' },
    { line: LN('Fit a ring spanner'), view: 'B', cam: SCREW, nums: 0, tube: 0, spanner: 1, turn: 0, open: 0, inTube: 0, bubbles: 0, bottle: 0.12, botOld: 0, old: 1, o: { lit: { spanner: 1 } }, readout: 'A RING SPANNER WON\u2019T ROUND THE HEX OFF',
      labels: [{ at: BP.screw, text: 'BLEED SCREW', sub: 'ON TOP OF THE CALIPER', dx: -380, dy: -260 }] },
    { line: LN('Fit a ring spanner'), word: 'clear', view: 'B', cam: FULLB, tube: 1, o: { lit: { tube: 1, bottle: 1 } }, readout: 'TUBE END UNDER A LITTLE FLUID: NO AIR CAN GET BACK',
      labels: [{ at: BP.bottle, text: 'CATCH BOTTLE', dx: -420, dy: 120 }] },
    { line: LN('Your helper'), view: 'D', cam: FULLD, press: 1, travel: 0.5, o: { lit: { pedal: 1 } }, readout: 'PRESS, AND HOLD IT THERE' },
    { line: LN('Open the screw'), view: 'B', cam: FULLB, press: 1, turn: 1, arrow: 1, open: 1, inTube: [0, 1], bubbles: 1, bottle: 0.3, botOld: 0.6, o: { arrowDir: 1, lit: { screw: 1 } }, readout: 'A QUARTER TURN: THE PEDAL GOES DOWN' },
    { line: LN('Close it'), view: 'B', cam: FULLB, turn: 0, arrow: 1, open: 0, o: { arrowDir: -1, lit: { screw: 1 } }, readout: 'SHUT FIRST, OR AIR IS SUCKED BACK IN' },
    { line: LN('Close it'), word: 'helper', view: 'D', cam: FULLD, arrow: 0, press: 0, travel: 0, readout: 'THEN THE PEDAL COMES UP' },
    { line: LN('Repeat until'), view: 'B', cam: FULLB, turn: 1, open: 1, old: [1, 0], bubbles: [1, 0], bottle: 0.6, botOld: 0.8, o: { lit: { tube: 1 } }, readout: 'PRESS, OPEN, CLOSE, RELEASE. AGAIN.',
      labels: [{ at: BP.tube, text: 'CLEAN, NO BUBBLES', dx: -460, dy: -200 }] },
    { line: LN('Keep topping up'), view: 'R', cam: FULLR, turn: 0, open: 0, old: 0, level: [0.7, 0.06], o: { lit: { marks: 1 } }, readout: 'CHECK IT EVERY FEW PUMPS' },
    { line: LN('If the level'), word: 'air', view: 'R', cam: FULLR, level: 0.06, o: { lit: { marks: 1 } }, readout: 'AIR IN THE PIPES: YOU START AGAIN' },
    { line: LN('Then do the rear'), view: 'A', cam: FULLA, level: 0.8, nums: 1, o: { cur: 2, done: 1 }, readout: 'WORKING CLOSER TO THE MASTER CYLINDER' },
    { line: LN('Then do the rear'), word: 'front', view: 'A', cam: FULLA, o: { cur: 3, done: 2 }, readout: 'WORKING CLOSER TO THE MASTER CYLINDER' },
    { line: LN('Then do the rear'), word: 'last', view: 'A', cam: FULLA, o: { cur: 4, done: 3 }, readout: 'THE SHORTEST PIPE LAST' },
    { line: LN('Some cars'), view: 'A', cam: FULLA, o: { cur: 0, done: 4 }, readout: 'SOME, OFTEN WITH ABS, NEED A SCAN TOOL TOO' },
    { line: LN("And don't"), view: 'B', cam: SCREW, nums: 0, tube: 0, spanner: 1, o: { lit: { screw: 1 } }, readout: 'SNUG ONLY: OFTEN 7 TO 10 NM' },
    // CH3 finishing off
    { line: LN('Fill it to MAX'), ch: 3, view: 'R', cam: FULLR, spanner: 0, level: 0.95, capOff: 0, old: 0, o: { lit: { marks: 1 } }, readout: 'TO THE MAX LINE, NO HIGHER' },
    { line: LN('Fill it to MAX'), word: 'pedal', view: 'D', cam: FULLD, press: 0.35, travel: 0.25, o: { lit: { pedal: 1 } }, readout: 'HIGH AND HARD BEFORE THE CAR MOVES' },
    { line: LN('Old fluid goes'), view: 'B', cam: FULLB, press: 0, travel: 0, tube: 1, spanner: 0, bottle: 0.85, botOld: 1, inTube: 0, o: { lit: { bottle: 1 } }, readout: 'IT HAS ALREADY TAKEN UP WATER' },
    // CTA: back to the opening shot so the Short loops
    Object.assign({ line: LN('Like and subscribe'), view: 'B', cam: HOOK, cta: 1, o: { lit: { tube: 1 } } }, HOOKS),
  ];
  root.BEATS = BEATS; root.META = META; root.CH = CH;
})(typeof window !== 'undefined' ? window : globalThis);
