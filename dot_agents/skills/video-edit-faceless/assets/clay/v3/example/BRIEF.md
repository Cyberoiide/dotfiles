# Example brief: the secret wings reel (mys403-a)

Copy this shape for a new episode: rules, cast, props, sets, then one row per shot. Clay confession reel, V3. 1080x1920, 30 fps, 1439 frames (48.0 s), 33 shots. Composition `ConfWings`.
A man tells how his girlfriend thinks he has a drinking problem, while he is secretly eating greasy food with his brother.
Tone: deadpan. The absurd things are played with a straight face; the picture is where the joke is.

Work only in the project folder.

`src/voice.json` has the timings; `scripts/cuts.json` is the cut; `python3 scripts/cut.py` writes `src/Edit.tsx` and `src/Root.tsx`
(never hand-edit those two). A shot is `(f, d, t) => Spec` (`src/shotkit.ts`): f = frame in the shot, d = its length, t = idle time.
Spec = {sky, cam: [fromPos, toPos, fromLook, toLook], fov (default 30), blur, mood, mono, dim, far (blurred set), near (sharp: the
characters and everything they touch, stand behind or sit at)}.

## Rules

- Motion comes only from `f` and `t`. Never `useFrame()`, never Math.random().
- One unit is about 0.65 m. `Guy` is ~2.6 tall, faces +z, head centre at y 2.1 with radius 0.56. His arms are one straight piece from the
  shoulder [±0.55, 1.5, 0], hand ball at 0.72 along it; `armL/armR` = forward raise in radians, `armIn` tilts both inward.
  His right hand is on -x (screen left when he faces the camera).
- Portrait frame: at fov 30 the visible width is only 0.30 x the camera distance, the height 0.54 x. A head-and-shoulders close-up needs
  5 to 6 units of distance; two people side by side need about 9; a 4-unit sign needs 14 or more.
- Safe area: heads start below y 330 px (pills sit at 200 to 300). Captions are at y 1400 to 1480: nothing that must be read below y 1380.
  Keep the right 230 px clear of faces and labels. Faces off the left and right edges.
- Faces visible, no back views. No half characters at the frame edge. No lone limbs.
- First, middle and last frame of every shot: nothing passes through anything (hand, arm, body, prop, table), nothing held floats, a seated
  character's hips rest on the seat.
- The woman wears the A-line dress (`dress`), `long` hair and `lips`.
- Words on signs, boards and screens are drawn with `CanvasPlane` (`src/label.tsx`) on their own plane. Never put a clay `Box` right behind a
  label (its wobble eats the text): use a plain `<mesh><boxGeometry/>` backing, label 0.02 or more in front of it.
- A named food must read as the real thing at phone size. Look at real photos (Wikimedia Commons search API, descriptive User-Agent, download
  into a new empty folder under /tmp) before modelling the pork tenderloin sandwich, wings, breadsticks and cheese sauce.
- No brand names, logos, team names or look-alikes of a chain's packaging anywhere (no golden arches, no red-and-yellow clown colours together).
- No alcohol label brands: a beer is a glass mug with foam; liquor is a plain amber bottle with a blank cream label.
- Turning parts move under a twentieth of a turn per frame. A light that switches on fades over 8 frames.
- Files of about 250 lines, `npx tsc --noEmit` after each. Do not render: the lead renders on Lambda. Do not start subagents. Do not commit.

## Cast (`src/cast.tsx`, exported Looks)

- `ME`: short brown hair, no cap, bright blue sports jersey (`#2f6fd0` body, white sleeves) with a big white number 7 on the chest, dark trousers.
- `ME_PJ`: same man, grey-green pyjamas `#7f9a8c`, no number (night shots, sick shot).
- `BRO`: his brother: same brown hair but a red-orange backwards cap (no brim), green jersey `#3c9a5f` with number 8, slightly bigger belly (1.1).
- `HER`: `WOMAN` base: long dark brown hair, lips, dress plum `#a5527f`. `HER_PJ`: same with a lilac nightdress `#b9a4dc`.
- `DOC`: doctor: white coat (top, sleeves `#f3f0e8`), grey hair, glasses, `stetho`.
- `PAL1`, `PAL2`: two sports friends, yellow and purple tops, black and blond hair.

## People (`src/people.tsx`)

`people.tsx` ships with the kit: extend it, never replace it. The options this reel needed (all in the kit now):

- Look `num?: string`: the jersey number, a transparent CanvasPlane just in front of the chest, tilted with the belly, readable, not floating.
- `itemR?`, `itemL?`: ReactNode drawn at that hand, with the hand as origin and turned back level (cancels the arm's raise and tilt), so a prop stays
  upright in the world whatever the raise. This is how every held prop is held.
- `chew?: number` 0..1: both cheeks bulge (skin balls) and the closed mouth works up and down.
- `sauce?: boolean`: an orange cheese-sauce smear at the corner of the mouth and one on the cheek.
- `sweat?: number` 0..1: two big sweat drops sliding down the temples.
- `brows` also accepts "worried" if "sad" does not read as worried.

## Props (`src/food.tsx`, `src/gear.tsx`)

- `PorkSandwich({p, r, s, bite?})`: Midwest breaded pork tenderloin sandwich: a flat, craggy, golden-brown breaded cutlet about **three times as wide
  as the bun**, hanging out all round; small seeded bun on top and bottom; a lettuce leaf, a tomato slice, two pickle slices peeking out.
  Default about 1.5 units wide. `bite` 0..1 removes a scallop at the front edge.
- `Wing({p, r, s, bone?})`: a glossy saucy orange-red chicken wing (drumette or flat); `bone` = a clean bone.
- `WingBasket({p, s, n?, label?})`: red plastic oval basket with checked paper and n (10) wings piled, a celery stick, and an optional paper flag "10 PC".
- `Breadstick({p, r, s, dip?})`: golden breadstick with a browned top and herbs; `dip` = its end coated in orange cheese sauce.
- `CheeseCup({p, s, drip?})`: a white ramekin of glossy orange cheese sauce, a small run over the rim.
- `Burger({p, r, s, bite?, wrap?})`: seeded bun, patty, melted cheese corner, lettuce; `wrap` = half in plain paper.
- `FoodBag({p, r, s, label?})`: a brown takeaway paper bag, crinkled top, grease spots, label "BURGERS" or "FRIES" in plain bold letters.
- `Feast({p})`: the slam prop: a big tray with a PorkSandwich, a WingBasket, a fan of Breadsticks, a CheeseCup and two Burgers, reads as a mountain of
  greasy food from the front, about 2.6 wide and 1.5 high.
- `Backpack({p, r, s, open 0..1})`: school backpack (navy, front pocket, straps, top handle, zip). Open = the front-top flap falls forward and shows it is
  **stuffed with FoodBags, burgers and a fries carton sticking out**. Standing, about 1.5 high.
- `SaladBowl({p, s})`: big bowl of only leaves, a cherry tomato.
- `BeerMug({p, s, t})`, `LiquorBottle({p, s})`.
- `ThoughtBubble({p, s, t, children})`: a white cloud of clay balls (flat in z) with two small trail balls down toward the thinker, children shown in front of it.
- `CallPhone({p, r, s, t, mood?})`: a smartphone whose screen is a video call with HER worried face, drawn in 2D canvas (round clay-like face, long dark
  hair, plum dress, raised worried brows, small frown), "MY GIRLFRIEND" at the top. Must read at arm's length in the first frame: about 0.55 x 1.05 units.
- `BreathTester({p, s, on})`: a hand-held breath tester, grey body, mouthpiece, big green screen reading "0.00".
- `BanBoard({p, s, on 0..1})`: a clipboard-size sign (1.5 wide) with a burger and fries drawing; `on` pops a thick red prohibition circle over it, and
  the words "FAST FOOD" under it.
- `FoamFinger({p, r, s})`: big blue foam hand with one raised finger, "#1" on it.
- `Heart({p, s})`.
- `FryBasket({p, lift 0..1, t})`: a deep fryer vat of bubbling golden oil with a wire basket of cutlets and fries that rises out by `lift`, dripping.
- `BonePile({p, n})`: a small pile of clean wing bones.

## Sets (`src/sets.tsx`)

`clay.tsx`, `sets.tsx` and `sets2.tsx` ship with the kit: extend them, never replace them. This reel's sets:

- `Diner({t})` the greasy place he really goes to, used by shots 1, 3, 4, 18 to 20, 29, 30: warm yellow light, tiled wall, a neon-like sign
  "FRIED FOOD", a serving hatch. `DinerTable({p})`: red top at y 1.45, 3.4 wide, 1.5 deep, napkin box, and `Booth({p, ry})`, a padded red bench
  (seat at y 0.75).
- `BarFront({night?})`: the sports bar as a **building on the street**: brick front, big readable sign "SPORTS BAR" (two lines, so it is only about 4 units
  wide), a door, a window with a glowing TV, string lights. Street and pavement in front.
- `BarInside({t})`: dark wood, a big TV with a green pitch, pennants with no words, a bar counter. `BarTable`.
- `BedroomNight()`: the kit Bedroom at night with `Bed` and `Nightstand` placed for two sleepers, and `WideBed` (4.6 wide, two pillows).
- `FrontDoor({open})`: a home hallway with a coat rail and the door.
- `NightStreet()`: hedge, pavement, a lamp post, dark blue sky.
- `Bench({p})` in `Park()`: a park bench under a tree, day.

## Shots (33). `src/shotsA.tsx` 1-11, `src/shotsB.tsx` 12-22, `src/shotsC.tsx` 23-33, keys as in `scripts/cuts.json`

| # | key | frames | voice | picture |
|---|---|---|---|---|
| 1 | hookBar | 0-43 | "My girlfriend thinks I have a" | FIRST FRAME READS ON MUTE. ME chest up at the DinerTable, close, facing the lens, guilty wide eyes. A giant PorkSandwich on a plate in front of his chest, wider than his shoulders. He holds up the CallPhone beside his face (screen left or centre-left), screen to us, HER worried face big enough to recognise. No drinks on the table. Tiny push-in. |
| 2 | herThink | 43-76 | "DRINKING PROBLEM." | HER close at home (LivingRoom far), worried, hand near her chin, phone in the other hand. A ThoughtBubble above her with a BeerMug in it, popping in over the first 6 frames. |
| 3 | truthEyes | 76-100 | "The truth is" | extreme close-up over the top of the PorkSandwich: only his eyes and forehead above the cutlet, eyes slide left then right, then into the lens. |
| 4 | slam | 100-140 | "SO MUCH WORSE." | low camera at table height. ME behind an empty table; the Feast falls in from above and lands on **frame 5 exactly** (contact), everything hops for 6 frames, ME does not move, blinks once. Leave the table empty of the sandwich before the hit. |
| 5 | date | 140-190 | "When we first started dating," | park bench, ME (plain, no jersey needed) and HER side by side, shy smiles, a Heart pops up between them. Slow drift. |
| 6 | checkup | 190-228 | "I went for a CHECK-UP," | Clinic: ME sits on the ExamTable, DOC beside him presses the stethoscope to his chest, ME stiff. |
| 7 | docFine | 228-279 | "and the doctor said I was fine," | DOC close, smiling, thumb up, a clipboard with a big green tick. From ME's seat, slightly low. |
| 8 | docBan | 279-343 | "but I should cut back on FAST FOOD." | DOC now stern holds up the BanBoard; the red ban circle pops on frame 31. ME's shocked face beside or below it (both faces readable). Camera nearly still (a punch-in comes at frame 31). |
| 9 | swap | 343-375 | "She's been on me about it" | kitchen or living-room table: ME about to bite a Burger, HER hand/HER herself takes it away and slides a SaladBowl in. HER in frame, stern. |
| 10 | salad | 375-405 | "EVER SINCE." | from inside/behind the salad: huge SaladBowl in the foreground, ME's flat dead face over it, a leaf hanging from his mouth, chewing slowly. |
| 11 | fan | 405-476 | "Now, I'm a huge SPORTS FAN," | ME bouncing in front of the sofa, FoamFinger up, open happy mouth, scarf. Camera nearly still (punch-in at frame 38). |
| 12 | door | 476-510 | "so I tell her I'm going to the" | FrontDoor: ME in jersey half turned to the door, waving, talking; HER arms down, suspicious sideways look. Two-shot, both faces clear. |
| 13 | barFront | 510-556 | "SPORTS BAR to watch the game" | the BarFront building, sign readable for the whole shot, small tilt-up or push. Pill "WHAT I SAY" at top: keep the sign below y 330 px. |
| 14 | friends | 556-588 | "with my friends." | BarInside: ME, PAL1, PAL2 behind a BarTable with BeerMugs raised, laughing, green TV glow. It is what she pictures. |
| 15 | sneak | 588-630 | "Really, I'm SNEAKING OUT" | NightStreet, low angle: ME tiptoes across behind the hedge line, exaggerated high knees, looking over his shoulder into the lens. Moves left to right, stays in frame. |
| 16 | brother | 630-663 | "with my brother for super" | the Car at night, engine running (tiny shake), BRO at the wheel leaning to us, grinning, thumb up; ME already in or popping up beside him, both faces in frame. |
| 17 | fryer | 663-696 | "GREASY FOOD," | close on the FryBasket rising from the boiling oil, golden cutlets and fries, drips, steam; ME and BRO's two faces behind it, huge eyes, glowing warm. |
| 18 | pork | 696-755 | "like giant fried PORK SANDWICHES," | ME and BRO side by side at the DinerTable, each lifts a PorkSandwich that hides their whole face, lower it, chew. Start with the sandwiches on plates readable, lift on frame 24. |
| 19 | wings | 755-774 | "WINGS," | top-down three-quarter: the WingBasket drops onto the red table (contact on frame 4), hands from both sides already reaching (attached arms, not lone limbs: frame the two men's heads at the top). |
| 20 | cheese | 774-831 | "and breadsticks with CHEESE SAUCE." | ME close: dunks a Breadstick in the CheeseCup (frame 21 to 28), lifts it with a long cheese string, bites, `sauce` appears. |
| 21 | awake | 831-873 | "But last night, I went" | BedroomNight, from above the foot of the bed: HER_PJ asleep, ME_PJ next to her wide awake staring at the ceiling, then eyes slide to the side. |
| 22 | tooFar | 873-900 | "TOO FAR," | ME_PJ's face sideways on the pillow or upright in the dark, extreme close, wide eyes staring at the lens; the Backpack's warm glow on him. |
| 23 | midnight | 900-936 | "and at MIDNIGHT I ate" | WallClock at 12:00 big at the top third; ME_PJ tiptoes below it carrying the Backpack hugged to his chest. |
| 24 | packOpen | 936-976 | "leftover BURGERS out of my" | THE VISUAL JOKE. Backpack on the floor front and centre, its flap falls open (frame 6 to 16): stuffed with FoodBags, burgers, fries. ME_PJ kneeling/sitting behind it lit warm from inside like treasure, awe on his face. |
| 25 | caught | 976-1015 | "BACKPACK." (then 0.35 s of nothing) | ME_PJ sits on the bedroom floor against the bed, a Burger in each hand, `chew` 1, wrappers and bags round him, Backpack beside him; behind him on the bed HER_PJ sleeping hump turns over (frame 24) and he freezes, eyes wide. |
| 26 | awful | 1015-1053 | "Today I feel AWFUL," | ME_PJ on the Sofa, `sick` 1, blanket over his lap and shoulders, hand on belly, woozy sway, frown. |
| 27 | herSure | 1053-1114 | "and she's sure it's the BEER and the LIQUOR." | HER close, worried, looking down at him, ThoughtBubble above: BeerMug pops in on frame 24, LiquorBottle joins on frame 39. Both readable inside the bubble. Camera nearly still (punch-in at 39: keep the bubble and her face within the middle 75 percent of the frame). |
| 28 | comeClean | 1114-1159 | "And I can't COME CLEAN," | mono. ME_PJ extreme close-up, sweat, eyes darting, HER blurred or soft behind him with her hand on his shoulder, looking caring. |
| 29 | sober | 1159-1219 | "because I've been stone-cold SOBER," | ME in jersey at the DinerTable, deadpan, blows into the BreathTester (frame 0 to 30), then turns it to the lens: "0.00" big and green (from frame 37). BRO beside him nods, holding a wing. |
| 30 | tenPiece | 1219-1248 | "eating TEN-PIECE WINGS" | low from the table: WingBasket with the "10 PC" flag large in the foreground, ME and BRO behind, each with a wing at the mouth, sauce on their faces. |
| 31 | herBack | 1248-1294 | "behind HER BACK." (then 0.25 s) | literal: HER stands facing the lens, sad and worried, soft light. Directly behind her, over her shoulder to screen left, ME in jersey eats a wing, deadpan; on frame 20 she starts to turn her head, he hides the wing behind his own back and smiles. |
| 32 | askTruth | 1294-1340 | "Should I tell her THE TRUTH?" | ME waist up to the lens at home, one hand holding a wing half hidden, asking face, brows up; HER small and blurred on the sofa behind. |
| 33 | askLens | 1340-1424 | "Tell me in the COMMENTS." | ME extreme close-up into the lens, mouth flat, gaze [0,0], `sauce` on his cheek, a slow blink, one slow chew near the end. |

A new angle for every shot, often odd (from the table, from the floor, from above, into the lens). Never two plain medium shots in a row.

## Notes from the first prop render (for the shot files)

- The props and sets were rendered and read well. `PROPS.md` and `CAST_SETS.md` hold sizes, origins, seat and hand positions: use them, do not guess.
- New `Guy` options: `tip` (radians: exaggerated high-knee tiptoe, e.g. `tip={f * 0.35}`) and `floor` (with `pose="sit"`, Guy y = -0.65: sits on the floor, legs straight out).
- Seen in the test: two people side by side at x ±0.8 with the camera 9 away are cut at the frame edge. Use x ±0.62 with one slightly behind, or 11 or more units.
  Three people at the bar table need 15 or more, or stagger them closer (x ±1.15, the outer two 0.5 behind).
- A head at the table in `Diner` is small from 10 units: come close (5 to 6.5 units), crop the table's foot out.
- The bed from z 5 shows only duvet humps: for shot 21 go high and near the heads (camera about [0, 6.5, -0.6] looking at [0, 1.5, -3.2]); faces point up.
- Night shots use `mood: "night"` (made brighter since the test). Faces must be readable on a phone: add a warm or cool `<pointLight>` in `near` where needed.
- Small extras you need (scarf, blanket, clipboard with a green tick) go in your own shot file.
