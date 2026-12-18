// Beats for the breaker box Short: one beat per narration line of scripts/everyday-shorts/breaker.md, some on a word.
// Views (breaker.js): U the box with its cover off, M one breaker cut in half, R the RCD's iron ring.
// Lines are found by their opening words in audio/timing.json (the narrator splits a script line at each full stop).
(function (root) {
  const B = root.Breaker, P = (v, q) => B['K' + v].P(q);
  const LN = p => { const i = root.TIMING.findIndex(x => x.text.startsWith(p)); if (i < 0) throw new Error('no line ' + p); return i; };
  const at = (v, q, w) => ({ p: P(v, q), w });
  const HOOK = { fit: 'U', pad: 0.13, dy: -0.2 }, FULLU = { fit: 'U', pad: 0.03 }, FULLM = { fit: 'M', pad: 0.06 }, FULLR = at('R', [-10, 0, -40], 400);
  const TAILS = at('U', [-122, -8, 238], 230), MS = at('U', [-112, -30, 148], 165), RCD = at('U', [-78, -30, 148], 165), BUS = at('U', [-10, -24, 170], 290);
  const ROW = at('U', [10, -36, 135], 235), NBAR = at('U', [70, 30, 228], 240), EBAR = at('U', [-118, 30, 52], 230), ONE = at('U', [B.MCBX(3), -40, 150], 64);
  const COIL = at('M', [16, 0, 62], 52), BIM = at('M', [33, 0, 38], 62), TRIP = at('M', [36, 0, 48], 78), CONT = at('M', [18, 0, 50], 48), CHUTE = at('M', [14, 0, 38], 48);
  const RING = at('R', [0, 0, 20], 260), LEAK = at('R', [-45, 0, -110], 300), TEST = at('R', [-40, 0, 40], 300);
  const CH = ['BREAKER BOX', 'THE BOX', 'THE BREAKER', 'THE RCD'];
  const META = { tag: 'ELECTRICITY  /  BREAKER BOX', title: 'BREAKER BOX', q: 'HOW DOES A', big1: 'BREAKER BOX', big2: 'WORK?', sub: '', titleBeats: 1 };
  const U = B.UP, M = B.MP, R = B.RP;
  const BEATS = [
    // CH0 hook: the question on screen from frame 0, the whole box under it
    { line: 0, ch: 0, view: 'U', cam: HOOK, ms: 0, flow: 1, spd: 30 },
    { line: LN('Inside is a row'), view: 'U', cam: FULLU, o: { lit: { ms: 1, rcd: 1, mcb: 'all' } }, readout: 'A EUROPEAN 230 V BOX, COVER OFF' },
    // CH1 the box
    { line: LN('Power comes in'), ch: 1, view: 'U', cam: TAILS, o: { lit: { tails: 1 } }, readout: 'THE LIVE WIRE CARRIES THE CURRENT IN',
      labels: [{ at: U.tails, text: 'METER TAILS', sub: 'LIVE AND NEUTRAL, IN FROM THE METER', dx: 120, dy: -160 }] },
    { line: LN('First it hits'), view: 'U', cam: MS, o: { lit: { ms: 1 } }, readout: 'A TWO-POLE SWITCH: IT CUTS LIVE AND NEUTRAL',
      labels: [{ at: U.ms, text: 'MAIN SWITCH', sub: 'NEVER TRIPS ON ITS OWN', dx: 140, dy: -330 }] },
    { line: LN('Flip it'), word: 'flip', view: 'U', cam: FULLU, ms: [0, 1], rampD: 0.5, o: { lit: { ms: 1 } }, readout: 'MAIN SWITCH OFF: NOTHING DOWNSTREAM IS LIVE' },
    { line: LN('Then the R C D'), view: 'U', cam: RCD, ms: 0, o: { lit: { rcd: 1 } }, readout: 'RCD: RESIDUAL CURRENT DEVICE',
      labels: [{ at: U.rcd, text: 'RCD', sub: 'TRIPS AT 30 mA OF LEAKAGE', dx: 140, dy: -330 }, { at: U.test, text: 'TEST', dx: 160, dy: 230 }] },
    { line: LN('A copper comb'), view: 'U', cam: BUS, o: { lit: { bus: 1 } }, readout: 'ONE COPPER BAR, A PIN INTO EACH BREAKER',
      labels: [{ at: U.bus, text: 'BUSBAR', sub: 'LIVE ALONG THE TOP', dx: -120, dy: -300 }] },
    { line: LN('Each breaker guards'), view: 'U', cam: ROW, circFlow: 1, o: { circFlow: 1 }, readout: 'EACH BREAKER IS SIZED FOR ITS WIRE' },
    { line: LN('Each breaker guards'), word: 'lights', lblD: 0.05, view: 'U', cam: ROW, o: { circFlow: 1, lit: { mcb: { 0: 1, 1: 1 }, circ: 1 } }, readout: 'LIGHTS: 6 A, THIN WIRE',
      labels: [{ at: U.mcb(0), text: 'LIGHTS', sub: '6 A', dx: -60, dy: -330 }] },
    { line: LN('Each breaker guards'), word: 'sockets', lblD: 0.05, view: 'U', cam: ROW, o: { circFlow: 1, lit: { mcb: { 2: 1, 3: 1, 4: 1 }, circ: 1 } }, readout: 'SOCKETS: 16 A',
      labels: [{ at: U.mcb(3), text: 'SOCKETS', sub: '16 A', dx: -80, dy: -330 }] },
    { line: LN('Each breaker guards'), word: 'oven', lblD: 0.05, view: 'U', cam: ROW, o: { circFlow: 1, lit: { mcb: { 6: 1 }, circ: 1 } }, readout: 'OVEN: 32 A, THICK WIRE',
      labels: [{ at: U.mcb(6), text: 'OVEN', sub: '32 A', dx: -60, dy: -330 }] },
    { line: LN('Neutral wires'), view: 'U', cam: NBAR, o: { lit: { nbar: 1, nw: 1 } }, readout: 'EVERY NEUTRAL MEETS HERE',
      labels: [{ at: U.nbar, text: 'NEUTRAL BAR', sub: 'CURRENT BACK FROM EVERY CIRCUIT', dx: -260, dy: -290 }] },
    { line: LN('Neutral wires'), word: 'green', view: 'U', cam: EBAR, o: { lit: { ebar: 1, ew: 1 } }, readout: 'EARTH: A SAFE PATH TO THE GROUND',
      labels: [{ at: U.ebar, text: 'EARTH BAR', sub: 'GREEN AND YELLOW WIRES', dx: 40, dy: -330 }] },
    // CH2 the breaker, cut in half
    { line: LN('Cut a breaker'), ch: 2, view: 'U', cam: ONE, o: { lit: { mcb: { 3: 1 } } } },
    { line: LN('Cut a breaker'), word: 'current', view: 'M', cam: FULLM, I: 1, spd: 6, open: 0, heat: 0, readout: 'ONE BREAKER, CUT DOWN THE MIDDLE',
      labels: [{ at: M.coil, text: 'COIL', dx: -60, dy: -330 }, { at: M.contacts, text: 'CONTACTS', dx: -140, dy: 260 }, { at: M.bim, text: 'STRIP', dx: 120, dy: 160 }] },
    { line: LN('That strip is two'), view: 'M', cam: BIM, o: { lit: { bimetal: 1 } }, readout: 'A BIMETAL STRIP: BRASS ON ONE SIDE, STEEL ON THE OTHER',
      labels: [{ at: M.bim, text: 'BIMETAL', sub: 'TWO METALS, WELDED FACE TO FACE', dx: -440, dy: -330 }] },
    { line: LN('Plug in too much'), view: 'M', cam: BIM, I: 1.6, spd: 9, heat: [0, 0.8], rampD: 4, o: { lit: { bimetal: 1 } }, readout: 'OVERLOAD: TOO MUCH CURRENT FOR THE WIRE',
      labels: [{ at: M.bim, text: 'HOT', sub: 'ONE SIDE GROWS MORE: IT BENDS', dx: -420, dy: -330 }] },
    { line: LN('After a few seconds'), view: 'M', cam: TRIP, heat: [0.8, 1], rampD: 1.2, o: { lit: { latch: 1 } }, readout: 'SECONDS FOR A BIG OVERLOAD, MINUTES FOR A SMALL ONE',
      labels: [{ at: M.latch, text: 'LATCH', sub: 'THE STRIP PUSHES IT FREE', dx: -400, dy: -330 }] },
    { line: LN('After a few seconds'), word: 'spring', view: 'M', cam: FULLM, heat: 1, open: 1, I: 0, o: { lit: { spring: 1, contacts: 1 } }, readout: 'TRIPPED: THE TOGGLE DROPS TO OFF',
      labels: [{ at: M.spring, text: 'SPRING', sub: 'SNAPS THE CONTACTS APART', dx: -300, dy: -360 }] },
    { line: LN('A short circuit'), view: 'M', cam: FULLM, open: 0, heat: 0, I: 3, spd: 40, readout: 'SHORT CIRCUIT: LIVE TOUCHES NEUTRAL' },
    { line: LN('Thousands of amps'), view: 'M', cam: COIL, I: 3, spd: 60, stamp: '1000s A', o: { lit: { coil: 1 } }, readout: 'THE STRIP WOULD TAKE FAR TOO LONG TO HEAT',
      labels: [{ at: M.coil, text: 'COIL', sub: 'A FEW TURNS OF THICK WIRE', dx: -60, dy: -330 }] },
    { line: LN('The coil becomes'), view: 'M', cam: COIL, mag: 1, o: { lit: { coil: 1 } }, readout: 'CURRENT THROUGH A COIL MAKES A MAGNET' },
    { line: LN('The coil becomes'), word: 'plunger', view: 'M', cam: CONT, mag: 1, plunger: 1, open: 1, I: 0, stamp: '< 0.01 s', o: { lit: { plunger: 1 } }, readout: 'SHOWN SLOWED DOWN: IT REALLY TAKES MILLISECONDS',
      labels: [{ at: M.plunger, text: 'PLUNGER', sub: 'KNOCKS THE CONTACTS OPEN', dx: -80, dy: -330 }] },
    { line: LN('Pulling the contacts'), view: 'M', cam: CONT, mag: 0, plunger: 0, open: 1, arc: 1, split: 0, o: { lit: { contacts: 1 } }, readout: 'AN ARC: AIR TURNED INTO GLOWING PLASMA',
      labels: [{ at: M.arc, text: 'ARC', sub: 'HOTTER THAN THE SUN\'S SURFACE', dx: 60, dy: 300 }] },
    { line: LN('Steel plates'), view: 'M', cam: CHUTE, arc: [1, 0], split: [0, 1], rampD: 2.6, o: { lit: { chute: 1 } }, readout: 'MANY SHORT ARCS NEED MORE VOLTAGE THAN THE MAINS HAS',
      labels: [{ at: M.chute, text: 'ARC CHUTE', sub: 'STEEL SPLITTER PLATES', dx: 160, dy: -330 }] },
    // CH3 the RCD
    { line: LN('The R C D is'), ch: 3, view: 'R', cam: FULLR, arc: 0, split: 0, open: 0, spd: 40, flow: 1, leak: 0, trip: 0, test: 0, person: 0, fluxShow: 0, lamp: 1, readout: 'INSIDE THE RCD' },
    { line: LN('Live and neutral both'), view: 'R', cam: RING, o: { lit: { ring: 1 } }, readout: 'LIVE GOES OUT TO THE LAMP, NEUTRAL BRINGS IT BACK',
      labels: [{ at: R.ring, text: 'IRON RING', dx: -420, dy: -300 }] },
    { line: LN('Normally the current'), view: 'R', cam: RING, fluxShow: 1, stamp: '0 mA', readout: 'OUT 10.000 A  /  BACK 10.000 A',
      labels: [{ at: R.live, text: 'OUT', dx: -300, dy: -200 }, { at: R.neutral, text: 'BACK', dx: 120, dy: -200 }] },
    { line: LN('But if some of it'), view: 'R', cam: LEAK, person: 1, leak: [0, 1], rampD: 1.5, o: { lit: { person: 1 } }, readout: 'OUT 10.030 A  /  BACK 10.000 A',
      labels: [{ at: R.person, text: 'LEAK', sub: 'THROUGH YOU, TO EARTH', dx: 60, dy: 260 }] },
    { line: LN('A coil on the ring'), view: 'R', cam: FULLR, person: 1, leak: 1, stamp: '30 mA', o: { lit: { coil: 1 } }, readout: '30 mA MISSING: THE COIL FEELS THE DIFFERENCE',
      labels: [{ at: R.coil, text: 'SENSE COIL', dx: 120, dy: -330 }] },
    { line: LN('A coil on the ring'), word: 'trips', view: 'R', cam: FULLR, trip: 1, o: { lit: { relay: 1, contacts: 1 } }, readout: 'TRIPPED IN WELL UNDER A THIRD OF A SECOND',
      labels: [{ at: R.relay, text: 'TRIP RELAY', sub: 'OPENS LIVE AND NEUTRAL', dx: -300, dy: -360 }] },
    { line: LN('The test button'), view: 'R', cam: TEST, trip: 0, leak: 0, person: 0, test: 1, o: { lit: { test: 1 } }, readout: 'A RESISTOR AROUND THE RING: A FAKE LEAK',
      labels: [{ at: R.test, text: 'TEST BUTTON', sub: 'CURRENT THAT SKIPS THE RING', dx: 80, dy: -330 }] },
    { line: LN('Press it every'), view: 'R', cam: FULLR, test: 1, trip: 1, o: { lit: { contacts: 1 } }, readout: 'IF IT DOESN\'T TRIP, CALL AN ELECTRICIAN' },
    // ends on the opening shot, for the loop
    { line: LN('Like and subscribe'), view: 'U', cam: HOOK, test: 0, trip: 0, ms: 0, flow: 1, spd: 30, I: 1, heat: 0, open: 0, cta: 1 },
  ];
  const api = { BEATS, CH, META };
  if (typeof module !== 'undefined') module.exports = api; else { root.BEATS = BEATS; root.CH = CH; root.META = META; }
})(this);
