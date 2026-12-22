// Beats for "Splitting the atom" (scripts/nuclear-atom.md). Drawings in nuclear.js. EVENTS ties the actions in the
// drawings to spoken words; `at(line, word, shift)` is the moment a word starts.
(function (root) {
  const O = root.Nuc, LN = p => { const i = root.TIMING.findIndex(x => x.text.startsWith(p)); if (i < 0) throw new Error('no line ' + p); return i; };
  const c = (v, q, w) => ({ p: O['K' + v].P(q), w });
  root.NOEND = 1; root.INTRO_END = -1; root.TAG = 'NUCLEAR POWER  /  PART 1';
  root.TITLE = [['HOW DO YOU', 96, 60, '#f5ecc2'], ['SPLIT AN ATOM?', 218, 124, '#f3a257']];
  root.CH = ['SPLITTING THE ATOM', 'INSIDE THE ATOM', 'THE SPLIT', 'THE ENERGY', 'THE CHAIN REACTION', 'KEEPING IT STEADY'];
  root.EVENTS = (at, end) => {
    const a = (p, w, d = 0) => at(LN(p), w, d), g0 = a('Do that', null, -0.1), c0 = a('Each one'), w2 = a('One split becomes', 'two'), w4 = a('One split becomes', 'four'), w8 = a('One split becomes', 'eight'), cr = a("That's a chain");
    const h = a('The nucleus swallows', 'swallows'), n2 = a('And two or three');
    root.SPLITS = [ { go: -0.5, hit: 0.4, split: 1.25, v: 11 },
      { go: a('So all it', null, 0.2), from: 62, hit: h, split: a('The nucleus swallows', 'snaps', 0.12), v: 11 },
      { go: n2 - 0.6, hit: n2 - 0.1, split: a('And two or three', 'new', -0.15), v: 13 } ];
    root.EV = { gens: [{ from: 0, gen: [0, 0.4, 0.75, 1.1, 1.45, 1.8].map(x => g0 + 0.45 + x) }, { from: a('Now, back') - 1, gen: [a('Each one', 'hit', -0.1), w2, w4, w8, cr + 0.35, cr + 0.95] }],
      drop: a('Now put', 'pieces', -0.2), less: a('Now put', 'missing', -0.1), energy: a('That missing', 'turned'), slam: a('The halves slam', 'slam', -0.35), pellet: a('So a single', null, 0.15), compare: a('One split gives', null, 0.2), coal: a('So a single', 'holds', -0.5),
      slowhit: a('And a slow', 'split'), water: a('The neutrons bounce', null, 0.1), slowed: a('The neutrons bounce', 'few', 0.5), steady: a('To run a power') - 2,
      bombU: a('No.', null, 0.35), fuelU: a('A bomb needs', 'reactor', -0.3), swallow: a('The rest is', 'swallows', -1.2) }; };
  const Nw = c('N', [0, 0, 6.6], 80), Nm = c('N', [0, 0, 0], 46), Nx = c('N', [0, 0, 0], 72);
  const spk = t => O.speedAt(t).toLocaleString('en-US') + ' KM/S', cs = t => { const n = O.splitCount(t); return n ? n + (n > 1 ? ' SPLITS' : ' SPLIT') : ''; };
  root.BEATS = [
    { line: 0, ch: 0, view: 'N', cam: Nw, o: { e: 0 } },
    { line: LN('Do that'), view: 'R', cam: c('R', [0, 0, 0], 250), readout: 'EVERY SPLIT CAN SET OFF THE NEXT', stamp: cs, camT: 2.4 },
    { line: LN('So how'), view: 'A', cam: c('A', [0, 0, 0], 235), readout: 'A URANIUM ATOM: 92 ELECTRONS, NOT TO SCALE' },
    // 1 inside the atom
    { line: LN('Start with'), ch: 1, view: 'A', cam: c('A', [0, 0, 0], 190), readout: 'A URANIUM ATOM: 92 ELECTRONS, NOT TO SCALE', labels: [{ at: [44, -34, 0], text: 'ELECTRONS', dx: 160, dy: 120 }] },
    { line: LN('Almost all'), view: 'A', cam: c('A', [0, 0, 0], 40), camT: 2.2, readout: '99.98% OF THE WEIGHT IS IN THE NUCLEUS' },
    { line: LN('Almost all'), word: 'tight', view: 'N', cam: Nm, o: { e: 1 }, readout: 'THE NUCLEUS: PROTONS AND NEUTRONS', labels: [{ at: [-5, -4, 3.5], text: 'PROTONS', sub: 'ORANGE', dx: -520, dy: -130 }, { at: [5, -4, -2.5], text: 'NEUTRONS', sub: 'CREAM', dx: 300, dy: 120 }] },
    { line: LN('And that ball'), view: 'D', cam: c('D', [0, 0, 0], 38000), near: 0, readout: 'IF THE ATOM WERE A STADIUM, 230 METRES LONG' },
    { line: LN('If the atom'), view: 'D', cam: c('D', [0, 0, 0], 31000), near: 0, readout: 'IF THE ATOM WERE A STADIUM, 230 METRES LONG' },
    { line: LN('If the atom'), word: 'nucleus', view: 'D', cam: c('D', [0, 0, 0.5], 7), near: 1, camT: 2.6, readout: 'THE NUCLEUS: ABOUT 1 CENTIMETRE' },
    { line: LN('Uranium'), view: 'N', cam: c('N', [0, 0, 0], 62), o: { e: 1 }, sep: 0, readout: 'URANIUM-235' },
    { line: LN('Uranium'), word: '92', view: 'N', cam: c('N', [0, 0, 0], 62), sep: 1, o: { e: 1 }, readout: '92 + 143 = 235', labels: [{ at: [-9.5, 0, 6], text: '92 PROTONS', dx: -560, dy: -60 }, { at: [9.5, 0, 6], text: '143 NEUTRONS', dx: 300, dy: -60 }] },
    { line: LN('The protons'), view: 'N', cam: Nm, sep: 0, push: 1, o: { e: 1 }, readout: 'SAME CHARGE: THEY PUSH EACH OTHER APART' },
    { line: LN('Only the nuclear'), view: 'N', cam: c('N', [0, 0, 0], 34), push: 0.25, glue: 1, o: { e: 1 }, readout: 'THE NUCLEAR FORCE HOLDS NEIGHBOURS TOGETHER' },
    { line: LN('And in a nucleus'), view: 'N', cam: Nm, push: 1, glue: 0.8, o: { e: 1 }, readout: 'PUSH AGAINST GLUE' },
    // 2 the split
    { line: LN('So all it'), ch: 2, view: 'N', cam: Nx, push: 0, glue: 0, o: { e: 1 }, readout: 'WAITING FOR ONE NEUTRON' },
    { line: LN('A neutron has'), view: 'N', cam: Nx, o: { e: 1 }, readout: 'NO CHARGE: NOTHING PUSHES IT AWAY' },
    { line: LN('The nucleus swallows'), view: 'N', cam: c('N', [0, 0, 0], 52), o: { e: 1 }, readout: 'URANIUM-236, FOR A TINY FRACTION OF A SECOND' },
    { line: LN('The two halves'), view: 'N', cam: c('N', [0, 0, 0], 100), camT: 3, o: { e: 1 }, readout: 'KRYPTON-92 AND BARIUM-141, ONE COMMON WAY TO SPLIT', stamp: '10,000+ KM/S' },
    { line: LN('And two or'), view: 'O', cam: c('N', [0, 0, 1], 60), o: { e: 2 }, readout: '2.4 NEW NEUTRONS PER SPLIT, ON AVERAGE' },
    // 3 the energy
    { line: LN('Now put'), ch: 3, view: 'B', cam: c('B', [0, 0, 41], 175), readout: 'THE TILT IS EXAGGERATED' },
    { line: LN('Together they'), view: 'B', cam: c('B', [30, 0, 42], 110), readout: 'THE MISSING BIT: 0.09% OF THE MASS', stamp: '\u22120.1%' },
    { line: LN('That missing'), view: 'B', cam: c('B', [22, 0, 44], 140), readout: 'MASS INTO ENERGY', stamp: 'E = mc\u00B2' },
    { line: LN('The halves slam'), view: 'H', cam: c('H', [0, 0, 1], 92), readout: 'THE HALVES TEAR THROUGH THE FUEL' },
    { line: LN('The halves slam'), word: 'shaking', view: 'H', cam: c('H', [0, 0, 3], 74), readout: 'SHAKING ATOMS = HEAT' },
    { line: LN('One split gives'), view: 'C', cam: c('C', [0, 0, 20], 178), readout: 'ENERGY FROM ONE ATOM, COMPARED' },
    { line: LN('So a single'), view: 'E', cam: c('E', [150, -70, 60.1], 8.2), far: 0, readout: 'ONE URANIUM FUEL PELLET, ABOUT 1 CM' },
    { line: LN('So a single'), word: 'fingertip', view: 'E', cam: c('E', [150, -70, 60.1], 7.6), far: 0, readout: 'ONE URANIUM FUEL PELLET, ABOUT 1 CM', labels: [{ at: [150.4, -70.3, 60.7], text: 'FUEL PELLET', dx: 260, dy: -120 }] },
    { line: LN('So a single'), word: 'holds', view: 'E', cam: c('E', [30, -10, 88], 590), camT: 2.2, far: 1, readout: 'ONE PELLET = ABOUT ONE TONNE OF COAL', labels: [{ at: [150, -70, 60], text: 'PELLET', dx: 120, dy: -90 }] },
    // 4 the chain reaction
    { line: LN('Now, back'), ch: 4, view: 'R', cam: c('R', [0, 0, 0], 105), readout: 'ONE NEUTRON, ONE NUCLEUS' },
    { line: LN('Each one'), view: 'R', cam: c('R', [0, 0, 0], 120), readout: 'EVERY SPLIT CAN SET OFF THE NEXT', stamp: cs },
    { line: LN('One split becomes'), view: 'R', cam: c('R', [0, 0, 0], 205), camT: 3, readout: 'EVERY SPLIT CAN SET OFF THE NEXT', stamp: cs },
    { line: LN("That's a chain"), view: 'R', cam: c('R', [0, 0, 0], 270), camT: 1.6, readout: 'EVERY SPLIT CAN SET OFF THE NEXT', stamp: cs },
    { line: LN("But there's"), view: 'M', cam: c('M', [0, 0, 0], 150), one: 0, tg: 0, readout: 'NEW NEUTRONS ARE TOO FAST' },
    { line: LN('They fly at'), view: 'M', cam: c('M', [0, 0, 0], 122), one: 0, readout: 'ALMOST ALL OF THEM MISS', stamp: '20,000 KM/S' },
    { line: LN('So the reactor'), view: 'W', cam: c('W', [0, 0, 1], 128), fill: [0, 1], readout: 'FUEL RODS, WITH WATER BETWEEN THEM' },
    { line: LN('The neutrons bounce'), view: 'W', cam: c('W', [0, 0, 0], 104), camT: 2, readout: 'FOLLOWING ONE NEUTRON', stamp: spk, labels: [{ at: [-11, -7, -7], text: 'WATER', dx: -260, dy: 150 }] },
    { line: LN('And a slow'), view: 'M', cam: c('M', [0, 0, 1], 78), one: 1, tg: 0, readout: 'HOW BIG THE TARGET LOOKS TO A FAST NEUTRON' },
    { line: LN('And a slow'), word: 'hundreds', view: 'M', cam: c('M', [0, 0, 1], 78), tg: 1, readout: 'TO A SLOW ONE: ABOUT 500 TIMES THE AREA', stamp: '\u00D7500' },
    // 5 keeping it steady
    { line: LN('To run a power'), ch: 5, view: 'T', cam: c('T', [4, 0, 0], 118), readout: 'ONE SPLIT CAUSES EXACTLY ONE MORE' },
    { line: LN('More than that'), view: 'K', cam: c('K', [18, 0, 45], 262), rod: 0.95, pow: 1.1, readout: 'MORE THAN ONE: POWER CLIMBS' },
    { line: LN('Fewer, and'), view: 'K', cam: c('K', [18, 0, 45], 262), rod: 0.02, pow: 0.04, readout: 'FEWER THAN ONE: IT DIES OUT' },
    { line: LN("That's what"), view: 'K', cam: c('K', [0, 0, 66], 165), rod: 0.45, pow: 0.45, readout: 'CONTROL RODS: BORON, OR SILVER, INDIUM AND CADMIUM', labels: [{ at: [11, -11, 100], text: 'CONTROL RODS', dx: 240, dy: -90 }] },
    { line: LN('Push them in'), view: 'K', cam: c('K', [18, 0, 45], 250), rod: 0, pow: 0.08, readout: 'RODS IN: POWER DOWN' },
    { line: LN('Pull them out'), view: 'K', cam: c('K', [18, 0, 45], 250), rod: 0.8, pow: 0.75, readout: 'RODS OUT: POWER UP' },
    { line: LN('So can it'), view: 'K', cam: c('K', [10, 0, 44], 150), rod: 0.75, pow: 0.72, readout: 'A BOMB?' },
    { line: LN('No.'), view: 'X', cam: c('X', [-22, 0, 0], 150), readout: 'EACH TRAY: 100 URANIUM ATOMS', labels: [{ at: [-56, 29, -3], text: 'BOMB', sub: 'ABOUT 90% U-235', dx: -330, dy: -70 }] },
    { line: LN('A bomb needs'), word: 'reactor', view: 'X', cam: c('X', [2, 0, 0], 150), readout: 'ORANGE: URANIUM-235, THE KIND THAT SPLITS EASILY', labels: [{ at: [34, -29, -4], text: 'REACTOR FUEL', sub: '3 TO 5% U-235', dx: 60, dy: 60 }] },
    { line: LN('The rest is'), view: 'X', cam: c('X', [34, 0, 0], 88), readout: 'URANIUM-238 SOAKS UP NEUTRONS' },
    { line: LN('What you get'), view: 'V', cam: c('V', [22, 0, 40], 215), boil: 0.35, readout: 'STEADY HEAT' },
    { line: LN('And all that'), view: 'V', cam: c('V', [24, 0, 40], 190), boil: 1, readout: 'WATER INTO STEAM, STEAM INTO MOTION' },
  ];
})(window);
