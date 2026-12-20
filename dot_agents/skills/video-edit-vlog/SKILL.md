---
name: video-edit-vlog
description: Use for cbosle's long YouTube travel vlogs (25 to 45 min, from raw phone footage) in ~/Videos/<trip>-vlog - Japan, Albania, Taiwan and new trips. Covers starting a new trip from an existing kit, the cutting pipeline (inventory, Whisper, cut plan, assemble), French subtitles with a yellow translation, Sickos pacing and "mot fort" words, payoff checks, the nostalgia kit, trip notes, Shotcut hand edits, and the checklist before sending a version. Edits happen live in Studio (video-edit-studio) and every render goes to Lambda, or to the free ROG when it can wait (video-edit-lambda).
---

# Vlogs

Most of his videos are long YouTube travel vlogs (25 to 45 min) made from raw phone footage of his trips. Everything below was learned on them, usually by getting it wrong first, so follow it before inventing something new.

Two things are shared with the shorts and live in their own skills:

- **Edit live in Studio on the Surface:** load `video-edit-studio`. A vlog's edit is generated (`edl.json` from `assemble.py`), so the first vlog moved into Studio needs a timeline file written once; that skill says how. Tell him you are doing it and carry on.
- **Render every preview, still and master on Lambda, or on the free ROG when it can wait, and tell him the cost:** load `video-edit-lambda`. Run it from the vlog's `edit/` folder.

Footage import and which machine holds what: load `video-edit-footage`.

## The vlogs

| Trip | Folder | State |
|---|---|---|
| Japan, Sept 2026 | `~/Videos/japan-vlog` | v7, 46 min. Chill travel style. Has the Shotcut round trip. |
| Albania, Apr 2026 | `~/Videos/albania-vlog` | **v4 is the final cut.** Sickos style. |
| Taiwan, Feb to Jul 2024 | `~/Videos/taiwan-vlog` | v1, 24 min. Sickos + nostalgia kit. v2 waits on his answers in `QUESTIONS.md`. |

See [the trip notes](trips.md) for each project's details.

## Start here

1. Use the trip project supplied by the user or locate it under `~/Videos/<trip>-vlog/`. Read `QUESTIONS.md`, `STYLE.md` or `PLAYBOOK.md`, and the relevant notes in `analysis/` first. Use their more recent guidance. If the project is missing on this machine, load `video-edit-footage` (Machines).
2. For a **new trip**, copy `tools/` and `edit/` from the closest existing trip (Taiwan is the newest kit, Albania has the pure Sickos kit, and Japan has Shotcut). Reuse `edit/node_modules` via hard links when the filesystem and dependency versions match. Otherwise install dependencies using the trip project's lockfile. Give the trip its own Remotion composition name, port, and systemd unit prefix where applicable.
3. Run project scripts from the trip directory and use [the pipeline](pipeline.md) to check the tools each step needs.

| Need | File |
|---|---|
| Editing steps, subtitles, audio, rendering, and Shotcut hand edits | [Pipeline](pipeline.md) |
| Effects, fonts, subtitle look, and nostalgia kit | [Style](style.md) |
| Trip dates, clock offsets, ports, versions, and open questions | [Trips](trips.md) |

## His taste (the rules he gave, with the reason)

These came from his reviews. They matter more than any default.

- **Subtitles are always on.** French in white is what is said; the translation sits underneath, smaller, in yellow. No capital in the middle of a sentence. A line never carries a word of the next sentence.
- **The reference is Sickos** ("What Partying In China Is ACTUALLY Like", `GdeC9S7frsU`): fast rhythm, punch-in zooms, pop sound, funny. Copy the pacing, not the look.
- **On-screen words are the words actually said** ("mot fort": big white, next to the face). Never write your own jokes on screen. v1 did, in yellow tilted pop-ups, and he found it goofy.
- **Check the payoff before every cut.** If a promise, a question, a "regarde" or a reveal is set up, keep what comes right after. v1 cut a friend just before he showed what he had bought.
- **Look at the frames, not only the transcript, before cutting an interesting clip short.** An action needs its result: a bowling throw runs until the pins fall and someone reacts, a jump until the landing, a dare until it is done. The result is usually silent, so a transcript-only check misses it. Pull a frame strip (one frame a second) after every out point of a good clip. If the action ends with the clip, keep the shot to the end of the clip, even past the length caps. Pin that range in the payoff answers so the caps do not shorten it again. He said this is very important: the Vietnam v4 cut off both throws at the bowling, one of them before the ball even left the hand (5 Dec 2026).
- **Nightclubs keep their own sound.** Under club shots the music track fades out and the club plays at full volume. A track lowered under the club still sounds like "random music" to him (Vietnam v4, 5 Dec 2026).
- **No b-roll over talk.** He rejected it twice: cutaways over jump cuts (v5) and establishing shots at a scene change (v6). Both read as random inserts to him. Do not add it again unless he asks.
- **Length under 1 hour is fine.** Do not trim to 30 min to look tidy.
- **Never cut mid-sentence.** Cut points snap to Whisper segment edges.
- **Friends:** use they/them for everyone. Friends have said on camera that the vlog should not go on the internet, so suggest unlisted, and ask before naming or showing someone in a public video.

## How he works with you on a vlog

Load the `video-edit` skill too: it holds the general rules and the pitfalls that already cost a night. For vlogs:

- **Every correction goes into this skill.** He asked for this loop on 6 Dec 2026 so the next vlog does not repeat the mistake. The `video-edit-learner` skill writes his corrections into the skills; you fix the vlog. A vlog edit is a standalone edit: register it and report a decision for each of his messages, as `reporting.md` in the `video-edit` skill says. When your own review finds a mistake he would have caught, report it the same way and end your message with its `Lesson: [<key>] ...` line.

- **Send the first 2 min at 540p** and any changed scene that needs a decision before the full render.
- **Ask with pictures:** for names, a numbered face sheet ("1 is ..., 2 is ..."); for a clip you are unsure about, a frame strip, not a file name.
- **He dictates corrections loosely, in French** ("pas X mais Y", or a time code). Find the line, put the fix in `subs/fixes.tsv`, and apply the same spelling to the translation.
- **Story facts he tells you** (why a plan changed, who someone is) go in the trip's notes and can become a short text card.
- **Say what you left out and why, with counts.** Taiwan v1 stopped in July because the August clips were shot elsewhere; he had to ask "what about August?".
- **Disk:** old versions in `edit/out` are the big eaters (Japan: 15 GB); once a new version is checked and sent, delete the older versions, tests and drafts without asking (he asked for this on 5 Dec 2026). Keep `out/lambda-costs.tsv`.

## Before you send a version

Every line here is a mistake he caught himself in an earlier version. Check them so he does not have to.

1. **No words played twice.** Two pieces of the same clip, each stretched to avoid cutting a sentence, can both cover the same words (4 audible doubles in Japan v3). Look for overlapping ranges in the plan, and for the same moment filmed by two phones (`dup` in the logs).
2. **Every overlay sits fully inside the frame** and above the subtitle band. Check a frame of each `say`, `tag`, `card` and sticker, pulled from a 540p Lambda render or rendered with `STILL`; some pop-ups were cut off by the edge.
3. **Overlays land on the word**, not before or after it.
4. **Payoff check** on every out point, not only the clips you picked as good: what is said next, and a frame strip of what happens next, so an action is not cut before its result. The length caps on b-roll are where most early cuts come from: in the Vietnam v4c, 27 clips stopped before their result (a firework before launch, a candle before it was lit, a tunnel before the exit). For each out point with more than 1 s left in the clip, put a 1 fps strip of the next 10 s and the transcript after it in a sheet of about 8 rows, and read every row. Designed flashes (souvenir and title shots) can stay short.
5. **Names and nicknames are spelled the way he gave them,** in both subtitle languages. Whisper gets them wrong the same way every time, so add each one to `FIXES` as soon as he gives it.
6. **Subtitles:** no capital mid-sentence, no line carrying a word of the next sentence.
7. **A sticker shows only while that person is on screen.**
8. **Contact sheet** (one frame every 2 min) and the chunk seams look right; loudness is -14 LUFS.
9. Watch the result yourself before sending. He asked for this in so many words: "review your stuff and fix anything that's not right".

See the review history (`feedback.md` in the `video-edit` skill). The `video-edit-learner` skill adds his review notes to it.
