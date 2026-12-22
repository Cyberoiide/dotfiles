# Clay V3 Wings: the look, edit and sound cbosle approved on 22 Dec 2026

The model is the secret wings reel, `~/videos/shorts/semioriginalreels/mys403-a` (r/confessions 1ynxijg, 48 s). He said it was "very, very good", asked for the clay skill to be corrected "so that it really fits this theme and this edits and this visual that you have with all the sound design", and added: "I love the fact that you took some real reference photos or sandwiches", "I really like the sound effect of when the burgers are falling down and it makes a huge noise", "all the meme sound that there is and it's all fitting very well".

So a new clay story starts here. The people are the round V1 clay people; what is new is around them: props that look like the real thing, full sets, closer framing, acting, and a sound on every action.

## Start an episode

```bash
skill="$HOME/.agents/skills/video-edit-faceless"
python3 "$skill/clay_style.py" new V3 ~/videos/shorts/semioriginalreels/<episode>
cd ~/videos/shorts/semioriginalreels/<episode> && npm ci
cp ~/videos/shorts/sound-library/clay/SOURCES.md public/sfx/   # then copy only the clips you use
```

Read the wings reel in `assets/clay/v3/example/` before you write your own shots: its 33 shots, cut, sound list and brief. `new V3 <folder> --example` makes a project of it. That project has no voice and no clips: run steps 1 and 7 below, with every clip of the sound bank copied into `public/sfx/`, and it rebuilds the approved edit (checked with the reel's own voice file: `Edit.tsx` identical).

| File | What it holds |
|---|---|
| `src/people.tsx` | `Guy` with `itemL`/`itemR` (a prop held upright in the hand), `eatL`/`eatR` (a bent arm that reaches the mouth), `chew`, `sauce`, `sweat`, `tip` (high-knee sneak), `floor`, `armIn`, worried brows, a jersey number; `handAt()` gives a hand's exact position |
| `src/clay.tsx`, `src/sets.tsx`, `src/sets2.tsx` | Clinic, living room, diner, sports bar inside and out, bedroom at night, hallway, park, night street, with seat heights |
| `src/food.tsx`, `src/gear.tsx` | Sandwich, wings, burgers, breadsticks, cheese sauce, fryer; phone call, backpack, thought bubble, ban board, breath tester |
| `src/cast.tsx`, `src/shots[ABC].tsx` | Yours to rewrite: the characters' looks and the shots |
| Words on props | Change them when the story differs: MY GIRLFRIEND on the phone and FAST FOOD on the board (`src/screens.tsx`), FRIED FOOD and SPORTS BAR on the signs (`src/sets.tsx`) |
| `scripts/cuts.json`, `scripts/sfx.json` | The cut (shots, pills, punch-ins, the flash) and the sound (hits and ambience beds) |

`PROPS.md` and `CAST_SETS.md`, in every V3 project, give every size, origin and seat position: use them instead of guessing.

## Build it in this order

The wings reel took about an hour and a half and $0.84 on Lambda.

1. **Voice and cut first,** so every shot has its real length before anyone builds it: `uv run -q --with edge-tts python scripts/voice.py`, `python3 scripts/pause.py`, then write `cuts.json` and run `python3 scripts/cut.py`.
2. **Write a brief** in the shape of `assets/clay/v3/example/BRIEF.md`: rules, cast, props, sets, then one row per shot with its frames, its words and its picture. Give a target head height in pixels: shots framed by calculation alone came out too small.
3. **Props, sets and sounds in parallel,** one subagent each.
4. **Look at every prop, pose and set before writing shots:** a throwaway composition with one still per item cost $0.007 and showed nights that were too dark and two missing poses.
5. **Shots in parallel,** about eleven per subagent, each in its own file (`shotsA`, `shotsB`, `shotsC`).
6. **Framing test** (`testcomp.py`, then render `Test<Comp>` at 540p, about $0.05, and `sheetgrid.sh`). Write a fix list per file, fix, test again. A single empty frame in this test is a capture miss, not a fault in the shot (2 of 297 frames over three tests): check that shot in the full render.
7. **Sound:** write `scripts/sfx.json`, then in this order `uv run -q --with numpy python scripts/ambience.py`, `python3 scripts/sfxplace.py`, `python3 scripts/cut.py`. Without `sfxplace.py` the edit is silent apart from the voice.
8. **The 540p render, the checks, and the master.** Hear the words with `uv run -q --with faster-whisper --with numpy python scripts/hear.py out/<file>.mp4` and compare them with the script.

## Picture

- **Model named food and objects from real photos.** The pork sandwich is the example: photos of the real dish showed a craggy breaded cutlet about three times as wide as its bun, and that shape is what makes it funny and readable. Do it for every named food or object, before modelling.
- **First frame:** the person chest up, the thing the hook is about in front of them, larger than life, and the person it is hidden from on a phone beside their face.
- **Close.** In a medium shot the main head is 330 to 480 px high, in a two-shot 300 px or more. Feet stay out unless they act. A solid table or counter front hides legs and stool poles.
- **Pace:** 33 shots in 48 s, 1.45 s on average, a new angle each time.
- **Deadpan faces, big props.** Worried brows, a sideways glance, a blink; the prop does the joke. Keep at least two or three jokes the voice never says (a backpack stuffed with burger bags, a breath tester reading 0.00, a wing eaten right behind her back).
- **A thing the line names is on screen on that word:** a crossed-out FAST FOOD board, a SPORTS BAR building, 0.00 on "sober".
- **Pills set up a contrast:** WHAT I SAY over the sports bar, WHAT I DO over the getaway car.
- **Night is blue but bright:** faces must read on a phone. A warm light from inside the backpack makes food look like treasure.
- **Captions have a dark outline** (in `overlay.tsx`), because the old soft shadow disappeared on busy food.

## The big hit

One per reel, early, on the hook's punchline ("so much worse", 3.5 s in). It is the moment he picked out.

1. The table is empty, the character stares at the lens. The tray is out of frame.
2. It drops in from above, faster and faster, over 5 frames.
3. **On the contact frame, all at once:** `boom` at full volume (a cannon-sized sound for a tray of food), the reel's one inverted flash frame, and a camera shake.
4. One frame later the plates rattle, and everything on the table hops for 6 frames.
5. The character does not move. He blinks once. Then the next line starts.

## Sound

He called the sound design the part that fits, so build it as fully as here: 41 clips on 33 shots, plus an ambience bed.

- **Every visible action has its own real sound, on its frame.** `sfx.json` takes the frame where the sound must be heard; `sfxplace.py` starts the clip early by its transient, read from `SOURCES.md`.
- **Levels that worked** (clips levelled to about -17 LUFS, voice at -21): the hit 1.0; food and body sounds 0.3 to 0.8 (crunch 0.7, dunk 0.7, stomach 0.8, the wing basket 0.35 because its word is said on it); small pops and doors 0.3 to 0.55; crowd and air horn 0.14 to 0.4; the heartbeat 0.95, alone, on the one black-and-white shot.
- **Ambience per place,** 13 to 17 dB under the voice and ducked 6 dB more while it speaks: restaurant murmur, birds, evening street, quiet room.
- **Two or three memes, each doing a job in the story:** sneaking music under the tiptoe, a frantic "om nom nom" while he stuffs himself, the crime-drama "dun dun" on the accusation. Pick by what the character is doing, and never one already in `memes-used.txt`.
- **Cut a meme off with the action.** The eating noise stops dead when the bed creaks and he freezes; the silence is the joke. The voice pause for it was 850 ms, at a full stop.
- **A buzzer or thud on the first frame of a word hides words around it.** The buzzer on "fast food" turned "cut back on" into "cut back onto"; six frames later, when the red ring is fully drawn, every word was clear. Step 8 finds these.

Clips from approved clay reels are kept in `~/videos/shorts/sound-library/clay` (Surface), with their sources and transients in `SOURCES.md`. Look there first. A new clip goes in with `python3 scripts/addsfx.py <name> <file> --url <source> --what "<what it is>" --licence "<licence>"`, which levels it, measures its transient and writes its row. The three memes there are used: they are kept as records, not for reuse.

## Known weak spots of the model

Do better on these: faces beyond x 850 in several close two-shots, under the app's buttons; the plain grey back of the breath tester; a final close-up that still shows the whole jersey.
