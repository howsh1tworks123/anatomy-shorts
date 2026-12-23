# Writes youtube.json with chapter times from the rendered chapters (chapters.json, written by join.py): python3 meta.py
import json, os
D = os.path.dirname(os.path.abspath(__file__)); N = json.load(open(D + '/chapters.json'))
CH = ['How does a nuclear submarine work?', 'How it dives', 'The hull and the pressure', 'The reactor', 'What makes it move', 'How it stays silent', 'Sonar: seeing with sound', 'Finding the way without GPS', 'Under the ice',
      'Making air and water', 'Three months in a tube', 'Torpedoes', 'The missile submarine', 'How to find one', 'When it goes wrong: Thresher and Kursk', 'Getting out', 'Building one', 'One last look']
ts = lambda s: f"{int(s // 60)}:{int(s % 60):02d}"
chap = '\n'.join(f"{ts(sum(N[:i]) / 30)} {c}" for i, c in enumerate(CH))
desc = f"""How does a nuclear submarine work? We cut one open, from the propulsor at the back to the sonar at the front. The boat is a Virginia class submarine, 115 metres long, with a reactor that runs for 33 years on the same fuel.

You'll see how air and water in the tanks make a ship sink on purpose, why the hull has to be round, how a small reactor turns into steam and speed, and how the crew hides the noise. Then how they see with sound, find their way without GPS, come up through the ice, make air out of sea water, and live on top of their own food for three months.

The second half is about what it's made for, and what can go wrong. Torpedoes, missiles, and how you find a boat that doesn't want to be found. What happened to the USS Thresher and the Kursk, how a crew gets out, and how a submarine is built and taken apart.

A lot about these boats is secret, so this video only uses published numbers and says when a number isn't public. Sources include the US Navy, the Congressional Research Service, NASA, the NTSB, the US National Research Council, DOSITS and the Federation of American Scientists. Numbers are rounded, some are calculated from the published ones, and the drawings are simplified and not always to scale.

Chapters
{chap}

If you learned something, like and subscribe for more machines, explained.

#submarine #nuclearsubmarine #engineering #howitworks #navy"""
json.dump({'file': 'submarine.mp4', 'title': 'How Does a Nuclear Submarine Work? Every Part, From Reactor to Sonar', 'description': desc,
  'tags': ['how does a nuclear submarine work', 'nuclear submarine', 'submarine', 'how submarines work', 'how do submarines dive', 'virginia class submarine', 'ohio class submarine', 'submarine reactor', 'nuclear reactor', 'sonar', 'ballast tanks',
           'pump jet', 'torpedo', 'trident missile', 'submarine life', 'inside a submarine', 'crush depth', 'uss thresher', 'kursk', 'submarine rescue', 'periscope', 'navy', 'how it works', 'how sht works'],
  'categoryId': '28', 'privacy': 'private', 'madeForKids': False, 'containsSyntheticMedia': False, 'thumbnail': 'thumbnail.png'}, open(D + '/youtube.json', 'w'), indent=2, ensure_ascii=False)
print(chap); print(len(desc), 'characters')
