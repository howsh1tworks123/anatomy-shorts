// Beats for the vertical Short of "How Johan Sverdrup was built" (VERT=1 render.js, STORY=story-build-short.js,
// AUDIO_DIR=build-short-audio). Script: scripts/oil-rig-build-short.md. Cameras and drawings are the 16:9 cut's; the original header follows.
// Beats for "How Johan Sverdrup was built" (16:9), a separate cut: one beat per narration line of
// scripts/oil-rig-build.md (split into sentences the way narrate.py splits them). Views (rig.js): J the jacket launch,
// upending, piling, deck modules and the heavy transport ship; P the field centre going up in stages (build), D the
// drilling template under Deepsea Atlantic, I Pioneering Spirit and the pipelay ship, S the process plant.
// State keys are eased globally, so a value a P shot needs is set on the beat before it while another view is showing.
(function (root) {
  const R = root.Rig;
  const K = { D: R.KD, P: R.KP, I: R.KI, J: R.KJ, S: R.KS };
  const at = (v, p, w) => ({ p: K[v].P(p), w });
  const pr = (p, w) => ({ p, w });
  const IP = R.IPT, PX = R.PX, JS = R.JSEA;
  // P the field centre (phase 1 only: p2 = 0)
  const PALL = at('P', [0, -20, -20], 900), PSEA = at('P', [0, -60, -115], 820), PJACK = at('P', [-50, 0, -45], 620), PRPJ = at('P', [105, 0, -45], 300),
    PTOPS = at('P', [-50, 0, 40], 640), PP1 = at('P', [0, 0, 45], 300), PLQ = at('P', [-210, 0, 45], 280), PBR = at('P', [-50, 0, 40], 520), PPIPE = at('P', [250, -110, -115], 560),
    PDLQ = at('P', [-160, 0, 50], 420);
  // J the jacket and Thialf
  const JBARGE = at('J', [210, 0, 25], 460), JWIDE = at('J', [100, 70, 10], 640), JFLOAT = at('J', [70, 30, 0], 440), JUP = at('J', [30, 70, 10], 600), JDOWN = at('J', [10, 40, -40], 560),
    JPILE = at('J', [-10, -10, JS + 10], 260), JDECK = at('J', [15, 60, 35], 440), JSHIPF = at('J', [330, -10, 15], 640), JSHIP = at('J', [120, -10, 15], 560);
  // D, I, S
  const DTMPL = at('D', [0, 0, -92], 90), DALL = pr([0, 8], 620);
  const IFAR = at('I', [200, 0, 10], 720), ISLOT = at('I', [0, 0, 30], 260), IPIPE = at('I', [-170, -260, -40], 460);
  const SALL = pr([3, -2], 180);
  // the fleet: the yard, tugs, Thialf close up, the hammer, float-on, Castorone, the cable ship
  const JFLEET = at('J', [90, -40, 10], 720), JTMPL = at('J', [10, 80, 0], 560), JLO = at('J', [420, 0, 20], 620), JTUG = at('J', [300, 0, 20], 640), JROCK = at('J', [110, 0, 5], 420),
    JTHI = at('J', [30, 160, 0], 540), JCRANE = at('J', [20, 80, 60], 380), JHAM = at('J', [-30, -25, -60], 320), JFO = at('J', [120, -10, 10], 660);
  const IFAR2 = at('I', [200, 0, 10], 780), IPICK = at('I', [40, 0, 20], 380), ILAY = at('I', [-140, -260, -20], 580), ICAST = at('I', [-150, -260, 5], 400), IPSV = at('I', [-110, -300, 0], 360),
    ICAB = at('I', [-90, -150, -20], 440), ICAB2 = at('I', [-50, -150, 5], 280);
  const CH = ['BUILDING JOHAN SVERDRUP'];
  const P0 = { p2: 0, oil: 0, gas: 0, power: 0, seismic: 0, inj: 0, flare: 0.1, heliT: 0, ship: 0 };
  // vertical framing: shift a 16:9 shot's centre by (dx, dy) of its width, and show vw of its width
  const V = (c, dx = 0, dy = 0, vw) => ({ p: [c.p[0] + dx * c.w, c.p[1] + dy * c.w], w: c.w, vw });
  const BEATS = [
    { line: 0, ch: 0, view: 'P', cam: at('P', [0, -20, 60], 900), ...P0, build: 9, o: { noSeis: 1 } },
    { line: 1, view: 'P', cam: V(PTOPS, 0.05), build: 9, stamp: 'JOHAN SVERDRUP', o: { noSeis: 1 } },
    { line: 2, view: 'J', cam: V(JSHIPF, 0.12), haul: [0, 0.25], build: 0, o: { noJacket: 1, shipOn: 1 } },
    { line: 3, view: 'P', cam: V(PJACK, 0.1), build: [0, 1.9], o: { noSeis: 1 } },
    { line: 4, view: 'P', cam: PRPJ, build: [1.9, 3.95], ln: 0, pile: 0, mods: 0, lo: 0, o: { noSeis: 1, lit: { rp: 1 } }, stamp: '140 M · 26,000 T' },
    { line: 5, view: 'J', cam: V(JLO, -0.1), lo: [0, 1], o: { loOn: 1, lit: { barge: 1 } }, stamp: 'H-851 · 260 M' },
    { line: 6, view: 'J', cam: V(JWIDE, 0.05), ln: [0, 0.45], o: { thialf: 1 }, stamp: 'LAUNCH' },
    { line: 7, view: 'J', cam: JUP, ln: [0.5, 0.86], o: { thialf: 1, lit: { cranes: 1 } }, stamp: 'THIALF' },
    { line: 8, view: 'J', cam: JDOWN, ln: [0.86, 1], o: { thialf: 1 }, stamp: '115 M OF WATER' },
    { line: 9, view: 'J', cam: JPILE, ln: 1, pile: [0, 1], o: { thialf: 1, lit: { piles: 1 } }, stamp: '24 PILES' },
    { line: 10, view: 'J', cam: V(JSHIPF, 0.05), haul: [0.1, 0.55], build: 6, o: { noJacket: 1, shipOn: 1, lit: { topside: 1 } } },
    { line: 11, view: 'I', cam: V(IFAR, 0.22), ps: [0, 0.6], top: 1, carry: 1, lay: 0, o: { psOn: 1 }, stamp: 'PIONEERING SPIRIT' },
    { line: 12, view: 'I', cam: V(IFAR2, 0.12), ps: [0.6, 0.8], o: { psOn: 1, lit: { ship: 1 } }, stamp: '382 × 124 M' },
    { line: 13, view: 'I', cam: V(ISLOT, 0.08), ps: [0.8, 1], o: { psOn: 1, lit: { beams: 1 } }, stamp: 'LIFTING BEAMS' },
    { line: 14, view: 'P', cam: PP1, build: [6, 7], o: { noSeis: 1, lit: { p1: 1 } }, stamp: 'MARCH 2019 · ~26,000 T' },
    { line: 15, view: 'P', cam: PBR, build: [7, 9], o: { noSeis: 1, lit: { bridge: 1 } } },
    { line: 16, view: 'P', cam: PALL, ...P0, power: 1, oil: [0, 1], stamp: '5 OCTOBER 2019', o: { noSeis: 1 } },
    { line: 17, view: 'P', cam: PALL, power: 1, oil: 1, gas: 1, stamp: 'FIRST OIL', o: { noSeis: 1 } },
    { line: 18, view: 'P', cam: PALL, power: 1, oil: 1, gas: 1, cta: 1, o: { noSeis: 1 } },
  ];
  root.BEATS = BEATS; root.CH = CH; root.INTRO_END = -1; root.NOEND = 1;
  root.TITLE = [['HOW DO YOU BUILD', 100, 60, '#f5ecc2'], ['A CITY', 230, 140, '#f5ecc2'], ['OF STEEL?', 360, 140, '#f3a257']];
})(typeof window !== 'undefined' ? window : globalThis);
