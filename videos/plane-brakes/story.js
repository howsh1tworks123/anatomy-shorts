// Beats for the plane-brakes Short: one beat per narration line (scripts/plane-brakes.md).
// view A = the whole 737-800 (projected camera KA), view B = the main wheel cut in half (KB).
// cam: {fit:1} the whole plane, or {p:[x,y], w} a projected centre and width.
// roll: runway speed in mm/s of drawing (slow motion), spin: wheel speed in rad/s for view B.
(function (root) {
  const PLANE = { p: [15550, -11600], w: 34000 }, GEAR = { p: [17403, -2500], w: 4200 }, LANDING = { p: [17000, -3600], w: 21000 };
  const WHEEL = { p: [-130, -170], w: 1250 }, STACK = { p: [-60, -150], w: 900 }, TOP = { p: [-90, -290], w: 820 };
  const CH = ['PLANE BRAKES', 'HOW THEY STOP', 'HOW THEY BREAK', 'NEXT'];
  const BEATS = [
    { line: 0, ch: 0, view: 'A', cam: PLANE, roll: 5200, intro: 1, o: { fanSpin: 1 } },
    { line: 1, view: 'A', cam: PLANE, roll: 5200, o: { fanSpin: 1 },
      labels: [{ at: [11500, -4900, 1480], text: 'CFM56-7B', sub: 'THE ENGINE FROM OUR LAST VIDEO', dx: -200, dy: 230 }] },
    { line: 2, view: 'A', cam: LANDING, camT: 2.6, roll: 5200, o: { brake: 1 }, stamp: '260 KM/H',
      labels: [{ at: [19850, -2860, 300], text: 'MAIN WHEELS', sub: 'FOUR, WITH A BRAKE IN EACH', dx: -330, dy: 260 }] },
    { line: 3, ch: 1, view: 'B', cam: WHEEL, spin: 2.2, o: { stack: 1 },
      labels: [{ at: [-91, -243], text: 'CARBON DISCS', sub: 'INSIDE THE WHEEL', dx: -330, dy: -330, proj: 1 }] },
    { line: 4, view: 'B', cam: STACK, spin: 2.2, o: { rotors: 1 },
      labels: [{ at: [-91, -243], text: 'ROTORS', sub: 'KEYED TO THE WHEEL: THEY SPIN', dx: -300, dy: -300, proj: 1 }] },
    { line: 5, view: 'B', cam: STACK, spin: 2.2, o: { stators: 1, tube: 1 },
      labels: [{ at: [-119, 125], text: 'STATORS', sub: 'KEYED TO THE TORQUE TUBE: FIXED', dx: -300, dy: 260, proj: 1 }] },
    { line: 6, view: 'B', cam: STACK, spin: 2.2, squeeze: [0.8, 0.8], o: { pistons: 1, hyd: 1 },
      labels: [{ at: [18, -183], text: 'PISTONS', sub: 'HYDRAULIC, UP TO 3,000 PSI', dx: -60, dy: -330, proj: 1 }] },
    { line: 7, view: 'B', cam: WHEEL, spin: 0.9, squeeze: 1, heat: [0, 0.45], o: { stack: 1 } , stamp: 'SPEED → HEAT' },
    { line: 8, view: 'B', cam: WHEEL, spin: 1.2, skid: 1, heat: 0.45, o: { pistons: 1, hyd: 1 }, stamp: 'ANTI-SKID' },
    { line: 9, view: 'A', cam: LANDING, roll: 6500, rto: 1, o: { brake: 1 }, stamp: 'RTO',
      labels: [{ at: [19850, -2860, 300], text: 'AUTOBRAKE: RTO', sub: 'FULL BRAKING, NO PEDALS', dx: -330, dy: 260 }] },
    { line: 10, ch: 2, view: 'B', cam: WHEEL, spin: 0.6, heat: 0, o: { stack: 1 } },
    { line: 11, view: 'B', cam: STACK, spin: 0.6, wear: [0, 0.6], o: { rotors: 1, stators: 1 } },
    { line: 12, view: 'B', cam: TOP, spin: 0.3, wear: [0.6, 1], o: { pin: 1 },
      labels: [{ at: [100, -228], text: 'WEAR PIN', sub: 'FLUSH = REPLACE THE BRAKE', dx: -150, dy: -320, proj: 1 }] },
    { line: 13, view: 'B', cam: WHEEL, spin: 0.3, squeeze: 1, heat: [0, 0.4], o: {} },
    { line: 14, view: 'B', cam: WHEEL, spin: 0.2, squeeze: 1, heat: [0.4, 1], o: { stack: 1 }, panel: 'temp' },
    { line: 15, view: 'B', cam: TOP, squeeze: 1, heat: 1, melt: [0.3, 1], tyreHot: 1, o: { plug: 1 },
      labels: [{ at: [-301, -230], text: 'FUSE PLUG', sub: 'MELTS AND LETS THE GAS OUT', dx: -10, dy: -330, proj: 1 }] },
    { line: 16, view: 'A', cam: LANDING, roll: 6500, o: { brake: 1, hot: 1 },
      labels: [{ at: [19850, -2860, 300], text: 'CERTIFICATION TEST', sub: 'MAX WEIGHT, FULLY WORN BRAKES', dx: -330, dy: 260 }] },
    { line: 17, view: 'A', cam: GEAR, camT: 2.4, roll: 0, o: { brake: 1, hot: 1 }, stamp: 'NO HELP' },
    { line: 18, ch: 3, view: 'A', cam: PLANE, roll: 0, o: { fanSpin: 1, engine: 1 },
      labels: [{ at: [11500, -4900, 1480], text: 'CFM56-7B', sub: 'ALREADY ON OUR CHANNEL', dx: -200, dy: 230 }] },
    { line: 19, view: 'A', cam: PLANE, roll: 0, cta: 1, tease: 1, o: { fanSpin: 1 } },
  ];
  const api = { BEATS, CH };
  if (typeof module !== 'undefined') module.exports = api; else { root.BEATS = BEATS; root.CH = CH; }
})(this);
