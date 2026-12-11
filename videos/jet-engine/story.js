// What the frame shows at each moment, keyed to the narration lines (audio/timing.json).
// Camera: a centre on the engine axis (s, cm aft of the intake lip) and a width in drawing units.
// lit: which parts carry the golden accent. labels: callouts anchored to the engine.
const deg = Math.PI / 180, TOP = 90 * deg, BOT = 270 * deg;
const FULL = { s: 122, w: 335, dy: 4 };
const BEATS = [
  { line: 0, cam: { ...FULL, w: 380 }, stamp: null },
  { line: 1, cam: FULL, steps: true },
  { line: 2, cam: { s: 34, w: 230, dy: 2 }, stamp: ['1', 'SUCK'], lit: { fan: 1 } },
  { line: 3, cam: { s: 34, w: 230, dy: 2 }, stamp: ['1', 'SUCK'], lit: { fan: 1 }, bypass: 1, core: 0.5,
    labels: [{ at: [40, 79, TOP], text: 'FAN / 24 BLADES', sub: '1.55 M ACROSS', dx: -40, dy: -120 }] },
  { line: 4, cam: { s: 110, w: 330, dy: 4 }, stamp: ['1', 'SUCK'], bypass: 1, core: 0.25, hotBypass: 1,
    labels: [{ at: [140, 64, TOP], text: 'BYPASS AIR', sub: 'ABOUT 80% OF THE THRUST', dx: -60, dy: -140 }] },
  { line: 5, cam: { s: 100, w: 165, dy: 0 }, stamp: ['2', 'SQUEEZE'], lit: { comp: 1 }, bypass: 0.25, core: 1 },
  { line: 6, cam: { s: 100, w: 165, dy: 0 }, stamp: ['2', 'SQUEEZE'], lit: { comp: 1 }, bypass: 0.2, core: 1,
    labels: [{ at: [70, 41, TOP], text: '3 + 9 STAGES', dx: -30, dy: -150 }, { at: [148, 27, BOT], text: 'ABOUT 30 TIMES', sub: 'NORMAL AIR PRESSURE', dx: -160, dy: 150 }] },
  { line: 7, cam: { s: 168, w: 115, dy: 0 }, stamp: ['3', 'BANG'], lit: { comb: 1 }, flame: 1, bypass: 0.15, core: 1 },
  { line: 8, cam: { s: 168, w: 115, dy: 0 }, stamp: ['3', 'BANG'], lit: { comb: 1 }, flame: 1, bypass: 0.15, core: 1,
    labels: [{ at: [152, 40, TOP], text: '20 FUEL NOZZLES', dx: -40, dy: -150 }, { at: [168, 28, BOT], text: 'BURNS NONSTOP', dx: -200, dy: 120 }] },
  { line: 9, cam: { s: 184, w: 95, dy: -8 }, stamp: ['3', 'BANG'], lit: { hpt: 1 }, flame: 0.8, cooling: 1, bypass: 0.1, core: 1,
    labels: [{ at: [186, 30, TOP + 0.5], text: 'COOLING HOLES', sub: 'AIR BLOWS OUT, BLADE STAYS SOLID', dx: -60, dy: -160 }] },
  { line: 10, cam: { s: 208, w: 150, dy: 0 }, stamp: ['4', 'BLOW'], lit: { lpt: 1, hpt: 1 }, flame: 0.6, bypass: 0.2, core: 1 },
  { line: 11, cam: { ...FULL, s: 130 }, stamp: ['4', 'BLOW'], lit: { lpt: 1, hpt: 1, shaft: 1, fan: 1, comp: 1 }, flame: 0.6, bypass: 0.4, core: 0.8,
    labels: [{ at: [120, 4, TOP], text: 'SHAFTS', sub: 'TURBINE SPIN GOES FORWARD', dx: -40, dy: -200 }] },
  { line: 12, cam: { s: 262, w: 200, dy: 0 }, stamp: ['4', 'BLOW'], lit: { nozzle: 1 }, flame: 0.6, bypass: 0.5, core: 1,
    labels: [{ at: [249, 39.5, TOP], text: 'NOZZLE', sub: 'HOT GAS OUT THE BACK', dx: -60, dy: -150 }] },
  { line: 13, cam: FULL, lit: { comb: 1, fan: 1 }, flame: 0.8, bypass: 0.7, core: 0.9 },
];
const STEPS = [['SUCK', [38, 80, TOP]], ['SQUEEZE', [110, 32, TOP]], ['BANG', [168, 40, TOP]], ['BLOW', [215, 42, TOP]]];
if (typeof module !== 'undefined') module.exports = { BEATS, STEPS, FULL };
else Object.assign(window, { BEATS, STEPS, FULL });
