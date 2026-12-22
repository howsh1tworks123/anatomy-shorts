# Writes youtube.json with chapter times from the rendered chapters (chapters.json, written by join.py): python3 meta.py
import json, os
D = os.path.dirname(os.path.abspath(__file__)); N = json.load(open(D + '/chapters.json'))
CH = ['How does a nuclear plant work?', 'Splitting the atom', 'From rock to rod: mining, enriching and making the fuel', 'Inside the reactor', 'Three loops of water', 'The turbine and generator',
      'Where the heat goes: condenser and cooling tower', 'Building one: Olkiluoto 3', 'Running it, and swapping the fuel', 'What is radiation?', 'What if it goes wrong? The safety systems',
      'Three Mile Island, Chernobyl and Fukushima', 'The waste: Onkalo, 430 metres down', 'Other kinds of reactors', 'One last look']
ts = lambda s: f"{int(s // 60)}:{int(s % 60):02d}"
chap = '\n'.join(f"{ts(sum(N[:i]) / 30)} {c}" for i, c in enumerate(CH))
desc = f"""How does a nuclear power plant work? We take a real one apart, from a single splitting atom to the wire that leaves the plant: Olkiluoto 3 in Finland, a 1,600 megawatt pressurised water reactor and one of the most powerful in the world.

You'll see how an atom splits and why the pieces weigh less than before, how uranium goes from rock to fuel rod, how control rods and water keep the chain reaction steady, why the water in the reactor doesn't boil at 330 degrees, and how steam turns a 68 metre shaft 25 times a second. Then how a plant like this gets built, how the crew swaps the fuel under ten metres of water, and why that water glows blue.

The second half is about what can go wrong. Why the fuel stays hot after shutdown, what the backup systems do, and what happened at Three Mile Island, Chernobyl and Fukushima. After that: where the waste goes, other kinds of reactors, and a natural one that ran in the ground two billion years ago.

Sources include TVO, Posiva, Areva/Framatome, the World Nuclear Association, World Nuclear News, the US NRC, the IAEA, UNSCEAR, the IPCC and Our World in Data. Numbers are rounded. The drawings are simplified and not always to scale, and they move slower than the real thing.

Chapters
{chap}

If you learned something, like and subscribe for more machines, explained.

#nuclear #nuclearpower #engineering #howitworks #physics #energy"""
json.dump({'file': 'nuclear.mp4', 'title': 'How Does a Nuclear Power Plant Work? Every Part, From Atom to Wire', 'description': desc,
  'tags': ['how does a nuclear power plant work', 'nuclear power plant', 'nuclear power', 'nuclear reactor', 'how a nuclear reactor works', 'nuclear fission', 'chain reaction', 'splitting the atom', 'uranium', 'uranium enrichment', 'control rods',
           'pressurized water reactor', 'steam turbine', 'cooling tower', 'cherenkov radiation', 'chernobyl', 'fukushima', 'three mile island', 'nuclear waste', 'onkalo', 'olkiluoto 3', 'nuclear energy', 'how it works', 'how sht works'],
  'categoryId': '28', 'privacy': 'private', 'madeForKids': False, 'containsSyntheticMedia': False, 'thumbnail': 'thumbnail.png'}, open(D + '/youtube.json', 'w'), indent=2, ensure_ascii=False)
print(chap); print(len(desc), 'characters')
