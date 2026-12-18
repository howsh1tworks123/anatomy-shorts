// Beats for the brake pads Short: one beat per narration line of scripts/everyday-shorts/brake-pads.md, some on a word.
// Views (pads.js): W the wheel corner, K the caliper cut in half with a clamp, P a cut through the pads and disc,
// R the fluid reservoir, D the driver's view. Lines are found by their opening words in audio/timing.json.
(function (root) {
  const B = root.Pads, P = (v, q) => B['K' + v].P(q);
  const LN = p => { const i = root.TIMING.findIndex(x => x.text.startsWith(p)); if (i < 0) throw new Error('no line ' + p); return i; };
  const up = q => [q[0], q[1], q[2] + B.LIFT];                // W points with the car up on its stand
  const at = (v, q, w) => ({ p: P(v, q), w });
  const W = B.WP, KP = B.KPt, PP = B.PP, RP = B.RP, DP = B.DP;
  // cameras
  const HOOK = at('W', up([0, -60, 150]), 700), BRAKE = at('W', up([10, -80, 40]), 560), CAL = at('W', up([0, -125, 80]), 330);
  const HUNG = at('W', up(B.WP.calHung), 540), PADS = at('W', up([0, -120, 70]), 380), HAT = at('W', up([40, 30, 40]), 240);
  const CORNER = at('W', [60, -120, 40], 1200), CORNERUP = at('W', up([40, -200, -40]), 1350), WHEEL = at('W', [130, 0, 0], 760), WHEELUP = at('W', up([130, 0, 0]), 760);
  const FULLK = { fit: 'K', pad: 0.06, o: { clamp: 1, push: 0, turn: 0 } }, FULLP = { fit: 'P', pad: 0.08 }, TAB = at('P', [-14, 0, 132], 110), FULLR = { fit: 'R', pad: 0.06 }, FULLD = { fit: 'D', pad: 0.03 };
  const DWHEEL = at('D', [0, 40, 60], 760), DPEDAL = FULLD;
  const CH = ['BRAKE PADS', 'THE SIGNS', 'THE JOB', 'FINISHING OFF'];
  const META = { tag: 'CARS  /  BRAKE PADS', title: 'BRAKE PADS', q: 'HOW DO YOU', big1: 'CHANGE', big2: 'BRAKE PADS?', sub: '', titleBeats: 1 };
  // the car up on its stand with the wheel off and new pads fitted: the hook and the loop's last shot
  const UPOFF = { lift: 1, stand: 1, jack: 0, wheel: 0, cal: 0, bolts: 0, padsOut: 1, padsIn: 1, L: 11 };
  const NEWPADS = { newPads: 1, Lcal: 11 };
  const BEATS = [
    // CH0 hook: the question from frame 0, over the brake with the wheel off
    Object.assign({ line: 0, ch: 0, view: 'W', cam: HOOK, spd: 0, o: Object.assign({ lit: { pads: 1 } }, NEWPADS) }, UPOFF),
    { line: LN('First, know'), view: 'W', cam: CORNER, lift: 0, stand: 0, wheel: 1, padsOut: 0, padsIn: 0, L: 2.5, o: { Lcal: 2.5 }, readout: 'BEFORE YOU START: THE WARNING SIGNS' },
    // CH1 the signs
    { line: LN('A high squeal'), ch: 1, view: 'P', cam: FULLP, L: 2.5, squeal: 1, o: { lit: { tab: 1 } }, readout: 'THE TAB TOUCHES THE DISC AT ABOUT 2-3 MM',
      labels: [{ at: PP.tab, text: 'WEAR TAB', sub: 'SPRING STEEL ON THE PAD', dx: 60, dy: -300 }] },
    { line: LN('Grinding'), view: 'P', cam: FULLP, L: 0, squeal: 0, sparks: 1, score: 1, o: { lit: { pads: 1 } }, readout: 'NO LINING LEFT: STEEL ON THE DISC',
      labels: [{ at: PP.plate, text: 'BACKING PLATE', sub: 'BARE STEEL, CUTTING THE DISC', dx: -60, dy: -300 }] },
    { line: LN('If the pedal'), view: 'D', cam: FULLD, sparks: 0, score: 0, L: 2.5, shake: 1, press: 0.45, readout: 'UNEVEN DISCS SHAKE THE PEDAL AND THE WHEEL',
      labels: [{ at: DP.wheel, text: 'JUDDER', sub: 'WHEN YOU BRAKE', dx: 40, dy: -260 }] },
    { line: LN('If the car pulls'), view: 'D', cam: FULLD, shake: 0, press: 0.45, steer: 16, pullArrow: 1, readout: 'THE CAR PULLS TOWARD THE GRABBING SIDE',
      labels: [{ at: DP.wheel, text: 'PULLS', sub: 'ONE SIDE BRAKES HARDER', dx: 40, dy: -260 }] },
    { line: LN('If the car pulls'), word: 'caliper', view: 'W', cam: CORNER, steer: 0, pullArrow: 0, press: 0, wheel: 1, o: { lit: { caliper: 1 } }, readout: 'A SEIZED PISTON OR SLIDER',
      labels: [{ at: W.caliper, text: 'STICKING CALIPER', sub: 'BEHIND THE WHEEL', dx: -200, dy: -330 }] },
    { line: LN('A soft, spongy'), view: 'D', cam: FULLD, press: 1, travel: 1, readout: 'AIR IN THE LINES, A LEAK, OR LOW FLUID',
      labels: [{ at: DP.pedal, text: 'SPONGY PEDAL', sub: 'SINKS TOWARD THE FLOOR', dx: -360, dy: -200 }] },
    { line: LN('A soft, spongy'), word: 'light', lblD: 0.05, view: 'D', cam: FULLD, press: 0.3, travel: 0, light: 1, readout: 'NOT A PAD JOB',
      labels: [{ at: DP.light, text: 'WARNING LIGHT', sub: 'BRAKE SYSTEM FAULT', dx: 60, dy: -260 }] },
    { line: LN('Get it checked'), view: 'D', cam: FULLD, press: 0, light: 1, readout: 'GET IT CHECKED BEFORE YOU DRIVE ON' },
    { line: LN('Look through the wheel'), view: 'W', cam: WHEEL, light: 0, wheel: 1, o: { lit: { pads: 1, caliper: 1 } }, readout: 'THE OUTER PAD SHOWS BETWEEN THE SPOKES',
      labels: [{ at: W.pads, text: 'PAD', sub: 'CHECK THE LINING', dx: -300, dy: -320 }] },
    { line: LN('New pads have'), view: 'P', cam: FULLP, L: 11, dim: 1, o: { lit: { lining: 1 }, dimText: '10-12 MM' }, readout: 'NEW PADS: ABOUT 10-12 MM OF LINING',
      labels: [{ at: PP.lining, text: 'LINING', sub: 'THE PART THAT WEARS', dx: 60, dy: -320 }] },
    { line: LN('Under three'), view: 'P', cam: FULLP, L: [11, 3], dim: 1, o: { lit: { lining: 1 }, dimText: '3 MM' }, readout: 'UNDER 3 MM: CHANGE THEM' },
    // CH2 the job
    { line: LN('Loosen the wheel nuts'), ch: 2, view: 'W', cam: CORNER, dim: 0, L: 2.5, wheel: 1, o: { lit: { nuts: 1 } }, readout: 'LOOSEN THEM WHILE THE TYRE HOLDS THE WHEEL STILL',
      labels: [{ at: W.nuts, text: 'WHEEL NUTS', sub: 'HALF A TURN EACH', dx: 60, dy: -330 }] },
    { line: LN('Loosen the wheel nuts'), word: 'jack', view: 'W', cam: CORNERUP, jack: 1, lift: 1, o: { lit: { jack: 1 } }, readout: 'JACK UNDER THE JACKING POINT ON THE SILL',
      labels: [{ at: up(W.jackpt), text: 'JACKING POINT', sub: 'SEE YOUR MANUAL', dx: 60, dy: 160 }] },
    { line: LN('Loosen the wheel nuts'), word: 'axle', lblD: 0.05, view: 'W', cam: CORNERUP, jack: 1, lift: 1, stand: 1, o: { lit: { stand: 1 } }, readout: 'THE STAND TAKES THE WEIGHT',
      labels: [{ at: up(W.stand), text: 'AXLE STAND', sub: 'UNDER A STRONG POINT', dx: 80, dy: 120 }] },
    { line: LN('Never work under'), view: 'W', cam: CORNERUP, jack: 0, lift: 1, stand: 1, o: { lit: { stand: 1 } }, readout: 'A JACK CAN SLIP OR LEAK DOWN' },
    { line: LN('Take off the wheel'), view: 'W', cam: WHEELUP, wheel: 0, readout: 'NUTS OFF, WHEEL OFF' },
    { line: LN('Take off the wheel'), word: 'caliper', view: 'W', cam: BRAKE, wheel: 0, o: { lit: { caliper: 1 } }, readout: 'A FLOATING CALIPER: ONE PISTON, INBOARD',
      labels: [{ at: up(W.caliper), text: 'CALIPER', dx: -260, dy: -300 }, { at: up(W.disc), text: 'DISC', dx: 80, dy: 180 }] },
    { line: LN('Undo the two slider'), view: 'W', cam: CAL, bolts: [0, 1], o: { lit: { bolts: 1 } }, readout: 'TWO BOLTS HOLD THE CALIPER ON ITS PINS',
      labels: [{ at: up(W.bolts), text: 'SLIDER BOLTS', sub: 'ONE AT EACH END', dx: -120, dy: -300 }] },
    { line: LN('Undo the two slider'), word: 'lift', view: 'W', cam: HUNG, bolts: 1, cal: 1, o: { lit: { caliper: 1, hook: 1 } }, readout: 'HANG IT ON A WIRE FROM THE SPRING',
      labels: [{ at: up(W.hookAt), text: 'WIRE HOOK', dx: 80, dy: -260 }] },
    { line: LN('Never let it hang'), view: 'W', cam: HUNG, cal: 1, o: { lit: { hose: 1 } }, readout: 'THE HOSE IS NOT MADE TO CARRY WEIGHT',
      labels: [{ at: up(W.hoseAt), text: 'BRAKE HOSE', sub: 'NEVER LET IT TAKE THE WEIGHT', dx: -340, dy: -260 }] },
    { line: LN('Slide the old pads'), view: 'W', cam: PADS, cal: 1, padsOut: [0, 1], o: { lit: { pads: 1 } }, readout: 'THE OLD PADS LIFT OUT OF THE CARRIER',
      labels: [{ at: up(W.carrier), text: 'CARRIER', sub: 'STAYS BOLTED ON', dx: 60, dy: 160 }] },
    { line: LN('Slide the old pads'), word: 'clips', lblD: 0.05, view: 'W', cam: PADS, padsOut: 1, o: { lit: { clips: 1 } }, readout: 'NEW CLIPS COME WITH THE PADS',
      labels: [{ at: up(W.clips), text: 'CLIPS', sub: 'THE PADS SLIDE ON THESE', dx: 80, dy: -260 }] },
    { line: LN('Push the piston'), view: 'K', cam: FULLK, clamp: 1, push: [0, 1], turn: 1, o: { lit: { piston: 1 }, Lcal: 11 }, readout: 'AN OLD PAD SPREADS THE CLAMP\'S PUSH',
      labels: [{ at: KP.piston, text: 'PISTON', sub: 'BACK INTO ITS BORE', dx: -300, dy: -320 }, { at: KP.clamp, text: 'CLAMP', dx: 60, dy: -200 }] },
    { line: LN('Watch the fluid'), view: 'R', cam: FULLR, clamp: 0, turn: 0, push: 1, level: 0.4, o: { lit: { marks: 1 } }, readout: 'UNDER THE BONNET, ON THE MASTER CYLINDER',
      labels: [{ at: RP.cap, text: 'RESERVOIR', sub: 'BRAKE FLUID', dx: -360, dy: -300 }] },
    { line: LN('The level rises'), view: 'R', cam: FULLR, level: [0.4, 0.86], flowBack: 1, o: { lit: { fluid: 1 } }, readout: 'DON\'T LET IT OVERFLOW: BRAKE FLUID EATS PAINT',
      labels: [{ at: RP.max, text: 'MAX', sub: 'TAKE SOME OUT IF IT GETS THERE', dx: 80, dy: -330 }] },
    { line: LN('Put a thin smear'), view: 'P', cam: FULLP, flowBack: 0, L: 11, grease: 1, readout: 'COPPER-FREE BRAKE GREASE, A THIN LAYER',
      labels: [{ at: [-DISC_H() - 17, 0, 118], text: 'GREASE', sub: 'BACK OF THE PLATE, CLIPS, PINS', dx: -340, dy: -330 }] },
    { line: LN('Never on the friction'), view: 'P', cam: FULLP, grease: 1, never: 1, o: { lit: { lining: 1 } }, readout: 'GREASE ON THE LINING KILLS THE GRIP',
      labels: [{ at: PP.lining, text: 'NOT HERE', sub: 'THE FRICTION SIDE', dx: 60, dy: -320 }] },
    { line: LN('New pads in'), view: 'W', cam: PADS, grease: 0, never: 0, L: 11, padsOut: 1, padsIn: [0, 1], cal: 1, o: Object.assign({ lit: { pads: 1 } }, NEWPADS), readout: 'NEW PADS IN, CLIPS AND ALL' },
    { line: LN('New pads in'), word: 'caliper', view: 'W', cam: BRAKE, padsIn: 1, cal: 0, bolts: 1, o: Object.assign({ lit: { caliper: 1 } }, NEWPADS), readout: 'THE CALIPER GOES BACK OVER THE NEW PADS' },
    { line: LN('New pads in'), word: 'tighten', view: 'W', cam: CAL, cal: 0, bolts: 0, o: Object.assign({ lit: { bolts: 1 } }, NEWPADS), readout: 'TORQUE WRENCH: THE MANUAL\'S FIGURE',
      labels: [{ at: up(W.bolts), text: 'SLIDER BOLTS', sub: 'OFTEN 25-35 NM', dx: -120, dy: -300 }] },
    // CH3 finishing off
    { line: LN('While it\'s apart'), ch: 3, view: 'W', cam: BRAKE, o: Object.assign({ lit: { disc: 1 } }, NEWPADS), readout: 'LOOK AT BOTH FACES OF THE DISC',
      labels: [{ at: up(W.disc), text: 'DISC', sub: 'SMOOTH AND EVEN?', dx: 80, dy: 160 }] },
    { line: LN('A big lip'), view: 'P', cam: FULLP, L: 11, dwear: 1.6, gauge: 1, o: { lit: { lip: 1 } }, readout: 'THE PADS WEAR THE FACE; THE EDGE STAYS PROUD',
      labels: [{ at: PP.lip, text: 'LIP', sub: 'THE OLD EDGE OF THE DISC', dx: 60, dy: -300 }] },
    { line: LN('A big lip'), word: 'minimum', view: 'W', cam: HAT, dwear: 0, gauge: 0, o: Object.assign({ lit: { min: 1 } }, NEWPADS), readout: 'MEASURE IT: BELOW THIS, NEW DISCS',
      labels: [{ at: up([B.DISC.hatX, 45, 50]), text: 'MIN TH 24', sub: 'STAMPED ON THE DISC', dx: 60, dy: -300 }] },
    { line: LN('Always do both'), view: 'W', cam: CORNERUP, o: Object.assign({ lit: { pads: 1, disc: 1 } }, NEWPADS), readout: 'LEFT AND RIGHT TOGETHER, SO THE CAR BRAKES STRAIGHT' },
    { line: LN('Wheel back on'), view: 'W', cam: WHEELUP, wheel: 1, o: NEWPADS, readout: 'SNUG THEM UP, THEN LOWER THE CAR' },
    { line: LN('Wheel back on'), word: 'tighten', view: 'W', cam: WHEEL, wheel: 1, lift: 0, stand: 0, star: [0, 6], o: NEWPADS, readout: 'ACROSS, NOT AROUND: IT PULLS THE WHEEL ON FLAT',
      labels: [{ at: W.nuts, text: 'STAR PATTERN', sub: 'TO THE MANUAL\'S TORQUE', dx: 160, dy: -460 }] },
    { line: LN('Before you drive'), view: 'D', cam: DPEDAL, star: -1, pump: 1, readout: 'THE PISTONS MOVE OUT TO MEET THE NEW PADS',
      labels: [{ at: DP.pedal, text: 'PUMP', sub: 'UNTIL IT\'S FIRM', dx: -320, dy: -260 }] },
    { line: LN('The first press'), view: 'D', cam: DPEDAL, pump: 0, press: 1, travel: 1, o: { lit: { pedal: 1 } }, readout: 'SO NEVER DRIVE OFF WITHOUT PUMPING IT' },
    { line: LN('Then bed the pads'), view: 'P', cam: FULLP, press: 0, travel: 0, L: 11, bed: 1, o: { lit: {} }, readout: 'FOLLOW THE PAD MAKER\'S BEDDING STEPS',
      labels: [{ at: [13.5, 0, 116], text: 'TRANSFER LAYER', sub: 'AN EVEN FILM OF PAD ON THE DISC', dx: 60, dy: -320 }] },
    // the hook's shot again for the loop
    Object.assign({ line: LN('Like and subscribe'), view: 'W', cam: HOOK, bed: 0, star: -1, cta: 1, o: Object.assign({ lit: { pads: 1 } }, NEWPADS) }, UPOFF),
  ];
  function DISC_H() { return B.DISC.h; }
  root.BEATS = BEATS; root.CH = CH; root.META = META;
})(typeof window !== 'undefined' ? window : globalThis);
