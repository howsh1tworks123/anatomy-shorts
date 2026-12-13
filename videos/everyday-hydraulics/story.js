// Beats for the everyday hydraulics video (16:9): one beat per narration line (scripts/everyday-hydraulics.md), some on a word.
// Views: everyday.js T dashpot, S soft-close seat, O office chair, D door closer, K shock absorber, G garbage truck,
// R barber chair, L lift; press.js E (thin and fat cylinder) and A (the shop press); brakes.js C (car x-ray) and B (caliper).
// cam: {p:[x,y], w} a projected centre and frame width. State keys follow their targets smoothly; [from, to] eases over the line.
// pack: 1 runs the packer blade's cycle; pump: 1 works the barber's pedal; bumps: 1 drives the shock over bumps.
(function (root) {
  const TF = { p: [190, 0], w: 620 }, IDEA = { p: [135, -160], w: 820 };
  const SF = { p: [80, -90], w: 2300 }, SH = { p: [0, 0], w: 150 };
  const OF = { p: [-20, -640], w: 3500 }, OT = { p: [0, -520], w: 1300 }, OV = { p: [0, -650], w: 340 };
  const DF = { p: [30, 20], w: 440 }, DL = { p: [-115, 30], w: 170 };
  const KF = { p: [0, -240], w: 1350 }, KP = { p: [0, -270], w: 420 };
  const GF = { p: [3500, -2400], w: 11800 }, GT = { p: [800, -2450], w: 7400 };
  const RF = { p: [90, -720], w: 3500 }, RP = { p: [20, -150], w: 760 };
  const LF = { p: [300, -4000], w: 25000 }, LP = { p: [2600, -1000], w: 8000 }, LC = { p: [900, 3500], w: 17000 }, LW = { p: [0, -1100], w: 40000 };
  const PF = { p: [290, -1208], w: 4800 }, CARF = { p: [-420, -560], w: 3600 }, CAL = { p: [12, -98], w: 720 };
  const CH = ['EVERYDAY HYDRAULICS', 'THE TRICK', 'SOFT-CLOSE SEAT', 'OFFICE CHAIR', 'DOOR CLOSER', 'THE CAR', 'GARBAGE TRUCK', 'BARBER CHAIR', 'THE LIFT', 'SAME TRICK'];
  const BEATS = [
    { line: 0, ch: 0, view: 'L', cam: LF, car: [0, 0.5], lid: 1, h: 0.5, door: 0, bh: 0, push: 0 },
    { line: 1, view: 'G', cam: GF, pack: 1, pump: 1, fill: 0.55, car: 0 },
    { line: 2, view: 'S', cam: SF, lid: [1, 0], readout: 'ONE DAY, EVERY OIL-FILLED MACHINE CUT IN HALF' },
    { line: 3, ch: 1, view: 'E', cam: IDEA, push: 0, pressE: 0, forces: 0, p: 0 },
    { line: 4, view: 'E', cam: IDEA, push: [0, 0.5], p: 1, pressE: 1, o: { lit: { small: 1 } }, readout: 'OIL BARELY SQUEEZES' },
    { line: 5, view: 'E', cam: IDEA, push: [0.5, 1], forces: 1, o: { lit: { big: 1 } }, stamp: 'IDEA 1', readout: 'FORCE = PRESSURE x AREA',
      labels: [{ at: [260, 0, 260], text: 'MORE AREA', sub: 'MORE FORCE', dx: -360, dy: -200 }] },
    { line: 6, view: 'T', cam: TF, tpush: [0, 1], tspeed: 1, pressE: 0, forces: 0, stamp: 'IDEA 2', o: { lit: { piston: 1 }, jet: 1, force: 1 }, readout: 'A DASHPOT: OIL THROUGH A SMALL HOLE',
      labels: [{ at: [150, 0, 0], text: 'SMALL HOLE', sub: 'PUSH FASTER, IT PUSHES BACK HARDER', dx: -60, dy: -230 }] },
    { line: 7, view: 'T', cam: TF, tpush: [1, 0.2], tspeed: 0.3, o: { jet: 1 }, readout: 'MULTIPLY A FORCE, OR SLOW THINGS DOWN' },
    { line: 8, ch: 2, view: 'S', cam: SF, lid: 1, tpush: 0, tspeed: 0, stamp: '07:00' },
    { line: 9, view: 'S', cam: SF, lid: [1, 0], rampD: 4, o: { lit: { lid: 1 } }, readout: 'SOFT-CLOSE SEAT, CUT DOWN THE MIDDLE',
      labels: [{ at: [0, 0, 0], text: 'HINGE', sub: 'A DAMPER HIDES IN HERE', dx: 80, dy: -260 }] },
    { line: 10, view: 'S', cam: SH, lid: 1, o: { lit: { oil: 1 } }, readout: 'ROTARY DAMPER, CUT ACROSS THE HINGE',
      labels: [{ at: [0, 0, 12], text: 'SILICONE OIL', sub: 'THICK AS HONEY', dx: 90, dy: -200 }] },
    { line: 11, view: 'S', cam: SH, lid: [1, 0], rampD: 4.5, o: { lit: { vane: 1 } },
      labels: [{ at: [10, 0, -10], text: 'VANE', sub: 'TURNS WITH THE SEAT', dx: 120, dy: 160 }] },
    { line: 12, view: 'S', cam: SF, lid: [1, 0], rampD: 3.5, o: { lit: { lid: 1 } }, readout: 'FAST OR SLOW, IT LANDS GENTLY' },
    { line: 13, view: 'S', cam: SH, lid: [1, 0], rampD: 5.5, cold: 1, o: { lit: { oil: 1 } }, readout: 'COLD OIL IS THICKER: SLOWER CLOSE' },
    { line: 14, ch: 3, view: 'O', cam: OF, cold: 0, h: 0.4, stamp: '09:00' },
    { line: 15, view: 'O', cam: OF, h: 0.4, stamp: 'NOT HYDRAULIC', readout: 'OFFICE CHAIR, GAS LIFT CUT IN HALF' },
    { line: 16, view: 'O', cam: OT, h: 0.4, o: { lit: {} }, readout: 'COMPRESSED NITROGEN',
      labels: [{ at: [0, 0, 600], text: 'NITROGEN', sub: 'SQUEEZED GAS, NOT OIL', dx: 160, dy: -120 }] },
    { line: 17, view: 'O', cam: OV, valve: 1, o: { lit: { valve: 1, lever: 1 } }, readout: 'LEVER PRESSES THE VALVE PIN',
      labels: [{ at: [0, 0, 720], text: 'VALVE', sub: 'JOINS BOTH SIDES OF THE PISTON', dx: 90, dy: -160 }] },
    { line: 18, view: 'O', cam: OT, valve: 1, h: [0.4, 0.9], o: { lit: { piston: 1 } }, readout: 'UP WITH NO WEIGHT, DOWN WITH YOURS' },
    { line: 18, word: 'sit', view: 'O', cam: OT, valve: 1, h: [0.9, 0.3], rampD: 2, o: { lit: { piston: 1 } } },
    { line: 19, view: 'O', cam: OV, valve: 0, h: 0.3, o: { lit: { valve: 1 } }, readout: 'VALVE SHUT: THE GAS CAN\'T MOVE, THE SEAT STAYS' },
    { line: 20, view: 'O', cam: OF, valve: 0, o: { lit: { seat: 1 } }, readout: 'A SINKING CHAIR = A WORN SEAL' },
    { line: 21, ch: 4, view: 'D', cam: DF, door: 0, popup: 2 },
    { line: 22, view: 'D', cam: DF, door: 0, o: { lit: { piston: 1 } }, readout: 'DOOR CLOSER, SEEN FROM ABOVE, TOP HALF CUT AWAY' },
    { line: 23, view: 'D', cam: DF, door: [0, 0.6], o: { lit: { pinion: 1, rack: 1 } },
      labels: [{ at: [0, 0, 0], text: 'PINION', sub: 'ON THE ARM SHAFT', dx: 40, dy: -260 }, { at: [-60, -14, 0], text: 'RACK', sub: 'TEETH ON THE PISTON', dx: -300, dy: 200 }] },
    { line: 24, view: 'D', cam: DF, door: [0.6, 1], o: { lit: { spring: 1 } },
      labels: [{ at: [110, 0, 0], text: 'SPRING', sub: 'SQUEEZED AS THE DOOR OPENS', dx: -100, dy: -260 }] },
    { line: 25, view: 'D', cam: DF, door: [1, 0.3], rampD: 5, o: { lit: { sweep: 1 } },
      labels: [{ at: [-132, -40, 0], text: 'SWEEP VALVE', sub: 'SETS THE SWING SPEED', dx: -40, dy: 220 }] },
    { line: 26, view: 'D', cam: DF, door: [0.3, 0.12], o: { lit: { sweep: 1 } }, readout: 'TURN THE SCREW: FASTER OR SLOWER' },
    { line: 27, view: 'D', cam: DL, door: [0.12, 0.02], o: { lit: { latch: 1 } }, readout: 'LAST ~10°: PISTON COVERS THE SWEEP PORT',
      labels: [{ at: [-141, -40, 0], text: 'LATCH VALVE', sub: 'THE LAST FEW DEGREES', dx: -40, dy: 200 }] },
    { line: 28, view: 'D', cam: DF, door: [0.02, 0], o: { lit: { latch: 1 } }, readout: 'CLICK' },
    { line: 29, view: 'D', cam: DF, door: [0, 1], rampD: 1.2, o: { lit: { backcheck: 1 } },
      labels: [{ at: [108, -40, 0], text: 'BACKCHECK', sub: 'BRAKES A FLUNG-OPEN DOOR', dx: -140, dy: 200 }] },
    { line: 30, ch: 5, view: 'C', cam: CARF, door: 0, press: 0, p: 0, clamp: 0, spd: 1 },
    { line: 31, view: 'C', cam: CARF, press: 0.7, p: 1, clamp: 1, spd: [1, 0.4], o: { flow: 1, lit: { c1: 1, c2: 1 } } },
    { line: 32, view: 'B', cam: CAL, p: 1, clamp: 1, spd: 0.4, o: { lit: { piston: 1 } }, readout: 'FULL CUTAWAY IN OUR CAR BRAKES VIDEO' },
    { line: 33, view: 'K', cam: KF, p: 0, clamp: 0, bumps: 1, o: { lit: { spring: 1 } }, readout: 'SHOCK ABSORBER AND SPRING, CUT IN HALF' },
    { line: 34, view: 'K', cam: KF, bumps: 1, o: { lit: { spring: 1 } },
      labels: [{ at: [62, 0, 330], text: 'SPRING', sub: 'HOLDS THE CAR UP', dx: 120, dy: -200 }] },
    { line: 35, view: 'K', cam: KF, bumps: 1, o: { lit: { piston: 1 } },
      labels: [{ at: [0, 0, 220], text: 'PISTON', sub: 'TINY VALVES, STACKS OF THIN SHIMS', dx: 140, dy: 160 }] },
    { line: 36, view: 'K', cam: KP, bumps: 1, kheat: [0, 0.6], o: { lit: { piston: 1 }, spring: 0 }, readout: 'BOUNCE IN, HEAT OUT (SPRING HIDDEN)' },
    { line: 37, view: 'K', cam: KF, bumps: 1, kheat: 1, readout: 'WARM AFTER A ROUGH ROAD' },
    { line: 38, ch: 6, view: 'G', cam: GF, bumps: 0, kheat: 0, pack: 0, tip: 0, fill: 0.55, ej: 0 },
    { line: 39, view: 'G', cam: GF, pump: 1, o: { lit: { pump: 1 } },
      labels: [{ at: [6350, -100, 800], text: 'PUMP', sub: 'DRIVEN BY THE ENGINE', dx: -200, dy: -330 }] },
    { line: 40, view: 'G', cam: GT, pump: 1, tip: [0, 1], o: { lit: { tipper: 1 } } },
    { line: 40, word: 'then', view: 'G', cam: GT, pump: 1, tip: 0, pack: 1, o: { lit: { sweep: 1, slide: 1 } },
      labels: [{ at: [1300, 0, 3400], text: 'SLIDE + SWEEP', sub: 'TWO PAIRS OF CYLINDERS', dx: 80, dy: -40 }] },
    { line: 41, view: 'G', cam: GT, pump: 1, pack: 1, fill: [0.55, 0.85], o: { lit: { blade: 1 } } },
    { line: 42, view: 'G', cam: GT, pump: 1, pack: 0, o: { lit: { blade: 1 } }, stamp: 'STOP', readout: 'PRESSURE LIMIT: THE BLADE STOPS' },
    { line: 43, view: 'G', cam: GF, pump: 1, fill: 0.85, ej: [0, 1], o: { lit: { tailgate: 1, ejector: 1 } }, readout: 'AT THE TIP: TAILGATE UP, EJECTOR PANEL BACK' },
    { line: 44, ch: 7, view: 'R', cam: RF, pump: 0, ej: 0, bh: 0, stamp: '18:00' },
    { line: 45, view: 'R', cam: RF, bpump: 1, bh: [0, 0.7], o: { lit: { pedal: 1 } }, readout: 'BARBER CHAIR BASE, CUT IN HALF' },
    { line: 46, view: 'R', cam: RP, bpump: 1, bh: [0.7, 0.9], o: { lit: { pump: 1, balls: 1 } },
      labels: [{ at: [92, 0, 200], text: 'PUMP', sub: 'A LITTLE OIL EACH STROKE', dx: 120, dy: -200 }] },
    { line: 47, view: 'R', cam: RF, bpump: 0, release: 1, bh: [0.9, 0], o: { lit: { release: 1 } }, readout: 'RELEASE VALVE OPEN: YOUR WEIGHT LOWERS IT' },
    { line: 48, ch: 8, view: 'L', cam: LF, release: 0, car: 0 },
    { line: 49, view: 'L', cam: LF, car: 0, readout: 'NO CABLES, NO COUNTERWEIGHT' },
    { line: 50, view: 'L', cam: LC, car: 0, o: { lit: { plunger: 1 } },
      labels: [{ at: [0, 0, -3000], text: 'PLUNGER', sub: 'IN A CYLINDER SUNK IN THE GROUND', dx: 220, dy: -100 }] },
    { line: 51, view: 'L', cam: LP, car: [0, 0.3], rampD: 5, o: { lit: { pump: 1, motor: 1 } },
      labels: [{ at: [3000, 0, 200], text: 'PUMP', sub: 'IN THE OIL TANK', dx: 160, dy: -120 }] },
    { line: 51, word: 'car', view: 'L', cam: LW, car: [0.3, 1], rampD: 3.5, o: { lit: { car: 1 } } },
    { line: 52, view: 'L', cam: LW, car: [1, 0], rampD: 6, o: { lit: { valve: 1 }, weight: 1 }, readout: 'DOWN: NO PUMP, JUST GRAVITY AND A VALVE' },
    { line: 53, view: 'L', cam: LF, car: 0, stamp: '~18 M', readout: 'UP TO 5 OR 6 FLOORS' },
    { line: 54, ch: 9, view: 'S', cam: SF, lid: [1, 0] },
    { line: 55, view: 'A', cam: PF, ram: 0.74, p: 0.85, pump: 1, readout: 'THE 20-TON SHOP PRESS: OUR LAST VIDEO' },
    { line: 56, view: 'L', cam: LF, car: [0, 0.5], cta: 1 },
  ];
  const api = { BEATS, CH };
  if (typeof module !== 'undefined') module.exports = api; else { root.BEATS = BEATS; root.CH = CH; }
})(this);
