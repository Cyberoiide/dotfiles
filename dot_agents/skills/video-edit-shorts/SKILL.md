---
name: video-edit-shorts
description: Use for cbosle's short vertical videos for Instagram Reels, TikTok and YouTube Shorts. Two kinds - fast edits cut to music from his trip footage (~/Videos/trip-edit, beat grid, grade, city titles behind buildings), and faceless shorts where every frame is rendered (their own skill, video-edit-faceless). Holds the format for the three apps, how he reviews a short, and the checklist before sending one. Edits happen live in Studio (video-edit-studio) and every render goes to Lambda (video-edit-lambda).
---

# Shorts

Short vertical videos for Instagram Reels, TikTok and YouTube Shorts. Most of what was learned on the long vlogs does not apply here: this skill holds what was learned on shorts. Two things are shared with the vlogs and live in their own skills:

- **Edit live in Studio on the Surface:** load `video-edit-studio`. The faceless projects have code copies in `~/videos/shorts` on the Surface; edit those, not the dellpro copies.
- **Render every clip, still and master on Lambda, and tell him the cost:** load `video-edit-lambda`.

## Which kind

| Kind | What it is | Projects | Read |
|---|---|---|---|
| **Fast edit** | His own trip footage, cut to music, color-graded, "with aura". He asks for an edit, TikTok, Reel, montage, fast-paced or aura, or sends TikTok links as references. | `~/Videos/trip-edit` (claude-host) | [fast-edit.md](fast-edit.md), then [incremental.md](incremental.md) for the review order |
| **Music video** | His footage cut to one song, with an old camcorder or VHS look and the lyrics on top. He asks for a music video, a clip, lyrics on top, VHS or an old camera look. | new, none yet | the `video-edit-music-video` skill |
| **Humor sketch** | A short absurd joke told in a few still shots, where the timing is the joke: a dead pause, then a hard cut out mid-word. He asks for something funny, for humor, a skit or a meme, or sends a reel like DfhtisHRZLe. | new, none yet | the `video-edit-humor` skill |
| **Faceless** | No footage: every frame is rendered in Remotion with three.js, a free Edge TTS voice and burned-in captions. | `~/Developer/shorts/*` (dellpro), code copies in `~/videos/shorts/` (Surface) | the `video-edit-faceless` skill, then the series' `STYLE.md` |

If he only says "a short" about trip footage, it is a fast edit. Lyrics on screen make it a music video. A short from a story or a tip with no footage is faceless.

## Projects

### Fast edit, Sept to Nov 2026 (`~/Videos/trip-edit`)

- First fast edit: Japan (iPhone from iCloud only, the Samsung footage is on dellpro), Hanoi, Taiwan Oct 2026 (`~/Videos/taiwan26-vlog`), Da Nang, Jakarta, Saigon, Phnom Penh (`~/Videos/vietnam26-vlog`), in one 54 s vertical cut. v1 sent 30 Nov 2026; v2 the same day with his title pick (behind the buildings) and no still images. His answers go in `QUESTIONS.md`.
- Music: "WHAT U NEED" by void & Baby Boi, from his reference TikTok; only the 20 s Deezer preview could be fetched from claude-host. Commercial track: not licensed for upload, see [His rules still apply](fast-edit.md#his-rules-still-apply).
- Composition `TripEdit`, units `tripedit-*`. Footage import: load `video-edit-footage`.

### Faceless

For clay shorts, read `clay-styles.md` in `video-edit-faceless` before choosing a template. “Old clay” means V1 Classic. “D” means V2 Deadpan. Keep the episode’s saved style through revisions. Give future looks their own numbers and keep earlier versions available.

Load the `video-edit-faceless` skill: the projects, the series, the reference compare loop and the 3D rules live there.

## Format for all three apps

- 1080×1920, 30 fps, H.264 with AAC audio. MP3 audio in an MP4 plays silently on phones and in upload tools.
- His shorts run 15 to 60 s: the faceless ones 20 to 40 s (Reddit stories about 47 s), humor sketches 15 to 20 s, the fast edit 54 s.
- The apps lay their caption, buttons and progress bar over the bottom and the right edge. Keep titles, captions and faces clear of those, and check one frame against a screenshot of the app before the master.
- Faceless: no music in the render, he adds a trending sound in the app. Meme sound effects are the real clips, fetched from the internet (`video-edit-faceless`, Sound effects and meme sounds). Fast edit: the music is the edit, and every cut sits on a kick or snare.

## How he works with you on a short

Load the `video-edit` skill too: it holds the general rules and the pitfalls that already cost a night. For shorts:

- **Start with one A/B,** the smallest phone clip or still that shows the exact choice: one title shot for a fast edit, one shot or voice for a faceless short. Then the opening through the first drop. See [incremental.md](incremental.md#review-in-order-of-cost).
- **Before changing the style, show 1 or 2 screenshot examples** and let him pick.
- **Send the checked phone file in T3 as soon as it passes,** with the render's cost.

## Story shorts: pace, shots and sound

For a story short (a Reddit or confession story, the blocky town), read [story-reel.md](story-reel.md) first: the two reels cbosle chose on 9 and 10 Dec 2026 as models for storytelling, shots, zooms, captions and sound effects, measured shot by shot. Take their pace (1.4 to 1.8 s a shot), their deadpan characters and their sound design; keep the clay kit look. Measure a new reference the same way with [`ref_scan.py`](ref_scan.py).

## Write the script of a toy-3D animal short

For the survival series, follow its own `STYLE.md` instead.

- **No topic given?** Pick 2 or 3 real facts from [ideas.md](ideas.md), with their hook lines, and let him choose.
- **Write the hook, the reframe and every beat** with [hooks.md](hooks.md): an odd action in the first line, a new question every 3 to 5 s, a 3 or 4 word payoff, then the end. Run its checklist before making the voice.

## Before you send a short

1. Every cut lands within one frame (33 ms) of its beat (fast edit), or every caption word on its spoken word (faceless).
2. Every title, caption and pill sits inside the frame and clear of the app's overlay.
3. No still images and no static holds: he wants every shot to move.
4. Audio plays on a phone (AAC), and the loudness matches the reference.
5. No friend's face or name without his OK, and no unlicensed track in the upload.
6. Toy-3D animal short: the first line shows the odd thing, the payoff answers it, and the fact's source is in `NOTES.md` ([hooks.md](hooks.md)).
7. Watch it yourself before sending.

His review feedback on shorts is in `feedback.md` of the `video-edit` skill, like the vlogs'; the `video-edit-learner` skill adds it.
