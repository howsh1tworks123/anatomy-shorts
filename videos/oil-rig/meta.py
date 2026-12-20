# Writes youtube.json with chapter times from the narration timing: python3 meta.py
import json, os
D = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(D + '/audio/timing.json'))
CH = [(0, 'How does an oil rig work?'), (9, 'Types of rigs: jack-up, semi-sub, drillship, jacket, concrete, spar, TLP, FPSO'), (47, 'Finding oil: traps and seismic surveys'),
      (72, 'The drilling rig: Deepsea Atlantic'), (152, 'When it goes wrong: kicks, blowout preventers and Deepwater Horizon'), (183, 'The production platform: Johan Sverdrup'),
      (235, 'Building and installing: Pioneering Spirit and Troll A'), (264, 'Life on board'), (283, 'The end of a platform'), (294, 'How it all works')]
ts = lambda s: f"{int(s // 60)}:{int(s % 60):02d}"
chap = '\n'.join(f"{ts(0 if l == 0 else T[l]['start'] - 0.15)} {name}" for l, name in CH)
desc = f"""How does an oil rig work? We take two real machines apart, from the seabed to the helideck: the drilling rig Deepsea Atlantic, a semi-submersible held still by computers and thrusters, and Johan Sverdrup, one of the biggest oil fields in the North Sea.

What's inside: the whole family of rigs and why water depth decides which one you use (jack-ups, semi-submersibles, drillships, steel jackets, Troll A and Hibernia in concrete, spars, tension leg platforms and FPSOs). How oil gets trapped in rock, and how seismic surveys find it with sound. How you drill two kilometres into rock from a floating rig: dynamic positioning, the riser, the derrick and top drive, diamond bits, heave compensation, tripping, drilling mud, casing and cement, horizontal wells, perforating and the downhole safety valve.

Then what happens when the pressure wins: kicks, the blowout preventer (annular, pipe rams and blind shear rams) and the Deepwater Horizon blowout of 2010, when buckled pipe kept the shear rams from closing. After that, the production platform: Christmas trees, water injection and gas lift, separators, export pipelines to shore, flares, emergency shutdown, and power from shore. Plus how platforms are built and installed (the 22,000-tonne lift by Pioneering Spirit, the 472-metre Troll A towed out to sea), life on board, and how a platform is taken apart at the end.

Sources include Equinor, the Norwegian Offshore Directorate (Sodir) and Norsk Petroleum, Odfjell Drilling, Allseas, Shell, and the US Chemical Safety Board and BOEM reports on Macondo. Numbers are rounded, depths are compressed in the drawings, and the drawings move slower than the real thing.

Chapters
{chap}

If you learned something, like and subscribe for more machines, explained.

#oilrig #offshore #engineering #howitworks #drilling #northsea"""
json.dump({'file': 'oil-rig.mp4', 'title': "How Does an Oil Rig Work? Drilling 2 km Into Rock From a Floating Rig", 'description': desc,
  'tags': ['how does an oil rig work', 'oil rig', 'offshore oil rig', 'oil platform', 'how oil drilling works', 'semi-submersible', 'jack-up rig', 'drillship', 'fpso',
           'blowout preventer', 'deepwater horizon', 'johan sverdrup', 'deepsea atlantic', 'troll a', 'pioneering spirit', 'drilling mud', 'oil well', 'north sea oil',
           'offshore engineering', 'how it works', 'how sht works'],
  'categoryId': '28', 'privacy': 'private', 'madeForKids': False, 'containsSyntheticMedia': False, 'thumbnail': 'thumbnail.png'}, open(D + '/youtube.json', 'w'), indent=2, ensure_ascii=False)
print(chap)
