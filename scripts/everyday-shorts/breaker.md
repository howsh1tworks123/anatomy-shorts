# Short: how a breaker box (consumer unit) works. European DIN-rail style, 230 V: main switch, RCD (30 mA),
# comb busbar, MCBs, neutral bar, earth bar. Facts:
# - MCB (IEC 60898): thermal trip by a bimetal strip (two metals that expand differently) for overloads, seconds to
#   minutes depending on how far over; magnetic trip by a solenoid and plunger for short circuits (B curve: 3-5x rated
#   current), in a few milliseconds. The contacts are thrown open by a spring once the latch lets go.
# - Opening contacts under load draws an arc (thousands of degrees, hotter than the sun's ~5,500 C surface); the arc
#   runners drive it into the arc chute, whose steel splitter plates cut it into short arcs in series until it goes out.
# - RCD (IEC 61008): live and neutral both pass through a toroidal core; balanced currents cancel. A leak to earth
#   unbalances them, the sense winding drives the trip relay. 30 mA rated residual current; trips within 300 ms at 30 mA
#   and 40 ms at 150 mA. The test button puts a resistor from live after the core to neutral before it. Test regularly.
# - Main switch is a two-pole isolator; it does not trip by itself. Comb busbar feeds live to each MCB.
# CH0
How does a breaker box work?
Inside is a row of switches, and each one watches for a different danger.
# CH1 THE BOX
Power comes in from the meter on two thick cables, live and neutral.
First it hits the main switch. Flip it, and the whole house goes off.
Then the R C D, which protects you from electric shocks.
A copper comb called the busbar carries live along to every breaker.
Each breaker guards one circuit: the lights, the sockets, the oven.
Neutral wires come back to this bar, and the green and yellow earth wires to this one.
# CH2 THE BREAKER
Cut a breaker in half, and the current runs through a coil, two contacts, and a thin metal strip.
That strip is two metals stuck together.
Plug in too much, and it heats up and bends, because one metal grows more than the other.
After a few seconds or minutes, it trips the latch, and a spring snaps the contacts apart.
A short circuit is faster. Thousands of amps, all at once.
The coil becomes a magnet and fires a plunger at the contacts in a few thousandths of a second.
Pulling the contacts apart makes an arc, hotter than the surface of the sun.
Steel plates in the arc chute chop it into pieces, and it dies.
# CH3 THE R C D
The R C D is cleverer. Live and neutral both pass through an iron ring.
Normally the current going out equals the current coming back, so their magnetism cancels.
But if some of it leaks to earth, maybe through you, they no longer match.
A coil on the ring feels it, and just thirty milliamps missing trips it in a fraction of a second.
The test button leaks a little current on purpose. Press it every few months.
Like and subscribe for more machines, cut in half.
