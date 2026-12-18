// Beats for the brake discs Short (scripts/everyday-shorts/brake-discs.md). Same drawings as the brake pads Short
// (videos/brake-pads/pads.js): W the wheel corner, K the caliper cut in half, P a cut through the pads and disc, D the
// driver's view. The disc job adds the carrier coming off, the retaining screw, the disc off its studs, the hub, tools.
(function (root) {
  const B = root.Pads, P = (v, q) => B['K' + v].P(q);
  const LN = p => { const i = root.TIMING.findIndex(x => x.text.startsWith(p)); if (i < 0) throw new Error('no line ' + p); return i; };
  const up = q => [q[0], q[1], q[2] + B.LIFT];
  const at = (v, q, w) => ({ p: P(v, q), w });
  const W = B.WP, PP = B.PP, DP = B.DP, D = B.DISC, CA = 150 * Math.PI / 180, deg = Math.PI / 180;
  const fixT = ([x, r, t]) => [x, r * Math.cos(CA) - t * Math.sin(CA), r * Math.sin(CA) + t * Math.cos(CA)];
  const polar = (x, r, a) => [x, r * Math.cos(a * deg), r * Math.sin(a * deg)];
  // cameras
  const HOOK = at('W', up([60, -40, 130]), 720), BRAKE = at('W', up([10, -80, 40]), 560), CAL = at('W', up([0, -125, 80]), 330);
  const HUNG = at('W', up(W.calHung), 540), PADS = at('W', up([0, -120, 70]), 380), HAT = at('W', up([40, 10, 20]), 260), HUB = at('W', up([90, 0, 10]), 380);
  const OFF = at('W', up([120, -30, 40]), 600), CORNER = at('W', [60, -120, 40], 1200), CORNERUP = at('W', up([40, -200, -40]), 1350);
  const MICRO = at('W', up([10, -70, -110]), 400), WHEEL = at('W', [130, 0, 0], 760), WHEELUP = at('W', up([130, 0, 0]), 760);
  const FULLK = { fit: 'K', pad: 0.06, o: { clamp: 1, push: 0, turn: 0 } }, FULLP = { fit: 'P', pad: 0.08 }, FULLD = { fit: 'D', pad: 0.03 };
  const CH = ['BRAKE DISCS', 'THE SIGNS', 'THE JOB', 'FINISHING OFF'];
  const META = { tag: 'CARS  /  BRAKE DISCS', title: 'BRAKE DISCS', q: 'HOW DO YOU', big1: 'CHANGE', big2: 'BRAKE DISCS?', sub: '', titleBeats: 1 };
  // the car up with the wheel, caliper, pads and carrier off and the disc sliding off its studs: hook and last shot
  const HOOKS = { lift: 1, stand: 1, jack: 0, wheel: 0, cal: 1, bolts: 1, padsOut: 1, carOff: 1, cbolts: 1, ghost: 0, discOff: 0.45, screw: 1, driver: 0, mallet: 0, spray: 0, oil: 0, rust: 0, brush: 0,
    scored: 1, biglip: 1, heat: 0, cracks: 0 };
  const OLD = { hasScrew: 1 };
  const SCREW = polar(D.hatX, 40, 126), MALLET = polar((D.h + D.hatX) / 2, D.hat + 40, 126);
  const BEATS = [
    // CH0 hook
    Object.assign({ line: 0, ch: 0, view: 'W', cam: HOOK, spd: 0, o: Object.assign({ lit: { disc: 1 } }, OLD) }, HOOKS),
    { line: LN('First, know'), view: 'W', cam: CORNER, lift: 0, stand: 0, wheel: 1, cal: 0, bolts: 0, padsOut: 0, carOff: 0, cbolts: 0, discOff: 0, screw: 0, L: 4, o: OLD, readout: 'BEFORE YOU START: THE SIGNS' },
    // CH1 the signs
    { line: LN('If the steering'), ch: 1, view: 'D', cam: FULLD, shake: 1, press: 0.45, readout: 'UNEVEN THICKNESS: THE PADS GRAB, LET GO, GRAB',
      labels: [{ at: DP.wheel, text: 'JUDDER', sub: 'WHEN YOU BRAKE', dx: 40, dy: -260 }] },
    { line: LN('Deep grooves'), view: 'W', cam: BRAKE, shake: 0, press: 0, lift: 1, stand: 1, wheel: 0, scored: 1, o: Object.assign({ lit: { scores: 1 } }, OLD), readout: 'SCORED BY GRIT OR WORN-OUT PADS',
      labels: [{ at: up(polar(D.h, 118, -30)), text: 'GROOVES', sub: 'DEEP ENOUGH TO CATCH A NAIL', dx: 80, dy: 200 }] },
    { line: LN('Deep grooves'), word: 'cracks', view: 'W', cam: BRAKE, cracks: 1, o: Object.assign({ lit: { cracks: 1 } }, OLD), readout: 'CRACKS FROM HEAT: NEVER SAFE',
      labels: [{ at: up(polar(D.h, 128, 189)), text: 'CRACKS', sub: 'FROM THE EDGE IN', dx: -300, dy: 220 }] },
    { line: LN('Deep grooves'), word: 'blue', view: 'W', cam: BRAKE, heat: 1, o: Object.assign({ lit: { heat: 1 } }, OLD), readout: 'BLUE MEANS THE DISC HAS BEEN OVERHEATED',
      labels: [{ at: up(polar(D.h, 120, 137)), text: 'HEAT MARKS', sub: 'BLUE PATCHES', dx: -300, dy: -260 }] },
    { line: LN('So does a big lip'), view: 'P', cam: FULLP, L: 4, dwear: 1.8, shake: 0, o: { lit: { lip: 1 } }, readout: 'THE PADS WEAR THE FACE; THE EDGE STAYS PROUD',
      labels: [{ at: PP.lip, text: 'LIP', sub: 'THE OLD EDGE OF THE DISC', dx: 60, dy: -300 }] },
    { line: LN('The real test'), view: 'W', cam: BRAKE, o: OLD, readout: 'THE PADS GRIND THE DISC THINNER EVERY STOP' },
    { line: LN('Every disc has'), view: 'W', cam: HAT, o: Object.assign({ lit: { min: 1 } }, OLD), readout: 'ON THE HAT OR THE EDGE',
      labels: [{ at: up([D.hatX, 45, 50]), text: 'MIN TH 24', sub: 'MINIMUM THICKNESS, MM', dx: 60, dy: -300 }] },
    { line: LN('Measure it'), view: 'W', cam: MICRO, micro: 1, o: Object.assign({ microText: '25.0 MM', lit: { micro: 1 } }, OLD), readout: 'CHECK SEVERAL POINTS ROUND THE DISC',
      labels: [{ at: up([-40, 205 * Math.cos(-118 * deg), 205 * Math.sin(-118 * deg)]), text: 'MICROMETER', sub: 'ACROSS BOTH FACES', dx: -300, dy: -110 }] },
    { line: LN('Below the minimum'), view: 'W', cam: MICRO, micro: 1, o: Object.assign({ microText: '23.4 MM', microA: -100, lit: { micro: 1 } }, OLD), readout: 'UNDER 24 MM HERE: NEW DISCS' },
    { line: LN('And always fit'), view: 'W', cam: CORNERUP, micro: 0, o: Object.assign({ lit: { disc: 1, pads: 1 } }, OLD), readout: 'NEW PADS WITH NEW DISCS, LEFT AND RIGHT TOGETHER' },
    // CH2 the job
    { line: LN('Loosen the wheel nuts'), ch: 2, view: 'W', cam: CORNER, lift: 0, stand: 0, wheel: 1, o: Object.assign({ lit: { nuts: 1 } }, OLD), readout: 'LOOSEN THEM WHILE THE TYRE HOLDS THE WHEEL STILL',
      labels: [{ at: W.nuts, text: 'WHEEL NUTS', sub: 'HALF A TURN EACH', dx: 60, dy: -330 }] },
    { line: LN('Loosen the wheel nuts'), word: 'jack', view: 'W', cam: CORNERUP, jack: 1, lift: 1, o: Object.assign({ lit: { jack: 1 } }, OLD), readout: 'JACK UNDER THE JACKING POINT ON THE SILL',
      labels: [{ at: up(W.jackpt), text: 'JACKING POINT', sub: 'SEE YOUR MANUAL', dx: 60, dy: 160 }] },
    { line: LN('Loosen the wheel nuts'), word: 'axle', lblD: 0.05, view: 'W', cam: CORNERUP, stand: 1, o: Object.assign({ lit: { stand: 1 } }, OLD), readout: 'THE STAND TAKES THE WEIGHT',
      labels: [{ at: up(W.stand), text: 'AXLE STAND', sub: 'UNDER A STRONG POINT', dx: 80, dy: 120 }] },
    { line: LN('Never work under'), view: 'W', cam: CORNERUP, jack: 0, o: Object.assign({ lit: { stand: 1 } }, OLD), readout: 'A JACK CAN SLIP OR LEAK DOWN' },
    { line: LN('Take the wheel off'), view: 'W', cam: WHEELUP, wheel: 0, o: OLD, readout: 'NUTS OFF, WHEEL OFF' },
    { line: LN('Take the wheel off'), word: 'slider', view: 'W', cam: CAL, bolts: 1, o: Object.assign({ lit: { bolts: 1 } }, OLD), readout: 'TWO SMALL BOLTS HOLD THE CALIPER ON ITS PINS',
      labels: [{ at: up(W.bolts), text: 'SLIDER BOLTS', dx: -120, dy: -300 }] },
    { line: LN('Take the wheel off'), word: 'hang', view: 'W', cam: HUNG, cal: 1, o: Object.assign({ lit: { hook: 1, hose: 1 } }, OLD), readout: 'THE HOSE MUST NEVER TAKE THE WEIGHT',
      labels: [{ at: up(W.hookAt), text: 'WIRE HOOK', dx: 80, dy: -260 }] },
    { line: LN('Slide the old pads'), view: 'W', cam: PADS, padsOut: 1, o: Object.assign({ lit: { pads: 1 } }, OLD), readout: 'THE OLD PADS COME OUT OF THE CARRIER' },
    { line: LN('Now undo the two'), view: 'W', cam: BRAKE, ghost: 1, cbolts: 1, o: Object.assign({ lit: { cbolts: 1 } }, OLD), readout: 'BEHIND THE DISC, INTO THE KNUCKLE: VERY TIGHT',
      labels: [{ at: up(fixT([-70, 85, 70])), text: 'CARRIER BOLTS', sub: 'BIG, AND BEHIND THE HUB', dx: -260, dy: -300 }] },
    { line: LN('Now undo the two'), word: 'carrier', view: 'W', cam: OFF, ghost: 0, carOff: 1, o: Object.assign({ lit: { carrier: 1 } }, OLD), readout: 'NOW NOTHING HOLDS THE DISC BUT RUST AND ONE SCREW' },
    { line: LN('If a small screw'), view: 'W', cam: HAT, o: Object.assign({ lit: { screw: 1 } }, OLD), readout: 'IT JUST HOLDS THE DISC IN PLACE; THE WHEEL CLAMPS IT',
      labels: [{ at: up(SCREW), text: 'RETAINING SCREW', dx: -320, dy: -260 }] },
    { line: LN('It\'s often seized'), view: 'W', cam: HAT, driver: 1, screw: [0, 1], o: Object.assign({ lit: { driver: 1 } }, OLD), readout: 'A HAMMER BLOW TURNS IT AND PUSHES THE BIT IN',
      labels: [{ at: up([D.hatX + 120, SCREW[1], SCREW[2]]), text: 'IMPACT DRIVER', dx: 80, dy: -280 }] },
    { line: LN('Rusted on?'), view: 'W', cam: OFF, driver: 0, mallet: 1, o: Object.assign({ lit: { mallet: 1 } }, OLD), readout: 'RUST WELDS THE HAT TO THE HUB' },
    { line: LN('Tap the hat'), view: 'W', cam: OFF, mallet: 1, discOff: [0, 0.3], o: Object.assign({ lit: { mallet: 1 } }, OLD), readout: 'BETWEEN THE STUDS, NEVER ON THE BRAKING FACE',
      labels: [{ at: up(MALLET), text: 'MALLET', sub: 'ON THE HAT', dx: -320, dy: -280 }] },
    { line: LN('Tap the hat'), word: 'never', view: 'W', cam: OFF, mallet: 0, discOff: 1, o: OLD, readout: 'THE OLD DISC SLIDES OFF THE STUDS' },
    { line: LN('Clean the hub'), view: 'W', cam: HUB, rust: 1, brush: 1, clean: [0, 0.7], o: Object.assign({ lit: { brush: 1 } }, OLD), readout: 'BACK TO BARE, CLEAN METAL',
      labels: [{ at: up([D.hatX, 0, 60]), text: 'HUB FACE', sub: 'THE DISC SITS FLAT ON THIS', dx: -300, dy: -300 }] },
    { line: LN('Rust left here'), view: 'W', cam: HUB, brush: 0, clean: 1, o: { hub: 1, lit: { hub: 1 } }, readout: 'A HAIR OF RUST TILTS THE DISC: IT WEARS UNEVENLY AGAIN' },
    { line: LN('New discs are coated'), view: 'W', cam: OFF, rust: 0, scored: 0, biglip: 0, heat: 0, cracks: 0, discOff: 0.4, oil: 1, o: { lit: { disc: 0 } }, readout: 'A THIN OIL FILM KEEPS THEM FROM RUSTING IN THE BOX' },
    { line: LN('Spray it off'), view: 'W', cam: OFF, spray: 1, oil: [1, 0], o: { lit: { spray: 1 } }, readout: 'OIL ON THE FACE WOULD SOAK INTO THE NEW PADS',
      labels: [{ at: up([D.h + 260, 0, 200]), text: 'BRAKE CLEANER', dx: 60, dy: -220 }] },
    { line: LN('Fit the new disc'), view: 'W', cam: OFF, spray: 0, oil: 0, discOff: 0, o: { hasScrew: 1, lit: { disc: 1 } }, readout: 'FLAT ON THE CLEAN HUB' },
    { line: LN('Fit the new disc'), word: 'screw', view: 'W', cam: HAT, screw: 0, o: { hasScrew: 1, lit: { screw: 1 } }, readout: 'SCREW BACK IN, SNUG' },
    { line: LN('Carrier back on'), view: 'W', cam: OFF, carOff: 0, o: { hasScrew: 1, lit: { carrier: 1 } }, readout: 'OVER THE NEW DISC' },
    { line: LN('Carrier back on'), word: 'tighten', view: 'W', cam: BRAKE, ghost: 1, cbolts: 0, o: { hasScrew: 1, lit: { cbolts: 1 } }, readout: 'TORQUE WRENCH, AND THREAD LOCK IF THE MANUAL SAYS',
      labels: [{ at: up(fixT([-70, 85, 70])), text: 'CARRIER BOLTS', sub: 'TO THE MANUAL\'S TORQUE', dx: -260, dy: -300 }] },
    { line: LN('They take far'), view: 'W', cam: BRAKE, ghost: 1, o: { hasScrew: 1, lit: { cbolts: 1 } }, readout: 'OFTEN 80-200 NM HERE, AGAINST ABOUT 30 ON THE SLIDERS' },
    { line: LN('Push the piston'), view: 'K', cam: FULLK, ghost: 0, clamp: 1, push: [0, 1], turn: 1, o: { lit: { piston: 1 }, Lcal: 11 }, readout: 'ROOM FOR THE THICK NEW PADS',
      labels: [{ at: B.KPt.piston, text: 'PISTON', sub: 'BACK INTO ITS BORE', dx: -300, dy: -320 }] },
    { line: LN('Push the piston'), word: 'fit', view: 'W', cam: PADS, clamp: 0, turn: 0, L: 11, padsIn: [0, 1], o: { hasScrew: 1, newPads: 1, Lcal: 11, lit: { pads: 1 } }, readout: 'NEW PADS, NEW CLIPS' },
    { line: LN('Push the piston'), word: 'refit', view: 'W', cam: BRAKE, padsIn: 1, padsOut: 1, cal: 0, bolts: 0, o: { hasScrew: 1, newPads: 1, Lcal: 11, lit: { caliper: 1 } }, readout: 'SLIDER BOLTS TO THEIR OWN, LOWER TORQUE' },
    // CH3 finishing off
    { line: LN('Do the other side'), ch: 3, view: 'W', cam: CORNERUP, o: { hasScrew: 1, newPads: 1, Lcal: 11 }, readout: 'BOTH SIDES OF THE AXLE, SO THE CAR BRAKES STRAIGHT' },
    { line: LN('Wheels back on'), view: 'W', cam: WHEELUP, wheel: 1, o: { hasScrew: 1, newPads: 1, Lcal: 11 }, readout: 'SNUG THEM UP, THEN LOWER THE CAR' },
    { line: LN('Wheels back on'), word: 'tighten', view: 'W', cam: WHEEL, lift: 0, stand: 0, star: [0, 6], o: { hasScrew: 1, newPads: 1, Lcal: 11 }, readout: 'ACROSS, NOT AROUND: IT PULLS THE WHEEL ON FLAT',
      labels: [{ at: W.nuts, text: 'STAR PATTERN', sub: 'TO THE MANUAL\'S TORQUE', dx: 160, dy: -460 }] },
    { line: LN('Pump the pedal'), view: 'D', cam: FULLD, star: -1, pump: 1, readout: 'THE PISTON MOVES OUT TO MEET THE NEW PADS',
      labels: [{ at: DP.pedal, text: 'PUMP', sub: 'UNTIL IT\'S FIRM', dx: -320, dy: -260 }] },
    { line: LN('Then bed in'), view: 'P', cam: FULLP, pump: 0, L: 11, dwear: 0, bed: 1, readout: 'FOLLOW THE MAKER\'S BEDDING STEPS',
      labels: [{ at: [13.5, 0, 116], text: 'TRANSFER LAYER', sub: 'AN EVEN FILM OF PAD ON THE DISC', dx: 60, dy: -320 }] },
    Object.assign({ line: LN('Like and subscribe'), view: 'W', cam: HOOK, bed: 0, star: -1, cta: 1, L: 4, o: Object.assign({ lit: { disc: 1 } }, OLD) }, HOOKS),
  ];
  root.BEATS = BEATS; root.CH = CH; root.META = META;
})(typeof window !== 'undefined' ? window : globalThis);
