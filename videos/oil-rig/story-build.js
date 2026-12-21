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
  const BEATS = [
    { line: 0, ch: 0, view: 'P', cam: at('P', [0, -20, 60], 900), ...P0, build: 9, o: { noSeis: 1 } },
    { line: 1, view: 'P', cam: PTOPS, build: 9, stamp: 'JOHAN SVERDRUP', o: { noSeis: 1 } },
    { line: 2, view: 'J', cam: JSHIPF, haul: [0, 0.25], build: 0, o: { noJacket: 1, shipOn: 1 } },
    { line: 3, view: 'J', cam: JFLEET, o: { noJacket: 1, fleet: 1, thialf: 1 }, stamp: 'THE FLEET' },
    { line: 4, view: 'P', cam: PSEA, build: 0, o: { noSeis: 1 } },
    { line: 5, view: 'D', cam: DTMPL, build: 0, o: { tmpl: 1, lit: { template: 1 } }, stamp: '2015', labels: [{ at: [16, -11, -92], text: 'DRILLING TEMPLATE', dx: 80, dy: -60 }] },
    { line: 6, view: 'J', cam: JTMPL, tdown: [0, 1], o: { noJacket: 1, tmplOn: 1, lit: { template: 1 } }, stamp: '280 T · 8 WELL SLOTS', labels: [{ at: [30, 180, 70], text: 'THIALF', sub: 'CRANE SHIP', dx: 90, dy: -110 }] },
    { line: 7, view: 'D', cam: DALL, heave: 1, dp: 1, mud: 1, spinV: 100, o: { tmpl: 1 }, stamp: '2016 · DEEPSEA ATLANTIC' },
    { line: 8, view: 'P', cam: PJACK, build: [0, 1.9], o: { noSeis: 1 } },
    { line: 9, view: 'P', cam: PJACK, build: [1.9, 3.95], o: { noSeis: 1, lit: { jacket: 1 } } },
    { line: 10, view: 'P', cam: PRPJ, build: 3.95, ln: 0, pile: 0, mods: 0, lo: 0, o: { noSeis: 1, lit: { rp: 1 } }, stamp: '140 M · 26,000 T' },
    { line: 11, view: 'J', cam: JLO, ln: 0, pile: 0, mods: 0, lo: 0, o: { loOn: 1, lit: { jacket: 1 } }, stamp: 'BUILT IN VERDAL' },
    { line: 12, view: 'J', cam: JLO, lo: [0, 1], o: { loOn: 1, lit: { barge: 1 } }, stamp: 'H-851 · 260 M' },
    { line: 13, view: 'J', cam: JTUG, o: { tugs: 1, lit: { tugs: 1 } }, stamp: 'TUGBOATS' },
    { line: 14, view: 'J', cam: JWIDE, ln: [0, 0.22], o: { thialf: 1 }, stamp: 'LAUNCH' },
    { line: 15, view: 'J', cam: JROCK, ln: [0.22, 0.45], o: { thialf: 1, lit: { rocker: 1 } }, stamp: 'ROCKER ARM' },
    { line: 16, view: 'J', cam: JFLOAT, ln: 0.45, o: { thialf: 1, lit: { tanks: 1 } }, labels: [{ at: [0, -28, -10], text: 'FLOTATION TANKS', dx: -360, dy: 90 }] },
    { line: 17, view: 'J', cam: JTHI, ln: 0.45, o: { thialf: 1, lit: { thialf: 1 } }, stamp: 'SEMI-SUBMERSIBLE', labels: [{ at: [30, 180, 70], text: 'THIALF', sub: 'CRANE SHIP', dx: 90, dy: -110 }] },
    { line: 18, view: 'J', cam: JCRANE, ln: 0.45, o: { thialf: 1, lit: { cranes: 1 } }, stamp: '2 × 7,100 T CRANES' },
    { line: 19, view: 'J', cam: JUP, ln: [0.5, 0.86], o: { thialf: 1, lit: { cranes: 1 } } },
    { line: 20, view: 'J', cam: JDOWN, ln: [0.86, 1], o: { thialf: 1 }, stamp: '115 M OF WATER' },
    { line: 21, view: 'J', cam: JPILE, ln: 1, pile: [0, 0.4], o: { thialf: 1, lit: { piles: 1 } }, stamp: '24 PILES' },
    { line: 22, view: 'J', cam: JHAM, pile: [0.4, 0.8], o: { thialf: 1, lit: { hammer: 1 } }, stamp: 'HYDRAULIC HAMMER' },
    { line: 23, view: 'J', cam: JPILE, pile: [0.8, 1], o: { thialf: 1, lit: { piles: 1 } }, stamp: '> 9,000 T OF PILES' },
    { line: 24, view: 'J', cam: JSHIPF, haul: [0.1, 0.35], o: { noJacket: 1, shipOn: 1 } },
    { line: 25, view: 'J', cam: JSHIPF, haul: [0.35, 0.55], o: { noJacket: 1, shipOn: 1, lit: { topside: 1 } }, stamp: 'SAMSUNG · SOUTH KOREA' },
    { line: 26, view: 'J', cam: JSHIP, haul: [0.55, 1], fo: 1, o: { noJacket: 1, shipOn: 1, lit: { ship: 1 } }, stamp: '~6 WEEKS AT SEA' },
    { line: 27, view: 'J', cam: JFO, fo: 1, o: { noJacket: 1, foOn: 1, lit: { ship: 1 } }, stamp: 'BOKA VANGUARD' },
    { line: 28, view: 'J', cam: JFO, fo: [1, 0], o: { noJacket: 1, foOn: 1, lit: { barge: 1 } }, stamp: 'FLOAT ON · FLOAT OFF' },
    { line: 29, view: 'P', cam: PDLQ, build: 9, o: { noSeis: 1, lit: { d: 1, lq: 1 } }, stamp: 'HAUGESUND · STORD' },
    { line: 30, view: 'J', cam: JDECK, ln: 1, pile: 1, mods: [0, 3], o: { thialf: 1, lit: { deck: 1 } }, stamp: 'APRIL 2018', build: 6 },
    { line: 31, view: 'I', cam: IFAR, ps: [0, 0.6], top: 1, carry: 1, lay: 0, o: { psOn: 1 }, stamp: 'PIONEERING SPIRIT' },
    { line: 32, view: 'I', cam: IFAR2, ps: [0.6, 0.8], o: { psOn: 1, lit: { ship: 1 } }, stamp: '382 × 124 M' },
    { line: 33, view: 'I', cam: ISLOT, ps: [0.8, 1], o: { psOn: 1, lit: { beams: 1 } }, stamp: 'LIFTING BEAMS' },
    { line: 34, view: 'I', cam: ISLOT, ps: 1, top: [1, 0], carry: 1, o: { psOn: 1, lit: { topside: 1 } }, stamp: 'JUNE 2018 · 22,000 T' },
    { line: 35, view: 'I', cam: IPICK, top: [0, 1], o: { psOn: 1, pick: 1, noJacket: 1, lit: { barge: 1 } }, stamp: 'BØMLAFJORDEN' },
    { line: 36, view: 'P', cam: PP1, build: [6, 7], o: { noSeis: 1, lit: { p1: 1 } }, stamp: 'MARCH 2019 · ~26,000 T' },
    { line: 37, view: 'P', cam: PLQ, build: [7, 8], o: { noSeis: 1, lit: { lq: 1 } }, stamp: '18,000 T · 3.5 HOURS' },
    { line: 38, view: 'P', cam: PBR, build: [8, 9], o: { noSeis: 1, lit: { bridge: 1 } } },
    { line: 39, view: 'P', cam: PPIPE, build: 9, lay: 0, o: { noSeis: 1 } },
    { line: 40, view: 'I', cam: ILAY, lay: [0, 0.3], o: { layOn: 1, noTop: 1, noJacket: 1, lit: { pipe: 1 } }, stamp: '283 KM · TO MONGSTAD' },
    { line: 41, view: 'I', cam: ICAST, lay: [0.3, 0.45], o: { layOn: 1, noTop: 1, noJacket: 1, lit: { pipelay: 1 } }, stamp: 'CASTORONE' },
    { line: 42, view: 'I', cam: IPSV, lay: [0.45, 0.6], o: { layOn: 1, noTop: 1, noJacket: 1, psvOn: 1, lit: { psv: 1 } } },
    { line: 43, view: 'P', cam: PPIPE, o: { noSeis: 1, lit: { gaspipe: 1 } }, stamp: '156 KM' },
    { line: 44, view: 'I', cam: ICAB, cab: [0, 0.5], o: { cableOn: 1, noTop: 1, noJacket: 1, lit: { cable: 1 } }, stamp: '~200 KM OF CABLE' },
    { line: 45, view: 'I', cam: ICAB2, cab: [0.5, 1], o: { cableOn: 1, noTop: 1, noJacket: 1, lit: { cableship: 1 } }, stamp: 'NKT VICTORIA' },
    { line: 46, view: 'P', cam: PALL, power: 1, stamp: 'OCTOBER 2018', o: { noSeis: 1 } },
    { line: 47, view: 'S', cam: SALL, flow: 0, levels: 0, stamp: 'HOOK-UP' },
    { line: 48, view: 'P', cam: PALL, ...P0, power: 1, oil: [0, 1], stamp: '5 OCTOBER 2019', o: { noSeis: 1 } },
    { line: 49, view: 'P', cam: PALL, power: 1, oil: 1, gas: 1, stamp: 'FIRST OIL', o: { noSeis: 1 } },
  ];
  root.BEATS = BEATS; root.CH = CH; root.INTRO_END = -1; root.NOEND = 1;
  root.TITLE = [['HOW DO YOU BUILD', 100, 60, '#f5ecc2'], ['A CITY', 230, 140, '#f5ecc2'], ['OF STEEL?', 360, 140, '#f3a257']];
})(typeof window !== 'undefined' ? window : globalThis);
