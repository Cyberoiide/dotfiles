# Style

The component lives in each trip's `edit/src/Vlog.tsx`. Effects are fields on plan items and overlays, set by `build_plan.py`.

## Rhythm (Sickos reference)

The reference has 387 shots in 25 min: median 2.6 s per shot, 77 shots under 1 s. Cut on the word. A selfie monologue does not run past about 8 s without a punch-in or a "mot fort". Bursts of 5 to 10 clips under 1 s each go on high-energy moments (club, drop, chaos).

But the payoff check wins over speed: v1 was too fast and cut the point of a scene. v2 grew by 3 min and was better.

## Effects kit

| Effect | How | When |
|---|---|---|
| Punch-in zoom | item `zoom: [{t, s, x, y, snap: true}]`, 4-frame jump + `boom` | the punchline word, a reaction face, a number |
| Escalating zoom | snaps 1.3 → 1.55, then back to 1.0 + `whoosh` | stress building up |
| Slow push / zoom-out reveal | non-snap keyframes | setup lines, opening a scene |
| Shake | item `shake: [[t, dur]]` | crowd, club, impact |
| B&W beat | item `bw: true` + `whoosh` | a dramatic beat |
| Mot fort | overlay `say`: the words actually said, big white Montserrat 900, soft shadow, beside the face (`tools/faces/place.py`); hides the French subtitle meanwhile; `pop` sfx | the punchline, a shouted word. About 1 clip in 4 |
| Info tag | overlay `tag`: dark rounded box top-left, big text + small explanation, `whoosh` | big numbers, or something the viewer needs explained |
| Red arrow | overlay `arrow`, tip at x,y | pointing at someone or something, **steady shots only** (the target moves on handheld) |
| PiP card | overlay `card`: photo or clip, white border, pops in tilted | showing what someone talks about |
| Name sticker | overlay `name`: round face + name + tag | first time each person appears |

Nothing covers the subtitle band (bottom 200 px). `assemble.py` drops a `say` that would overlap a city or map card.

## Nostalgia kit (Taiwan)

For an old trip looked back on: `map` overlay (country silhouette from Natural Earth 10m, red pin + trail, opens each place), `stamp` (camcorder date in VT323), item `retro` (sepia + grain + vignette), used on the title montage and the "souvenirs" montage at the end. Chinese text in LXGW WenKai TC. Known flaw: the date stamp is unreadable on white backgrounds.

## Fonts and cards

- Montserrat 800/900: captions, punch text, name stickers. Playfair Display Italic 700: city names. Quicksand: titles and labels. Shippori Mincho: kanji.
- City card: large italic city name, spaced-out local script underneath, small uppercase subtitle.
- Captions: bottom, Montserrat 800, 52 px, white with a 6 px dark stroke (`paintOrder: stroke`) and a soft shadow. No box. 1 to 3 words per page on Sickos trips.
- Grade on every segment: slightly more contrast and saturation, warm balance (`GRADE` in `cut.py`).
- Vertical clips: a blurred, zoomed copy fills the 16:9 frame behind the upright clip.
- Slow motion only when flagged `slow`: 120 fps → 4×, 60 fps → 2×.

## Tried and rejected

| What | Why he said no |
|---|---|
| Yellow tilted pop-ups with my own joke text | Goofy. Use the words said instead. |
| B-roll cutaways over jump cuts (Albania v5) | Talk → b-roll → same talk adds nothing. |
| Establishing shots at a scene change (Albania v6) | Still read as random inserts. He preferred no b-roll at all. |
| Remotion Studio / localhost links for review | He is on his phone. |

## Not built yet

- Audio-waveform overlay on music drops.
- An Albania map for the `map` overlay (the Taiwan one exists).
