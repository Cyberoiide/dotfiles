# Reddit-story shorts: the full pipeline

The r/confessions series on Instagram `semioriginalreels`: one real post, retold in the first person in the clay kit, about 42 to 48 s, posted by a job at 12:00 and 18:00 Paris time. The short rules are in `SKILL.md`, Reddit stories. This file holds the whole pipeline and every mistake made so far, so none is made twice.

**Read the AFFiNE doc first.** "semioriginalreels: confession reels" (Personal workspace `4ef3929b-2332-40ef-8b81-0e7584228a67`, doc `bjXvA_XJuj`, `affine-mcp` skill) lists the posts already used, the stats, the analysis of what works and the posting job. cbosle had to say "read the affine doc carefully first" on 14 Dec 2026, after a pick that went against it. Update it after every batch: the stats, the reels tables, new mistakes, rule changes. AFFiNE silently drops a markdown table of more than 20 rows on import: split long tables.

## 1. Pick posts

**Pick by what works on this account, not by the Reddit score alone** (cbosle, 15 Dec 2026: "analyze the ones that work well and those that don't, then select the Reddit posts from that"). Before each batch, pull the Instagram stats of every posted reel and refresh the analysis in the AFFiNE doc. One Composio call returns them all:

```bash
composio execute INSTAGRAM_GET_IG_USER_MEDIA --account ca_gTsEtL2XnafZ -d '{"ig_user_id":"me","limit":50,"fields":"id,caption,timestamp,media_product_type,insights.metric(views,reach,likes,comments,shares,saved,ig_reels_avg_watch_time)"}'
```

What the stats said on 15 Dec, with 11 reels posted at about 1,000 to 1,700 reach each:

| Works | Does not work |
|---|---|
| A kind secret kept for a partner or a child: 05, 11, 13 got the most likes (up to 5.5 percent of reach) and 20 to 25 s of average watch | Gross or body topics: 10 (a toilet clog, 328 reach), 08 (a period theory), 01 (a smell) had the fewest likes and 15 to 19 s of watch |
| A "who was right?" scene: 07 got the best watch (25.1 s), the most saves (6) and the only comments | A sad lie to an old person: 03 reached 160 people |
| Absurd, funny logic: 09 got the most shares | |

The Reddit score did not predict the result: 11 (266 on Reddit) beat most of the 900+ posts. So sort by score, then pick in this order: a warm secret kept for or from a loved one, with a twist; a couple or family moment with a debate question; a petty revenge with a clear payoff; one or two absurd, funny posts. Never gross, sexual, bodily or grim. The market research on faceless channels (dellpro, `~/Documents/research/faceless-channels/Faceless-channels.md`, 14 Dec 2026) agrees: Instagram ranks on watch time, sends per reach and likes per reach, so the first frame must make sense on mute, the finish must be worth staying for, and the reel must be something a viewer sends to a friend.

- Reddit blocks our IPs; use Arctic Shift (`SKILL.md`, Reddit stories, for the URL and the paging). Pages of 50 fail less than pages of 100. A 422 "Timeout. Maybe slow down a bit" comes often, also on a first call: wait 5 to 60 s and retry, up to 15 times.
- **Fetch a few days, not the archive**, and write every page to a file as it arrives, so a stopped fetch resumes from the last post. 1,500 posts (about 5 days) gave the 10 picks of 18 to 27. On 14 Dec a fetch of the whole archive kept 6,000 posts in memory and lost them all when the 30-minute background limit stopped it; cbosle: "why are you fetching so much, 6000 posts is huge already".
- Older posts by id: `/api/posts/ids?ids=<id>,<id>&fields=...`. Its JSON can hold raw control characters: parse it with `json.loads(text, strict=False)`.
- The used post ids: `grep -ho "post [0-9a-z]\{7\}" ~/videos/shorts/confessions/sources/*.md`, or the AFFiNE doc's tables.
- Skip NSFW, self-harm, suicide, anything sexual involving a minor, then **show him the shortlist before building** unless he says to go ahead. He passed over a son's death and the cost of bringing his body home (score 1020), a rant with no story (354) and a near-repeat of episode 01 (328). A sad twist works if it lands late and is said once (11, 18).
- Save the post in `~/videos/shorts/confessions/sources/<nn>-<slug>.md`: title, post id, score, date, URL, full text. Never the username.

## 2. Script and voice

How it must sound (v2, 14 Dec, after he found v1 of 11 to 13 "too direct... so scattered, so unnatural... hard for me to actually watch"):

- **Told, not listed.** Full sentences that flow into each other with "and", "but", "so", "when", "because". Never strings of 2 to 4 word fragments ("Bunnings after work. Same size, same shape."), "X? Y." pairs ("If I helped? Doghouse."), colon lines ("First thought: Bunnings."). Short lines only for the twist ("She's not going to notice.").
- The model is 11 v2 (`~/videos/shorts/confessions/11-wife-plants`): "So on my way home from work, I'd grab one about the same size, and swap it before she saw. When one finally flowered, she'd drag me outside to look at it, and I'd act all surprised."
- **Hook first**, one flowing line, STRONG on `hookscore.py` ("My husband has no idea my wedding ring cost two dollars.", 84.4). A post with no number or name gives a WEAK hook (26: 47.3): never invent one to fix it.
- **End by asking the viewer**, then the comment call: "<question that fits the story>? Tell me in the comments." ("Would you tell him you know?", "Was that petty or genius?"). Check the question against the post: in 25 the father had already told his wife, so "Would you tell your wife?" became "Is it too late to change it?". He wants the reel to talk to the viewer; a plain question without the comment call was not enough. No "follow for more".
- Only facts from the post. A prop that only shows an action is fine (a coin jar for skimmed money, a price tag), but note it in `NOTES.md`.
- No brand names on the voice, the picture or the caption ("my local sandwich shop", "a gas station store", "cheap fake teeth online"). Soften swear words ("jerk"). A post that refers to Reddit ("someone on my last post") becomes "someone told me".
- 40 to 46 s of voice with the ending, about 140 to 150 words. Cut side plots, not the flow. A short post makes a shorter reel (42 to 44 s): never pad it with invented facts.
- `detect.py` flags these scripts on burstiness and digits: expected, ignore it. No em dashes.
- Pauses (`"pauses"` in `script.json`, then `scripts/pause.py` after `voice.py`): only where a sound plays an action, and the one before the question. A pause filled by a sound lasts as long as the sound needs (the 1 s action pause of `story-reel.md` in the `video-edit-shorts` skill, 1.85 s for a meme). **A pause goes where the voice would breathe, at a full stop or a comma, never inside a phrase:** 21 v2 put 450 ms between "I banned" and "my husband" so the buzzer would not cover the words, and he heard the voice cut ("the voice of the girls cuts there"). 18 v2's sad violin in a pause after "passed away," worked. With no such break near the word, play the sound under the voice instead (21 v3: the buzzer at 0.35 under the running voice). **An empty pause, like the one before the question, is 200 to 350 ms, or gets a soft sound in it** (a shop bell, a thunk, a clock tick): with the TTS gap, a 600 ms pause before the question made 0.9 to 1.1 s of silence on five of 14 to 25, and `artifacts.py` flags a silence over 0.8 s.
- Check the voice with faster-whisper: every word as written, then again on the master, because a sound under the voice can hide a word (a meme hid "went", a drain sound hid "I think"). Fixes so far: "watch us all open gifts" (heard "watch his open"), "The guy turned out" (for "He", heard "She"), "I took a headbutt" (for "got headbutted"). faster-whisper cannot read the audio file itself on the Surface (PyAV: `open() got an unexpected keyword argument 'metadata_errors'`): decode with ffmpeg to 16 kHz mono first and pass the samples (`SKILL.md`, Sound effects, step 2).

## 3. Shots and sound

- Start a new project with [the clay style selector](clay-styles.md), then run `npm ci`. This copies the scripts from `_kit` and includes the classic `dress` and `ring` options plus the `Bill`, `Pen`, `PiercingGun` and `Wallet` props. Keep existing projects on their own files. Rename the test composition in `testcomp.py` to `Test<nn>`. Props made for one episode stay in its own `clay.tsx`; the AFFiNE doc lists which episode has which.
- After a re-voice every chunk index can move: re-place shots, pills and sfx in `cuts.json`, then `cut.py` and `npx tsc --noEmit`.
- **The first shot must read on mute:** the person close, waist up or tighter, with the stakes in hand or on the face: the object and the puzzle of the hook in one frame (22: the ring with its price tag). Never open on a wide or establishing shot. A small object stays in a mid shot, not a hand close-up (see below). The 20 Dec audit of 18 reels showed why: the two best opened close on the person (06, 8,355 views, 18.8% skip: a crying woman holding cash; 07, 20.7% skip: a man holding a piercing gun), the two worst on a wide shot (19, 40.3% skip: a Thanksgiving table of small figures; 03, 228 views, 40.8% skip: a museum front). 23 opened on a man on a pile of dirt, and the pool the hook is about only showed from its ladder.
- **Black and white plus the heartbeat on 1 to 2 shots at most**, on the line where the feeling peaks, colour back on the next shot. v1 ran it over 4 to 5 shots ("it should last one to two shots max"), and 19 v1 again ran it too long on 17 Dec ("heartbeat and b&w is too long"), and 16 v1 on 18 Dec ("avoid too long heartbeat and black and white screens"): count the shots in `cuts.json` before the render.
- The closing question is its own close-up into the lens (`askLens` in 11: `ecu`, mouth `flat`, gaze `[0, 0]`).
- **Add 2 to 3 meme sounds per reel on the gags, where the story allows** (22 Dec 2026: he extended the Night Shift rule to clay, "2-3 memes per reel on clay and aviation if possible"; until then clay kept one per reel). A meme can undercut a sad beat or crown a petty win: the sad violin (myinstants `meme-violin-sad-violin.mp3`, 4.5 s) on "She passed away"; he loved it. Put each one on a beat that calls for it (a reaction, a reveal, a petty win), never on a beat that is not funny just to reach the count. Blend each one in without the bitcrush, as `SKILL.md` says (Sound effects and meme sounds, "A meme you add on a gag"). **Never the same meme twice:** read `~/videos/shorts/confessions/memes-used.txt` before picking and add your line right after, so agents building in parallel do not take the same one. Duck it about 9 dB under the voice, or give it its own pause at a full stop or comma when it must be heard clear (1.85 s for "emotional damage" in 23). Keep the original download in `public/sfx/meme/`, its URL in `NOTES.md`.
- **A gag plays bigger than life, with a sound on it,** as on Night Shift (22 Dec 2026, carried over from `night-shift.md` in `video-edit-shorts` at his request). Push a fall, a slap or a reveal to a cartoon pose, such as a heavy drop with legs in the air, and put a comic impact sound on the contact frame. A gag that is only shown, and not played big, does not read at phone size.
- **A punch-in is an accent, never two in a row,** also carried over from Night Shift on 22 Dec 2026. Put a push-in or crash zoom only on a beat that earns it (a key word, a reaction, a reveal), never on two shots in a row, and keep punch-ins at least 2.5 s apart. Use at most one white or inverted flash frame per reel, on the biggest hit. On Night Shift, back-to-back punch-ins were "painful to watch".
- Match the size of a sound to the object: a T-rex roar for a toy dino set needs volume 0.3.
- **One object's sound plays on its action, not every time it is in shot** (the bag rustle of 21 v1): see "A sound plays only with its action on screen" in `SKILL.md`, Sound effects.
- **The picture shows what the line says, at a glance.** On 17 Dec he flagged it on 19 v1 and 21 v1, after the beer on 17 v1: a sign that did not read as a closed sign, a booth that did not say "holidays", a hat to draw names from with no slips in it, a big slip that "says nothing", a "banned" with nothing banned on screen ("it should have a big banned banner with the buzz sound"), and a husband not grabbing the bag while the voice says he grabs it; on 18 Dec, 16 v1 hung up a phone call with nobody on screen calling ("we cannot see the guy calling"), and 27 v1 had a broke character with no empty wallet ("show no money"), a tool that was "not grinding", and a false tooth that came off before the viewer saw it ("show the tooth and then he pops it off"). A sign or a paper carries its word in readable letters at a real size ("CLOSED", the name on the slip). The word a beat turns on (banned, fired, denied) gets a big banner with its sound (a buzzer, fetched from myinstants like any effect; it is not a meme, so it does not count toward the memes). The character does the action on the line that says it, and it reads as that action from start to end: show the object first, then what happens to it.
- **A prop the voice names must read as the real thing.** 17 v1's six-pack of hard seltzer read as paper cups ("you mentioned beer but these don't look like beers at all"), and on 18 Dec 16 v1's footlongs, brown lettuce, burnt footlong, coupon and money read as none of those ("take real refs of footlong and then modelize them from real pics"; "check real images online for reference"), and 27 v1's tooth kit did not read as one ("how is that a tooth kit"). Food, paper and money count as much as a can. Find a photo of the real object first, in the state the story says (brown, burnt, crumpled). Search Wikimedia Commons (`commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srsearch=<words>`, with a descriptive User-Agent, else it answers without `query`) and copy what makes it recognisable. For a six-pack: aluminium cans with a silver necked top, a rim, a lid and a tab, a printed label, in a kraft cardboard carrier with a centre handle board (17 v2 `SixPack` in `17-gas-station-sixpack-v2/src/clay.tsx`). No brand.
- **A laugh is a laugh:** a mouth `o` with eyes closed read as a yawn ("what is that laugh?"). Use `mouth="laugh"` and `eyes="laugh"` (wide open mouth with top teeth and tongue, eyes squeezed into upturned arcs; 17 v2 `people.tsx`), a shaking head, a pointing arm, and a real laugh clip in its own pause of about 700 ms. He asked for the laughing-cat meme (myinstants `cat-laughing-meme.mp3`, first 1.6 s).
- **The feeling sound follows the feeling.** The heartbeat is for shock or fear: on 17 v1 it ran on into "AND ANGER" and he asked to stop it there and play steam. End the heartbeat where the anger line starts, and give anger steam: myinstants `steam-release.mp3` (0.55 to 1.65 s) plus the `steam` option on `Guy` (white puffs rising up both sides of the head, 17 v2 `people.tsx`). In a close-up, pull the camera back enough to keep the puffs in frame (17 v2: z 4.2 to 3.6 instead of 3.6 to 3.0).
- **A meme the owner names is used,** even past the 2-to-3-per-reel and never-twice rules: 17 v2 kept the Curb outro and added the laughing cat and "nuh-uh" (myinstants `nuh-uh-meme.mp3`, 1.0 s; whisper hears "Nuh-uh.") because he asked for both. On 18 v2 he asked for the sad violin on the mother's death, then "a OH sound or the famous omagad" on the brother reveal; the violin had already played in 11 and 13. On 27 v1 he asked for an "OUHH" on the broken tooth and a pop with "ppl saying oooh exclamation surprise" when the false tooth comes off: a crowd "ooh" he names counts the same. Still log each one in `memes-used.txt`, and list them in the review message.
- **A Semi rework (a new version from his frame notes)** gets its own folder, `<nn>-<slug>-v<k>` with k the new Semi version, copied from the episode without `node_modules` and `out/` (then `npm ci`), so v1 stays as it was. The Semi app's `v<k>.mp4` of an episode is that episode's `out/<nn>-1080.mp4`: match it by `md5sum` against `~/videos/shorts/.semi/media/<videoId>/`. Each frame note gives a time on v1: find its chunk in `src/voice.json` before changing anything.
- **The round clay torso reads as pregnant** in a wide or low shot, even slimmed (12, 14, 15): give women and girls the A-line dress (`dress: "<colour>"` on the look), or hide the torso behind a cushion, another character or furniture.
- The kit's car has no boot: "in the trunk" sits on the rear deck. Its open cabin can read as a golf cart.
- Hand close-ups show the palm side with the thumb across it: keep rings and small objects in mid shots.
- Two-shots are wide, so faces are small, and a head near either edge is cut or sits under the app buttons: check both in the strips.
- Seated head heights: about y 2.2 at the table, 2.38 on the sofa. Raising the look target moves the head down in the frame, not up.

## 4. Renders and checks

- Lambda from the Surface (`video-edit-lambda`); in an overnight batch, the free ROG takes one episode at a time alongside it (`rog.md` there). The SSO session lasts at least an hour, often more (18 to 27 ran about 85 minutes on one login).
- `scripts/render.sh` starts the render under `systemd-run`, so variables exported in your shell do not reach it, and every run needs a new unit name (third argument).
- **A batch in parallel:** four agents at most (no more than 4 full renders at once: the account allows 1,000 Lambdas at the same time, and one reel at `FPL=9` takes about 160), each building 1 to 3 episodes one after another, with its own unit prefix per episode (`e18-`). Tell each agent to run `aws sts get-caller-identity` before each render and, when it fails, to poll it every 60 s for up to 60 minutes instead of logging in; the main agent watches the session and sends cbosle the device-code link. 18 to 27 took 60 to 85 minutes per agent.
- **Before a batch rework, show one rough preview:** redo one episode at 540p (about $0.15) and let him watch it before redoing the others ("give me some very low-quality render of the first one to check").
- Loop: framing test (`testcomp.py`, about $0.03), 540p render, `verify.sh`, `artifacts.py` until CLEAN, every strip looked at. A 540p render cost $0.13 to $0.23, a 1080p master $0.15 to $0.22, a whole episode $0.41 to $1.08 (Dec 2026).
- **1080p master:** keep the previous one first (`out/<nn>-1080.mp4` to `out/<nn>-1080-v1.mp4`), render at scale 1, run both checks, then `ffprobe` must print `1080,1920`. A scale-1 render can stay at -14.5 to -14.9 LUFS after `verify.sh`: level it with `bash scripts/ln.sh out/<nn>-1080.mp4` (in place), then run `artifacts.py` again. `ln.sh` is a two-pass linear loudnorm to -14 LUFS with `alimiter=limit=0.79:level=0` in front: without the limiter, a master came out with a true peak of -0.17 dBTP, which `artifacts.py` flags. Projects copied before 15 Dec lack it: copy it from `_kit/scripts`.
- Several projects voiced at once: `pause.py` used to write `/tmp/voice-paused.mp3` in every project and they overwrote each other. `_kit`, `07-piercing-twins-v59` and 11 onward write `public/voice-paused.mp3`; an older project still uses `/tmp`.

## 5. Review, NocoDB and posting

- Copy the master to `~/videos/shorts/review/<nn>-<slug>.mp4`, then rescan that folder in Nextcloud. Nextcloud reads the Surface over SFTP and rescans it once a day (container `nextcloud-scan`), so an overwritten file keeps showing the old version: on 14 Dec he watched the old 12 and thought the fix was not made. Rescan only the folder: the whole `shorts/` folder walks every `node_modules` over SFTP and takes minutes.

  ```bash
  docker exec -u www-data nextcloud php occ files:scan --shallow --path=admin/files/surface/videos/shorts/review
  ```
- Add the NocoDB row with the poster's helper on the Surface. Fields: `title`, `slug`, `series` (`confessions`), `file_path` (file name only), `caption`, `source_url`, `render_cost_usd` (reworks included), `notes`, `status` = `review`. The row Id is NocoDB's, given in the order the episodes finish, not the episode number.

  ```bash
  cd ~/shorts-poster
  set -a; . ./.env; set +a
  python3 -c "import json, shorts_nocodb as s; s.connect().create(json.load(open('rows.json')))"
  python3 -c "import shorts_nocodb as s; s.connect().update(<id>, render_cost_usd=<total>)"
  ```
- Caption: the closing question plus "Tell me in the comments." (the same words as the voice), 2 or 3 sentences without the ending, "Real Reddit confession, retold in clay. Adapted from a post on r/confessions.", then `#confessions #redditstories #claymation #<topic> #dramatic #foryou`. No brand names, no `&`, `+` or `%` (the poster refuses them), 2200 characters at most.
- Only cbosle sets `ready`, or says so. Then `python3 poster.py --sync` moves the files to `ready/` (the timer does it every 2 minutes) and `python3 poster.py --dry-run` shows what the next slot posts. One row per slot, lowest Id first.

## Things that went wrong once

| What happened | Rule now |
|---|---|
| Posts picked by fit without asking, against the AFFiNE doc | Read the AFFiNE doc first, show the shortlist |
| Posts picked by Reddit score while the account's own stats said otherwise | Pick with the stats of the posted reels (step 1) |
| v1 scripts were strings of fragments | Told in flowing sentences |
| Black and white over 4 to 5 shots | 1 to 2 shots |
| Three episodes reworked before he heard the new style | One rough 540p preview first |
| He watched an old file in Nextcloud | Rescan the folder after every copy |
| A fetch of the whole archive kept 6,000 posts in memory and lost them when the background limit stopped it | Fetch a few days, write every page to a file |
| Silences of 0.9 to 1.1 s before the question | An empty pause is 200 to 350 ms, or holds a soft sound |
| Two agents were about to use the same meme | `memes-used.txt` |
| The plain two-pass loudnorm left a peak at -0.17 dBTP | `ln.sh`, with a limiter in front |
| The clay women read as pregnant, even slimmed | The `dress` option |
| `_kit`'s `people.tsx` imported 4 props its `clay.tsx` did not have (since 14 Dec) | Added to `_kit/src/clay.tsx` on 15 Dec |
| Captions said "Tell me below." | The same words as the voice |
| Skill edits made in `~/.agents/skills` vanished within the hour | The hourly `video-edit-update` timer replaces the installed copies with the latest release: only the `video-edit-learner` skill changes the skills, through a pull request (`video-edit/releasing.md`) |
| Renders failed with "Value not present for 'clientId' in SSO Token" after a device-code login | `lambda-render.sh` passes the session keys to Remotion (v5.13.0) |
| `pkill -f "aws sso login"` over ssh killed the ssh command's own shell (exit 255) | Stop it by process id |
| 17 v1's six-pack read as paper cups | Build a named prop from a photo of the real thing |
| 17 v1's laugh was an open mouth with closed eyes, and a generic laugh clip | `mouth="laugh"`, `eyes="laugh"` and a real laugh clip in its own pause |
| 17 v1's heartbeat ran over the anger line | The heartbeat is for shock; anger gets steam |
| 19 v1 and 21 v1: a sign, a slip, a hat and a "banned" that did not show what the voice said | The picture shows what the line says, at a glance |
| 19 v2: a thin `Box` (0.01 deep) behind each "ME" slip's label hid half the text, because the kit's clay wobble pushes it through the label plane. 16 v2: a canvas print laid on a clay `Box` sank into the box's wobbly surface | No `Box` behind a label plane, and no print on a clay `Box`: let the label stand on its own, or put the print on a plain `<mesh>` with `<boxGeometry>`, not the kit's `Box` |
| 21 v1 played the bag rustle all through the reel | One object's sound plays on its action only |
| 21 v2 paused the voice between a verb and its object for a buzzer, and the voice sounded cut | A pause goes at a full stop or comma; elsewhere the sound plays under the voice |
| 27 v1's wall clock blinked: `WallClock` with `hours={f * 0.5}` turned the minute hand half a turn per frame, so it jumped instead of turning | A turning part (a clock hand, a fan, a wheel) moves under about a twentieth of a turn per frame (`hours` under 0.05 per frame): faster, the eye sees a flash, not a spin. 27 v2's `hours={0.1 + f * 0.035}` reads as time racing by |
