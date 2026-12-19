# Writes youtube.json with chapter times from the narration timing: python3 meta.py
import json, os
D = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(D + '/audio/timing.json'))
CH = [(0, "Why won't your car start?"), (7, 'What starting takes'), (15, 'The battery'), (27, 'Test your battery'), (35, 'The sounds: nothing, clicking, slow crank'),
      (48, 'The starter'), (55, 'Charging and the alternator'), (62, "Cranks but won't start: fuel, spark, key"), (77, 'How to jump start a car'), (86, 'The checklist')]
ts = lambda s: f"{int(s // 60)}:{int(s % 60):02d}"
chap = '\n'.join(f"{ts(0 if l == 0 else T[l]['start'] - 0.15)} {name}" for l, name in CH)
desc = f"""Why won't your car start? You turn the key and nothing happens, it clicks, or the engine turns and turns but never catches. Each sound points to a different part. We follow the power through a Toyota Camry (XV20, 1997–2001, 2.2 L 5S-FE), from the battery to the first spark, and find the one that failed.

A car battery is six lead-acid cells of about 2.1 volts each, 12.6 V in all, and the starter pulls 150 amps or more to spin a cold engine. At −18 °C a battery can lose more than half its cranking power, which is why dead batteries show up on the first frosty morning. A multimeter tells you its state in a minute: 12.6 V is full, 12.4 V about three quarters, 12.0 V nearly flat.

Rapid clicking is almost always a weak battery: the starter's solenoid pulls in, the current rush drags the voltage down, the solenoid lets go, and it repeats. One loud click with a good battery points at the starter: worn carbon brushes or burnt solenoid contacts. With the engine running, the alternator should hold 13.7–14.7 V across the battery. If the engine cranks but never fires, it is missing fuel (listen for the pump's two-second hum), spark (coil and plugs), or the immobiliser does not recognise the key's chip (a flashing security light: try the spare). And the safe order for jump leads: red on the flat battery's plus, red on the good battery's plus, black on the good battery's minus, last black on bare metal on the dead car's engine.

Numbers are typical, not exact for every car. Always follow your owner's manual, and the drawings move slower than the real thing.

Chapters
{chap}

If this saved you a tow truck, hit like and subscribe for more machines, explained.

#carwontstart #carbattery #jumpstart #diy #howitworks"""
json.dump({'file': 'car-wont-start.mp4', 'title': "Why Won't My Car Start? (Battery, Starter, Alternator Explained)", 'description': desc,
  'tags': ["car won't start", 'car wont start clicking', 'car wont start', 'dead battery', 'how to test a car battery', 'multimeter battery test', 'starter motor', 'starter solenoid',
           'alternator not charging', 'how to jump start a car', 'jump start order', 'fuel pump', 'immobilizer', 'toyota camry', 'diy car repair', 'how it works', 'how sht works'],
  'categoryId': '28', 'privacy': 'private', 'madeForKids': False, 'containsSyntheticMedia': False, 'thumbnail': 'thumbnail.png'}, open(D + '/youtube.json', 'w'), indent=2, ensure_ascii=False)
print(chap)
