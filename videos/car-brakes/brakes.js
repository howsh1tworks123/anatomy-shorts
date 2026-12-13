// Hydraulic car brakes, blueprint style. Reuses plane.js's kit (Plane.lib), the press's solids / section helpers
// (Press) and the Camry from the car engine video (Engine). Millimetres. Browser (window.Brakes) or Node.
// View A: the Camry x-rayed, with booster, master cylinder, ABS unit, the two diagonal circuits, discs and calipers.
// View B: pedal, vacuum booster and tandem master cylinder cut in half along their axis.
// View C: a front disc and floating caliper cut through the middle: pads, piston, square seal, slide pin, vanes.
// View D: one wheel's ABS valves cut open: inlet valve, outlet valve, low-pressure tank, return pump and motor.
// State o: press 0..1 pedal travel, p 0..1 line pressure (1 = 1,500 psi), air 0..1 outside air in the booster's back
// half, clamp 0..1 pads on the disc, heat 0..1, th wheel angle (deg), abs 0/1 with absPh its cycle phase,
// leak 0..1 circuit 2 lost, buzz 0..1 pedal kicking back, lit: {...}.
(function (root) {
const Pl = root.Plane || require('../plane-brakes/plane.js');
const Pr = root.Press || require('../hydraulic-press/press.js');
const En = root.Engine || require('../car-engine/engine.js');
const { kit, camera, fillFor, ST, PAL, mix, range, lam, norm, cross, dot, sub, add, scl, lerp, clamp, f, deg, cone, hull } = Pl.lib;
const { solids, section } = Pr;
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const HI = PAL.lit, LO = mix(PAL.ground, PAL.dim, 0.34), INNER = mix(PAL.ground, PAL.dim, 0.06), AIRC = mix(PAL.ground, PAL.dim, 0.2);
const LITS = `stroke="${PAL.ground}" stroke-width="1.3" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
const MV = k => mix(PAL.ground, PAL.line, 0.16 + 0.22 * k);

// ==== view B: pedal, booster, master cylinder =======================================================================
// x along the push (firewall at 0, cabin at +x, engine bay at -x), z up, cut plane y = 0. Booster axis z = 115.
const CAM_B = camera(-20, 15), KB = kit(CAM_B);
const PED = { P0: [70, 222], L: 420, arm: 105, a0: 0.18, da: 0.16 };
function pedalState(press) {
  const a = PED.a0 - PED.da * press, dir = [Math.sin(a), -Math.cos(a)];
  const clev = [PED.P0[0] + PED.arm * dir[0], PED.P0[1] + PED.arm * dir[1]], pad = [PED.P0[0] + PED.L * dir[0], PED.P0[1] + PED.L * dir[1]];
  const rest = PED.P0[0] + PED.arm * Math.sin(PED.a0), dv = rest - clev[0];          // how far the pushrod has gone in
  return { a, dir, clev, pad, dv };
}
function viewB(t, o = {}) {
  const K = KB, C = CAM_B, S = solids(K, C), Q = section(K, C), lit = k => !!(o.lit && o.lit[k]);
  const buzz = (o.buzz || 0) * 0.35 * Math.max(0, Math.sin(t * 2 * Math.PI * 6));
  const ps = pedalState(clamp((o.press || 0) - buzz)), dv = ps.dv, p = clamp(o.p || 0), air = clamp(o.air || 0);
  const ZA = 115, xd = -95 - 0.95 * dv, xo = xd - 125, xs = -300 - 0.75 * dv;
  const W = (x, z, y = 0) => [x, y, z];
  const fluid = p > 0.01 ? HI : LO;
  let s = '';
  // firewall and the dash bracket the pedal hangs from
  s += S.box(-2, 4, 0, 150, -40, 270, 'lo', lit('firewall')) + Q.cutR(-2, 4, -40, 270);
  s += S.box(40, 100, 0, 40, 200, 270, 'mid', false) + Q.cutR(40, 100, 240, 270) + Q.cutR(4, 100, 262, 270);
  // booster: back half of the drum outside, its insides seen through the cut
  s += S.half(W(-185, ZA), W(-5, ZA), 115, 'mid', { cap: false });
  s += Q.bore(-182, xd - 3, ZA - 112, ZA + 112) + Q.poly(Q.rect(xd + 3, -8, ZA - 112, ZA + 112), lerp(0, 1, air) > 0.5 ? AIRC : INNER, '');
  if (air > 0.02) { const col = mix(INNER, AIRC, air); s += Q.poly(Q.rect(xd + 3, -8, ZA - 112, ZA + 112), col, ''); for (let k = 0; k < 18; k++) { const xx = lerp(xd + 8, -14, (k * 0.37) % 1), zz = ZA - 100 + ((k * 53) % 200); const q = K.P(W(xx, zz, 0)); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="1.3" fill="${PAL.dim}" opacity="${f(air * 0.8)}"/>`; } }
  // return spring in the front (vacuum) half: a cone spring from the front shell to the diaphragm plate
  { const n = 6, x0 = -180, x1 = xd - 6; for (let i = 0; i <= n; i++) { const xx = lerp(x0, x1, i / n), r = lerp(36, 52, i / n);
      for (const sz of [1, -1]) { const q = K.P(W(xx + (sz > 0 ? 0 : (x1 - x0) / n / 2), ZA + sz * r)); s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="2.2" fill="${lit('spring') ? PAL.lit : MV(1)}" ${lit('spring') ? LITS : ST('hi', 1)}/>`; } }
    for (let i = 0; i < n; i++) { const xa = lerp(x0, x1, i / n), xb = lerp(x0, x1, (i + 0.5) / n); s += Q.poly([[xa, ZA + lerp(36, 52, i / n)], [xb, ZA - lerp(36, 52, (i + 0.5) / n)]], 'none', `stroke="${MV(0.6)}" stroke-width="2.6"`); } }
  // diaphragm: rigid plate and the rubber roll out to the shell seam (x = -95)
  { const DL = lit('diaphragm'), roll = (sz) => { const pts = range(0, 1, 16).map(u => { const x = lerp(xd, -95, u) - 14 * Math.sin(Math.PI * u), z = ZA + sz * lerp(82, 112, u); return [x, z]; }); return pts; };
    for (const sz of [1, -1]) s += `<polyline points="${Q.pts(roll(sz))}" fill="none" stroke="${DL ? PAL.lit : PAL.line}" stroke-width="3.4" stroke-linecap="round"/>`;
    s += Q.poly(Q.rect(xd - 3, xd + 3, ZA - 84, ZA + 84), DL ? PAL.lit : MV(0.9), DL ? LITS : ST('hi', 1.3)); }
  // valve body through the middle of the diaphragm, out through the back shell to the pushrod
  { const VL = lit('valve'), x0 = xd - 8, x1 = xd + 108;
    s += Q.round(x0, x1, ZA - 22, ZA + 22, VL);
    // inside it: the air valve (moves with the pushrod) and the poppet; a gap opens between them when pressed
    const gap = 5 * air; s += Q.poly(Q.rect(x1 - 52, x1 - 46, ZA - 14, ZA + 14), PAL.ground, '') + Q.poly(Q.rect(x1 - 46 + gap, x1 - 38 + gap, ZA - 14, ZA + 14), VL ? mix(PAL.lit, PAL.line, 0.3) : MV(1.3), ST('hi', 1));
    s += Q.poly(Q.rect(x1 - 38 + gap, x1 + 6, ZA - 4, ZA + 4), MV(0.7), ST('hi', 1)); }
  // shells, cut: front, back, and the round edge where they're crimped together
  const shell = [[-185, ZA - 95], [-185, ZA + 95], [-175, ZA + 112], [-95, ZA + 115], [-15, ZA + 112], [-5, ZA + 95], [-5, ZA - 95], [-15, ZA - 112], [-95, ZA - 115], [-175, ZA - 112]];
  for (let i = 0; i < shell.length; i++) { const a = shell[i], b = shell[(i + 1) % shell.length], n = norm([b[1] - a[1], -(b[0] - a[0]), 0]); const th = 2.6;
    s += Q.cut([a, b, [b[0] + n[0] * th, b[1] + n[1] * th], [a[0] + n[0] * th, a[1] + n[1] * th]]); }
  s += Q.cutR(-98, -92, ZA + 112, ZA + 121) + Q.cutR(-98, -92, ZA - 121, ZA - 112);
  // studs through the firewall, rubber boot round the valve body behind the back shell
  for (const z of [ZA - 60, ZA + 60]) s += S.tube(W(-5, z, -8), W(40, z, -8), 5, 'hi', false) + S.tube(W(28, z, -8), W(36, z, -8), 9, 'hi', false);
  s += Q.poly([[-3, ZA - 22], [24 - dv * 0.5, ZA - 13], [24 - dv * 0.5, ZA + 13], [-3, ZA + 22]], MV(0.3), ST('mid', 1.1));
  // engine vacuum: check valve on the front shell and the hose away to the intake
  s += S.tube(W(-150, ZA + 112), W(-150, ZA + 132), 9, 'hi', lit('vacuum')) + S.tube(W(-150, ZA + 132, 0), W(-150, ZA + 190, 0), 7, 'lo', lit('vacuum'));
  // master cylinder: back half outside, bore, chambers, pistons, springs, seals
  s += S.half(W(-420, ZA), W(-190, ZA), 24, 'mid', { cap: false }) + S.half(W(-197, ZA), W(-185, ZA), 45, 'mid', { cap: false });
  s += Q.poly(Q.rect(xo - 40, xs, ZA - 12, ZA + 12), fluid, '') + Q.poly(Q.rect(-405, xs - 40, ZA - 12, ZA + 12), o.leak > 0.5 ? LO : fluid, '');
  const piston = (xa, xb, L) => { let r = Q.round(xb, xa, ZA - 11.6, ZA + 11.6, L); for (const x of [xa - 3, xb + 3]) r += Q.poly(Q.rect(Math.min(x, x - 4), Math.max(x, x - 4) + 0.01, ZA - 12, ZA - 9), mix(PAL.ground, PAL.line, 0.6), '') + Q.poly(Q.rect(x - 4, x, ZA + 9, ZA + 12), mix(PAL.ground, PAL.line, 0.6), ''); return r; };
  const hs = (x0, x1, r, n, L) => { let r2 = ''; for (let i = 0; i <= n; i++) { const xx = lerp(x0, x1, i / n); for (const sz of [1, -1]) { const q = K.P(W(xx + (sz > 0 ? 0 : (x1 - x0) / n / 2), ZA + sz * r)); r2 += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="1.5" fill="${L ? PAL.lit : MV(1.2)}" ${ST('hi', 0.8)}/>`; } } return r2; };
  s += hs(xo - 40, xs, 7, 7, lit('mcSpring')) + hs(xs - 40, -405, 7, 9, lit('mcSpring'));
  s += piston(xo, xo - 40, lit('primary') || lit('pistons')) + piston(xs, xs - 40, lit('secondary') || lit('pistons'));
  s += Q.round(xo, xd - 3, ZA - 5, ZA + 5, lit('pushrod'));
  // reservoir on top with its divider, feeds down through the compensating ports
  s += S.box(-395, -235, -36, 36, ZA + 34, ZA + 104, 'lo', lit('reservoir'));
  s += Q.bore(-392, -238, ZA + 37, ZA + 101) + Q.poly(Q.rect(-392, -238, ZA + 37, ZA + 88), LO, '');
  s += Q.cutR(-395, -392, ZA + 34, ZA + 104) + Q.cutR(-238, -235, ZA + 34, ZA + 104) + Q.cutR(-395, -235, ZA + 34, ZA + 37) + Q.cutR(-316, -313, ZA + 37, ZA + 86);
  s += S.tube(W(-300, ZA + 104), W(-300, ZA + 116), 22, 'hi', false);
  for (const x of [-263, -345]) s += Q.chan([[x, ZA + 12], [x, ZA + 34]], 2.2, LO);
  // master cylinder body cut, with the two outlets underneath
  s += Q.cutR(-420, -190, ZA + 12, ZA + 24) + Q.cutR(-420, -190, ZA - 24, ZA - 12) + Q.cutR(-420, -405, ZA - 12, ZA + 12) + Q.cutR(-197, -185, ZA - 45, ZA - 24) + Q.cutR(-197, -185, ZA + 24, ZA + 45);
  for (const x of [-263, -345]) s += Q.chan([[x, ZA + 11], [x, ZA + 25]], 2.2, LO);
  const outs = [[-285, 'c1'], [-385, 'c2']];
  for (const [x, c] of outs) { const fl = c === 'c2' && o.leak > 0.5 ? LO : fluid; s += Q.chan([[x, ZA - 12], [x, ZA - 26]], 3, fl);
    s += S.tube(W(x, ZA - 24), W(x, ZA - 40), 8, 'hi', false) + S.tube(W(x, ZA - 40), W(x, ZA - 150), 4.5, 'mid', lit(c) || (p > 0.01 && !(c === 'c2' && o.leak > 0.5))); }
  // the pedal: arm from the pivot to the pad, the clevis pin, the pushrod through the firewall
  { const PL = lit('pedal'), P0 = PED.P0, d = ps.dir, top = [P0[0] - 14 * d[0], P0[1] - 14 * d[1]];
    s += Q.round(ps.clev[0] - 80, ps.clev[0], ZA + (ps.clev[1] - ZA) - 4.5, ZA + (ps.clev[1] - ZA) + 4.5, lit('pushrod'));
    s += S.tube(W(top[0], top[1], 0), W(ps.pad[0], ps.pad[1], 0), 9, 'hi', PL);
    const n = [d[1], -d[0]], pc = ps.pad;
    const padP = [[-10, -2], [10, -2], [10, 22], [-10, 22]].map(([a, b]) => [pc[0] + n[0] * a + d[0] * b, pc[1] + n[1] * a + d[1] * b]);
    s += S.ext(padP, ([u, v], w) => [u, w, v], -38, 38, 'lo', PL);
    for (const q of [P0, ps.clev]) { const qq = K.P(W(q[0], q[1], -12)); s += `<circle cx="${f(qq[0])}" cy="${f(qq[1])}" r="4" fill="${PAL.ground}" ${ST('hi', 1.5)}/>`; } }
  // air coming in behind the valve body when the pedal is pressed; fluid pushed out to the wheels
  if (o.airflow) s += S.flow([W(40, ZA + 30, -1), W(10, ZA + 26, -1), W(xd + 60, ZA + 26, -1), W(xd + 20, ZA + 70, -1)], PAL.dim, t, 2.4, 0.9 * o.airflow);
  if (o.flow) for (const [x, c] of outs) if (!(c === 'c2' && o.leak > 0.5)) s += S.flow([W(x, ZA - 12, -1), W(x, ZA - 150, -1)], PAL.ground, t, 2.4, 1);
  return s;
}

// ==== view C: a front disc and floating caliper, cut through the middle ===========================================
// Cut plane y = 0 holds the axle (x, +x inboard toward the car) and the vertical through the caliper (z). The back
// half (y >= 0) is drawn whole. Disc 275 x 28 mm, vented; one 60 mm piston; caliper at the top of the disc.
// Pad gaps are drawn about ten times real size (real running clearance is a few tenths of a millimetre).
const CAM_C = camera(-40, 16), KC = kit(CAM_C);
const DISC = { r0: 92, r1: 137, h: 14, plate: 8.5 };
function viewC(t, o = {}) {
  const K = KC, C = CAM_C, S = solids(K, C), Q = section(K, C), lit = k => !!(o.lit && o.lit[k]);
  const cl = clamp(o.clamp || 0), p = clamp(o.p || 0), heat = clamp(o.heat || 0), spin = (o.th || 0) * deg;
  const g = 3.5 * (1 - cl), twist = sm(cl), ZP = 114;
  const bS = -g;                                      // the floating body sits outboard by the gap until it is pulled in
  const DL = lit('disc'), hot = DL || heat > 0.02, dcol = k => hot ? mix(mix(PAL.ground, PAL.line, 0.28), PAL.lit, (DL ? 1 : heat) * (0.7 + 0.3 * k)) : MV(0.45 + 0.5 * k);
  const dst = hot ? LITS : ST('hi', 1.3);
  let s = '';
  // hub and axle stub, the disc's hat, the back half of the disc
  s += S.half([-150, 0, 0], [-70, 0, 0], 40, 'lo') + S.half([-70, 0, 0], [-50, 0, 0], 70, 'mid');
  s += S.half([-50, 0, 0], [-DISC.h, 0, 0], 92, 'mid');
  s += S.half([-DISC.h, 0, 0], [DISC.h, 0, 0], DISC.r1, 'mid', { cap: false }).replace(/fill="[^"]*"/, `fill="${dcol(0.55)}"`).replace(/stroke="[^"]*"/, hot ? `stroke="${PAL.ground}"` : '$&');
  // slide pin in its ear at the far end of the caliper; the bracket boss it slides in
  s += S.tube([-75 + bS, 68, 172], [-52 + bS, 68, 172], 11, 'mid', false) + S.tube([-60, 68, 172], [128, 68, 172], 6.5, 'hi', lit('pins')) + S.tube([100, 68, 172], [128, 68, 172], 12, 'lo', lit('bracket'));
  // the caliper body, back half solid: outboard fingers, bridge over the disc, inboard housing with the bore
  const prof = [[-52, 84], [-29, 84], [-29, 152], [34, 152], [34, 70], [100, 70], [100, 186], [-52, 186]].map(([x, z]) => [x + bS, z]);
  s += S.ext(prof, ([u, v], w) => [u, w, v], 0, 56, 'mid', lit('caliper'));
  // the inside of the disc behind the cut: the bore of the hat and the vents seen end-on
  s += Q.poly(Q.rect(-DISC.h, DISC.h, -DISC.r0, DISC.r0), INNER, '');
  for (let k = 0; k < 9; k++) { const a = spin + k * 40 * deg, c = Math.cos(a); if (c < 0.05) continue; const z = DISC.r0 * Math.sin(a); s += Q.poly(Q.rect(-DISC.h + DISC.plate, DISC.h - DISC.plate, z - 2 * c, z + 2 * c), mix(INNER, PAL.line, 0.12), ''); }
  // disc in section, top and bottom: two plates and the vanes between them
  for (const sg of [1, -1]) { const za = sg > 0 ? DISC.r0 : -DISC.r1, zb = sg > 0 ? DISC.r1 : -DISC.r0;
    s += Q.poly(Q.rect(-DISC.h + DISC.plate, DISC.h - DISC.plate, za, zb), PAL.ground, '');
    for (let k = 0; k < 4; k++) { const zc = lerp(za, zb, (k + 0.5) / 4 + 0.06 * Math.sin(spin * 3 + k)); s += Q.poly(Q.rect(-DISC.h + DISC.plate, DISC.h - DISC.plate, zc - 3, zc + 3), dcol(0.6), ''); }
    s += Q.poly(Q.rect(-DISC.h, -DISC.h + DISC.plate, za, zb), dcol(1), dst) + Q.poly(Q.rect(DISC.h - DISC.plate, DISC.h, za, zb), dcol(1), dst); }
  // hat in section, out to the hub flange, with wheel studs; hub and axle cut
  for (const sg of [1, -1]) { s += Q.poly([[-DISC.h, sg * DISC.r0], [-DISC.h + 6, sg * DISC.r0], [-44, sg * 70], [-50, sg * 70], [-50, sg * 64], [-DISC.h, sg * (DISC.r0 - 6)]], dcol(0.8), dst);
    s += Q.round(-118, -40, sg * 52 - 6, sg * 52 + 6, false); }
  s += Q.cutR(-70, -50, -70, 70) + Q.cutR(-150, -70, -40, 40);
  // fluid behind the piston, then the piston: a cup open toward the pad, its face on the inboard pad's backing plate
  const pf = DISC.h + g + 15, PL = lit('piston'), fl = p > 0.01 ? HI : LO;
  s += Q.poly(Q.rect(pf + 44, 92 + bS, ZP - 30, ZP + 30), fl, '');
  s += Q.round(pf, pf + 44, ZP - 30, ZP + 30, PL) + Q.poly(Q.rect(pf, pf + 28, ZP - 21, ZP + 21), INNER, ST('mid', 1));
  // body cut face: fingers, bridge, housing round the bore (the bore itself left open)
  s += Q.cut([[-52, 84], [-29, 84], [-29, 152], [34, 152], [34, 144], [92, 144], [92, 84], [34, 84], [34, 70], [100, 70], [100, 186], [-52, 186]].map(([x, z]) => [x + bS, z]));
  if (lit('caliper')) s += Q.poly(prof, 'none', `stroke="${PAL.lit}" stroke-width="3" vector-effect="non-scaling-stroke"`);
  // square-cut seal in its groove near the mouth of the bore: it twists as the piston moves out and springs back
  { const SL = lit('seal'), gx = 41 + bS, tw = 3.4 * twist;
    for (const sg of [1, -1]) { const zw = ZP + sg * 30, zo = ZP + sg * 37;
      s += Q.poly(Q.rect(gx - 1, gx + 10, Math.min(zw, zo), Math.max(zw, zo)), PAL.ground, '');
      s += Q.poly([[gx, zo], [gx + 8, zo], [gx + 8 - tw, zw], [gx - tw, zw]], SL ? PAL.lit : mix(PAL.ground, PAL.line, 0.55), SL ? LITS : ST('hi', 1.1)); }
    // dust boot from the housing mouth to the piston
    for (const sg of [1, -1]) s += `<polyline points="${Q.pts([[34 + bS, ZP + sg * 37], [28 + bS, ZP + sg * 34], [pf + 6, ZP + sg * 30.5]])}" fill="none" stroke="${MV(1.1)}" stroke-width="2.6"/>`; }
  // pads: friction block on a steel backing plate
  { const PDL = lit('pads'), pad = (x0, x1, b0, b1) => Q.poly(Q.rect(x0, x1, 96, 138), PDL ? PAL.lit : mix(PAL.ground, PAL.line, 0.34), PDL ? LITS : ST('hi', 1.3)) + Q.poly(Q.rect(b0, b1, 90, 144), PDL ? mix(PAL.lit, PAL.line, 0.3) : MV(1.1), ST('hi', 1.3));
    const ia = DISC.h + g; s += pad(ia, ia + 11, ia + 11, ia + 15);
    const oa = -DISC.h - g; s += pad(oa - 11, oa, oa - 15, oa - 11); }
  // bleed screw and the brake hose into the back of the housing
  s += S.tube([88 + bS, 16, 186], [88 + bS, 16, 202], 5, 'hi', false) + S.tube([66 + bS, 30, 186], [66 + bS, 30, 198], 9, 'hi', false) + S.tube([66 + bS, 30, 198], [66 + bS, 30, 236], 6, 'lo', lit('hose')) + S.tube([66 + bS, 30, 236], [130 + bS, 30, 262], 6, 'lo', lit('hose'));
  // heat leaving the rim of the disc
  if (heat > 0.05) for (let k = 0; k < 6; k++) { const x = -12 + k * 5, ph = (t * 0.55 + k * 0.19) % 1, z = -140 - 70 * ph;
    s += `<polyline points="${Q.pts(range(0, 1, 8).map(u => [x + 4 * Math.sin(u * 6 + k + t), z - 34 * u]))}" fill="none" stroke="${PAL.lit}" stroke-width="2.4" stroke-opacity="${f(heat * Math.sin(Math.PI * ph))}" stroke-linecap="round"/>`; }
  if (p > 0.01) for (const z of [ZP - 15, ZP, ZP + 15]) s += S.arrow([90 + bS, -1, z], [pf + 48, -1, z], PAL.ground, 2.4, 9);
  if (o.pull) s += S.arrow([pf + 6, -1, ZP + 48], [pf + 30, -1, ZP + 48], PAL.lit, 3, 11);
  if (o.slide) s += S.arrow([-60, -1, 200], [-60 + 40 * o.slide, -1, 200], PAL.lit, 3, 11);
  return s;
}

// ==== view D: one wheel's ABS valves, cut open =======================================================================
// Block x 0..230, z 0..170 (cut plane y = 0). From the master cylinder (top left) through the inlet valve (normally
// open) to the wheel (bottom); the outlet valve (normally closed) lets fluid out to a small tank; a pump driven by an
// eccentric on the motor shaft pushes it back up. Cycle: apply, hold, release, hold.
const CAM_D = camera(-18, 15), KD = kit(CAM_D);
function absMode(ph) { const u = ((ph % 1) + 1) % 1; return u < 0.3 ? 'apply' : u < 0.45 ? 'hold' : u < 0.75 ? 'release' : 'hold'; }
function viewD(t, o = {}) {
  const K = KD, C = CAM_D, S = solids(K, C), Q = section(K, C), lit = k => !!(o.lit && o.lit[k]);
  const on = (o.abs || 0) > 0.5, mode = on ? absMode(o.absPh || 0) : 'apply', p = clamp(o.p || 0);
  const inShut = mode !== 'apply', outOpen = mode === 'release', ecc = (o.absPh || 0) * 2 * Math.PI * 3 * (on ? 1 : 0);
  const MC = p > 0.01 ? HI : LO, WH = p > 0.01 && mode !== 'release' ? HI : LO, ACC = on ? LO : INNER;
  let s = '';
  s += S.tube([162, 150, 46], [162, 62, 46], 34, 'mid', lit('motor'), { ribs: 0 }) + S.tube([162, 156, 46], [162, 150, 46], 24, 'hi', false);
  s += S.box(0, 230, 0, 60, 0, 170, 'mid', false) + Q.cutR(0, 230, 0, 170);
  // passages: master cylinder in (top left), down to the inlet seat, across to the wheel outlet (bottom right)
  s += Q.chan([[40, 170], [40, 140], [70, 140], [70, 124]], 3.2, MC);
  s += Q.chan([[70, 110], [70, 92], [180, 92], [180, 0]], 3.2, WH);
  s += Q.chan([[125, 92], [125, 104]], 2.6, WH) + Q.chan([[125, 118], [125, 128], [200, 128], [200, 112]], 2.6, outOpen ? LO : ACC);
  // low-pressure tank: a piston on a light spring
  { const fill = on ? 0.4 + 0.5 * (mode === 'release' ? 1 : 0.6) : 0, zp = 72 - 26 * fill;
    s += Q.bore(188, 212, 40, 112) + Q.poly(Q.rect(188, 212, zp + 8, 112), fill > 0.05 ? LO : INNER, '');
    s += Q.spring(200, 42, zp, 7, 5, 2, lit('tank')) + Q.round(188.5, 211.5, zp, zp + 8, lit('tank')); }
  // tank to the pump, pump back up to the master cylinder side
  s += Q.chan([[200, 40], [200, 24], [96, 24], [96, 34]], 2.6, on ? LO : INNER);
  s += Q.chan([[80, 46], [30, 46], [30, 140], [40, 140]], 2.6, on ? HI : INNER);
  // pump: a piston in a bore across the block, pushed by an eccentric on the motor shaft, two check balls
  { const PL = lit('pump'), ex = 6 * Math.cos(ecc), xp = 112 + ex;
    s += Q.bore(84, 150, 38, 54) + Q.poly(Q.rect(84, xp, 38, 54), on ? LO : INNER, '');
    s += Q.round(xp, xp + 34, 38.5, 53.5, PL);
    s += Q.ball(96, 36 + (on && Math.sin(ecc) > 0 ? 3 : 0), 3.6, PL) + Q.ball(80 - (on && Math.sin(ecc) < 0 ? 3 : 0), 46, 3.6, PL);
    const ec = [162, 46], q = K.P([ec[0], 0, ec[1]]);
    s += Q.poly(range(0, 2 * Math.PI, 24).map(a => [ec[0] + 14 * Math.cos(a) + 5 * Math.cos(ecc), ec[1] + 14 * Math.sin(a) + 5 * Math.sin(ecc)]), PL ? PAL.lit : MV(0.8), PL ? LITS : ST('hi', 1.3));
    s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3.5" fill="${PAL.ground}" ${ST('hi', 1.2)}/>`;
  }
  // inlet valve (open unless powered): coil on top, armature with a ball tip down to the seat
  { const VL = lit('inlet'), zb = inShut ? 117 : 123, live = inShut && on;
    s += Q.poly([[64, 112], [76, 112], [73, 116], [67, 116]], mix(PAL.ground, PAL.line, 0.5), '');
    s += Q.round(66, 74, zb + 3, 200, VL) + Q.ball(70, zb, 4.2, VL);
    s += S.tube([70, 0, 170], [70, 0, 205], 22, 'mid', live || VL, { ribs: 0 }) + S.tube([70, 0, 205], [70, 0, 212], 14, 'hi', false); }
  // outlet valve (shut unless powered)
  { const VL = lit('outlet'), zb = outOpen ? 116 : 109.5, live = outOpen;
    s += Q.poly([[119, 106], [131, 106], [128, 110], [122, 110]], mix(PAL.ground, PAL.line, 0.5), '');
    s += Q.round(121, 129, zb + 3, 200, VL) + Q.ball(125, zb, 4.2, VL);
    s += S.tube([125, 0, 170], [125, 0, 205], 22, 'mid', live || VL, { ribs: 0 }) + S.tube([125, 0, 205], [125, 0, 212], 14, 'hi', false); }
  // pipes off the block: from the master cylinder, to the wheel
  s += S.tube([40, 0, 170], [40, 0, 240], 5, 'mid', p > 0.01) + S.tube([180, 0, 0], [180, 0, -60], 5, 'mid', WH === HI);
  // flow while cycling
  if (on && mode === 'apply') s += S.flow([[40, -1, 220], [40, -1, 140], [70, -1, 140], [70, -1, 92], [180, -1, 92], [180, -1, -50]], PAL.ground, t, 2.4, 1);
  if (on && mode === 'release') s += S.flow([[180, -1, 60], [180, -1, 92], [125, -1, 92], [125, -1, 128], [200, -1, 128], [200, -1, 100]], PAL.line, t, 2.4, 1);
  if (on) s += S.flow([[96, -1, 30], [96, -1, 24], [200, -1, 24]].reverse().concat([[96, -1, 34]]).slice(0, 0).concat([[200, -1, 30], [200, -1, 24], [96, -1, 24]]), PAL.line, t, 2, 0.8) + S.flow([[80, -1, 46], [30, -1, 46], [30, -1, 140]], PAL.ground, t, 2, 0.9);
  return s;
}
const absModeOf = absMode;

// ==== view A: the Camry x-rayed with its brakes =====================================================================
// Engine.js car frame: x across (car's right side at -x, driver's side +x), y along (front at -y), z up, ground -450.
// Wheels at x -395 / 1155, front axle y 300, rear 2970, centre z -126, r 324.
const KA = En.KA, CAM_A = En.CAM.A;
const WH = { fl: [1155, 300], fr: [-395, 300], rl: [1155, 2970], rr: [-395, 2970] }, WZ = -126;
const MCA = { x: 860, z: 150, y0: 560, y1: 800, by: [800, 960] };
const ABSU = [1010, 420, 40];
function viewA(t, o = {}) {
  const K = KA, C = CAM_A, S = solids(K, C), lit = k => !!(o.lit && o.lit[k]), p = clamp(o.p || 0), leak = clamp(o.leak || 0);
  let s = `<g opacity="${f(o.carOp === undefined ? 0.6 : o.carOp)}">` + En.viewA(o.th || 0, { car: 1, camry: 1 }) + `</g>`;
  // brake lines: master cylinder -> ABS unit -> each wheel; circuit 1 front left + rear right, circuit 2 front right + rear left
  const line = (pts, c) => { const L = lit(c), on = p > 0.01 && !(c === 'c2' && leak > 0.5), col = L ? PAL.lit : on ? PAL.line : PAL.dim, w = L ? 7 : on ? 5 : 2.6;
    return `<polyline points="${K.pts(pts)}" fill="none" stroke="${PAL.ground}" stroke-width="${w + 3}" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>` +
      `<polyline points="${K.pts(pts)}" fill="none" stroke="${col}" stroke-width="${w}" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>`; };
  const U = ABSU;
  const runs = {
    c1: [[[MCA.x - 20, 640, MCA.z - 30], [MCA.x - 20, 600, 60], [U[0] - 40, U[1], U[2] + 60]], [[U[0] - 30, U[1], U[2] - 50], [1080, 300, -60], [WH.fl[0] - 140, WH.fl[1] + 60, WZ + 60]],
         [[U[0] - 50, U[1], U[2] - 50], [600, 600, -380], [600, 2600, -390], [WH.rr[0] + 140, WH.rr[1] - 60, WZ + 60]]],
    c2: [[[MCA.x - 20, 740, MCA.z - 30], [MCA.x - 30, 700, 40], [U[0] + 0, U[1], U[2] + 60]], [[U[0] + 20, U[1], U[2] - 50], [500, 520, -380], [-200, 480, -300], [WH.fr[0] + 140, WH.fr[1] + 60, WZ + 60]],
         [[U[0] + 40, U[1], U[2] - 50], [1000, 700, -380], [1000, 2600, -390], [WH.rl[0] - 140, WH.rl[1] - 60, WZ + 60]]],
  };
  const order = o.lit && o.lit.c2 ? ['c1', 'c2'] : ['c2', 'c1'];
  for (const c of order) for (const r of runs[c]) s += line(r, c);
  if (o.flow) for (const c of ['c1', 'c2']) if (!(c === 'c2' && leak > 0.5)) for (const r of runs[c].slice(1)) s += S.flow(r, PAL.ground, t, 2.2, 0.9);
  // leak: a drip from the cut line under the car
  if (leak > 0.02) { const q = [-150, 485, -310]; for (let k = 0; k < 3; k++) { const ph = (t * 0.9 + k / 3) % 1; const a = K.P([q[0], q[1], q[2] - 120 * ph]); s += `<circle cx="${f(a[0])}" cy="${f(a[1])}" r="${f(5 * leak)}" fill="${PAL.dim}" opacity="${f(leak * (1 - ph))}"/>`; }
    const a = K.P(q); s += `<circle cx="${f(a[0])}" cy="${f(a[1])}" r="12" fill="none" stroke="${PAL.dim}" stroke-width="2" opacity="${f(leak)}"/>`; }
  // discs and calipers at each wheel, on the inboard side of the hub
  for (const [k, [wx, wy]] of Object.entries(WH)) { const near = wx < 380, dx = near ? 70 : -70, front = k[0] === 'f', r = front ? 138 : 130, sp = (o.th || 0) * deg;
    const DL = lit('discs') || (front && lit('frontDiscs')), heat = clamp(o.heat || 0);
    s += S.tube([wx + dx - 12, wy, WZ], [wx + dx + 12, wy, WZ], r, 'hi', DL || heat > 0.5);
    for (let j = 0; j < 6; j++) { const a = sp + j * 60 * deg; s += K.line([[wx + dx + (near ? -13 : 13), wy + 60 * Math.cos(a), WZ + 60 * Math.sin(a)], [wx + dx + (near ? -13 : 13), wy + (r - 10) * Math.cos(a), WZ + (r - 10) * Math.sin(a)]], ST('lo', 1, 0.6)); }
    s += S.box(wx + dx - 40, wx + dx + 40, wy + r - 70, wy + r + 10, WZ + 20, WZ + 110, 'mid', lit('calipers') || (front && lit('frontCalipers'))); }
  // booster on the firewall, master cylinder ahead of it, reservoir on top, ABS unit ahead of that
  s += S.tube([MCA.x, MCA.by[1], MCA.z], [MCA.x, MCA.by[0], MCA.z], 115, 'mid', lit('booster'), { ribs: 0 });
  s += S.tube([MCA.x, MCA.y1, MCA.z], [MCA.x, MCA.y0, MCA.z], 26, 'hi', lit('mc'));
  s += S.box(MCA.x - 35, MCA.x + 35, 590, 770, MCA.z + 30, MCA.z + 95, 'lo', lit('mc'));
  s += S.box(U[0] - 70, U[0] + 70, U[1] - 60, U[1] + 60, U[2] - 50, U[2] + 60, 'hi', lit('abs')) + S.tube([U[0], U[1] + 60, U[2]], [U[0], U[1] + 150, U[2]], 45, 'mid', lit('abs'));
  // the pedal, from the cabin side
  { const pr = clamp(o.press || 0), y = 1280 - 60 * pr; s += S.tube([860, y - 10, -170], [860, y + 20, -330], 9, 'hi', lit('pedal')) + S.box(830, 890, y - 20, y + 20, -345, -330, 'lo', lit('pedal')); }
  return s;
}

const api = { viewA, viewB, viewC, viewD, KA, KB, KC, KD, CAM_A, CAM_B, CAM_C, CAM_D, pedalState, absMode: absModeOf, WH, MCA, ABSU, DISC };
if (typeof module !== 'undefined') module.exports = api; else root.Brakes = api;
})(typeof window !== 'undefined' ? window : this);
