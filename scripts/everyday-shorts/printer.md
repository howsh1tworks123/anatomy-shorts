# Short: how an FDM 3D printer works (a bed-slinger like the Prusa MK4 / Creality Ender-3). Facts (checked Dec 2026):
# - The slicer (PrusaSlicer, Cura, Bambu Studio, OrcaSlicer) cuts the model into layers and writes G-code: moves like
#   G1 X.. Y.. E.. (go here, push this much filament). Common layer height 0.2 mm, nozzle 0.4 mm. 3DBenchy is 48 mm
#   tall: 240 layers at 0.2 mm; usual infill 10-15 % (grid, gyroid), so the inside is mostly air (Benchy wiki,
#   MakerWorld, MyMiniFactory: 11 g of filament).
# - Filament 1.75 mm. The extruder's drive gear(s) grip it and push it into the hot end: heatsink with a fan (cold
#   side), heat break (thin steel/titanium neck, low conductivity, so heat doesn't creep up and jam), heater block
#   with a heater cartridge and a thermistor, brass nozzle. PLA printed at about 190-220 C (Prusa PLA 215 C), bed
#   about 60 C. A part-cooling fan blows on the fresh line (Xometry, MatterHackers, Sunlu).
# - Motion: 1.8 deg steppers (200 steps/rev), GT2 belts (2 mm pitch) on 20-tooth pulleys = 40 mm per turn; with 16x
#   microstepping 3200 steps per turn = 0.0125 mm a step, about a hundredth of a millimetre. Bed-slinger: X moves the
#   head, Y moves the bed, Z lifts the gantry on lead screws (Prusa, dmccreary FDM hardware course).
# - One mm of 1.75 mm filament (2.4 mm^2) makes about 27 mm of a 0.45 x 0.2 mm line.
# Narrate with: TAILMAX=0.05 GAP=0.15 LEADMAX=0.15 PAUSEMAX=0.12
# CH0
How does a {3D|three D} printer turn a spool of plastic into a boat?
It draws it, one thin layer at a time.
# CH1 THE PLAN
First, a program called a slicer cuts the model into flat slices, each just {0.2|two tenths of a} millimetre thick.
For this little boat, that's {240|two hundred and forty} layers.
Then it writes every layer as a list of moves: go here, and push out this much plastic.
# CH2 THE HOT END
The plastic comes in as a thread, {1.75|one point seven five} millimetres thick.
Two gears grip it and push it down into the hot end.
At the bottom, a heater block holds the nozzle at about {210|two hundred and ten} degrees, hot enough to melt it.
Just above, a thin neck and cooling fins keep the plastic solid until the last moment, so it can't jam.
And out of a hole just {0.4|zero point four} millimetres wide comes a line of melted plastic.
# CH3 THE MOVES
Motors pull belts that move the nozzle left and right, and the bed back and forth.
They turn in tiny steps, about a hundredth of a millimetre each.
A fan cools every line the moment it's laid, so it sets right where it lands.
# CH4 LAYER BY LAYER
When a layer is done, the nozzle rises {0.2|two tenths of a} millimetre and starts the next one on top.
Solid walls outside, but inside it's mostly air: a thin criss-cross holds it up and saves plastic.
{240|Two hundred and forty} layers later, you have a boat.
Like and subscribe for more machines, explained.
