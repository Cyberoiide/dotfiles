---
name: video-edit-faceless
description: Use for cbosle's faceless shorts, where every frame is rendered in Remotion with three.js, a free Edge TTS voice and burned-in captions, no footage - the low-poly survival series (zombie-saigon, zombie-jakarta, zombie-hanoi, raphael-date) and the toy-3D animal explainers that copy an Instagram reel (toy-kit, the dog short toy-kit-studio / PuppyStudio, the lamb short lamb-jacket / LambStudio), and the clay Reddit-story shorts told in the first person (reddit-skip-igreel, the r/confessions series in ~/videos/shorts/confessions), and Night Shift, including silent game-style sketches (DoubleToast) and the cooking confession (NightStory) in toy-kit-studio. Covers starting an episode, the voice, comparing every change with the reference reel, the artifact check before sending (artifacts.py), the hand and towel rules, the flicker fix, and rendering 3D on Lambda with FPL=5. Projects in ~/Developer/shorts (dellpro, recipes) and ~/videos/shorts (Surface, edited live in Studio). Load video-edit-shorts too for the format and the checklist before sending.
---

# Faceless shorts

Short vertical videos (1080×1920, 30 fps, 20 to 40 s), made in Remotion with three.js, a free
Edge TTS voice and burned-in captions. No stock footage: every frame is rendered.

| Series | Template project | Style recipe |
|---|---|---|
| Low-poly survival / life tips | `~/Developer/shorts/raphael-date` (newest) | `~/Developer/shorts/zombie-saigon/STYLE.md` |
| Toy-3D animal explainers (ashkadfilms "how X helps Y" look) | `~/Developer/shorts/toy-kit` | `~/Developer/shorts/toy-kit/STYLE.md` |
| Reddit / r/confessions stories, clay | Clay V3 Wings, `clay_style.py new V3`; model `~/videos/shorts/semioriginalreels/mys403-a` (Surface) | [clay-v3.md](clay-v3.md), and [Reddit stories](#reddit-stories) below |
| Night Shift, retro game sketches and narrated stories | `~/videos/shorts/toy-kit-studio` (compositions `Night*` and `DoubleToast`) | [Night Shift](#night-shift) below |

For clay, read [the clay style guide](clay-styles.md) first, including for a new confession or a request for the old look: use its project creator in place of copying the clay template, start new episodes in V3 Wings ([clay-v3.md](clay-v3.md), the reel he approved on 22 Dec 2026), keep V1 Classic and V2 Deadpan (D) independently selectable, and preserve the project's `clay-style.json` through every revision. For the other series read their `STYLE.md` before writing a script or a shot. It holds the 7-beat story
formula, the 13-shot table, caption and pill specs, and colour meaning.

Edit the Surface copy, live in Studio (`video-edit-studio` skill): `~/videos/shorts/<name>`.
The dog short is `~/videos/shorts/toy-kit-studio` (composition `PuppyStudio`, timeline in `src/Edit.tsx`),
the first project edited in Studio and rendered on Lambda. The lamb short is `~/videos/shorts/lamb-jacket`
(composition `LambStudio`), the second, and the first rendered in shared-services. The dellpro copies in `~/Developer/shorts`
hold the recipes (`STYLE.md`) and the reference reels (`ref/`, not in git). The format, the app overlays
and the checklist before sending are in the `video-edit-shorts` skill.

## Make a new episode

For versioned clay episodes follow [the clay workflow](clay-styles.md) and [the story steps](reddit-stories.md). The following steps cover the other templates.

1. Copy the template project into `~/videos/shorts/<name>` on the Surface and edit it live in Studio (`video-edit-studio` skill). Run `npm ci` in the copy. Never copy or rsync `node_modules`, it breaks.
2. Write the script: `scripts/script.json` (toy-kit) or `scripts/scenes.json` (survival). Keyword chunks are `[text, 1]`. For a toy-kit episode, write it with `hooks.md` of the `video-edit-shorts` skill; with no topic, pick from its `ideas.md`.
3. Make the voice: `uv run --with edge-tts python scripts/voice.py`. It writes `public/voice.mp3` and `src/voice.json` (word timings, captions).
4. Write the shots in `src/Short.tsx`. Reuse the kit in `src/toy.tsx` / `src/world.tsx`.
5. Compare with the reference after every change (toy-kit): render a 540p clip on Lambda, then `python3 scripts/compare.py out/x.mp4 out/compare.jpg` shows all 13 shots, reference on top. Fix the biggest difference, then compare again. The reference reel is in `toy-kit/ref/`. `scripts/compare-frames.sh <tag> "<ref seconds>" "<our frames>"` checks one shot: it renders that frame range on Lambda at 540p and puts the reference frames above ours. Without a reference, use `python3 scripts/sheet.py out/x.mp4 out/sheet.jpg` for one frame per shot.
6. Render on Lambda (below), and tell him the cost.

## Reddit stories

A short made from a Reddit post (cbosle, 9 Dec 2026). The first is `~/videos/shorts/reddit-skip-igreel` (composition `SkipWorkReel`); the r/confessions series is one project per post: `~/videos/shorts/confessions/<slug>` up to 27, `~/videos/shorts/semioriginalreels/<Semi video id>` since. Start new projects with the [clay style selector](clay-styles.md).

- **Told in the first person, the way the poster would say it out loud.** He rejected a "Rule one... Rule five" list ("pretty lame") and the low-poly survival look ("hell no"). Clay toy kit only.
- **Read [reddit-stories.md](reddit-stories.md) and the AFFiNE doc it names before starting an episode.** They hold the whole pipeline (picking, NocoDB, Nextcloud, posting) and every mistake made so far.
- **Script with the `/ig-reel` tools** (`hookscore.py`, `beats.py`, then `ig-human`'s `detect.py` and `humanize.py`): the shocking part of the post as a one-line hook, 40 to 46 s of voice including the ending (longer than the 20 to 40 s of the other faceless series), only facts from the post. It is a condensed retelling, not the post read out: say so if he asks.
- **Told, not listed** (14 Dec 2026, v1 of episodes 11 to 13 was "too direct... so scattered, so unnatural... hard for me to actually watch"): full sentences joined with "and", "but", "so", "when", the way a person tells a friend. No strings of short fragments, no "X? Y." pairs, no colon lines. The captions stay 1 or 2 words; only the voice flows.
- **End by asking the viewer, then "Tell me in the comments."**, in a close-up into the lens ("Would you have done the same? Tell me in the comments.").
- **Black and white plus the heartbeat on 1 to 2 shots at most**, on the peak line ("one to two shots max").
- **Two or three meme sounds per reel, on the gags,** where the story has that many beats that take one, plus any he names ([reddit-stories.md](reddit-stories.md), step 3): a meme can undercut a sad beat or crown a petty win, like the sad violin on "She passed away" (11), which he loved. Blend each one into the mix without the bitcrush (Sound effects and meme sounds, below). Never the same meme twice: check and update `~/videos/shorts/confessions/memes-used.txt`.
- **Pick with the account's own stats** (15 Dec 2026: "analyze the ones that work well and those that don't, then select the Reddit posts from that"): sort by score, then take warm secrets kept for a loved one, couple or family debates, petty revenge with a payoff, and an absurd funny post; never gross, bodily, sexual or grim. Show him the shortlist before building unless he says to go ahead. **Before reworking a batch, show one rough 540p preview.** How to pull the stats and what they said: [reddit-stories.md](reddit-stories.md), step 1.
- **Reddit blocks our IPs** (403 and 429 on the JSON, RSS and HTML from dellpro and the Surface, in a headless browser too). The Arctic Shift archive works: `https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=<sub>&after=<unix>&before=<unix>&limit=50&sort=asc&fields=id,title,score,num_comments,created_utc,over_18,selftext`, paged on `created_utc`, about 1.5 s between calls (it answers 422 "slow down" otherwise). Scores are as archived. A 422 "Timeout. Maybe slow down a bit" comes often, also on a first call: wait 5 to 60 s and retry, up to 15 times. Fetch a few days (about 1,500 posts is enough for 10 picks), never the whole archive, and write each page to a file as it arrives. **When Arctic Shift is down** (it answered `{"error": "Technical difficulties"}` all of 22 Dec), get one post's full text from `https://embed.reddit.com/r/<sub>/comments/<id>/` with the web fetch tool (`web_fetch`); `curl` of the same URL from the Surface gets a 403. The page has no score, and it shows the username: never save that.
- **Skip** posts marked NSFW, self-harm and suicide posts, and anything sexual involving a minor. Credit the subreddit in the caption, never the username.
- **The clay people** (`people.tsx`): no bump on the belly (removed 9 Dec, cbosle: "smth on a little belly that u need to remove"). Women use `long` hair and `lips`. The round torso reads as pregnant in a wide or low shot, even slimmed: give women and girls the A-line dress (`dress: "<colour>"` on the look, in `_kit` since 15 Dec), or hide it behind furniture. Keep the camera moves (the planned push-ins and drifts): he asked to stop the zooms, then to keep them as they are.

## Night Shift

For the Psychonauts-inspired game look, read `night-shift.md` in `video-edit-shorts`: it holds the series' rules (game look not clay, original art, a reason for every prop, every character kept as an asset) and covers both `DoubleToast` and the full cooking confession `NightStory` in `~/videos/shorts/toy-kit-studio`. For its sound and render checks, use the "Sound effects and meme sounds" and "Verify every render" sections below.

## Verify every render

Run both checks on every render before sending it, and loop until both are clean (he asked for this on 9 Dec 2026). They work in projects whose `src/Edit.tsx` has one literal `<Sequence name="<n> ..." from={..} durationInFrames={..} premountFor>` per shot: the confessions projects and `reddit-skip-igreel`. The clay selector includes both checks. If either is missing, copy the missing script from `~/videos/shorts/confessions/_kit/scripts` into the project’s `scripts/` directory. For Night Shift in `toy-kit-studio`, use the shot-specific verification wrappers in `night-shift.md`. `lamb-jacket` and `reddit-skip-work` have such an `Edit.tsx` too, so `artifacts.py` runs there once copied in; they have no `verify.sh` (copy it from `_kit/scripts`). The survival projects and `toy-kit` have no `Edit.tsx`: check them with the brightness test in toy-kit `STYLE.md` ("No flicker") and a frame sheet.

```bash
bash scripts/verify.sh out/<name>-phone.mp4        # codec, flashes, -14 LUFS (normalizes in place), one frame per shot
python3 scripts/artifacts.py out/<name>-phone.mp4  # exits 1 if anything is flagged, 2 (with a message) if Edit.tsx has no shots
```

`artifacts.py` reads the planned cuts from `src/Edit.tsx` (one literal `<Sequence>` per shot) and flags, with the frame and the shot name: **pops** (a frame-to-frame jump inside a shot: a layer popping in or out, a prop teleporting), **one-frame flashes**, **frozen** spans, **black** frames, **silences** over 0.8 s inside the voice and a true peak over -0.5 dBTP. It also writes `<render>-strips-<k>.jpg` next to the render (for `out/x-phone.mp4`: `out/x-phone-strips-1.jpg`, ...): the first, middle and last frame of every shot, 9 shots per image, labelled with the shot number. On 01-smelly-coworker the planned cuts score 9 to 18 and motion inside a shot stays under 1.3, so its threshold (the larger of 6 and 8 times the shot's median score) leaves room on both sides. A change you mean is flagged the same way when it happens in one frame: a lamp or screen switching on at once scores like a pop (a one-frame brightness step scored 19.7 in a test, 22 Dec 2026). Spread it over about 8 frames (the same step as an 8-frame fade scored under 5) and it passes.

The automatic part catches timing faults only. The framing faults are in the strips: look at every row, because a camera move that is fine in the middle frame can crop at either end. What the strips showed on 01-smelly-coworker (v4, all fixed in v7):

| Artifact | Seen | Fix |
|---|---|---|
| Head or cap cut at the top in the first or last frame | shot 9 first frame | pull the camera back or aim it lower at that end of the move |
| A move that ends too far (the subject shrinks to a dot) | shot 9 | shorten the move (scale 1 to 0.55, not 0.32) |
| Half a character at the frame edge, or a lone limb | shots 4, 9, 10: a blurred background boss sliced to an arm | move him fully into frame or out of it |
| A pill over a head | shots 2 and 12: the pill at the top sat on the cap | raise the camera and its look point so the head starts below the pill (~y 330) |
| Anything through a face, a body or a prop | shot 3 (his own arm raised past his face), shot 6 (her hand in his face); confessions 19 v1: a door swinging through a man, a hand inside a booth desk ("his hand is clipping"); 16 v1: a hand inside a prop ("his hand is inside"); night-shift-008 v3: Ed sank into the toilet he sits on ("he is inside it and he should be sitting on it") | lower the arm, move the two apart, rest a seated character's hips on the seat with the legs bent in front of it, check a door's whole swing and a raised arm's hand against the desk in the first, middle and last frame |
| A held prop floating in the air | confessions 18 v3: the laptop hung free of the hands in the hand-off ("the laptop is floating"); 16 v1: a prop in mid-air with nothing holding it ("why is it flying") | rest it on the hands or arms in the first, middle and last frame of every shot that moves it, a hand-off included |
| A face hidden by another character | shot 1 | spread them in x |
| The subject in the right 230 px (app buttons) | shot 10 after a first fix | centre the pair: aim the camera between them and pull back |
| A face buried under a cap brim or behind a desk | shot 17 | lower the camera, lift the head (`nod` < 0) |

Test one shot cheaply before a full render: render its frame range at 540p (`FRAMES=<from>-<to>`, about $0.01) and pull its first, middle and last frames with ffmpeg. A full 540p render of a 35 to 43 s clay short cost $0.09 to $0.27 on 9 Dec 2026.

## Sound effects and meme sounds

**Always use the real sound, fetched from the internet** (cbosle, 9 Dec 2026: "pour les sounds effects comme ça, tjr aller fetch sur internet le vrai sound effect"). A meme sound (FAHHH, "huss huss huss", "6 7", vine boom, bruh...) is only funny when it is the one people know. Never fake it with TTS or ffmpeg: the first blocky-town short (`~/videos/shorts/blocky-house`) did, and he sent the links to the real ones.

1. **Search myinstants** first: `https://www.myinstants.com/en/search/?name=<words>`. Each result's page holds its mp3 under `/media/sounds/`; the first match is the clip, the rest of the page lists related sounds: `curl -sL -A "Mozilla/5.0" <page> | grep -oE '/media/sounds/[^"]+\.mp3' | head -1`. Prefer the shortest clean clip, the one that says only the meme (the "67" result, 1.9 s, not "67 sound", which opens with a scream). myinstants is a meme site, so the first result for an everyday sound can be someone talking: "coffee maker" gives a man talking over the machine (semioriginalreels-034, 22 Dec 2026). Run faster-whisper on every new effect clip; words in a sound that should have none mean the wrong clip.
2. **From a TikTok or YouTube link**, take the audio with `uvx yt-dlp -x --audio-format m4a <url>`: `uvx` runs it with nothing installed, and the Surface has no `yt-dlp` of its own (checked 22 Dec 2026, yt-dlp 2026.12.12; its warning about a missing JavaScript runtime did not stop the download). Add `--download-sections "*<start>-<end>"` (seconds) to fetch only the part with the meme; the cut is rough (asked for 5 to 8 s, got 8 s), so still find the words with faster-whisper word timestamps (feed it raw samples from ffmpeg: `faster-whisper` from `uv run --with faster-whisper --with numpy` fails on file paths with the installed `av`). Cut the clip to those words.
3. Download into a new empty folder, keep the original clips in the project's `public/sfx/meme/`, note each source URL in `scripts/memesfx.sh` (or `NOTES.md`), and delete the download folder.
4. **Trim only the silence at the start**; keep the tail of a long cry such as the FAHHH, or it gets cut to half. A louder second round of the same meme can reuse the clip with a slap echo (`aecho=0.7:0.6:45:0.35`) and a little gain.
5. **Level every piece before the mix** (`loudnorm=I=-17:TP=-3` per segment): meme clips are limited at full scale, the TTS is not, and the single-pass `loudnorm` in `verify.sh` then stops at -16 LUFS instead of -14. `blocky-house/scripts/dialogue.py` does both and builds the mixed track (narrator, character voices, effects) with caption chunks. A short sharp clip peak-normalised to -3 dBFS before its mp3 encode comes out hotter, because the resample and the encode both overshoot: a test snap went from -3.0 to -1.4 dBFS after `-ar 44100 -ac 1` and to 0.0 dBFS as a 160k mp3 (026 saw about -0.5). Measure the encoded file (`volumedetect`) and correct its gain once more, as `semioriginalreels-026/scripts/sfx4.py` does.

Which effects to put where (an effect on every action word, one sound for the feeling, silence before the turn, the opening sound back at the end, an action played only by the sound in a pause of the voice, one hit per item of a tally) is in `story-reel.md` of the `video-edit-shorts` skill.

**A sound plays only with its action on screen.** A chop under a shot where nobody chops (Night Shift) and a bag rustle all through 21 v1 both bothered him (17 Dec 2026: "anything should have a meaning behind it"). A small sound on each visible action is wanted: "it's what drives attention". It is that action's own sound: in night-shift-002 v2 one trip had none ("should add a trip noise") and another action played a door ("thats a door noise lol change that"). An object in shot all reel long sounds only when it is acted on (the bag when it is grabbed or set down, once or twice per reel), not every time it is seen: the 21 v1 rustle was "really exhausting throughout the video". **A mood sound ends with its scene:** in 18 v3 the sad violin ran on past the graveyard into the next shots ("no more sad music after the graveyars scene"). Cut it at the scene's last frame with a short fade (about 0.45 s). **A long ambience sits far under the music.** A sound that lasts the whole scene (ocean, street, room tone) is background once music plays: on the House Call remake the ocean ran nearly as loud as the music and he asked that "something that's lasting long should like be disminished a lot". Keep it well below the music bed (about 12 dB under it is a first guess, not a measured value: replace it with the gap of the first mix he approves) and leave the short action sounds on top.

**Match the clips to the look, and keep the processed copy.** In a retro or low-res look (Night Shift), give effects and meme clips a light bitcrush so they fit with the rest, and keep the voice clean ("rework them so that they're also low poly bit crush"). Use `~/videos/shorts/sound-library/retro.py`: it caches each result by checksum, so a clip downloaded again or renamed is not processed twice. Check its `README.md` for a processed WAV before downloading.

**A meme you add on a gag blends into the mix, and only Night Shift bitcrushes it.** On 22 Dec 2026 cbosle extended the Night Shift meme rule to the clay shorts and the aviation reels, 2 to 3 memes per reel where possible, "just not bitcrushed since clay and aviation are [not] really low poly". Start from the clean downloaded clip, then drive, compress and band-limit it with the Night Shift `GRIT` chain from `src/everyman/snap.py` in toy-kit-studio: `volume=14dB,asoftclip=type=atan,acompressor=threshold=-20dB:ratio=6:attack=3:release=80:makeup=2,highpass=f=220,lowpass=f=5200`. The clip then sits inside the mix instead of on top of it. Level it like every other piece (step 5 above). A sound that leaves with a character, such as a scream as someone is thrown away, drops in pitch, loses its highs, gains echo and fades out before the next hit, so the next sounds stay clear: copy `fly_away()` from the same file, which needs only `array` and a module-level `rate` (the sample rate).

**Avoid long hisses and drive-bys:** on 01-smelly-coworker a spray-paint can and a car passing by both sounded "like an airplane" to cbosle (10 Dec 2026). Take the short version of the action (a 0.5 s perfume puff for a deodorant) or a sound the picture explains (coins for an empty wallet at the bus stop), and listen to each pick on its own before the render.

Synthesize only what has no known original: a generic boom, a whoosh. Tell him once that a meme clip is someone else's audio and the apps may mute or claim it; the trending sound from the app's own library avoids that. He decides.

## Voice

`en-US-AndrewNeural` at `+0%`, the same voice as the survival videos; a Reddit story clearly written by a woman uses `en-US-AvaNeural` at `+0%`. On 2026-12-04 cbosle
compared Brian, Christopher and AndrewMultilingual and kept Andrew. `+12%` sounded rushed.

Spell numbers out in the chunks: Edge times "75 miles" as one word, which breaks the chunk-to-word mapping in `voice.py`.

**Retry each chunk yourself.** Edge sometimes closes the connection before sending any audio (`edge_tts.exceptions.ConnectionClosedBeforeAudio`; the editor saw close code 1006). edge-tts 7.4.2 retries that only twice, after 1 s and 2 s, then raises, and it never retries `IncompleteAudio` (cut-off audio). A script of many chunks hits it: the STMN-4552 tutorial (21 Dec 2026) needed a loop around each chunk that catches `edge_tts.exceptions.EdgeTTSException` and waits longer each time (5 s, 10 s, ..., at most 8 tries, then stop with the chunk's name) to get all 17 clips through. Retry the failing chunk, not the whole script, so the chunks already made are kept.

**Never send a capital keyword chunk to the TTS** (every faceless series). Edge spells short capital words: the keyword chunk "TO MYSELF." was said "T-O myself" (cbosle, 10 Dec 2026). `voice.py` in the confessions `_kit` says a capital keyword chunk in lowercase and leaves the capitals to the captions (`spoken()`). Keep a real acronym (ER) in a normal chunk, not a keyword chunk, or it is said in lowercase. Only `_kit`, the confessions `-v58`/`-v59` copies and `reddit-skip-igreel-v59` have `spoken()`. Every other chunk-based `voice.py` (toy-kit `~/Developer/shorts/toy-kit/scripts/voice.py`, toy-kit-studio, lamb-jacket, blocky-house, reddit-skip-igreel, the older confession folders) sends keyword chunks as written: copy `_kit/scripts/voice.py` over it before re-voicing (they differ only by `spoken()` and the `TEXT` line that calls it). Check a new script's voice with faster-whisper before the render.

No music in the render: he adds a trending sound in the app. The one exception is a Night Shift episode that remakes a trend: it keeps the trend's own track, plus any music a character plays on screen (`night-shift.md` in `video-edit-shorts`). Sound effects are a different thing: see [Sound effects and meme sounds](#sound-effects-and-meme-sounds).

## Render

Every render goes to Lambda with the `video-edit-lambda` skill's script, drafts and stills included: run it from the project folder with `COMP=<Comp>`. Each project's own `scripts/lambda-render.sh` is an older copy (fixed site `toykit`, `FPL=5`, about $0.45 for 25 s): prefer the skill's script. A render that can wait goes to the free ROG instead (`rog.md` in `video-edit-lambda`). A render on an agent machine needs his OK for that render.

| Where | How | 25 s video |
|---|---|---|
| **Remotion Lambda** (every render he waits for) | `COMP=<Comp> FPL=5 bash ~/.agents/skills/video-edit-lambda/lambda-render.sh out/x.mp4` | ~40 to 50 s, about $0.45 |
| **The ROG**, when free and the render can wait | `rog.md` in `video-edit-lambda` | about 54 s for 31 s of Night Shift, $0 |
| dellpro, only with his OK | `npx remotion render <Comp> out/x.mp4 --gl=angle-egl` (add `--scale=0.25` for a quick look) | 1 to 1.5 min, slower when hot |
| claude-host | no GPU, ~5.6 s per frame | ~70 min, avoid |

On dellpro always pass `--gl=angle-egl` (Intel iGPU). The default `swangle` is ~7× slower.
Lambda uses CPU `swangle` but splits the video over many functions.

What the faceless shorts taught about Lambda (the account, function, Terraform and login are in the `video-edit-lambda` skill):

- Keep the default AAC audio: phones, QuickTime and upload tools play MP3-in-MP4 silently.
- `--scale` does not make Lambda faster.
- Pass `FPL=5` up to 1000 frames (33 s): three.js frames are slow, so 5 frames per Lambda keeps a 25 s video under a minute. Past 1000 frames Remotion's limit of 200 Lambdas applies: use the frame count divided by 200, rounded up (`FPL=6` for 40 s). With Remotion's default (about 20 frames per Lambda) the dog short took 197 s and $0.55 on 5 Dec 2026.
- **Version lock:** the `remotion` packages in `package.json` must equal `remotion_version` in the terraform (now 4.0.548).

## Gotchas

- Portrait frames have a narrow horizontal FOV. Head close-ups need ~5 to 6 units of camera distance at fov 30. At fov 30 a 9:16 frame is 0.30 times the camera distance wide (2 tan 15° × 9/16), so a sign or text line W units wide needs the camera at least 3.3 W away just to fit edge to edge, more under the app buttons: a 6-unit one-line sign needs 20 units (037's SPORTS BAR). Plan long sign text with that in mind before building the set.
- Drive all motion from `useCurrentFrame()`. Never use `useFrame()`: frames render out of order on Lambda.
- Each character gets its own `Layer` (separate `ThreeCanvas`) so the CSS glow outline wraps only that character. The background layer is blurred at 0.25 resolution, which fakes depth of field. It is drawn behind every character layer, so anything a character stands or sits behind (a table, a counter) goes in the same sharp layer as that character (`near`, not `far`, in the clay `Story.tsx`): in Semi 016 v1 a table in the background layer made the sandwich on it look like it floated in front of him.
- Wrap globbing shell commands in `bash -c`. zsh aborts on "no matches found".
- The human hand follows the toy-kit `STYLE.md` "The hand" section: bare skin, big, from the top of the frame, touching the object. Small food: one index finger. A towel: the whole flat hand rubs it and the towel slides with the hand ("if it's a towel, it should be the whole hand"). A sleeve, a single finger on a towel, or a towel that moves with one fingertip looks wrong, and cbosle noticed.
- No flicker: every three.js `Layer` must hold the frame until its canvas has drawn (`Settle` in toy-kit `src/toy.tsx`). Without it, the first frame of each `<Sequence>` and of each Lambda chunk was sometimes captured with empty layers: 24 one-frame flashes in the 25 s dog short (v3). Check a render's brightness per frame (toy-kit `STYLE.md`, "No flicker") before sending it.
