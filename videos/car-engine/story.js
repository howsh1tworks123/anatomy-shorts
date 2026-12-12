// What the frame shows for each narration line (audio/timing.json).
// view: 'A' whole engine cut lengthwise, 'B' slice across cylinder 1.
// cam: { c: world point to centre on, w: width in drawing units, dy: shift down in drawing units }.
// crank: { spin: degrees per second } keeps turning; { seek: cylinder-1 phase to reach by the end of the line }.
// lit: parts drawn in the accent colour. labels: callouts anchored to world points or named anchors.
// panel: a 2D card on the right of the frame.
const FULL_A = { c: [190, 0, 100], w: 1350, dy: 0 };
const FULL_B = { c: [60, 0, 120], w: 1250, dy: 0 };
const HEAD_B = { c: [60, 0, 262], w: 600, dy: 10 };
const CYL_B = { c: [60, 0, 150], w: 1000, dy: 0 };
const CH = ['', 'THE PARTS', 'FOUR STROKES', 'FOUR CYLINDERS', 'TIMING', 'KEEPING COOL', 'WHERE THE ENERGY GOES', 'WHEN IT GOES WRONG', 'THE REST OF THE CAR', 'WHAT COMES NEXT'];
const SLOW = 150, CRAWL = 60;
const CAR = { p: [1190, -284], w: 5400 };
const FRONT = { c: [-250, -150, 60], w: 2300 };
const CAMRY = { fit: 'camry' };
const BAY = { c: [380, -100, 0], w: 2700 };
const REAR = { c: [560, -100, 0], w: 2000 };
const BEATS = [
  // CH0 intro
  { line: 0, ch: 0, view: 'A', cam: { ...FULL_A, w: 1700 }, crank: { spin: 420 }, from: 'camry', car: 1, camry: 1, carFade: [2.4, 1.4], zoom: [0.6, 3.8] },
  { line: 1, view: 'A', cam: { c: [156, 0, 200], w: 820 }, crank: { spin: 240 }, lit: { power: 1 } },
  { line: 2, view: 'A', cam: FULL_A, crank: { spin: 560 } },
  { line: 3, view: 'A', cam: FULL_A, crank: { spin: 300 } },
  // CH1 parts
  { line: 4, ch: 1, view: 'A', cam: FULL_A, crank: { spin: SLOW }, labels: [{ at: [200, 0, 368], text: 'INLINE-4, 2.0 LITRE', sub: 'FOUR CYLINDERS IN A ROW', dx: 60, dy: -60 }] },
  { line: 5, view: 'A', cam: FULL_A, crank: { spin: SLOW }, labels: [{ at: [300, 0, 160], text: 'CUT FACE', sub: 'HATCHED WHERE THE METAL WAS SAWN', dx: 260, dy: -40 }] },
  { line: 6, view: 'A', cam: FULL_A, crank: { spin: SLOW }, lit: { block: 1 }, labels: [{ at: [404, 0, 60], text: 'ENGINE BLOCK', sub: 'CAST IRON OR ALUMINUM', dx: 200, dy: 40 }] },
  { line: 7, view: 'A', cam: { c: [204, 0, 180], w: 1100 }, crank: { spin: SLOW }, lit: { block: 1 } },
  { line: 8, view: 'A', cam: { c: [204, 0, 180], w: 1100 }, crank: { spin: SLOW }, labels: [{ at: [156, 30, 214], text: 'CYLINDER', sub: '86 MM ACROSS', dx: -330, dy: -150 }] },
  { line: 9, view: 'A', cam: { c: [204, 0, 160], w: 1100 }, crank: { spin: SLOW }, lit: { pistons: 1 }, labels: [{ at: 'piston1', text: 'PISTON', dx: -320, dy: -60 }] },
  { line: 10, view: 'A', cam: { c: [204, 0, 70], w: 1150 }, crank: { spin: SLOW }, lit: { rods: 1 }, labels: [{ at: 'rod1', text: 'CONNECTING ROD', dx: -360, dy: -40 }, { at: [108, -26, 0], text: 'CRANKSHAFT', dx: -360, dy: 150 }] },
  { line: 11, view: 'A', cam: { c: [204, 0, 20], w: 1050 }, crank: { spin: SLOW }, lit: { crank: 1 } },
  { line: 12, view: 'A', cam: { c: [204, 0, 70], w: 1150 }, crank: { spin: SLOW }, lit: { crank: 1, rods: 1, pistons: 1 } },
  { line: 13, view: 'A', cam: { c: [204, 0, 70], w: 1150 }, crank: { spin: 260 }, lit: { crank: 1 } },
  { line: 14, view: 'A', cam: { c: [200, 0, 280], w: 1100 }, crank: { spin: SLOW }, lit: { head: 1 }, labels: [{ at: [404, 0, 300], text: 'CYLINDER HEAD', dx: 160, dy: -80 }] },
  { line: 15, view: 'A', cam: { c: [200, 0, 280], w: 950 }, crank: { spin: SLOW }, lit: { valves: 1 }, labels: [{ at: [269, 40, 300], text: 'VALVES', sub: 'FOUR PER CYLINDER', dx: 220, dy: -110 }] },
  { line: 16, view: 'A', cam: { c: [120, 0, 250], w: 1150 }, crank: { spin: SLOW }, lit: { cams: 1, belt: 1 }, labels: [{ at: [-48, 0, 372], text: 'TWO CAMSHAFTS', dx: 140, dy: -90 }, { at: [-38, -66, 150], text: 'TIMING BELT', dx: -330, dy: 40 }] },
  { line: 17, view: 'A', cam: { c: [200, 0, 280], w: 950 }, crank: { spin: SLOW }, lit: { plugs: 1 }, labels: [{ at: [156, 0, 330], text: 'SPARK PLUG', sub: 'ONE PER CYLINDER', dx: -340, dy: -90 }] },
  // CH2 strokes: the slice through cylinder 1, with the cycle dial
  { line: 18, ch: 2, view: 'B', cam: FULL_B, crank: { spin: 240 }, dial: 1 },
  { line: 19, view: 'B', cam: FULL_B, crank: { seek: 350 }, dial: 1, steps: 1 },
  { line: 20, view: 'B', cam: CYL_B, crank: { seek: 380 }, dial: 1, stamp: 'SUCK' },
  { line: 21, view: 'B', cam: CYL_B, crank: { seek: 470 }, dial: 1, stamp: 'SUCK', lit: { valves: 1 }, labels: [{ at: 'inValve', text: 'INTAKE VALVE', sub: 'OPEN', dx: -360, dy: -120 }] },
  { line: 22, view: 'B', cam: CYL_B, crank: { seek: 545 }, dial: 1, stamp: 'SUCK', lit: { injector: 1 }, labels: [{ at: [60, 110, 280], text: 'FUEL INJECTOR', sub: '1 G FUEL : 15 G AIR', dx: -360, dy: -110 }] },
  { line: 23, view: 'B', cam: CYL_B, crank: { seek: 560 }, dial: 1, stamp: 'SQUEEZE' },
  { line: 24, view: 'B', cam: CYL_B, crank: { seek: 640 }, dial: 1, stamp: 'SQUEEZE', lit: { pistons: 1 } },
  { line: 25, view: 'B', cam: CYL_B, crank: { seek: 690 }, dial: 1, stamp: 'SQUEEZE', labels: [{ at: [60, 0, 232], text: 'ABOUT 10 : 1', sub: 'SQUEEZED TO A TENTH', dx: 300, dy: -120 }] },
  { line: 26, view: 'B', cam: HEAD_B, crank: { seek: 698 }, dial: 1, stamp: 'BANG' },
  { line: 27, view: 'B', cam: HEAD_B, crank: { seek: 714 }, dial: 1, stamp: 'BANG', lit: { plugs: 1 }, labels: [{ at: [60, 0, 300], text: 'SPARK', sub: 'JUST BEFORE THE TOP', dx: 260, dy: -110 }] },
  { line: 28, view: 'B', cam: HEAD_B, crank: { seek: 735 }, dial: 1, stamp: 'BANG' },
  { line: 29, view: 'B', cam: CYL_B, crank: { seek: 800 }, dial: 1, stamp: 'BANG', lit: { pistons: 1, rods: 1, crank: 1 }, labels: [{ at: [60, 0, 236], text: '2,000+ °C', dx: 300, dy: -150 }, { at: 'pistonB', text: '~4 TONNES', sub: 'OF FORCE ON THE PISTON', dx: 300, dy: 40 }] },
  { line: 30, view: 'B', cam: CYL_B, crank: { seek: 880 }, dial: 1, stamp: 'BANG', lit: { crank: 1 } },
  { line: 31, view: 'B', cam: CYL_B, crank: { seek: 910 }, dial: 1, stamp: 'BLOW' },
  { line: 32, view: 'B', cam: CYL_B, crank: { seek: 1075 }, dial: 1, stamp: 'BLOW', lit: { valves: 1, exhaust: 1 }, labels: [{ at: 'exValve', text: 'EXHAUST VALVE', sub: 'OPEN', dx: 300, dy: -130 }] },
  { line: 33, view: 'B', cam: FULL_B, crank: { spin: 300 }, dial: 1 },
  { line: 34, view: 'B', cam: FULL_B, crank: { spin: 300 }, dial: 1, lit: { crank: 1 }, labels: [{ at: [60, 0, 0], text: '720°', sub: 'TWO TURNS PER CYCLE', dx: 330, dy: 40 }] },
  { line: 35, view: 'B', cam: FULL_B, crank: { spin: 600 }, dial: 1, labels: [{ at: [60, 0, 240], text: '~20 FIRINGS A SECOND', sub: 'PER CYLINDER, AT 2,500 RPM', dx: 330, dy: -150 }] },
  { line: 36, view: 'B', cam: FULL_B, crank: { spin: 200 }, panel: 'otto' },
  { line: 37, view: 'B', cam: FULL_B, crank: { spin: 200 }, panel: 'otto' },
  // CH3 four cylinders
  { line: 38, ch: 3, view: 'A', cam: FULL_A, crank: { spin: 120 }, lit: { power: 1 }, firing: 1 },
  { line: 39, view: 'A', cam: FULL_A, crank: { spin: 120 }, lit: { power: 1, crank: 1 }, firing: 1 },
  { line: 40, view: 'A', cam: FULL_A, crank: { spin: 120 }, lit: { power: 1 }, firing: 1 },
  { line: 41, view: 'A', cam: FULL_A, crank: { spin: 120 }, lit: { power: 1 }, firing: 1 },
  { line: 42, view: 'A', cam: { c: [204, 0, 160], w: 1150 }, crank: { spin: 160 } },
  { line: 43, view: 'A', cam: { c: [204, 0, 160], w: 1150 }, crank: { spin: 160 }, lit: { pair: 1 }, labels: [{ at: 'piston1', text: '1 + 4', dx: -260, dy: -120 }, { at: 'piston2', text: '2 + 3', dx: -200, dy: 190 }] },
  { line: 44, view: 'A', cam: FULL_A, crank: { spin: 300 }, lit: { pair: 1 } },
  { line: 45, view: 'A', cam: { c: [380, 0, 40], w: 1100 }, crank: { spin: 300 }, lit: { flywheel: 1 }, labels: [{ at: [430, -140, 60], text: 'FLYWHEEL', sub: 'STORES SPIN BETWEEN PUSHES', dx: 150, dy: -170 }] },
  // CH4 timing
  { line: 46, ch: 4, view: 'B', cam: HEAD_B, crank: { spin: CRAWL }, dial: 1, lit: { valves: 1 } },
  { line: 47, view: 'B', cam: HEAD_B, crank: { spin: CRAWL }, dial: 1, lit: { cams: 1 }, labels: [{ at: 'inCam', text: 'CAMSHAFT', dx: -340, dy: -80 }] },
  { line: 48, view: 'B', cam: HEAD_B, crank: { spin: CRAWL }, dial: 1, lit: { cams: 1 } },
  { line: 49, view: 'B', cam: HEAD_B, crank: { spin: 120 }, dial: 1, lit: { cams: 1, valves: 1 }, labels: [{ at: 'exSpring', text: 'VALVE SPRING', sub: 'SNAPS IT SHUT', dx: 300, dy: -90 }] },
  { line: 50, view: 'A', cam: { c: [60, 0, 200], w: 1250 }, crank: { spin: 180 }, lit: { cams: 1, crank: 1, belt: 1 }, labels: [{ at: [-38, 48, 375], text: 'CAMS: HALF SPEED', sub: '1 TURN PER 2 CRANK TURNS', dx: 150, dy: -70 }] },
  { line: 51, view: 'A', cam: { c: [60, 0, 200], w: 1250 }, crank: { spin: 180 }, lit: { belt: 1 }, labels: [{ at: [-38, -66, 150], text: 'TOOTHED BELT', sub: 'CAN’T SLIP', dx: -330, dy: 40 }] },
  { line: 52, view: 'A', cam: FULL_A, crank: { spin: 720 }, labels: [{ at: [200, 0, 368], text: '6,000 RPM', sub: 'EACH VALVE OPENS 50 TIMES A SECOND', dx: 40, dy: -60 }] },
  { line: 53, view: 'B', cam: HEAD_B, crank: { seek: 1060 } },
  { line: 54, view: 'B', cam: HEAD_B, crank: { seek: 1083 }, dial: 1, lit: { valves: 1 }, labels: [{ at: 'inValve', text: 'INTAKE OPENING', dx: -360, dy: -120 }, { at: 'exValve', text: 'EXHAUST CLOSING', dx: 280, dy: -120 }] },
  { line: 55, view: 'B', cam: HEAD_B, crank: { seek: 1092 }, dial: 1, lit: { valves: 1 } },
  { line: 56, view: 'B', cam: HEAD_B, crank: { seek: 1100 }, dial: 1, labels: [{ at: [60, 0, 236], text: 'OVERLAP', dx: 260, dy: -140 }] },
  // CH5 cooling and oil
  { line: 57, ch: 5, view: 'B', cam: CYL_B, crank: { spin: 240 } },
  { line: 58, view: 'B', cam: CYL_B, crank: { spin: 240 }, labels: [{ at: [60, 0, 236], text: 'GAS: 2,000+ °C', sub: 'ALUMINUM MELTS AT 660 °C', dx: 300, dy: -140 }] },
  { line: 59, view: 'B', cam: CYL_B, crank: { spin: 240 } },
  { line: 60, view: 'B', cam: CYL_B, crank: { spin: 240 } },
  { line: 61, view: 'B', cam: CYL_B, crank: { spin: 240 }, coolant: 1 },
  { line: 62, view: 'B', cam: CYL_B, crank: { spin: 240 }, coolant: 1, labels: [{ at: [60, -54, 170], text: 'WATER JACKET', sub: 'COOLANT ROUND EVERY CYLINDER', dx: 300, dy: -60 }] },
  { line: 63, view: 'B', cam: CYL_B, crank: { spin: 240 }, coolant: 1, labels: [{ at: [60, -84, 288], text: 'TO THE RADIATOR', dx: 320, dy: -140 }] },
  { line: 64, view: 'B', cam: CYL_B, crank: { spin: 240 }, coolant: 1, labels: [{ at: [60, -54, 170], text: 'THERMOSTAT', sub: 'HOLDS ABOUT 90 °C', dx: 300, dy: -60 }] },
  { line: 65, view: 'A', cam: FULL_A, crank: { spin: 200 }, oil: 1 },
  { line: 66, view: 'A', cam: FULL_A, crank: { spin: 200 }, oil: 1 },
  { line: 67, view: 'A', cam: FULL_A, crank: { spin: 200 }, oil: 1, labels: [{ at: [200, 0, -130], text: 'OIL PAN', dx: -420, dy: 40 }, { at: [40, 30, -70], text: 'OIL PUMP', dx: -360, dy: -100 }] },
  { line: 68, view: 'A', cam: { c: [180, 0, -10], w: 900 }, crank: { spin: 160 }, oil: 1, lit: { crank: 1 }, labels: [{ at: [108, -26, 0], text: 'MAIN BEARING', sub: 'CRANK FLOATS ON OIL', dx: -340, dy: 120 }] },
  { line: 69, view: 'B', cam: CYL_B, crank: { spin: 200 }, oil: 1, lit: { pistons: 1 } },
  // CH6 energy
  { line: 70, ch: 6, view: 'A', cam: { ...FULL_A, w: 1500, c: [340, 0, 100] }, crank: { spin: 300 }, panel: 'energy' },
  { line: 71, view: 'A', cam: { ...FULL_A, w: 1500, c: [340, 0, 100] }, crank: { spin: 300 }, panel: 'energy' },
  { line: 72, view: 'A', cam: { ...FULL_A, w: 1500, c: [340, 0, 100] }, crank: { spin: 300 }, panel: 'energy', lit: { crank: 1 } },
  { line: 73, view: 'A', cam: { ...FULL_A, w: 1500, c: [340, 0, 100] }, crank: { spin: 300 }, panel: 'energy' },
  { line: 74, view: 'A', cam: { ...FULL_A, w: 1500, c: [340, 0, 100] }, crank: { spin: 300 }, panel: 'energy' },
  { line: 75, view: 'A', cam: { ...FULL_A, w: 1500, c: [340, 0, 100] }, crank: { spin: 300 }, panel: 'energy' },
  // CH7 failures
  { line: 76, ch: 7, view: 'B', cam: FULL_B, crank: { spin: 240 } },
  { line: 77, view: 'B', cam: HEAD_B, crank: { seek: 1430 }, stamp: 'KNOCK' },
  { line: 78, view: 'B', cam: HEAD_B, crank: { seek: 1442 }, stamp: 'KNOCK' },
  { line: 79, view: 'B', cam: HEAD_B, crank: { seek: 1444 }, stamp: 'KNOCK', knock: 1, labels: [{ at: [60, -34, 226], text: 'SECOND FLAME', sub: 'GOES OFF BY ITSELF', dx: 280, dy: -120 }] },
  { line: 80, view: 'B', cam: HEAD_B, crank: { seek: 1446 }, stamp: 'KNOCK', knock: 0.6, lit: { pistons: 1 } },
  { line: 81, view: 'B', cam: FULL_B, crank: { spin: 240 }, stamp: 'KNOCK', panel: 'octane' },
  { line: 82, view: 'B', cam: FULL_B, crank: { spin: 240 }, stamp: 'KNOCK', panel: 'octane' },
  { line: 83, view: 'B', cam: { c: [60, 0, 220], w: 750 }, crank: { spin: 120 }, stamp: 'HEAD GASKET', lit: { gasket: 1 } },
  { line: 84, view: 'B', cam: { c: [60, 0, 220], w: 750 }, crank: { spin: 120 }, stamp: 'HEAD GASKET', lit: { gasket: 1 }, coolant: 1, labels: [{ at: [60, -80, 220], text: 'HEAD GASKET', sub: 'FIRE IN, COOLANT OUT', dx: 260, dy: 70 }] },
  { line: 85, view: 'B', cam: { c: [60, 0, 220], w: 750 }, crank: { spin: 120 }, stamp: 'HEAD GASKET', lit: { gasket: 1 }, coolant: 1 },
  { line: 86, view: 'B', cam: { c: [60, 0, 220], w: 750 }, crank: { spin: 160 }, stamp: 'HEAD GASKET', lit: { gasket: 1 }, coolant: 1, leak: 1, smoke: 'white' },
  { line: 87, view: 'A', cam: { c: [60, 0, 200], w: 1250 }, crank: { spin: 160 }, stamp: 'TIMING BELT', lit: { belt: 1 } },
  { line: 88, view: 'B', cam: HEAD_B, crank: { spin: 90 }, stamp: 'TIMING BELT', lit: { valves: 1, pistons: 1 } },
  { line: 89, view: 'B', cam: HEAD_B, crank: { spin: 90 }, stamp: 'TIMING BELT', snap: 465 },
  { line: 90, view: 'B', cam: HEAD_B, crank: { spin: 90 }, stamp: 'TIMING BELT', snap: 465, lit: { valves: 1 }, labels: [{ at: 'inValve', text: 'BENT VALVE', dx: -360, dy: -120 }] },
  { line: 91, view: 'A', cam: { c: [60, 0, 200], w: 1250 }, crank: { spin: 160 }, stamp: 'TIMING BELT', lit: { belt: 1 }, labels: [{ at: [-38, -66, 150], text: 'REPLACE ON SCHEDULE', dx: -330, dy: 40 }] },
  { line: 92, view: 'A', cam: { ...FULL_A, w: 1500, c: [340, 0, 100] }, crank: { spin: 240 }, stamp: 'SMOKE', panel: 'smoke' },
  { line: 93, view: 'A', cam: { ...FULL_A, w: 1500, c: [340, 0, 100] }, crank: { spin: 240 }, stamp: 'SMOKE', panel: 'smoke' },
  { line: 94, view: 'A', cam: { ...FULL_A, w: 1500, c: [340, 0, 100] }, crank: { spin: 240 }, stamp: 'SMOKE', panel: 'smoke' },
  { line: 95, view: 'A', cam: { ...FULL_A, w: 1500, c: [340, 0, 100] }, crank: { spin: 240 }, stamp: 'SMOKE', panel: 'smoke' },
  // CH8 the rest of the car: zoom out to the whole car round the engine
  { line: 96, ch: 8, view: 'A', cam: FULL_A, crank: { spin: 240 } },
  { line: 97, view: 'A', cam: CAMRY, camT: 2.2, crank: { spin: 300 }, car: 1, camry: 1 },
  { line: 98, view: 'A', cam: CAMRY, crank: { spin: 300 }, car: 1, camry: 1, lit: { pedal: 1 }, labels: [{ at: [860, 1280, -250], text: 'GAS PEDAL', dx: 260, dy: -40 }] },
  { line: 99, view: 'A', cam: CAMRY, crank: { spin: 300 }, car: 1, camry: 1, wires: 1, lit: { ecu: 1 }, labels: [{ at: [660, 1200, 320], text: 'ENGINE CONTROL UNIT', sub: 'THE ENGINE\u2019S COMPUTER', dx: 120, dy: -150 }] },
  { line: 100, view: 'A', cam: FRONT, crank: { spin: 300 }, car: 1, camry: 1, wires: 1, lit: { throttle: 1 }, labels: [{ at: [150, 180, 370], text: 'THROTTLE', sub: 'LETS IN MORE AIR', dx: 140, dy: -130 }] },
  { line: 101, view: 'A', cam: BAY, crank: { spin: 300 }, car: 1, camry: 1, wires: 1, lit: { sensors: 1, ecu: 1 }, labels: [{ at: [420, -110, -60], text: 'CRANK SENSOR', dx: -420, dy: 160 }, { at: [150, 180, 330], text: 'AIRFLOW', dx: -330, dy: -150 }, { at: [260, -190, -330], text: 'OXYGEN', dx: 220, dy: -10 }] },
  { line: 102, view: 'A', cam: BAY, crank: { spin: 300 }, car: 1, camry: 1, wires: 1, lit: { ecu: 1, plugs: 1 }, labels: [{ at: [156, 0, 345], text: 'FUEL + SPARK TIMING', sub: 'SET FRESH EVERY CYCLE', dx: -200, dy: -230 }] },
  { line: 103, view: 'A', cam: REAR, crank: { spin: 300 }, car: 1, camry: 1, lit: { flywheel: 1 }, labels: [{ at: [430, -140, 60], text: 'FLYWHEEL', dx: -260, dy: -200 }] },
  { line: 104, view: 'A', cam: BAY, crank: { spin: 300 }, car: 1, camry: 1, lit: { clutch: 1, gearbox: 1, axle: 1, wheelsF: 1 }, labels: [{ at: [680, 120, 120], text: 'CLUTCH + GEARBOX', dx: 120, dy: -230 }, { at: [-395, 300, -126], text: 'TO THE FRONT WHEELS', dx: -120, dy: 190 }] },
  { line: 105, view: 'A', cam: REAR, crank: { spin: 300 }, car: 1, camry: 1, lit: { gearbox: 1 }, labels: [{ at: [680, 120, 60], text: 'GEARBOX', sub: 'KEEPS THE ENGINE IN ITS SWEET SPOT', dx: 60, dy: 150 }] },
  { line: 106, view: 'A', cam: FRONT, crank: { spin: 300 }, car: 1, camry: 1, lit: { alternator: 1 }, labels: [{ at: [-80, -140, 262], text: 'ALTERNATOR', sub: 'DRIVEN BY A SECOND BELT', dx: -200, dy: -170 }] },
  { line: 107, view: 'A', cam: BAY, crank: { spin: 300 }, car: 1, camry: 1, lit: { alternator: 1, battery: 1 }, labels: [{ at: [975, -360, 140], text: 'BATTERY', dx: 120, dy: -150 }] },
  { line: 108, view: 'A', cam: BAY, crank: { spin: 300 }, car: 1, camry: 1, lit: { battery: 1 } },
  { line: 109, view: 'A', cam: REAR, crank: { spin: 300 }, car: 1, camry: 1, lit: { starter: 1, battery: 1, flywheel: 1 }, labels: [{ at: [550, 200, -60], text: 'STARTER MOTOR', sub: 'SPINS THE FLYWHEEL TO START', dx: 60, dy: 170 }] },
  { line: 110, view: 'A', cam: CAMRY, crank: { spin: 300 }, car: 1, camry: 1, fuel: 1, lit: { tank: 1, fuel: 1 }, labels: [{ at: [375, 2560, -170], text: 'FUEL TANK + PUMP', dx: -300, dy: -150 }] },
  { line: 111, view: 'A', cam: CAMRY, crank: { spin: 300 }, car: 1, camry: 1, lit: { exhaust: 1, cat: 1, muffler: 1 }, labels: [{ at: [380, 735, -400], text: 'CATALYTIC CONVERTER', sub: 'CLEANS THE GAS', dx: -470, dy: 20 }, { at: [750, 3400, -320], text: 'MUFFLER', sub: 'QUIETS IT', dx: -160, dy: -190 }] },
  // CH9 future
  { line: 112, ch: 9, view: 'A', cam: { ...FULL_A, w: 1500, c: [340, 0, 100] }, crank: { spin: 200 }, panel: 'future' },
  { line: 113, view: 'A', cam: { ...FULL_A, w: 1500, c: [340, 0, 100] }, crank: { spin: 200 }, panel: 'future' },
  { line: 114, view: 'A', cam: { ...FULL_A, w: 1500, c: [340, 0, 100] }, crank: { spin: 200 }, panel: 'future' },
  { line: 115, view: 'A', cam: { ...FULL_A, w: 1500, c: [340, 0, 100] }, crank: { spin: 200 }, panel: 'future' },
  { line: 116, view: 'A', cam: { ...FULL_A, w: 1500, c: [340, 0, 100] }, crank: { spin: 200 }, panel: 'future' },
  { line: 117, view: 'A', cam: { ...FULL_A, w: 1500, c: [340, 0, 100] }, crank: { spin: 200 }, panel: 'future' },
  { line: 118, view: 'A', cam: { ...FULL_A, w: 1500, c: [340, 0, 100] }, crank: { spin: 200 }, panel: 'future' },
  { line: 119, view: 'A', cam: FULL_A, crank: { spin: 300 } },
  { line: 120, view: 'A', cam: { ...FULL_A, w: 1700 }, crank: { spin: 480 }, lit: { power: 1 } },
  { line: 121, view: 'A', cam: { ...FULL_A, w: 1600 }, crank: { spin: 300 }, cta: 1 },
];
// smoke cards appear on their lines; future cards on theirs; energy bars on theirs
const PANEL_LINES = { smoke: [93, 94, 95], future: [116, 117, 118], energy: [72, 73, 74, 75] };
if (typeof module !== 'undefined') module.exports = { BEATS, CH, PANEL_LINES };
else Object.assign(window, { BEATS, CH, PANEL_LINES });
