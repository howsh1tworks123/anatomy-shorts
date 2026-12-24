# Writes youtube.json with chapter times from the rendered chapters (chapters.json, written by join.py): python3 meta.py
import json, os
D = os.path.dirname(os.path.abspath(__file__)); N = json.load(open(D + '/chapters.json'))
CH = ['How crude oil becomes fuel, plastic and tires', "What's in the barrel", 'Arriving at the refinery', 'The tower that sorts it', 'The heavy end', 'The cracker', "Gasoline that doesn't knock", 'Getting the sulfur out', 'Gasoline, diesel and jet fuel',
      'Getting it to the pump', 'How a road is made', 'How plastic is made', 'Rubber', 'Building a tire', 'When it goes wrong: Texas City', 'What comes out in the end', 'One last look']
ts = lambda s: f"{int(s // 60)}:{int(s % 60):02d}"
chap = '\n'.join(f"{ts(sum(N[:i]) / 30)} {c}" for i, c in enumerate(CH))
desc = f"""How does crude oil become gasoline, diesel, roads, plastic and tires? We follow one barrel from the seabed to a car on the road, and take the machines apart on the way.

You'll see how a tower sorts oil by the length of its molecules, how a glowing powder cuts the long ones into gasoline, and how the sulfur gets out. Then why gasoline and diesel burn so differently, how the fuel gets to the pump, and how the handle knows when your tank is full.

The second half is everything else in the car. The road is the part of the oil that never boiled. The dashboard is a gas that was turned into long chains. The tires are half tree and half oil, and they're black because of soot. We also look at what went wrong in Texas City in 2005, and at what happens to the oil after you burn it.

The refinery we follow is Mongstad in Norway, with oil from the Johan Sverdrup field. Sources include Equinor, the Norwegian Offshore Directorate, the US Energy Information Administration, the IEA, Penn State, the US Chemical Safety Board, USGS and the US Tire Manufacturers Association. Numbers are rounded, some are calculated from the published ones, and the drawings are simplified and not always to scale.

Chapters
{chap}

If you learned something, like and subscribe for more machines, explained.

#oil #refinery #howitsmade #engineering #howitworks"""
json.dump({'file': 'oil.mp4', 'title': 'How Crude Oil Becomes Fuel, Plastic and Tires', 'description': desc,
  'tags': ['how crude oil becomes gasoline', 'crude oil', 'oil refinery', 'how oil refining works', 'how gasoline is made', 'how diesel is made', 'gasoline vs diesel', 'fractional distillation', 'catalytic cracking', 'octane', 'how plastic is made', 'how tires are made',
           'why are tires black', 'vulcanization', 'carbon black', 'how asphalt is made', 'bitumen', 'jet fuel', 'petrol', 'gas pump', 'refinery', 'how its made', 'how it works', 'how sht works'],
  'categoryId': '28', 'privacy': 'private', 'madeForKids': False, 'containsSyntheticMedia': False, 'thumbnail': 'thumbnail.png'}, open(D + '/youtube.json', 'w'), indent=2, ensure_ascii=False)
print(chap); print(len(desc), 'characters')
