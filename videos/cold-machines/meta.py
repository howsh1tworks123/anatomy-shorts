# Writes youtube.json with chapter times from the narration timing: python3 meta.py
import json, os
D = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(D + '/audio/timing.json'))
CH = [(0, 'AC blowing warm, fridge warm, heat pump iced'), (7, 'One loop: how cooling works'), (21, 'AC blowing warm air'), (33, 'AC frozen up or leaking water'),
      (44, 'Fridge not cooling'), (59, 'Heat pump: frost, defrost and ice'), (72, 'What you can fix, and what needs a pro'), (77, 'The checklist')]
ts = lambda s: f"{int(s // 60)}:{int(s % 60):02d}"
chap = '\n'.join(f"{ts(0 if l == 0 else T[l]['start'] - 0.15)} {name}" for l, name in CH)
desc = f"""Why is your AC blowing warm air? Why is the fridge warm, or the heat pump outside a block of ice? They look like three different problems, but a fridge, an air conditioner and a heat pump are the same machine: one sealed loop of refrigerant with an evaporator, a compressor, a condenser and an expansion valve. Learn the loop and you can find what's wrong with all three.

The refrigerant boils far below freezing (R-410A at about −51 °C at normal pressure), so in the cold coil it boils and soaks up heat from the air. The compressor squeezes the gas until it is hotter than the outside air, the condenser coil and its fan dump that heat, and the expansion valve drops the pressure so the liquid turns ice cold again.

AC blowing warm: check the thermostat is on cool, both breakers are on, and the filter is clean. Outside, the fan should spin and the compressor should hum. A fan that won't spin often means a failed run capacitor, which often bulges on top. It holds a dangerous charge even with the power off, so leave it to a technician. Warm air with everything running usually means low refrigerant, and that means a leak.

AC frozen: too little warm air over the coil (dirty filter, blocked return) or low refrigerant. Switch it off, run only the fan and let it thaw. Water on the floor: the condensate drain line is clogged with algae and the pan overflows.

Fridge warm: clean the condenser coils first. Freezer cold but fridge warm: listen for the evaporator fan behind the freezer panel, and look for a coil buried in frost (a failed defrost heater or sensor). If it freezes everything, the control or the cold-air damper may be stuck.

Heat pump: a reversing valve swaps the flow, so in winter the outdoor coil pulls heat out of the cold air. It moves about three units of heat for each unit of electricity in mild weather. Frost on the outdoor coil is normal, and it defrosts itself every 30–90 minutes of running, with steam and a stopped fan. A solid block of ice that never clears is a fault. Never chip the ice off: the fins puncture easily.

Refrigerant work needs a certified technician (EPA Section 608 in the US). Always turn the power off before you open a panel. Numbers are typical, not exact for every unit, and the drawings move slower than the real thing.

Chapters
{chap}

If this saved you a repair bill, hit like and subscribe for more machines, explained.

#acnotcooling #heatpump #fridge #hvac #diy #howitworks"""
json.dump({'file': 'cold-machines.mp4', 'title': "AC Not Cooling? Fridge Warm? Heat Pump Iced Up? It's All One Machine", 'description': desc,
  'tags': ['ac not cooling', 'ac blowing warm air', 'ac frozen', 'ac leaking water', 'ac drain line clogged', 'run capacitor', 'fridge not cooling', 'freezer cold fridge warm',
           'evaporator fan', 'defrost heater', 'heat pump frozen', 'heat pump defrost', 'reversing valve', 'refrigeration cycle', 'how air conditioning works', 'hvac', 'diy', 'how it works', 'how sht works'],
  'categoryId': '28', 'privacy': 'private', 'madeForKids': False, 'containsSyntheticMedia': False, 'thumbnail': 'thumbnail.png'}, open(D + '/youtube.json', 'w'), indent=2, ensure_ascii=False)
print(chap)
