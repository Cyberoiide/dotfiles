# Night Shift Atlas

Use the editable Studio project at `~/videos/shorts/toy-kit-studio`. Review `out/atlas/Night-Shift-Field-Guide.pdf` and scrub NightShiftAtlas. AtlasTests shows four poses per stop, then the eight prop trays. Start a new composition for a new short. Preserve the approved episodes and demo.

## Pick the joke

Choose one physical rule the audience can understand before a line of dialogue. Let a person discover the consequence. Give every object a job. Compare the last two episodes for repeated streets, establishing shots and reactions. Change the place, lens position or way into the joke. For a return to the same set, follow the restaging notes in `assets/atlas/Places.md`.

| ID | Landmark | Demo actor | Visible contact | Cue |
|---|---|---|---|---|
| harbour | lighthouse | Brine | buoy | claw |
| nursery | glasshouse | June | pot | bud |
| summit | cable car | Ed | bell | departure |
| wash | laundromat | Neil | sock | sock |
| quarry | fossil pit | Walt | tooth | tooth |
| station | polar transmitter | Dot | microphone | key |
| depot | pneumatic post | Pep | parcel | parcel |
| theatre | undersea stage | Kit | clapper | cue |

Search from the project root. Add `--json` for paths, sample offsets and durations.

```sh
python3 src/atlas/find.py --scene station
python3 src/atlas/find.py --kind model --scene theatre
python3 src/atlas/find.py --actor Dot payoff
python3 src/atlas/find.py --kind sting wash
python3 src/atlas/find.py --scene summit --take 1 --contact 45 swish
```

## Block the shot

Use `src/atlas/Stage.tsx` as a working example inside the Three layer. Keep local frame f continuous across camera cuts. Ground the actor at Y zero facing +Z. Start at 48° and about 11 units out. Let an eyeline lead a move toward the object. Move to 5–6 units for a face, give the reply room and hold the final pose. Keep the game pixels at 1/6 resolution under sharp Poppins captions. Preserve smooth silhouettes, a warm face key, cool shadow and one selective accent. Check contrast on a phone-sized frame.

```tsx
<Place id="station" f={f} />
<Guest id="Dot" c={c} />
<group position={[-1, 1, 0]}><Prop name="microphone" /></group>
```

Import Place, Guest and Prop from Places, Guests and Prop in src/atlas. Use Guy with C for Neil, Ed, Len, Kit, Walt, Toby, June and Pep. For the two original alien rigs import Actor from src/nightshift/Actor.tsx and use `<Actor id="Rye" f={f} refined breakfast={false} />` or id="Moss". These two rigs use a baked performance. Adjust their mouth timing in Actor for a new read. Neil and Ed lead, with June, Pep and the full roster available. See `assets/atlas/guests.md` for Brine and Dot. Native props can move, e.g. clapper jaw in radians. Static GLBs use the same recipes. The private Ascent cameo and song stay out of series defaults.

## Guest audition

Beau Boudreaux is a candidate for the late-night crawfish stand. See BeauBoil and BeauPoses, src/beau/Beau.tsx and assets/cast/Beau/README.md. The performance uses custom phonemes and Kokoro stock voice blends. Listen to Beau.wav and Alternate.wav before recasting. Keep this audition separate from the approved leads until the user picks a take.

## Hear the action

Audition Foley.wav and Voices.wav with the adjacent cue sheets in assets/atlas. Choose a quiet room loop from beds, then one effect for a visible event. A swish may lead contact. A cut alone needs no sound. Use the finder’s start_frame to put the attack on the contact, including any pre-roll. Alternate takes 1, 2 and 3 for normal, slower and faster readings of the same gesture. Keep dialogue clear and use a sting only on a turn in the joke.

The printed effects already have the retro preset. Use --dry to remix. For new source audio with permission, run `python3 ../sound-library/retro.py path/to/effect.wav` once. The cache matches audio bytes and preset even if filenames change. Save source and usage notes with any new clip. Keep the series bank original. Reference boards inform timing and categories only.

For a new voice line match the actor settings in src/atlas/lines.txt. Keep setup and answer separate. The printed voices are synthetic, with word times in each sidecar. Retain the clean performance. Drive lips from dialogue alone. Check the actual words and the final consonant after mixing. For intentional demo updates run voice.py then build.py in src/atlas with the project Python environment. This regenerates the tour, timing and master. Recheck all cuts after a timing change.

## Review

Check contacts, mouth closures, eye direction, silhouettes, caption safety and ambience continuity in a small pose pass before the final Lambda render. Inspect the final strips, listen across every cut and verify frame and audio duration. Keep source, cue sheets and masters together. See the parent Night Shift guide for Studio, delivery and backup.
