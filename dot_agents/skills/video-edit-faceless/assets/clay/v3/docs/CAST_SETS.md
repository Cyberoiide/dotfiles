# Cast and sets

Units as in BRIEF.md. `Guy` origin = floor between the feet, faces +z. "His left" = +x = screen right.

## Looks (`src/cast.tsx`)

- `ME`: blue jersey, white sleeves, number 7, short brown hair.
- `ME_PJ`: grey-green pyjamas, no number.
- `BRO`: green jersey and sleeves, number 8, red-orange cap without brim, belly 1.1 (pass 1.1 as `bw` to `handAt`).
- `HER`: long dark hair, lips, plum dress. `HER_PJ`: lilac nightdress.
- `DOC`: white coat, grey hair, glasses, stethoscope.
- `PAL1`: yellow top, black hair. `PAL2`: purple top, blond hair.

## Guy options (`src/people.tsx`)

- `pose="sit"`: hips at local y 0.85, thighs forward to z 0.42, soles at y 0.36 (they dangle). Guy y = `sitY(seatTop)` = seatTop - 0.65.
- `armL`, `armR`: forward raise. 0 down, 1.57 forward, 3 up, negative = behind.
- `armIn`: both hands move inward. The built-in tilt is 0.22 (0.12 once raise > 2), so there is a 0.1 jump at raise 2.
- `itemL`, `itemR`: any node; origin = centre of the hand ball (radius 0.16), upright in his frame at any raise, tilt, lean. Offset the prop inside.
- `eatL`, `eatR` 0..1: bent arm to the mouth. At 1 the hand is at [+-0.2, 1.68, 0.7]; put the food at about [-0.14, 0.13, 0] (left) or [0.14, 0.13, 0] (right) inside the item. `hold` is not drawn on that arm. Does not follow `turn`/`nod`.
- `handAt(side: "L"|"R", raise, armIn = 0, bw = 1, {lean, eat})`: V3, hand centre in Guy space. World (ry = 0, scale 1) = Guy position + result. Walk bob and swing not included.
- Mouth: [0, 1.82, 0.5]. Straight arm at mouth height, beside it: raise 2.05 armIn 0.5 gives [+-0.28, 1.82, 0.58]; armIn 0 gives [+-0.64, 1.85, 0.63].
- Hide a wing behind the back: that arm -0.9, `armIn` 0.5 gives [+-0.35, 1.05, -0.53] (`armIn` moves both arms).
- `chew` 0..1: cheeks bulge, mouth works. `sauce`: orange smears. `sweat` 0..1: two drops.
- `brows`: "sad", "angry", "worried" (strongest worried look). `mouth="laugh"`, `eyes="laugh"`. `knee`: sit only, lifts both legs.
- Look `num`: jersey number on the chest.
- Floor sitting (shots 24, 25): `pose="sit"`, y -0.62. Thighs lie just above the floor, shins go under it: put bags or the backpack in front of the knees.

## Sets (`src/sets.tsx`, which re-exports `sets2.tsx`)

Seat rule: a seat's `p` is the sitter's spot on the floor. Seat at [x, 0, z], Guy at [x, sitY(SEAT), z].

Constants: `SIT_HIP` 0.65, `sitY(seat)`, `DINER_TOP` 1.45, `BOOTH_SEAT` 0.75, `BAR_TOP` 1.25, `SOFA_SEAT` 0.7, `BENCH_SEAT` 0.55, `EXAM_SIT`, `DINER_SIT`, `BEDSIDE`, `NIGHT_SKY`.

Layer: "far" = blurred background, "near" = sharp.

- `Diner({t})`, far: tiled wall face z -4.3, neon "FRIED FOOD" 2.95 x 0.74 at [0, 3.8], hatch at x -2.1, lamps at x +-2.4.
- `DinerTable({p})`, near: 3.4 x 1.5, top 1.45, napkin box front right. Sitter at p + `DINER_SIT` = [0, 0.1, -1.35]; two at x +-0.95. Seated arm raise <= 0.5 or >= 1.7 (between cuts the top).
- `Booth({p, ry})`, near: 1.9 wide, seat 0.75, back to y 2.25. p = [sitterX, 0, sitterZ], so tableZ - 1.35.
- `BarFront({night, t})`, near (or blur 0, so the sign reads): 7.4 x 6, face z -2, "SPORTS / BAR" 4 x 1.85 at y 4.15, door x -2.2, TV window x 1.0, pavement z -2..1. Camera [0.1, 2.4, 15] look [0.1, 3, -2].
- `BarInside({t})`, far: TV centre [0, 3.7], pennants, counter at z -3.2 with taps and blank-label bottles.
- `BarTable({p})`, near: 5.2 x 1.2, top 1.25. Stand men at z = p.z - 1.3, x -1.75 / 0 / 1.75. Arm raise <= 0.6 or >= 1.6.
- `BedroomNight({t, bed = true})`, far: kit night bedroom + nightstand. With sleepers use `bed={false}` and draw the bed in near.
- `WideBed({p, duvet, covered})`, near: 4.6 wide, mattress top `BED_TOP` 1.12, pillows x +-1.05, a duvet hump per sleeper (top about 2.3).
- `BEDSIDE`: `<WideBed p={BEDSIDE.bed}/>`, `<Lying p={BEDSIDE.her}>` (screen left), `<Lying p={BEDSIDE.me}>`; `.nightstand`. Heads end up near z -3.35, y 1.5. Foot of the bed at z -0.2: sit against it at z >= 0.3.
- `HomeSofa({p, color})`, near (far when she sits small behind): 4 wide, seat 0.7, p = sitter's spot (frontmost at z + 0.2).
- `FrontDoor({open})`, far: door centre x -1.3, z -2.1, open 0..1 toward camera (reaches z -0.17), coat rail x 0.5..2.5. Stand people at z >= 0.5.
- `NightStreet({t})`, far, sky `NIGHT_SKY`: pavement z -1..2, hedge z -1.8, lamp post x -2.4, houses, moon.
- `Hedge({p, w = 8, h = 0.7})`, near: hedge he walks behind; h 0.7 leaves knees and body visible.
- `Park()`, far: grass, path, tree behind left, bushes, clouds.
- `Bench({p})`, near: 3.6 wide, seat 0.55, p = between the sitters (x +-0.85), Guy y -0.1. Soles hang at 0.26.
- `EXAM_SIT` [0, 1.1, 0.75]: patient position relative to the `ExamTable` p.

## Kit sets and props (import from `./clay`)

- `Clinic({t, night})` far, `ExamTable({p, w})` near (top `EXAM_TOP` 1.75).
- `LivingRoom({night})` far, wall z -4.4. `Sofa` unscaled has its seat at 0.97: use `HomeSofa` to sit.
- `Island({p})`: kitchen table for shots 9 and 10, top `ISLAND_TOP` 1.26 spanning z +0.3..+1.7 from p; stand at z <= p.z - 0.2.
- `Car({p, ry, t, speed, children})`: front toward +x; driver is `pose="sit"` at [-0.35, 0.55, 0.5], ry PI/2, as a child.
- `WallClock({p, hours, s})` (hours 0 = 12:00), `Plate`, `Hallway`, `FlipPhone`.
