# Why is my AC / fridge / heat pump not working? Long form (16:9). Lines starting with # are chapter marks; narrate.py skips them.
# Truth model: a typical ducted split heat pump (outdoor unit: scroll compressor, reversing valve, finned coil, fan,
# run capacitor, contactor; indoor air handler: filter, blower, finned evaporator coil, expansion valve, drain pan and
# condensate line) and a typical top-freezer fridge (compressor and condenser coil at the back/bottom, evaporator coil
# behind the freezer panel with an evaporator fan, defrost heater/thermostat, cold-air damper into the fridge section).
# Sources checked Dec 2026:
# - Fridge, AC and heat pump all use the vapour-compression cycle: compressor, condenser, expansion device,
#   evaporator. A heat pump adds a reversing valve so the indoor coil becomes the condenser in winter.
# - Refrigerant boils far below 0 C at low pressure (R-410A about -51 C at atmospheric pressure; R-454B / R-32 replace
#   it in new US systems from 2025) (refrigerant tables; Rheem, Lennox, ACHR News).
# - COP: a heat pump moves about 3 units of heat per unit of electricity in mild weather; lower in the cold, still
#   above 1 (Wikipedia/NREL). Cold-climate units keep heating well below freezing; many need backup heat.
# - AC freezing up: restricted airflow (dirty filter, blocked return, dirty coil) is the biggest cause; low
#   refrigerant (a leak) also drops the coil below 0 C (Trane, Bryant, Lennox, Carrier).
# - AC warm air with the outdoor fan not spinning: failed run capacitor, fan motor or contactor; capacitors hold a
#   charge, turn off power first (HVAC service guides).
# - AC leaking water indoors: clogged condensate drain line or cracked/overflowing drain pan; also melting ice from a
#   frozen coil (Carrier, Trane).
# - Fridge not cooling: dirty condenser coils most common; failed evaporator fan (freezer cold, fridge warm); defrost
#   failure (heater, defrost thermostat, timer/board) ices the evaporator and blocks airflow; start relay, compressor
#   (Whirlpool, Maytag, Sears, iFixit). Door seals.
# - Heat pump defrost: frost in cold, humid weather is normal; defrost every 30-90 min of run time for about 5-15 min,
#   it may blow cool air and steam meanwhile; a solid block of ice that never clears is a fault (low refrigerant,
#   reversing valve, sensor, fan); don't chip ice off (Lennox, Trane, Hitachi, InspectApedia).
# - Refrigerant work needs a certified technician (EPA Section 608 in the US).
# CH0 hook
Why is your air conditioner blowing warm air?
Why is the fridge getting warm, or the heat pump outside covered in ice?
They feel like three different problems.
But inside, it's the same machine.
A fridge, an air conditioner and a heat pump all move heat with one loop of refrigerant.
Learn that loop, and you can find what's wrong with all three.
So let's follow the refrigerant around, and see where it breaks.
# CH1 the cycle
Cold isn't something a machine makes.
It's what's left when heat is carried away.
And the trick that carries it is boiling.
When a liquid boils, it soaks up heat from whatever is around it.
The refrigerant in these machines boils at around minus fifty degrees.
So inside a cold coil called the evaporator, it boils, and pulls the heat out of the air blowing past.
Then the compressor squeezes that gas, and squeezing makes it hot, hotter than the air outside.
In the second coil, the condenser, a fan blows over the hot gas, it gives its heat away, and turns back into a liquid.
Last, the liquid squeezes through a tiny opening called the expansion valve.
Its pressure drops, it gets ice cold, and it flows back to the evaporator to boil again.
Evaporator, compressor, condenser, expansion valve, around and around.
Heat goes in on the cold side, and comes out on the hot side.
# CH2 AC blowing warm air
In a house, the cold coil sits indoors, above the furnace or in the air handler.
The hot coil is the box outside, with the big fan on top.
If your AC runs but blows warm air, start with the easy checks.
Make sure the thermostat is set to cool, and the breakers for both units are on.
Then look at the filter.
A clogged filter chokes the air going over the coil, and the house never cools down.
Next, go outside while it's running.
The fan on top should spin, and the compressor should hum.
If the fan doesn't spin, the usual culprit is this, the run capacitor.
It gives the motors a kick to start and keep turning, and it wears out, especially in the heat.
A bad one often bulges on top.
But it holds a dangerous charge even with the power off, so this is a job for a technician.
If the fan and compressor run but the air is still warm, the system may be low on refrigerant.
And refrigerant doesn't get used up, so low means there's a leak.
# CH3 AC freezing up and leaking
Sometimes the indoor coil turns into a block of ice.
That sounds odd for a machine that should be cold, but it means too little heat is reaching the coil.
With a dirty filter or a blocked return vent, not enough warm air flows past.
The coil drops below zero, the water in the air freezes on its fins, and the ice blocks even more air.
Low refrigerant does the same thing, because the pressure in the coil, and its temperature, fall too far.
If it's frozen, switch the AC off, run just the fan, and let it thaw before you change the filter.
And the water you see on the floor?
An air conditioner pulls water out of the air, several litres on a humid day.
It drips into a pan under the coil and runs out through a drain line.
When that line clogs with algae, the pan overflows.
Clearing the drain line often fixes the leak.
# CH4 the fridge
Now open the fridge.
Behind the panel at the back of the freezer is its evaporator, a small cold coil with a fan.
The fan blows cold air through the freezer, and through a vent into the fridge below.
The compressor is the black tank at the bottom at the back, and the condenser coil is underneath or behind.
That's why the back of a fridge is warm.
If your fridge is warm, check the condenser coils first.
Covered in dust and pet hair, they can't get rid of the heat, and the compressor runs and runs.
Vacuum them, and the fridge often comes back to life.
If the freezer is cold but the fridge is warm, the cold air isn't getting through.
Listen for the fan behind the freezer panel.
If it's quiet, the evaporator fan may have failed.
Or the coil behind the panel is buried in frost.
A fridge melts that frost once or twice a day with a small heater.
If the heater or its sensor fails, the coil ices over and the air can't flow.
And if the fridge freezes everything, the control or the vent that lets cold air in may be stuck.
# CH5 the heat pump
A heat pump is an air conditioner with one extra valve.
This reversing valve swaps the direction the refrigerant flows.
In winter, the outdoor coil becomes the cold side, and pulls heat out of the outside air, even below freezing.
The indoor coil becomes the hot side, and warms the house.
That's why it's so efficient.
For every unit of electricity, it can move about three units of heat into your home.
But pulling heat out of cold, damp air means frost forms on the outdoor coil.
So every half hour to an hour and a half, it runs in reverse for a few minutes to melt it.
The fan stops, the coil steams, and you may feel cooler air indoors for a bit.
That's normal.
What isn't normal is a solid block of ice that never clears.
That points to a failed defrost sensor, a stuck reversing valve, a dead fan or low refrigerant.
Keep snow and gutter water off the unit, and never chip the ice away, the fins puncture easily.
# CH6 when to call a pro
Some fixes are yours.
Filters, clean coils, a clear drain line, and checking breakers and the thermostat.
But the refrigerant loop is sealed.
Topping it up without fixing the leak only buys time, and in many countries only a certified technician can handle refrigerant.
And always turn the power off before you open a panel.
# CH7 the checklist
So when the cold stops, follow the loop.
No air, or weak air, check the filter and the fan.
Outdoor fan not spinning, it's often the capacitor.
A frozen coil means too little air or too little refrigerant.
Water on the floor, clear the drain.
A warm fridge, clean the coils and listen for the fan.
And a heat pump with frost is fine, but a block of ice is not.
If this saved you a repair bill, like and subscribe for more machines, explained.
