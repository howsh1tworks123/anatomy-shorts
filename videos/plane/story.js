// Beats for the long Boeing 737-800 video: one beat per narration line (scripts/plane.md), 16:9.
// Views (videos/plane-brakes/plane.js): A plane from low, B wheel and brake, C wing slice, D plane from high, E engine half-section.
// cam: {fit:1} the whole plane, or {p:[x,y], w} a projected centre and frame width. Values given as [from, to] ease over the
// spoken line; the keys in CARRY (render.js) carry on until a beat changes them. roll and fan are target speeds (runway, fan).
(function (root) {
  // view A
  const FIT = { p: [15500, -7600], w: 40000 }, SIDE = { p: [15500, -8600], w: 40000 }, LAND = { p: [16500, -7000], w: 38000 }, ENG = { p: [13200, -2600], w: 11000 };
  const CABIN = { p: [14000, -6400], w: 21000 }, TAIL = { p: [29500, -12600], w: 25000 }, APU = { p: [30000, -10200], w: 13000 };
  const GEAR = { p: [15000, -2700], w: 15000 }, CLIMB = { p: [16500, -7600], w: 42000 };
  // view D, E, C, B
  const HIGH = { p: [18000, -11000], w: 56000 }, WINGD = { p: [21000, -2500], w: 24000 };
  const SEC = { p: [2300, -350], w: 6000 }, WSEC = { p: [2000, -900], w: 7600 }, WSEC2 = { p: [2300, -1000], w: 9000 }, WHEEL = { p: [-100, -60], w: 2600 };
  const CH = ['BOEING 737-800', 'THE PLANE', 'AT THE GATE', 'THE ENGINES', 'TAKEOFF', 'LIFT', 'FLYING IT', 'CRUISE', 'LANDING', 'BACKUPS'];
  const air = { air: 1, gearUp: 1, fanSpin: 1 }, ground = { fanSpin: 1 };
  // label anchors (world points)
  const P = { tipNear: [22900, -17750, 3600], frame: [25000, -1880, 3000], floor: [15000, -1800, 2700], cabin: [15000, 0, 3300], cargo: [15000, -1200, 1700],
    wingFuel: [22000, -8000, 2300], engNear: [12500, -5900, 1480], fin: [36500, 0, 9500], stab: [38300, -5000, 4600], apu: [39300, 0, 4600],
    gear: [19850, -2860, 600], ail: [22100, -14100, 3230], rudder: [38400, 0, 9000], elev: [38700, -4500, 4700], outflow: [33500, -1300, 2000],
    spoiler: [19700, -6460, 2700], sleeve: [13700, -5900, 1350] };
  const BEATS = [
    // CH0 intro
    { line: 0, ch: 0, view: 'A', cam: CLIMB, fan: 9, roll: 0, gear: 0, pitch: 3, alt: 0, o: air },
    { line: 1, view: 'A', cam: SIDE, o: air },
    { line: 2, view: 'A', cam: LAND, roll: 5200, gear: 1, pitch: 0, rev: 1, blast: 1, spoiler: 1, flap: 1, slat: 1, o: { brake: 1, fanSpin: 1, lit: { rev: 1, spoiler: 1 } },
      labels: [{ at: P.gear, text: 'BRAKES', dx: 40, dy: 200 }, { at: P.spoiler, text: 'WINGS', dx: -260, dy: -260 }, { at: P.sleeve, text: 'REVERSERS', dx: -330, dy: 200 }] },
    { line: 3, view: 'A', cam: FIT, roll: 0, rev: 0, blast: 0, spoiler: 0, flap: 0, slat: 0, fan: 0, o: ground },
    // CH1 the plane
    { line: 4, ch: 1, view: 'A', cam: FIT, o: ground, stamp: '39.5 M LONG',
      labels: [{ at: P.tipNear, text: 'WINGSPAN', sub: 'ABOUT 36 METERS, TIP TO TIP', dx: -150, dy: 230 }] },
    { line: 5, view: 'A', cam: CABIN, o: ground,
      labels: [{ at: P.frame, text: 'FRAMES', sub: 'RINGS, WITH THIN ALUMINUM SKIN OVER THEM', dx: -200, dy: -330 }] },
    { line: 6, view: 'A', cam: CABIN, o: ground,
      labels: [{ at: P.floor, text: 'FLOOR', sub: 'SPLITS THE TUBE IN TWO', dx: -360, dy: -300 }] },
    { line: 7, view: 'A', cam: CABIN, o: ground, stamp: 'UP TO 189 SEATS',
      labels: [{ at: P.cabin, text: 'CABIN', sub: 'PASSENGERS ON TOP', dx: -420, dy: -260 }, { at: P.cargo, text: 'CARGO HOLD', sub: 'BAGS UNDERNEATH', dx: 120, dy: 260 }] },
    { line: 8, view: 'D', cam: HIGH, o: { fanSpin: 1, lit: { wing: 1 } }, stamp: '26,000 LITERS',
      labels: [{ at: P.wingFuel, text: 'FUEL', sub: 'IN THE WINGS AND A CENTER TANK', dx: 60, dy: 230 }] },
    { line: 9, view: 'A', cam: SIDE, o: ground,
      labels: [{ at: P.engNear, text: 'ENGINES', sub: 'ONE UNDER EACH WING', dx: -200, dy: 230 }, { at: P.fin, text: 'TAIL', dx: -330, dy: -120 }] },
    { line: 10, view: 'A', cam: TAIL, wig: { rud: [12, 1.4], elev: [10, 1.1] }, o: { fanSpin: 1, lit: { rudder: 1, trim: 1 } },
      labels: [{ at: P.fin, text: 'FIN', sub: 'KEEPS THE NOSE STRAIGHT', dx: -520, dy: -200 }, { at: P.stab, text: 'HORIZONTAL TAIL', sub: 'STOPS IT BOBBING UP AND DOWN', dx: -560, dy: 200 }] },
    { line: 11, view: 'A', cam: APU, o: ground,
      labels: [{ at: P.apu, text: 'A THIRD ENGINE', sub: 'IN THE TIP OF THE TAIL', dx: -560, dy: 160 }] },
    // CH2 at the gate
    { line: 12, ch: 2, view: 'A', cam: APU, o: ground, stamp: 'APU',
      labels: [{ at: P.apu, text: 'AUXILIARY POWER UNIT', sub: 'RUNS WHILE THE MAIN ENGINES ARE OFF', dx: -680, dy: 160 }] },
    { line: 13, view: 'A', cam: CABIN, o: ground, readout: 'APU: ELECTRICITY FOR THE CABIN  /  COMPRESSED AIR FOR THE PLANE' },
    { line: 14, view: 'A', cam: ENG, o: ground, readout: 'ENGINE START: AIR FROM THE APU',
      labels: [{ at: P.engNear, text: 'STARTER', sub: 'TURNED BY COMPRESSED AIR', dx: -200, dy: 230 }] },
    { line: 15, view: 'E', cam: SEC, fan: [0, 9], flow: 0, rev: 0, o: { fanSpin: 1, lit: { core: 1 } }, readout: 'ENGINE CUT IN HALF  /  STARTING',
      labels: [{ at: [2200, 0, -330], text: 'CORE', sub: 'SPUN UP UNTIL THE FUEL CAN LIGHT', dx: -300, dy: 230 }] },
    // CH3 the engines
    { line: 16, ch: 3, view: 'E', cam: SEC, fan: 9, flow: 1, o: { fanSpin: 1 }, readout: 'ENGINE CUT IN HALF  /  OUR FIRST VIDEO' },
    { line: 17, view: 'E', cam: SEC, o: { fanSpin: 1, lit: { fan: 1 } }, readout: 'ENGINE CUT IN HALF',
      labels: [{ at: [600, 0, 700], text: 'FAN', dx: -200, dy: -230 }, { at: [2900, 0, 640], text: 'BYPASS DUCT', sub: 'MOST OF THE AIR GOES AROUND', dx: 60, dy: -260 }] },
    { line: 18, view: 'E', cam: SEC, o: { fanSpin: 1, lit: { core: 1 } }, readout: 'ENGINE CUT IN HALF',
      labels: [{ at: [2200, 0, -330], text: 'CORE', sub: 'SQUEEZE, BURN, SPIN THE TURBINES', dx: -300, dy: 230 }] },
    { line: 19, view: 'E', cam: SEC, o: { fanSpin: 1 }, stamp: 'SUCK, SQUEEZE, BANG, BLOW', readout: 'ENGINE CUT IN HALF' },
    { line: 20, view: 'A', cam: ENG, o: ground, stamp: '27,000 LBF',
      labels: [{ at: P.engNear, text: 'UP TO 27,000 LB', sub: 'OF THRUST, EACH ENGINE', dx: -200, dy: 230 }] },
    { line: 21, view: 'E', cam: SEC, o: { fanSpin: 1, lit: { flow: 1 } }, readout: 'ENGINE CUT IN HALF',
      labels: [{ at: [3300, 0, 640], text: 'BYPASS AIR', sub: 'MAKES MOST OF THE THRUST', dx: -100, dy: -260 }] },
    // CH4 takeoff
    { line: 22, ch: 4, view: 'D', cam: WINGD, slat: [0, 1], flap: [0, 0.3], o: { fanSpin: 1, lit: { slat: 1, flap: 1 } },
      labels: [{ at: [18300, -11000, 2900], text: 'SLATS', dx: -330, dy: 230 }, { at: [21300, -8000, 2500], text: 'FLAPS', sub: 'A LITTLE, FOR TAKEOFF', dx: 40, dy: -300 }] },
    { line: 23, view: 'A', cam: LAND, popup: 1, roll: 9000, o: ground, readout: 'TAKEOFF THRUST' },
    { line: 24, view: 'A', cam: LAND, roll: 10500, o: ground, stamp: '≈ 270 KM/H', readout: 'ROTATE' },
    { line: 25, view: 'A', cam: LAND, elev: [0, 16], pitch: [0, 8], o: { fanSpin: 1, lit: { elevator: 1 } },
      labels: [{ at: P.elev, text: 'ELEVATORS', sub: 'TAIL DOWN, NOSE UP', dx: -420, dy: -200 }] },
    { line: 26, view: 'A', cam: CLIMB, elev: [16, 4], pitch: [8, 11], alt: [0, 4000], o: ground, stamp: 'LIFT > WEIGHT' },
    { line: 27, view: 'A', cam: CLIMB, gear: [1, 0], alt: [4000, 7000], elev: 2, o: { fanSpin: 1, lit: {} },
      labels: [{ at: P.gear, text: 'LANDING GEAR', sub: 'FOLDS INTO THE BELLY', dx: -360, dy: 220 }] },
    // CH5 lift
    { line: 28, ch: 5, view: 'C', cam: WSEC, pitch: 0, alt: 0, elev: 0, gear: 0, alpha: [0, 4], slat: 0, flap: 0, flow: 0, readout: 'SLICE THROUGH THE WING' },
    { line: 29, view: 'C', cam: WSEC, flow: 1, readout: 'SLICE THROUGH THE WING',
      labels: [{ at: [5600, -30, -900], text: 'AIR TURNED DOWN', dx: -380, dy: 200 }] },
    { line: 30, view: 'C', cam: WSEC, lift: [0, 1], pressure: [0, 1], readout: 'SLICE THROUGH THE WING', stamp: 'LIFT',
      labels: [{ at: [700, -40, 1300], text: 'LOW PRESSURE', dx: -200, dy: -230 }, { at: [1600, -40, -500], text: 'HIGHER PRESSURE', dx: -300, dy: 200 }] },
    { line: 31, view: 'D', cam: WINGD, flow: 0, lift: 0, pressure: 0, slat: [1, 0], flap: [0.3, 0], o: { air: 1, gearUp: 1, fanSpin: 1, lit: { slat: 1, flap: 1 } } },
    // CH6 flying it
    { line: 32, ch: 6, view: 'D', cam: HIGH, o: Object.assign({ lit: { ail: 1 } }, air),
      labels: [{ at: P.ail, text: 'AILERONS', dx: -260, dy: 230 }] },
    { line: 33, view: 'D', cam: WINGD, rock: 1, o: Object.assign({ lit: { ail: 1 } }, air),
      labels: [{ at: P.ail, text: 'AILERONS', sub: 'ONE UP, ONE DOWN: ROLL', dx: -300, dy: 230 }] },
    { line: 34, view: 'A', cam: TAIL, wig: { elev: [18, 1.3] }, pitch: 0, alt: 0, o: { air: 1, gearUp: 1, fanSpin: 1, lit: { elevator: 1 } },
      labels: [{ at: P.elev, text: 'ELEVATORS', sub: 'NOSE UP OR DOWN', dx: -560, dy: 200 }] },
    { line: 35, view: 'A', cam: TAIL, wig: { rud: [22, 1.2] }, o: { air: 1, gearUp: 1, fanSpin: 1, lit: { rudder: 1 } },
      labels: [{ at: P.rudder, text: 'RUDDER', sub: 'NOSE LEFT OR RIGHT', dx: -560, dy: -150 }] },
    { line: 36, view: 'A', cam: TAIL, wig: { rud: [10, 0.8], elev: [8, 0.7] }, o: air, stamp: 'HYDRAULICS' },
    { line: 37, view: 'A', cam: TAIL, wig: { rud: [10, 0.8], elev: [8, 0.7] }, o: { air: 1, gearUp: 1, fanSpin: 1, lit: { rudder: 1, elevator: 1 } }, readout: 'CONTROLS  →  CABLES  →  HYDRAULIC ACTUATORS  →  SURFACES' },
    { line: 38, view: 'A', cam: SIDE, o: air, stamp: 'SYSTEMS A + B', readout: 'EITHER HYDRAULIC SYSTEM CAN FLY THE PLANE ALONE' },
    { line: 39, view: 'A', cam: TAIL, wig: { rud: [10, 0.8] }, o: { air: 1, gearUp: 1, fanSpin: 1, lit: { rudder: 1 } }, readout: 'BOTH FAIL: STANDBY POWERS THE RUDDER  /  AILERONS AND ELEVATORS BY CABLE' },
    { line: 40, view: 'A', cam: TAIL, trim: [0, 4], o: { air: 1, gearUp: 1, fanSpin: 1, lit: { trim: 1 } },
      labels: [{ at: P.stab, text: 'STABILIZER', sub: 'THE WHOLE TAIL TILTS', dx: -560, dy: 200 }] },
    { line: 41, view: 'A', cam: TAIL, trim: [4, 1], o: { air: 1, gearUp: 1, fanSpin: 1, lit: { trim: 1 } }, stamp: 'TRIM', readout: 'TRIM WHEELS IN THE COCKPIT SPIN AS IT MOVES' },
    // CH7 cruise
    { line: 42, ch: 7, view: 'A', cam: SIDE, trim: 0, o: air, stamp: '10–12 KM UP' },
    { line: 43, view: 'A', cam: SIDE, o: air, stamp: '41,000 FT MAX' },
    { line: 44, view: 'A', cam: CLIMB, o: air, stamp: '≈ 840 KM/H' },
    { line: 45, view: 'A', cam: CLIMB, o: air, stamp: '≈ −50°C OUTSIDE' },
    { line: 46, view: 'A', cam: CABIN, o: air, stamp: 'PRESSURIZED' },
    { line: 47, view: 'A', cam: CABIN, o: air,
      labels: [{ at: P.engNear, text: 'AIR IN', sub: 'SQUEEZED BY THE ENGINES, COOLED', dx: -200, dy: 200 }, { at: P.outflow, text: 'OUTFLOW VALVE', sub: 'LETS JUST ENOUGH OUT', dx: -120, dy: 220 }] },
    { line: 48, view: 'A', cam: CABIN, o: air, stamp: '≈ 2,400 M INSIDE', readout: 'CABIN ALTITUDE KEPT AT OR BELOW 8,000 FT' },
    { line: 49, view: 'A', cam: CABIN, o: air,
      labels: [{ at: P.frame, text: 'ROUND TUBE', sub: 'PRESSURE PUSHES OUT EVENLY', dx: -200, dy: -330 }] },
    // CH8 landing
    { line: 50, ch: 8, view: 'D', cam: WINGD, slat: [0, 0.5], flap: [0, 0.4], o: Object.assign({ lit: { slat: 1, flap: 1 } }, air) },
    { line: 51, view: 'C', cam: WSEC2, slat: 1, flap: 1, alpha: 4, flow: 1, pressure: 1, o: { lit: { slat: 1, flap: 1 } }, readout: 'SLICE THROUGH THE WING  /  LANDING', stamp: 'SLOW, NO STALL' },
    { line: 52, view: 'A', cam: GEAR, flow: 0, pressure: 0, gear: [0, 1], alt: 1500, pitch: 3, o: { air: 1, fanSpin: 1, lit: {} },
      labels: [{ at: P.gear, text: 'GEAR DOWN', sub: 'UNFOLDS AND LOCKS', dx: -360, dy: 200 }] },
    { line: 53, view: 'A', cam: LAND, roll: 7200, alt: [1500, 0], pitch: [3, 1], o: ground, stamp: '≈ 260 KM/H' },
    { line: 54, view: 'A', cam: LAND, spoiler: [0, 1], pitch: 0, o: { fanSpin: 1, lit: { spoiler: 1 } },
      labels: [{ at: P.spoiler, text: 'SPOILERS', sub: 'DUMP THE LIFT', dx: -330, dy: -260 }] },
    { line: 55, view: 'A', cam: ENG, rev: [0, 1], blast: 1, o: { fanSpin: 1, brake: 1, lit: { rev: 1 } },
      labels: [{ at: P.sleeve, text: 'THRUST REVERSERS', sub: 'AIR THROWN FORWARD', dx: -300, dy: 230 }] },
    { line: 56, view: 'B', cam: WHEEL, spin: 1.2, squeeze: 1, heat: [0, 0.45], o: { stack: 1 }, stamp: 'SPEED → HEAT',
      labels: [{ at: [-91, -243], text: 'CARBON DISCS', sub: 'SQUEEZED TOGETHER', dx: -330, dy: -300, proj: 1 }] },
    { line: 57, view: 'B', cam: WHEEL, spin: 1.0, skid: 1, heat: 0.45, o: { pistons: 1, hyd: 1 }, stamp: 'ANTI-SKID' },
    { line: 58, view: 'A', cam: LAND, roll: 1600, blast: [1, 0.2], o: { brake: 1, fanSpin: 1 }, readout: 'REVERSE IDLE BY ABOUT 60 KNOTS' },
    // CH9 backups and outro
    { line: 59, ch: 9, view: 'A', cam: FIT, roll: 0, rev: 0, blast: 0, spoiler: 0, flap: 0, slat: 0, o: ground },
    { line: 60, view: 'A', cam: SIDE, o: air, roll: 0, gear: 0,
      labels: [{ at: P.engNear, text: 'TWO ENGINES', sub: 'IT CAN FLY ON EITHER ONE', dx: -200, dy: 230 }] },
    { line: 61, view: 'A', cam: SIDE, o: air, readout: 'HYDRAULICS A + B + STANDBY  /  CABLES  /  BRAKES TESTED WORN OUT' },
    { line: 62, view: 'A', cam: LAND, roll: 4200, rev: 1, blast: 0.6, spoiler: 1, flap: 1, slat: 1, o: { brake: 1, fanSpin: 1 },
      labels: [{ at: P.sleeve, text: 'JET ENGINE', sub: 'AND REVERSERS', dx: -330, dy: 200 }, { at: P.gear, text: 'BRAKES', dx: 40, dy: 200 }, { at: P.spoiler, text: 'WINGS', dx: -260, dy: -260 }] },
    { line: 63, view: 'A', cam: CLIMB, roll: 0, rev: 0, blast: 0, spoiler: 0, flap: 0, slat: 0, cta: 1, o: air },
  ];
  const api = { BEATS, CH };
  if (typeof module !== 'undefined') module.exports = api; else { root.BEATS = BEATS; root.CH = CH; }
})(this);
