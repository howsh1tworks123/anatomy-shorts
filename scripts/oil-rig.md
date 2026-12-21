# How does an oil rig work? Long form (16:9), aim 20+ min. Lines starting with # are chapter marks; narrate.py skips them.
# Narrate with: TAILMAX=0.05 GAP=0.15 LEADMAX=0.15 PAUSEMAX=0.12 (even ~0.33 s between sentences; the user picked this over 0.46 s).
# Truth model: real rigs. Drilling: Odfjell's Deepsea Atlantic (GVA 7500 semi-submersible, dual derrick, dynamic
# positioning), which drilled the Johan Sverdrup wells. Production: Equinor's Johan Sverdrup field centre (North Sea).
# Other examples: Troll A (concrete gravity base), Hibernia (ice wall), Perdido (spar), Johan Castberg (FPSO),
# Deepwater Horizon / Macondo (blowout), Pioneering Spirit (topside lifts), Brent Delta (decommissioning).
# Sources checked Dec 2026:
# - Johan Sverdrup: found 2010 by well 16/2-6 (Avaldsnes prospect), merged with Aldous; reservoir about 1,900 m deep,
#   Upper Jurassic sandstone with very high permeability (porosity 24-32%, 5-30 darcy) (Norsk Petroleum, Sodir, AAPG).
#   Water depth about 115 m (Sodir); steel jackets. Phase 1 field centre: living quarters (560 beds, largest in Norway),
#   processing (P1), drilling (48 well slots, 4x12) and riser platforms, linked by bridges; phase 2 added P2. Production
#   started 5 Oct 2019; plateau estimate 660,000 bbl/d; about 25% of Norwegian petroleum output at peak; up to 3.2 bn bbl.
#   Water injection for pressure support and gas lift in producers. Power from shore: DC subsea cables (~200 km) from
#   Kaarstoe area, 100 MW phase 1, 300 MW total; 0.67 kg CO2 per barrel (Equinor, Sodir).
#   Oil export: 283 km, 36-inch pipe to Mongstad, deepest point 537 m; gas: 156 km, 18-inch to Statpipe -> Kaarstoe.
#   P1 jacket 140 m tall, 26,000 t (Kvaerner). Pioneering Spirit lifts: drilling topside 22,000 t (2 Jun 2018, ~3 h);
#   processing topside ~26,000 t (Mar 2019, ~4 h, 25 m clearance), heaviest offshore lift; vessel rated 48,000 t.
# - Deepsea Atlantic: 2009, GVA 7500 enhanced, dual derrick, DP; drilled Sverdrup phase 1 wells before start-up and
#   phase 2 wells (Odfjell, Equinor).
# - Troll A: Condeep concrete GBS 369 m; total height 472 m; towed ~200 km from Vats, ~1 knot, ~174 h; set down in
#   303 m of water in May 1995, skirts 36 m into the seabed; tallest object ever moved (Wikipedia, Equinor history).
# - Hibernia: GBS in 80 m of water off Newfoundland, outer ice wall of 16 concrete teeth; designed for a 6-million-tonne
#   iceberg. Perdido spar: about 2,450 m of water, Gulf of Mexico (Shell, Guinness). Johan Castberg FPSO: Barents Sea,
#   first oil 31 Mar 2025, stores 1.1 million bbl, shuttle tankers (Equinor, JPT). Jack-ups: about 120-150 m water.
# - Seismic: airgun arrays and hydrophone streamers several km long, often up to about a dozen (BOEM, Rigzone).
# - Drilling: drill pipe joints about 9 m, stands of three about 28 m; top drive turns the string; bit (PDC diamond
#   cutters); mud pumped down the pipe, out of the bit, up the annulus and riser, cleaned on shale shakers; weighted mud
#   balances formation pressure; casing cemented in stages, each narrower (36-in conductor down to 8.5-in hole);
#   heave compensation; directional drilling with downhole sensors sending data by mud pulses (SLB Oilfield Review,
#   OSHA well control, Rigzone).
# - Well control: kick = formation fluid entering; BOP stack on the seabed: annular, pipe rams, blind shear rams.
# - Deepwater Horizon / Macondo: 20 Apr 2010, ~1,500 m of water, 11 killed, flow for 87 days, 3.19 million bbl into the
#   Gulf (court finding). DNV: blind shear rams could not close because the drill pipe had buckled off-centre between
#   the blocks (DNV for BOEMRE 2011, CSB 2014).
# - Norway rotation: 2 weeks offshore, 4 weeks off, 12-hour shifts; three crews per post (Norsk Oljemuseum).
# - Brent Delta topside 24,200 t removed in one lift by Pioneering Spirit (Apr 2017), ~97% recycled at Teesside (Shell).
# CH0 hook
How does an oil rig work?
Out here, more than a hundred kilometres from land, there's a machine the size of a small town.
It pulls up oil from almost two kilometres down.
It drills through solid rock, while it floats on waves.
It has a valve on the sea floor that can cut steel pipe in half.
Some rigs are towed out to sea standing taller than the Empire State Building.
Others are lifted onto their legs in a single piece, by the biggest construction ship ever built.
And when things go wrong, the results can be terrible.
So let's take one apart, from the seabed to the helideck, and see how it all works.
# CH1 TYPES OF RIGS
First, "oil rig" isn't one machine.
It's a whole family, and which one you use depends mostly on one thing: how deep the water is.
In shallow water, you can use a jack-up.
It's a floating barge with three giant legs.
It sails to the spot, lowers its legs to the seabed, and then climbs up them, lifting the whole hull clear of the waves.
That works down to a bit more than a hundred metres.
Before it leaves, it climbs back down, floats its hull again, and pulls its legs up out of the seabed.
Go deeper, and the rig has to float.
This is a semi-submersible.
It stands on huge hollow pontoons that sit deep under the surface, below the worst of the waves.
So in a storm, it barely rocks.
It's held in place by anchors, or by its own propellers, and it can move from field to field.
Or you can drill from a drillship, which is just what it sounds like: a ship with a drilling tower in the middle.
These floating rigs are the drillers.
They come, they drill the wells, and they move on to the next job.
Once oil is found, something more permanent moves in: the production platform.
In the North Sea, the classic platform stands on a steel jacket.
It's a lattice tower, pinned to the seabed with piles, holding the deck high above the waves.
Norway also built platforms out of concrete.
{Troll A|Troll Ay} stands on a concrete base three hundred and sixty-nine metres tall, in three hundred and three metres of water.
Off Newfoundland, the Hibernia platform has a wall of sixteen concrete teeth around its base, to take the blow from icebergs.
It's built to take a hit from one weighing six million tonnes.
In really deep water, platforms float again.
A spar is a single giant cylinder, floating upright like a fishing bobber, held in place by mooring lines.
Shell's Perdido spar floats above almost two and a half kilometres of water in the Gulf of Mexico.
A tension leg platform is pulled down into the sea by steel tendons, so tight that it can hardly move up and down.
And then there's the FPSO.
That's a ship that produces oil, stores it in its hull, and hands it over to tankers.
Johan Castberg, in the Arctic Barents Sea, can store one point one million barrels.
People have been drilling at sea for a long time.
Early wells stood on piers, reaching out from the beach.
In nineteen forty-seven, a platform in the Gulf of Mexico struck oil out of sight of land for the first time.
In Norway, it started at Christmas time in nineteen sixty-nine.
The rig Ocean Viking found the Ekofisk field, and the country's oil age began.
Since then, rigs have moved into deeper water, rougher seas and colder places.
In this video, we'll follow two real machines.
The drilling rig Deepsea Atlantic, a semi-submersible.
And the platform it drilled for: Johan Sverdrup, one of the biggest oil fields in the North Sea.
# CH2 FINDING OIL
But before anyone drills, you have to find the oil.
And oil isn't a lake underground.
It's soaked into rock, like water in a sponge.
Millions of years ago, tiny sea plants and animals died and sank into the mud.
Buried deeper and deeper, they were cooked by the earth's heat into oil and gas.
Oil is lighter than water, so it creeps upwards through the rock.
Most of it leaks away.
But sometimes it rises into a porous rock, like sandstone, with a tight layer of rock on top that it can't get through.
That's a trap, and that's what oil companies are hunting for.
To see through two kilometres of rock, they use sound.
A survey ship tows a row of airguns behind it.
Every few seconds, they fire a blast of compressed air into the water.
The sound travels down through the seabed, and bounces back off every layer of rock.
Behind the ship trail streamers: cables several kilometres long, packed with underwater microphones.
They catch the echoes, and computers turn them into a three-dimensional picture of the rock below.
Geologists look for the shapes that can trap oil.
But a picture can't prove the oil is really there.
Only a well can.
Johan Sverdrup lies in a part of the North Sea that oil companies had searched for decades.
In twenty ten, an exploration well finally found the oil, about one thousand nine hundred metres below the surface.
It was sitting in sandstone so porous, and so permeable, that oil flows through it unusually easily.
It turned out to be one of the biggest oil discoveries in Norway in decades.
More wells followed, to measure how big the field really was.
Each one is expensive, so every core of rock and every pressure reading is studied in detail.
Only then does the company decide to build, and design the platforms around what the rock can deliver.
# CH3 THE DRILLING RIG
So how do you drill a hole two kilometres into rock, from a rig that floats?
Meet Deepsea Atlantic.
It's a semi-submersible, built in two thousand and nine, and it drilled the wells for Johan Sverdrup.
The first problem is staying in one place.
Deepsea Atlantic uses dynamic positioning.
Satellite navigation and sensors track exactly where the rig is.
And computers drive thrusters under the pontoons, pushing against the wind, the waves and the current, to hold the rig right above the well.
From the rig down to the seabed runs the riser: a steel pipe, about half a metre wide.
At the bottom, it locks onto the blowout preventer, a stack of giant valves sitting on top of the well.
We'll come back to that.
On deck, the tower in the middle is the derrick.
Hanging inside it is the top drive: a powerful motor that hangs from a set of pulleys, and slides up and down on rails.
The drill string screws into the bottom of it.
That's a chain of steel pipes, about nine metres each, screwed together, with the drill bit at the very end.
The top drive spins the whole string, kilometres of it, and the bit at the bottom grinds into the rock.
Modern bits are studded with cutters made of synthetic diamond, that shave the rock away.
As the bit goes down, the top drive goes down with it.
When it reaches the drill floor, the crew screws in more pipe, and keeps going.
Pipe is stored standing up in the derrick, in stands of three, almost thirty metres tall.
On a modern rig, robotic arms do most of the lifting.
The driller sits in a glass cabin next to the drill floor.
From there, it all runs on joysticks and screens, a bit like a cockpit.
Deepsea Atlantic even has two drilling centres side by side.
While one is drilling, the other gets the next pipe or tool ready.
But the rig floats, so it moves up and down with every wave.
If the drill pipe moved with it, the bit would hammer the bottom of the hole.
So the whole string hangs from a heave compensator: big hydraulic cylinders that let the rig rise and fall, while the bit stays steady.
Sooner or later, the bit wears out.
And to change it, the crew has to pull the entire drill string out of the hole.
They unscrew it stand by stand, and rack every stand in the derrick.
Then they change the bit, and run the whole string back down again.
That's called tripping, and in a deep well it can take a day or more.
Now the most important thing on a drilling rig isn't the drill.
It's the mud.
Drilling mud is a heavy fluid, often mixed with a powdered mineral called barite, to make it dense.
Huge pumps push it down the inside of the drill pipe, at high pressure.
On a rig like this, each mud pump is the size of a small truck.
And it's driven by electric motors more powerful than a race car.
It sprays out of nozzles in the bit, and cools it.
Then it flows back up the outside of the pipe, carrying the crushed rock with it.
Up the well, up the riser, and back onto the rig.
There it pours over shale shakers: vibrating screens that sift out the rock chips.
Geologists study those chips to see what the bit is drilling through.
The clean mud goes back into the tanks, and down the hole again.
And the mud has one more job, the biggest one.
Deep down, the oil and gas are squeezed under enormous pressure.
The weight of the column of mud pushes back, and keeps them where they are.
Get the mud weight right, and the well stays calm.
Get it wrong, and you have a problem.
A well isn't one hole.
It's a telescope.
The first section starts almost a metre wide.
It's drilled before the riser and the blowout preventer are even in place, so the cuttings simply pile up on the seabed.
Then a wide steel pipe, the conductor, is set into the hole, and the wellhead sits on top of it.
Only then is the blowout preventer lowered down, and latched onto the wellhead.
After every stretch, the crew lowers steel pipe called casing into the hole.
Then they pump cement down through it, and up around the outside, to lock it to the rock and seal it.
Then they drill on, with a smaller bit, through the casing they just set.
Section by section, the hole gets narrower, until at the bottom it's about the size of a dinner plate.
And wells don't just go straight down.
Near the bit, sensors measure the direction and what the rock is like.
They send the data up to the rig as pressure pulses in the mud, like Morse code.
And the driller can steer the bit, curving the well until it runs sideways.
At Johan Sverdrup, many wells turn horizontal, and run for kilometres through the oil-soaked sandstone.
That way, one platform can reach oil spread over a huge area.
Before a well can produce, though, it has to be finished.
First, the crew lowers instruments into the hole on a cable.
They measure the rock as they're pulled back up: how porous it is, and whether the pores hold oil, gas or water.
That's how they know exactly where the oil is.
Then a final string of pipe goes in, through the oil zone, and is cemented in place.
But now there's steel and cement between the oil and the well.
So they lower a perforating gun.
It fires small shaped charges, that punch holes through the steel and cement, and into the rock beyond.
In loose sandstone, they use screens instead, fine filters that let oil through, but hold the sand back.
Inside all that runs the production tubing, the pipe the oil will actually flow up.
And deep down in the tubing sits a safety valve.
It's held open by hydraulic pressure from the platform.
If that pressure is ever lost, a spring snaps it shut, and seals the well far below the seabed.
Deepsea Atlantic drilled the first Sverdrup wells like this before the platforms were even finished.
So when production started, the oil was ready to flow.
# CH4 WHEN IT GOES WRONG
Now, back to that pressure.
If the oil, gas or water down there push harder than the mud, they start forcing their way into the well.
That's called a kick.
On the rig, the first sign is that more mud comes back than went down, and the mud tanks start to fill.
Gas expands as it rises, and a kick can grow into a blowout: oil and gas rushing up to the rig, out of control.
That's why every well has a blowout preventer.
On a floating rig it sits on the seabed, a stack of valves around fifteen metres tall, weighing hundreds of tonnes.
At the top is the annular preventer, a huge rubber ring that squeezes shut around the pipe.
Below it are the pipe rams: steel blocks that close in from both sides and grip the pipe, sealing the gap around it.
And then the last line of defence: the blind shear rams.
They are blades that cut straight through the drill pipe, and seal the well completely.
When a kick is spotted, the crew closes the preventer, and pumps in heavier mud to push the gas back under control.
Most of the time, that's the end of it.
But on the twentieth of April twenty ten, it wasn't.
The rig Deepwater Horizon was finishing the Macondo well, in fifteen hundred metres of water in the Gulf of Mexico.
The cement at the bottom of the well failed, and the tests that should have caught it were misread.
Gas rushed up the riser, onto the rig, and exploded.
Eleven workers were killed.
The blowout preventer was triggered, but it didn't seal the well.
Investigators found that the drill pipe had buckled, and was pushed off to one side, inside the preventer.
So the shear rams caught it off centre, and couldn't close all the way.
Oil poured into the Gulf for eighty-seven days.
Engineers tried one fix after another, working with robot submarines, one and a half kilometres down.
In July, they finally bolted a new stack of valves, a capping stack, on top of the broken preventer, and closed it.
In September, a relief well, drilled to meet the old one deep underground, sealed it for good with cement.
A US court found that more than three million barrels had flowed into the sea.
It was the worst offshore oil spill in history, and it changed the rules for drilling, especially for blowout preventers.
Since then, the rules for blowout preventers have been tightened, and many now carry two sets of shear rams.
Companies also keep capping stacks ready around the world, to fly out if a well ever runs wild again.
Most wells today are drilled without incident.
But every one relies on the same thing: barriers, layered on top of each other, so that one failure is never enough.
# CH5 THE PRODUCTION PLATFORM
When the wells are drilled, the floating rig leaves, and the production platform takes over.
This is Johan Sverdrup's field centre.
It's not one platform, but several, in about a hundred and fifteen metres of water, joined together by bridges.
Each one stands on its own steel jacket.
The riser platform's jacket alone is a hundred and forty metres tall, and weighs twenty-six thousand tonnes.
One platform is the hotel: the living quarters, with five hundred and sixty beds.
The next is the drilling platform, with forty-eight well slots for the wells.
Then the processing platform, where the oil is cleaned.
And the riser platform, where the pipelines come and go.
A second phase added another processing platform, and wells on the seabed further out.
Every well ends at the top in a Christmas tree: a stack of valves that controls the flow.
Under the seabed, the oil is pushed out by the pressure of the reservoir itself.
But as oil comes out, that pressure drops.
So at Sverdrup, other wells pump seawater down into the reservoir, under the oil.
The water keeps the pressure up, and sweeps the oil towards the production wells, like a squeegee.
Some wells also get gas pumped into them, deep down.
The bubbles make the oil lighter, so it rises up the well more easily.
New wells keep being drilled from the platform itself, all through its life.
It has its own derrick, that can skid from slot to slot over the wells.
What comes up isn't clean oil, though.
It's a hot, foaming mix of oil, gas, water and sand.
So it goes into separators: huge horizontal tanks, the size of a bus.
Inside, the flow slows down, and gravity does the work.
Gas rises to the top.
Water sinks to the bottom.
And the oil floats in the middle, where it's drawn off.
That happens in stages, each at a lower pressure, so more gas bubbles out each time.
The water is cleaned, and the gas is dried and compressed.
Then everything leaves through pipelines on the seabed.
The oil goes two hundred and eighty-three kilometres to the Mongstad terminal near Bergen, in a pipe almost a metre wide.
On the way it dips more than five hundred metres below the surface, where it crosses a deep trench in the seabed.
At Mongstad, the oil is stored in huge caverns blasted into the rock, and loaded onto tankers or sent into the refinery there.
A barrel, by the way, is a hundred and fifty-nine litres.
The gas goes into a separate pipeline, to a gas plant on the Norwegian coast.
A process plant full of oil and gas is dangerous, so it's built around safety.
High above the platform stands the flare tower.
In an emergency, the gas in the plant is dumped to the flare, and burned off safely, far from the people.
Norway has banned routine flaring since the nineteen seventies, so on a normal day you'd only see a small pilot flame.
All over the plant are gas detectors and fire detectors.
If one trips, emergency shutdown valves slam shut, and cut the plant into small sections, so a leak can't feed a fire.
Fire walls separate the process area from the living quarters, and water deluge systems can drench the deck.
Running all of this takes a lot of power: pumps, compressors, heaters.
Most offshore platforms make their own electricity, by burning gas in turbines, like jet engines bolted to the deck.
Johan Sverdrup doesn't.
It gets its power from shore, through cables two hundred kilometres long, from Norway's mostly hydroelectric grid.
That cuts the carbon emissions from producing each barrel to among the lowest in the world.
At its peak, this one field has produced about a third of all Norway's oil.
And the field is watched from below, too.
On the seabed above the reservoir lie about three hundred and eighty kilometres of fibre-optic seismic cables.
They carry more than six thousand five hundred sensors.
Every so often, a ship fires its airguns over the field, and the cables listen.
By comparing surveys over the years, engineers can see the injected water creeping through the rock, and find the oil it has missed.
# CH6 BUILDING AND INSTALLING
# (the Johan Sverdrup build cut, scripts/oil-rig-build.md lines 2-49, with its sources; same takes)
So how do you put a platform this big in the middle of the sea?
It was built on land, in giant pieces, and carried out to sea.
It took a whole fleet to do it: crane ships, barges, heavy transport ships, tugboats, a pipelayer and a cable ship.
It started on the seabed.
In twenty fifteen, a steel drilling template was lowered to the bottom, right where the wells would go.
The crane ship {Thialf|Tee-alf} set it down: a two-hundred-and-eighty-tonne steel frame with slots for eight wells.
The next year, Deepsea Atlantic began drilling through it, long before there was a platform to connect the wells to.
Then came the legs.
Each platform stands on a steel jacket, a lattice tower taller than the sea is deep.
The biggest, for the riser platform, is a hundred and forty metres tall and weighs twenty-six thousand tonnes.
It was built in {Verdal|Vair-dahl}, in the middle of Norway, and towed out lying on a barge.
When it was finished, it was skidded out of the yard onto {H-851|H eight fifty-one}, one of the biggest barges in the world, two hundred and sixty metres long.
Then tugboats towed it down the coast and out to the field.
At the field, it was launched: it slid off the end of the barge and splashed into the sea.
At the stern, a giant hinged beam called a rocker arm tipped down as the jacket slid over it.
Tanks strapped to its legs kept it afloat.
{Thialf|Tee-alf} is a semi-submersible: it stands on two giant pontoons that ride below the waves, so it barely moves.
Its two cranes can lift fourteen thousand tonnes together.
Then the crane ship {Thialf|Tee-alf} took hold of the top, flooded the tanks, and stood it upright.
Slowly, it was lowered a hundred metres down, onto the seabed.
Then twenty-four steel piles were hammered through sleeves at its feet, deep into the seabed, to pin it down for good.
Each pile was lifted by crane, stabbed into its sleeve, and driven down by a hydraulic hammer hanging from the hook.
Together, the piles weigh over nine thousand tonnes.
Meanwhile, the decks were being built in yards all over the world.
The riser and processing decks were built by Samsung, in South Korea.
They came to Norway on heavy transport ships, a voyage of about six weeks.
The processing deck sat on a barge, on board Boka Vanguard, the biggest heavy transport ship in the world.
It sinks its own deck under the water, so a barge can float on, and float off.
The drilling deck was built in {Haugesund|Howgeh-soond}, and the living quarters at Stord, on Norway's west coast.
In April twenty eighteen, {Thialf|Tee-alf} lifted the riser deck onto its jacket, one module at a time.
Then came Pioneering Spirit.
It's three hundred and eighty-two metres long and a hundred and twenty-four wide, with a slot cut into its bow.
Instead of cranes, it lifts with giant beams along both sides of the slot.
In June, it lifted the whole drilling deck, twenty-two thousand tonnes, in one piece.
It picked the deck off a barge in a sheltered fjord, then carried it out to the field.
In March twenty nineteen, it set the processing deck: almost twenty-six thousand tonnes, the heaviest lift ever made at sea.
Days later, it brought the living quarters, eighteen thousand tonnes, and set them down in three and a half hours.
Then {Thialf|Tee-alf} lifted in the bridges, and the four platforms became one.
Out on the seabed, the connections were going in.
A pipelaying ship laid the oil pipeline, two hundred and eighty-three kilometres, all the way to {Mongstad|Mong-stad}, near Bergen.
It was Saipem's {Castorone|Kastoh-roh-neh}, welding new pipe onto the end, joint after joint, along a production line on deck.
Supply ships kept bringing more pipe.
Then a gas line, a hundred and fifty-six kilometres long.
And a cable ship laid almost two hundred kilometres of power cable, out from shore.
The ship, {NKT Victoria|N K T Victoria}, carried it coiled on two giant turntables, and unspooled it over the stern.
The power was switched on in October twenty eighteen, a year before the first oil.
Then came the hook-up: thousands of pipes, cables and valves to connect, test and start, one system at a time.
On the fifth of October, twenty nineteen, the first oil flowed.
It was ahead of schedule, and tens of billions of kroner cheaper than first planned.
Concrete platforms are built a different way.
{Troll A|Troll Ay} was built in a deep Norwegian fjord, floating on its own hollow base.
The bottom was cast in a dry dock, then floated out into the fjord.
There the concrete legs were cast without stopping, day and night, with the moulds climbing up a little every hour.
As it grew, it was sunk deeper and deeper into the fjord, so the workers could keep building at the waterline.
Then the steel deck was floated in over the top, and fixed onto the legs.
When it was finished, it stood four hundred and seventy-two metres tall.
In nineteen ninety-five, tugboats towed it two hundred kilometres out to sea, slower than walking pace, for about a week.
Then they filled its legs with water, and it sank, slowly, onto the seabed, three hundred and three metres down.
Skirts under its base pushed thirty-six metres into the seabed, to hold it there.
It's the tallest thing humans have ever moved.
# CH7 LIFE ON BOARD
A platform like this never stops.
It runs day and night, all year round.
In Norway, most offshore workers spend two weeks on the platform, then four weeks at home.
They work twelve-hour shifts, every day, day or night.
So every job on board needs three people, rotating through.
They fly out by helicopter, and land on the helideck.
Johan Sverdrup is about a hundred and forty kilometres west of Stavanger, so the flight takes under an hour.
Everyone wears a survival suit on the way out, in case the helicopter has to land on the sea.
The living quarters are like a hotel, with cabins, a canteen, a gym, and laundry.
Cooks and cleaners keep it running.
In the control room, operators watch every valve, pump and pressure on screens, around the clock.
Out on the plant, process technicians walk the decks, checking for leaks, noises and anything that looks wrong.
Mechanics, electricians and crane operators keep the machinery running.
Supply ships bring food, fuel, drill pipe and chemicals, and carry waste back to shore.
Johan Sverdrup is also watched from an operations centre on land, where experts follow the field in real time.
And safety runs through everything.
Everyone gets survival training before they ever go offshore.
There are regular drills, so everyone knows where to go if an alarm sounds.
And if the platform ever has to be abandoned, there are lifeboats, hanging ready, pointing down at the sea.
# CH8 THE END OF A PLATFORM
Oil fields don't last forever.
After a few decades, the oil runs low, and the platform has to go.
First, every well is plugged and abandoned.
Long plugs of cement are pumped into the well, at several depths, to seal it for good.
Then the casing is cut off below the seabed, and the wellhead is lifted away.
After that, the platform itself comes apart.
In twenty seventeen, Pioneering Spirit lifted the topside of Shell's Brent Delta platform, off its three concrete legs, in one piece.
Twenty-four thousand tonnes, lifted off in about ten seconds.
It was carried to a yard in England, where almost all of it is being recycled.
Johan Sverdrup is expected to keep producing for decades.
But one day, it too will be taken apart, piece by piece.
# CH9 OUTRO
So that's how an oil rig works.
Sound waves find the trap.
A floating rig, held still by computers, drills through kilometres of rock, with mud holding back the pressure.
A stack of valves on the seabed stands guard.
And a platform the size of a town separates the oil, and sends it ashore through the seabed.
If you learned something, like and subscribe for more machines, explained.
