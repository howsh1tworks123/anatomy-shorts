# Car brakes Short (How Sh*t Works, hydraulics series). Spoken, about 90 s. Lines starting with # are notes, not read.
# Sources:
# - Pedal ratio about 4:1 on power brakes (Wilwood flyer fl162: ~4:1 power-assisted, 6:1 manual; others 3.2-4:1).
# - Vacuum booster: vacuum both sides at rest, pedal valve lets air into one side, the pressure difference pushes the
#   diaphragm (HowStuffWorks power-brake2; Summit Racing). Boost ratios vary by car (e.g. 9.7x on some Miatas), so "several times".
# - Tandem master cylinder, two circuits; front-drive cars use a diagonal split, one front + opposite rear each;
#   one circuit lost leaves about half the braking (Haynes, edumech, SEAT glossary).
# - Panic stop line pressure up to about 1,500 psi / 100 bar (calculator.academy; avtotachki: rarely over 100 atm).
# - Typical master cylinder 23.8 mm (15/16 in); family-car front caliper single piston 57-63 mm (GoAuto Camry review,
#   Centric/aftermarket listings) -> area ratio about 6.
# - Floating caliper: one piston pushes the inner pad, the body slides on pins and pulls the outer pad; square-cut seal
#   deforms and pulls the piston back a fraction of a mm on release (motorteach brakes chapter 12; Cartalk).
# - ABS: per-wheel inlet and outlet valves, hold / release / reapply, return pump; cycles up to about 15 times a second;
#   pulsing felt in the pedal (HowStuffWorks anti-lock brake; MIT 2.972 report; Clemson CVEL).
# - Brake fluid is glycol-based, absorbs water, DOT 4 boils at 230 C dry, 155 C wet; change about every 2 years (AMSOIL, FCP Euro, Castrol).
# - 1921 Duesenberg Model A: first production car with four-wheel hydraulic brakes (ASME landmark #284).
# - Car mass: Camry about 1,500 kg ("a tonne and a half").

# CH0
How does one foot stop a car that weighs a tonne and a half?
With fluid, and the same trick as our hydraulic press.

# CH1 pedal and booster
The pedal is a lever that multiplies your push about four times.
Behind it sits the booster: a drum split by a rubber diaphragm, with engine vacuum on both sides.
Press the pedal, and a valve lets outside air into the back half, so the air itself shoves the diaphragm and multiplies your push several times more.

# CH2 master cylinder
That drives two pistons in the master cylinder, one behind the other.
Each one feeds its own circuit: one front wheel, and the rear wheel diagonally across.
So if one line leaks, the other half still stops the car.
In a hard stop, the fluid reaches about fifteen hundred psi.

# CH3 caliper
At each front wheel, that pressure pushes a caliper piston six times bigger in area, so the force grows again.
The piston squeezes the inner pad onto the disc, and the whole caliper slides on pins to pull the outer pad in from the other side.
The pads barely move, but they turn the car's speed into heat in the disc.
Let go, and a square rubber seal that twisted with the piston springs back and pulls it off the disc.

# CH4 ABS
Stamp too hard, and a wheel can lock and skid, so the A B S steps in.
Valves for that wheel hold the pressure, dump some into a small tank, and a pump pushes it back, up to fifteen times a second.
That's the buzzing you feel in the pedal.

# CH5 end
Duesenberg put hydraulic brakes on all four wheels of a production car in 1921, and nearly every car today stops the same way.
Like and subscribe for more hydraulics.
