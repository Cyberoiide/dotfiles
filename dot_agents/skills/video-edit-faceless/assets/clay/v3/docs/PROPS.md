# Props

Import food from `./food`, the rest from `./gear`. All face +z. Sizes are w x h x d in units at s = 1. "Base" = bottom centre.

## src/food.tsx

- `PorkSandwich({p, r, s, bite?})`: 1.55 x 0.48 x 1.3 (bun 0.5). Origin and grip: centre; top y +0.24, bottom -0.24 (on a plate: y = plate top + 0.24 s). Hands on the cutlet sides, x ±0.65, y -0.1. To hide a face, stand it up with `r={[1.4, 0, 0]}`. `bite` 0..1 = front edge.
- `Burger({p, r, s, bite?, wrap?})`: 0.72 x 0.47 x 0.72. Origin and grip: centre (half height 0.23, wrapped 0.25).
- `Wing({p, r, s, bone?})`: 0.3 x 0.58 x 0.3. Origin and grip: centre of the bottom edge (bone end), meat points +y.
- `Breadstick({p, r, s, dip?})`: 0.18 x 0.94. Origin and grip: centre of the bottom edge, points +y; `dip` coats the top end (turn it over with `r={[0, 0, Math.PI]}` to dunk).
- `WingBasket({p, s, n?, label?})`: 1.95 (celery to x +1.19) x 0.75 pile, 1.45 with flag x 1.4. Origin: base. `label` true = "10 PC", or your own text.
- `CheeseCup({p, s, drip?})`: 0.69 x 0.34. Origin: base. Sauce surface y 0.3. `drip` true/false or 0..1 (default true).
- `FoodBag({p, r, s, label?})`: 0.72 x 0.88 x 0.45. Origin: base. `label` default "BURGERS".
- `Feast({p})`: 2.68 x 1.54 x 1.65. Origin: base of the tray.
- `SaladBowl({p, s})`: 1.62 x 0.92. Origin: base.
- `FryBasket({p, lift?, t?})`: vat 2.0 x 0.9 x 1.35, oil at y 0.76; basket floor y 0.2 to 1.02 with `lift`; handle reaches z -1.14; steam to y 2.25. Origin: base of the vat. No `s`: wrap in a group to scale.
- `BonePile({p, n?})`: 0.7 x 0.3 (n default 6). Origin: base.

## src/gear.tsx

- `Backpack({p, r, s, open?})`: 1.62 (body 1.25) x 1.46 (handle 1.69, fries 1.85 open) x 0.95 closed; open flap reaches z +1.2. Origin: base.
- `BeerMug({p, s, t?})`: 0.75 x 0.87, handle on +x. Origin: base centre of the glass.
- `LiquorBottle({p, s})`: 0.45 x 1.16. Origin: base.
- `ThoughtBubble({p, s, t?, children})`: 2.52 x 2.31. Origin: bottom of the smallest trail puff (trail is at x -0.66). Cloud centre y 1.45; children are placed from that centre, 0.45 in front (feet at y about -0.45).
- `CallPhone({p, r, s, t?, mood?})`: 0.57 x 1.07. Origin and grip: centre of the bottom edge. `mood` "worried" (default), "smile", "angry". Screen centre y 0.54.
- `BreathTester({p, s, on?})`: 0.52 x 1.04. Origin and grip: centre of the bottom edge. `on` 0..1 (default 1) fades the screen in; fade over 8 frames. No `r`: wrap in a group to turn it.
- `BanBoard({p, s, on?})`: 1.5 x 1.75. Origin: base (hands on the sides, x ±0.72). `on` 0..1 pops the red ring and "FAST FOOD".
- `FoamFinger({p, r, s})`: 1.0 x 1.53. Origin and grip: centre of the bottom edge (the cuff).
- `Heart({p, s})`: 0.64 x 0.6. Origin: bottom tip.
