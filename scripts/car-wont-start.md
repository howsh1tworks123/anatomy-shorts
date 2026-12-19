# Why won't my car start? Long form (16:9). Lines starting with # are chapter marks; narrate.py skips them.
# Truth model: Toyota Camry XV20 (1997-2001), 2.2 L inline-4, front-wheel drive, engine mounted sideways, turned key.
# 12 V lead-acid battery at the front left of the engine bay (six 2.1 V cells, about 500 cold cranking amps);
# starter on the transaxle bell housing with a solenoid on top, pinion into the flywheel ring gear; belt-driven
# alternator on the front of the engine; electric fuel pump inside the tank under the rear seat; key with a
# transponder chip read by a coil round the ignition barrel (immobiliser).
# Sources checked Dec 2026:
# - Resting voltage: about 12.6 V full (12.6-12.9), about 12.4 V roughly three quarters, about 12.0 V roughly a quarter
#   (Firestone, NAPA, Optima, Renogy charts). Running: about 13.7-14.7 V from the alternator (Firestone, Bluetti).
# - Load test: voltage should stay above 9.6 V (half CCA load); a cranking reading alone is not a diagnosis
#   (Brake & Front End, Tire Review).
# - Cold: a battery can lose more than half its cranking amps at -18 C / 0 F, and thick oil makes the engine harder
#   to turn (Tire Review, Batteries Plus, Optima).
# - Rapid clicking: the solenoid pulls in, the starter's huge draw drops the voltage below the hold point, it lets go
#   and tries again (Rick's Free Auto Repair Advice, Cars.com, Les Schwab). Single click with a charged battery:
#   starter, solenoid contacts or a bad connection (Firestone, Cars.com).
# - Starter draw: well over a hundred amps for a four-cylinder (Bosch/Delco starter test specs, typically 150-250 A).
# - Park/neutral switch (automatic) and clutch pedal switch (manual) block the starter (owner's manuals).
# - Fuel pump runs about two seconds at key-on to build pressure (Toyota EWD, Delphi/Bosch fuel pump guides).
# - Immobiliser: a chip in the key is read by a coil round the lock; wrong or unread key = no fuel/spark, security
#   light flashes; try the spare key (Toyota owner's manual, Thatcham).
# - Jump start: red to dead +, red to good +, black to good -, black to bare metal on the dead car's engine, away from
#   the battery (batteries give off hydrogen); remove in reverse (Jump-N-Carry manual, RAC, AA).
# - Battery life about 3-5 years (AAA, Interstate). Corrosion on terminals: white or blue-green crust.
# CH0 hook
Why won't your car start?
You turn the key, and nothing happens.
Or it clicks, click click click click.
Or the engine turns and turns, but never catches.
Each of those sounds points to a different part.
The battery, the starter, the alternator, the fuel pump, the spark, or even the key.
So let's follow the power, from the battery to the first spark, and find the one that failed.
# CH1 what starting takes
This is a Toyota Camry, with the engine mounted sideways under the bonnet.
To start, it needs three things.
Something to spin the engine, fuel to burn, and a spark to light it.
The spinning comes from electricity.
When you turn the key, a small current tells a relay to switch on a much bigger one.
That current runs down a thick cable to the starter motor, bolted where the engine meets the gearbox.
The starter spins the flywheel, the engine draws in fuel and air, and the spark plugs light it.
Break any link in that chain, and the car won't start.
# CH2 the battery
It all starts here.
A car battery is six cells in a plastic box.
Each cell is a stack of lead plates in acid, and each one makes about two volts.
Six of them in a row give you twelve point six volts.
But volts are only half the story.
To spin a cold engine, the starter pulls a hundred and fifty amps or more.
That's like switching on over a hundred phone chargers at once.
And cold makes it worse.
At minus eighteen degrees, a battery can lose more than half its cranking power, just as thick, cold oil makes the engine harder to turn.
That's why dead batteries show up on the first frosty morning.
Most batteries last three to five years.
After that, the plates are coated in hard crystals, and the battery holds less and less charge.
# CH3 test it
You can check a battery in a minute with a cheap multimeter.
Set it to DC volts, red probe on plus, black on minus, with the engine off.
Twelve point six volts means it's full.
Twelve point four is about three quarters.
Twelve volts means it's nearly flat, and it may not start the car.
Look at the terminals too.
A white or blue green crust is corrosion, and it can block the current even when the battery is fine.
Clean it off with a wire brush, and tighten the clamps.
# CH4 the sounds
Now, the sounds.
If nothing happens at all, no lights, no click, the battery is flat, or a terminal is loose.
If the dashboard lights come on but dim when you turn the key, the battery is weak.
And if you hear rapid clicking, it's almost always the battery too.
Here's why.
On top of the starter sits the solenoid, a strong electromagnet.
When you turn the key, it pulls in a plunger.
The plunger pushes the starter's small gear into the teeth of the flywheel, and closes two heavy contacts.
Now the full current rushes into the motor.
With a weak battery, that rush drags the voltage down so far that the solenoid lets go.
The voltage comes back, it pulls in again, and lets go again.
That's the clicking you hear.
If the engine turns slowly, like it's struggling, it's the same weak battery, a bad cable, or very cold oil.
# CH5 the starter
But if the battery tests full, and you hear a single loud click and nothing else, look at the starter.
Inside, carbon brushes press on a spinning copper drum to feed it current.
After many years they wear down, or the solenoid's contacts burn, and the current can't get through.
A starter that grinds, or whirs without turning the engine, has a worn gear or a slipping clutch.
Check the simple things first.
An automatic will only start in park or neutral, and a manual needs the clutch pedal pressed all the way down.
A switch blocks the starter otherwise, so try neutral before you buy a new starter.
# CH6 charging
Once the engine runs, the battery gets its charge back from the alternator.
A belt from the crankshaft spins it, and it turns some of the engine's power back into electricity.
With the engine running, your multimeter should read between thirteen point seven and fourteen point seven volts across the battery.
If it still reads twelve point something, the alternator isn't charging.
Then the battery light comes on, and the car runs off the battery until it goes flat.
So if your battery keeps dying, the battery may not be the problem.
It can be the alternator, a slipping belt, or something left on, like a boot light that never goes out.
# CH7 cranks but won't start
Now the other kind of no start.
The engine turns over fine, but it never fires.
The starter and battery are doing their job, so the engine is missing fuel or spark.
First, fuel.
The fuel pump sits inside the tank, under the rear seat.
When you turn the key to on, it should hum for about two seconds to build pressure.
No hum, and the pump, its fuse or its relay may have failed.
And check the obvious one: fuel gauges can lie, especially near empty.
Then, spark.
The ignition coil turns twelve volts into tens of thousands, to jump the gap at each spark plug.
Worn plugs or a failed coil, and there's nothing to light the fuel.
And then there's the key.
A tiny chip in the key talks to a coil around the lock.
If the car doesn't recognise it, the engine computer won't give it fuel or spark.
A flashing security light tells you that's what happened, so try your spare key.
# CH8 jump start
If it's the battery, a jump start will get you going.
With both cars off, connect a red clamp to the plus terminal of the flat battery.
The other red clamp goes to plus on the good battery.
Black goes to minus on the good battery.
And the last black clamp goes on bare metal on the dead car's engine, away from the battery.
Batteries give off hydrogen, and that last connection can spark.
Start the good car, wait a few minutes, then start yours.
Take the clamps off in the reverse order.
Then drive for at least half an hour, or get the battery tested, because a jump start doesn't fix a dying one.
# CH9 the checklist
So when your car won't start, listen first.
Nothing at all, or rapid clicks, check the battery.
One loud click, with a good battery, check the starter.
It turns but won't fire, check fuel, spark and the key.
And if the battery keeps going flat, check the alternator.
If this saved you a tow truck, like and subscribe for more machines, explained.
