# Story shorts: what the "kicking kid", "roommate" and "cannonball dog" reels teach

cbosle sent this reel on 9 Dec 2026 as the model for storytelling, shots, zooms, captions and above all sound effects: `https://www.instagram.com/reel/DgncsImhEQD/`. Local copy and its analysis on dellpro: `~/Developer/shorts/ref/reel-DgncsImhEQD*` (the video, the effects stem `-fx.wav` split by demucs, the word timings `-words.txt`, and the first/middle/last frame of every shot `-sheet1.jpg`, `-sheet2.jpg`).

**Take its pace, its deadpan funny people and its sound design. Keep our own look: the clay kit** (cbosle: "I love the fast pace and the funny guys on it, but of course we need to use our own design system, which is the Clay system"). The reel is realistic 3D; ours stays clay.

The numbers below were measured on the reel: cuts with `scdet`, words with faster-whisper, effects on the demucs stem. Measure the next reference the same way with [`ref_scan.py`](ref_scan.py).

## The story

27.2 s, one narrator, second person, 76 words (2.8 words/s). The shape:

| Beat | Time (first word to last word start) | Line | Pattern |
|---|---|---|---|
| Hook | 0 to 2.4 s | "If a kid keeps kicking your seat at the movies," | "If <everyday annoyance>," |
| Normal | 2.5 to 4.2 s | "most people politely ask him to stop." | what anyone would do |
| Flaw | 5.0 to 9.1 s | "But you have social anxiety, so you take it without doing a single thing." | "But you <flaw>, so you <the opposite>" |
| Echo 1 | 10.0 to 11.0 s | "All movie long." | a 3-word line that will come back |
| Twist | 12.2 to 14.4 s | "And convince yourself the real culprits are the parents." | the absurd logic, said calmly |
| Escalation | 15.5 to 24.0 s | "follow them to their car, then their house... strap them to the bed, crawl under, and start kicking." | one step per line, each worse, each a new place |
| Echo 2 | 24.8 to 26.0 s | "All night long." | the 3-word line again, with one word changed |

- **Second person ("you")** puts the viewer in the seat from the first word.
- **Deadpan:** the voice never jokes. The absurd steps are said like a recipe, and the character's face stays neutral. That is where the laugh comes from.
- **The ending echoes a line from the middle** ("All movie long" to "All night long") and the video stops there, with no outro. Our Reddit stories add a question to the viewer and "Tell me in the comments." after the last story line, into the lens: a call to comment, not an outro (no "follow for more").
- **A visual punchline the voice never says:** the kid from the cinema stands in the bedroom door, hands on his head (shot 19), then the hero grins from under the bed (shot 20). Give the picture one joke the narration leaves out.
- A Reddit story told in the first person (the `video-edit-faceless` skill, Reddit stories) can use the same shape: everyday annoyance, what anyone would do, the flaw, the escalation, the echo.
- **But a Reddit story is told, not listed** (cbosle, 14 Dec 2026: "too direct... so scattered, so unnatural... hard for me to actually watch"). The reel's short deadpan lines are a second-person recipe; a first-person story needs full sentences joined with "and", "but", "so", "when", one thought flowing into the next ("So on my way home from work, I'd grab one about the same size, and swap it before she saw."). No strings of 2 to 4 word fragments, no "X? Y." pairs, no colon lines. Short lines only for the twist. The captions stay 1 or 2 words: the chunking is for the screen, not the voice.

## Shots and pace

- **20 shots in 27 s, 1.36 s on average.** Most shots are 0.6 to 1.8 s. The longest (3.7 s, 3.2 s) carry a setup line. One beat ("All movie long") is three cuts in 1.6 s, and the last line is four cuts in 1.5 s.
- **No shot under 0.5 s (15 frames) in our story shorts.** The reel has a few 0.13 to 0.6 s flashes, but on 01-smelly-coworker cbosle found the 0.3 s feet shots "super fucking fast" (10 Dec 2026): a shot too short to read is removed, not kept. A montage under a held line uses 0.5 s shots or more.
- **Cut on the turning words:** "But", "so", "All", "And", "So", "then", "And", "crawl", "and start", "All night". Most of these cuts sit within 3 frames of the word start ("All night" is 6 frames late, mid-word).
- **The montage cuts land in the middle of the held words:** under the held lines "All movie long" and "All night long" the picture cuts every 0.1 to 0.9 s, mid-word ("movie", "long", "night"), not on word starts. They are not synced to the kick sounds (the thumps run on their own 0.3 s grid).
- **A new angle for every new line, often an odd one:** an extreme close-up staring into the lens (it comes back three times in the anxiety stretch, shots 3, 6 and 8, as its motif), a view between seat backs, low on the ground under the car, flat against the house wall, top-down on the bed, from under the bed. Plain medium shots at eye height are rare (the opening face and the parents' shot).
- **Zooms:** a fast push-in on the face over a shot, often ending in 2 to 4 frames of motion blur that become the cut (a crash zoom). The clay kit's camera moves (`cam` from/to) do the push-in. For the blur on the last frames, `Whip` in `src/overlay.tsx` is the nearest tool, but it smears sideways: a true zoom blur (scale-up plus radial blur on the last 2 to 4 frames) is not in the kit yet.
- **Colour is the inner state.** The whole anxiety stretch (shots 3 to 8) is black and white. Colour comes back at the twist ("And convince yourself...", shot 9). In the clay kit: a CSS `filter: grayscale(1)` on those shots' `AbsoluteFill`. Pick one colour shift per story and tie it to one feeling. **In our shorts the black and white, and the heartbeat under it, last 1 to 2 shots at most** (cbosle, 14 Dec 2026: it "lasts too long... multiple shots"): put it on the line where the feeling peaks and bring colour back on the next shot. The reel's six-shot stretch is too long for him.

## Captions

- **The reel shows one word at a time,** cut on the voice, white bold with a dark outline, centred near y 1490 of 1920, all white with no keyword colour.
- **Ours keep the clay kit's caption style** (`src/overlay.tsx`: keyword chunks uppercase yellow, the text at y 1400 so it stays above the app overlay below y 1440). What we take from the reel is the speed: in a story short, make the chunks 1 or 2 words in `scripts/script.json` or `scripts/dialogue.json`, inside the kit's 1 to 4. The toy-3D animal explainers keep their 1 to 4 word chunks.

## Sound: the part he liked most

Measured on the effects stem (demucs `--two-stems=vocals`):

| Time | Effect | On the words |
|---|---|---|
| 0 to 2.5 s | a low thump every 0.33 s, 0.08 s long | "keeps kicking your seat": the kicks themselves |
| 3 to 4.5 s | nothing | the setup line plays alone |
| 5 to 11.5 s | a heartbeat, a double beat every second, peaking at -9 dB RMS over 0.5 s (louder than the voice, about -16 dB) | the whole anxiety stretch, with the black and white (ours: only the 1 to 2 black-and-white shots) |
| 12 to 16.5 s | nothing | the twist, with nothing under it |
| 16.5 to 18 s | a low engine rumble | "follow them to their car" |
| 18 to 19.5 s | a hit on the cut, then a few clicks (footsteps) | "then their house" |
| 22.85 to 23.3 s | a short high scrape | "crawl under" |
| 23.5 to 26.5 s | the thumps again, with bed springs | "start kicking. All night long." |

The rules this gives:

1. **No music bed.** Every sound is the action the voice describes, at the moment it says it: kick on "kicking", engine on "car", footsteps on "house", scrape on "crawl". He adds a trending sound in the app, as before.
2. **One sound for the feeling, held under a whole beat:** the heartbeat under the anxiety. It is the loudest thing in the video while it plays.
3. **Silence before a turn.** The effects drop out completely under the setup ("most people politely ask") and under the twist ("the real culprits are the parents"). Leave 2 to 4 s with the voice alone before the escalation.
4. **The sound comes back at the end.** The kick that opens the video closes it, under the echo line. Use one sound as the motif of the story.
5. **A hit on a cut that changes place:** the cut to the house has one (the reel has only that one such cut, so treat it as an option, not a rule).
6. **Levels:** voice at about -16 LUFS, effects at about -17.5 LUFS overall, the mix at -14 LUFS. The feeling-sound may peak above the voice; the action sounds stay just under it.

Fetch every one of these sounds from the internet as the real effect (the `video-edit-faceless` skill, Sound effects and meme sounds). Search by the action: "seat kick", "heartbeat", "car engine idle", "footsteps wood", "body slide floor", "bed spring creak".

## Second reference: the "roommate" reel

cbosle sent a second one on 10 Dec 2026, for the same reasons ("the sound effects ..., the cuts, the plans, the zoom, the story and text and all"): `https://www.instagram.com/p/DgfoghUh9lN/`. Local copy on dellpro: `~/Developer/shorts/ref/reel-DgfoghUh9lN*` (video, `-fx.wav` effects stem, `-words.txt`, `-sheet.jpg` with the first, middle and last frame of each of its 16 shots; shot 1 is 2 frames, likely the cover). Measured with `ref_scan.py`: 28.9 s, 16 shots, 1.81 s on average, 85 words (2.9 words/s).

**Story.** The same opening as the first reel, then a plan:
"If your roommate catches you watching a movie, most people panic and close everything." / "That's a mistake." / "It's time to teach him a lesson about knocking." / "Step one, ... Step two, ... Step three, ..." / "You lost a friend, a laptop, and your only cone." / "But he knocks the door now."

- **Numbered steps work here, unlike the "Rule one... Rule five" list he turned down for the Reddit short:** these steps are absurd advice to "you", each one worse, not a summary of a real story. A real story stays a story told by its teller (the `video-edit-faceless` skill, Reddit stories).
- **The ending is a tally of what it cost, then the payoff in one short line:** "You lost a friend, a laptop, and your only cone. But he knocks the door now."
- **A line that judges gets a graphic:** on "That's a mistake." a big red X slams over the hero's face with a low hit (shot 5). It is the only graphic in the video.
- **The first frame is the action:** the door opens on him (shots 1 and 2), before any word is understood.
- **Deadpan close-ups for the absurd instructions:** "turn slowly toward him without blinking" is a slow turn into a frontal stare (shots 8, 9).
- **The consequence is shown, not said:** the laptop lies on the lawn under the window, the roommate lying next to it (shot 16; shot 15 is the throw from the window); the voice only lists it at the end.

**Sound.** Measured on the effects stem, times in seconds:

| Time | Effect | On the words |
|---|---|---|
| 2.0 to 4.8 | two low thumps (2.06, 3.00), short high blips (about 1.9 kHz) in between, a click at 3.78 | "most people panic and close everything": the click is the laptop closing, on "close" |
| 4.80 | a low hit with the red X | "That's a mistake": the graphic lands with a hit |
| 5.1 to 15.5 | almost nothing (-50 dB) | the end of "That's a mistake", "It's time to teach him a lesson about knocking", steps one and two: the voice alone |
| 15.8 and 16.1 | two low thumps | "Hold this for a second": he hands over the cone |
| 20.2 to 20.6 | a short high sound (about 4.3 kHz) | "watching a movie", in step three |
| 21.7 to 22.4 | four hard hits 0.2 s apart (about 4 to 5 kHz), the voice silent | the fight, never shown or said: the sound plays it in a gap of the voice, and the picture cuts just after the last hit (last hit about 22.35 s, cut 22.43 s) |
| 23.0 to 25.5 | three low thumps (23.02, 24.21, 25.46), plus two higher hits (24.70, 24.80) in the pause after "laptop" | "You lost a friend, a laptop, and your only cone": one hit per item of the tally, on or just before its word ("lost", "laptop", "only") |
| 26.3 | one hit in the pause | just before "But he knocks the door now" |

New rules from it (the first reel's rules still hold, except that one action may now be played by the sound alone, with no word for it: new rule 1):

1. **Let the sound play an action in a pause of the voice.** Stop the narration for about a second and let 2 to 4 hits tell what happened, with a cut on the last one. It is funnier than saying it.
2. **One hit per item when the voice lists a cost.**
3. **A long quiet stretch under the explanation** (here 10 s, 5.1 to 15.5) makes the later hits land harder. Do not fill every second.

## Third reference: the cannonball dog, a sound that lands on the frame

cbosle sent this one on 20 Dec 2026 for its pace and its sound effects ("so quick and the sound effect are on pont"): `https://www.tiktok.com/@mr_.smirk/video/7720270555227704609`. What he loved most was the opening gag: "just like a big ass shot and then the dog flew out past the scene and then it caught instantly ... I love this timing". The agent in his thread measured it frame by frame:

- **Pace:** 77 shots in 68 s, 0.88 s on average, faster than the two story reels. Our story shorts keep the story reels' pace (1.4 to 1.8 s a shot); this reel's speed is for a comic stretch, the build to a hit and the hit itself.
- **The opening gag, in 0.14 s:** 0.00 s a calm dog; 0.43 s a cannonball enters the frame; 0.50 s a huge boom with a one-frame colour inversion; 0.53 s the dog is already gone; 0.57 s only its little red collar bounces on the ground.
- **Around 32 s:** two quick shots with the on-screen word "Nothing", then a single drip, its sound on the exact frame the drop hits. The next drip does the same.

The rules this gives, for any comic hit in a short:

1. **The sound lands on the exact frame of the impact,** not a few frames before or after. Place it from the frame where the objects touch, then check that frame in Studio.
2. **The sound is far bigger than the thing:** a cannon-sized boom on a dog. The size gap is the joke.
3. **The payoff is instant:** the character is gone or has reacted within 1 to 3 frames of the hit, with no wind-up. Sound, reaction and a one-frame flash (a colour inversion) happen together.
4. **Then a small deadpan aftermath** that gets its own beat: the collar bouncing alone, nothing said.

   Built and approved on clay (22 Dec 2026, the wings reel): a tray of food slams onto the table with a cannon boom, the flash and a shake on the contact frame, and the man only blinks. The steps are in `clay-v3.md` of the `video-edit-faceless` skill.

5. **A short wait before a hit can help:** in the drip gag, two quick "Nothing" shots before the drop make it land harder (the opening gag has none, so this is an option).

The rule "No shot under 0.5 s in our story shorts" above still holds for shots that must be read. The hit and its reaction (here 0.43 to 0.57 s: the ball in, the boom and its flash, the dog gone, the collar) count as one moment, not as separate shots, so their frames can be a few hundredths of a second apart.

## Check a story short against these reels

1. Is the average shot about 1.8 s or shorter (1.36 s in the first reel, 1.81 s in the second), with each line cut on a word start, and a fast montage under any held line?
2. Does every line that names an action have its sound, on that word?
3. Is there one feeling-sound under one beat, and silence under the setup and the twist?
4. Does the opening sound come back at the end, under an echo of an earlier line?
5. Is there one visual joke that the voice never says?
6. Does every new line get a new angle, with no two plain medium shots in a row?
7. Does one action happen only in the sound, in a pause of the voice? Does a listed cost get one hit per item?
8. Does every comic hit have its sound on the exact frame of the impact, an instant reaction within 1 to 3 frames, and a short aftermath beat?
