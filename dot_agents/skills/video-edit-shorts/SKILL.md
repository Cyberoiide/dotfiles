---
name: video-edit-shorts
description: Use for cbosle's short vertical videos for Instagram Reels, TikTok and YouTube Shorts. Covers Night Shift (Psychonauts-inspired retro 3D comedy with Neil, Ed, June and Pep), fast edits cut to music from his trip footage (~/Videos/trip-edit, beat grid, grade, city titles behind buildings), and faceless shorts where every frame is rendered (their own skill, video-edit-faceless; HyperFrames ones such as the aviation channel in video-edit-hyperframes). Also sample breakdowns, where a track's sample is shown on a waveform and rebuilt Tracklib-style. Holds the format for the three apps, how he reviews a short, and the checklist before sending one. Edits happen live in Studio (video-edit-studio) and every render goes to Lambda, or to the free ROG when it can wait (video-edit-lambda).
---

# Shorts

Short vertical videos for Instagram Reels, TikTok and YouTube Shorts. Most of what was learned on the long vlogs does not apply here: this skill holds what was learned on shorts. Two things are shared with the vlogs and live in their own skills:

- **Edit live in Studio on the Surface:** load `video-edit-studio`. The faceless projects have code copies in `~/videos/shorts` on the Surface; edit those, not the dellpro copies.
- **Render every clip, still and master on Lambda, or on the free ROG when it can wait, and tell him the cost:** load `video-edit-lambda`.

Both are for Remotion shorts. A HyperFrames short is made on any agent machine, in the `Cyberoiide/videos` repo, and renders on its own Lambda stack: `video-edit-hyperframes`.

## Which kind

| Kind | What it is | Projects | Read |
|---|---|---|---|
| **Fast edit** | His own trip footage, cut to music, color-graded, "with aura". He asks for an edit, TikTok, Reel, montage, fast-paced or aura, or sends TikTok links as references. | `~/Videos/trip-edit` (claude-host) | [fast-edit.md](fast-edit.md), then [incremental.md](incremental.md) for the review order |
| **Music video** | His footage cut to one song, with an old camcorder or VHS look and the lyrics on top. He asks for a music video, a clip, lyrics on top, VHS or an old camera look. | new, none yet | the `video-edit-music-video` skill |
| **Night Shift** | Psychonauts or Plaitronaut style, retro game comedy, Double Toast, Neil and Ed, June or Pep. Use for both silent sketches and narrated stories. | `~/videos/shorts/toy-kit-studio` (Surface) | [Night Shift production guide](night-shift.md), [rigs and asset map](night-shift-assets.md) and `video-edit-faceless` |
| **Humor sketch** | A short absurd joke told in a few still shots, where the timing is the joke: a dead pause, then a hard cut out mid-word. He asks for something funny, for humor, a skit or a meme, or sends a reel like DfhtisHRZLe. | new, none yet | the `video-edit-humor` skill |
| **Sample breakdown** | A track's sample shown and rebuilt, Tracklib-style: the source, its chops, then the beat layer by layer. He asks for a sample breakdown or sends a Tracklib video. | new, none yet (concept demos in `~/Videos/sample-breakdown-concepts`, Surface) | [Sample breakdowns](#sample-breakdowns) below |
| **Faceless** | No footage: every frame is rendered in Remotion with three.js, a free Edge TTS voice and burned-in captions. | `~/Developer/shorts/*` (dellpro), code copies in `~/videos/shorts/` (Surface) | the `video-edit-faceless` skill, then the series' `STYLE.md` |
| **HyperFrames** | Faceless too, but made with HyperFrames (HTML rendered to video) and three.js, not Remotion: the aviation channel @semiplanefacts. No Studio on the Surface, and renders go to the HyperFrames Lambda stack. | `shorts/aviation/*` in `~/videos` (any agent machine) | the `video-edit-hyperframes` skill, then the account's brief |

If he only says "a short" about trip footage, it is a fast edit. Lyrics on screen make it a music video. A short from a story or a tip with no footage is faceless.

## Projects

### Fast edit, Sept to Nov 2026 (`~/Videos/trip-edit`)

- First fast edit: Japan (iPhone from iCloud only, the Samsung footage is on dellpro), Hanoi, Taiwan Oct 2026 (`~/Videos/taiwan26-vlog`), Da Nang, Jakarta, Saigon, Phnom Penh (`~/Videos/vietnam26-vlog`), in one 54 s vertical cut. v1 sent 30 Nov 2026; v2 the same day with his title pick (behind the buildings) and no still images. His answers go in `QUESTIONS.md`.
- Music: "WHAT U NEED" by void & Baby Boi, from his reference TikTok; only the 20 s Deezer preview could be fetched from claude-host. Commercial track: not licensed for upload, see [His rules still apply](fast-edit.md#his-rules-still-apply).
- Composition `TripEdit`, units `tripedit-*`. Footage import: load `video-edit-footage`.

### Faceless

Load the `video-edit-faceless` skill: the projects, the series, the reference compare loop and the 3D rules live there. For clay, read its `clay-styles.md` before choosing a template: “old clay” means V1 Classic and “D” means V2 Deadpan, keep the episode's saved style through revisions, and give a future look its own number while keeping the earlier ones available.

## Format for all three apps

- 1080×1920, 30 fps, H.264 with AAC audio. MP3 audio in an MP4 plays silently on phones and in upload tools.
- His shorts run 15 to 60 s: the faceless ones 20 to 40 s (Reddit stories about 47 s), humor sketches 15 to 20 s, the fast edit 54 s.
- The apps lay their caption, buttons and progress bar over the bottom and the right edge. Keep titles, captions and faces clear of those, and check one frame against a screenshot of the app before the master.
- On-camera selfie footage (a personal series he films on his phone, such as the Bahasa challenge): his face fills the middle of the frame, so subtitles sit at about 69% of the height, on his chest, not at 59%, where they covered his mouth. Use clean sound effects there: the Night Shift sound bank is 8-bit processed and only fits that retro look. Match the pace of the creator he names as the model (omgadrian for the Bahasa challenge), not the faceless pace: keep the breath after each sentence (about 0.55 s, 0.15 s inside a sentence), because cutting every pause made Day 0 v1 feel rushed. Keep big coloured words rare, as that creator does (the hook and section numbers only, small subtitles for the rest), and make it dynamic with effects such as punch-ins, text behind the head and photo bursts instead. Keep those effects subtle so everything blends: one photo burst, not two, and every sound effect under his voice, never above it, with his voice levelled to the same loudness from shot to shot. On Day 0 v2 the shutter clicks peaked about 13 dB above his speech and his level swung 14 dB between shots, and he asked to "even everything" so it "blends together". For text behind his head, cut him out with mediapipe selfie segmentation on CPU (`uv run --python 3.11 --with "mediapipe<0.10.22"`, works on dellpro): Remotion's own video matting needs a GPU.
- On-camera selfie sound: he records in his room, so clean his voice first, then level it, and make every cut silent. On Bahasa Day 0 he asked for "a gate ... because I'm recording in my room and there's a lot of reverb", to sound "really professional as if I had a mic": remove the room's reverb and noise first (DeepFilterNet on CPU took the pauses from -32.6 to -50.8 dB with his speech unchanged), then put it through a mic chain: a gate, EQ and compression. Level it only after that cleanup, since levelling lifts the room noise in the pauses too. The levelling chain, run once on the source file: `highpass=f=80,dynaudnorm=f=200:g=11:p=0.7:m=6,acompressor=threshold=-22dB:ratio=2.5`. It goes in the source because Remotion's `volume` stops at 1 and cannot lift a quiet take; then sound effects 14 to 20 dB under his voice. At every cut, fade his voice over 2 to 3 frames at both ends and cut on the quietest frame of the waveform, not on Whisper's word times, which are off by about 0.1 s: Day 0 cut 3 made "this little click sonnet [sound] every time you cut it, which is really not good" and some cuts clipped words. At a cut, keep about 0.2 s of room before the shot's first word, and 0.28 s after its last word when the sentence goes on. Take each breath and topic beat from his own pause first: check the waveform after the word, not Whisper's word end, and let the shot run on into the silence that follows it (about 0.55 s after a sentence, about 0.75 s at a change of topic). On Day 0 cut 5 the cut from "a bit of Indonesian" to "We met a few months back" was "way too fast"; cut 6 then added a silent beat lifted from elsewhere in the take as a jump cut, and he did not "like the fake pause", though the take held 2 s of real silence after that word. Only when no silence follows the word at all, add such a beat of his face from a quiet pause in the same take, and keep it short.
- On-camera series: now and then, cut away from his face to a short animation. On Bahasa Day 0 he asked for "a few animation on the screen ... I love my face and everything but sometimes you could add switch up", such as a map, or a calendar for a 30-day challenge showing the first day, made in Remotion, in 3D if it suits. Put one on a line that names a place, a count or a thing, keep his voice running under it, and keep it in the video's own look (the title card's).
- Faceless: no music in the render, he adds a trending sound in the app, except a Night Shift trend remake, which keeps the trend's own track and any music a character plays on screen ([night-shift.md](night-shift.md)). Meme sound effects are the real clips, fetched from the internet (`video-edit-faceless`, Sound effects and meme sounds). Fast edit: the music is the edit, and every cut sits on a kick or snare.

## How he works with you on a short

Load the `video-edit` skill too: it holds the general rules and the pitfalls that already cost a night. For shorts:

- **Start with one A/B,** the smallest phone clip or still that shows the exact choice: one title shot for a fast edit, one shot or voice for a faceless short. Then the opening through the first drop. See [incremental.md](incremental.md#review-in-order-of-cost).
- **Before changing the style, show 1 or 2 screenshot examples** and let him pick.
- **Send the checked phone file in T3 as soon as it passes,** with the render's cost.

## Story shorts: pace, shots and sound

For a story short (a Reddit or confession story, the blocky town), read [story-reel.md](story-reel.md) first: the two reels cbosle chose on 9 and 10 Dec 2026 as models for storytelling, shots, zooms, captions and sound effects, measured shot by shot, and the one he sent on 20 Dec 2026 for a comic hit timed to the frame. Take the two story reels' pace (1.4 to 1.8 s a shot), their deadpan characters and their sound design; keep the clay kit look ([Night Shift](night-shift.md) keeps its game look). Measure a new reference the same way with [`ref_scan.py`](ref_scan.py).

## Sample breakdowns

Started 17 Dec 2026 from Tracklib's breakdown of DJ Mehdi's "Signatune" (`https://www.youtube.com/watch?v=Nh_6TYLSyj4`). What he settled on so far:

- **One waveform in the centre, nothing else.** He turned down designed scenes ("I really don't like those kind of AI generated, really complex things. It should just be a screen with like waveform") and the Ableton interface ("I don't want to see like the Ableton device and like the whole timeline").
- **Build it up in order:** the source sample, each chop marked on it while the playhead jumps between them, the chops together, the drums, the drums with the samples, then the vocal on top. The finished track comes last.
- **Colours from Ableton Live 10:** muted greys and its clip colours. Brighter colours were "a little bit too much". A low-poly or game touch is for the picture only.
- **Titles in a narrow, bold, lowercase sans with tight letter spacing.** For the High Fidelity test he sent two screenshots of that lettering ("so that its kind of that style"). Shown regular and bold Liberation Sans Narrow (a free stand-in for Arial Narrow), he picked bold: "the B actually".
- **The audio is the real recording at full quality.** Find the sample, extract the stems and rebuild the chops from them. Never process the music to match the look.
- **Match the pace and length of the Tracklib reference** (about 57 s): a 32 s demo of the same steps was "a little bit too fast". Measure the reference with [`ref_scan.py`](ref_scan.py).
- **A transition between every stage, as on Tracklib.** In the High Fidelity test (Daft Punk's "High Fidelity" from Billy Joel's "Just the Way You Are", 17 Dec, in `~/Videos/sample-breakdown-concepts`) the chops cut straight to the chops played together, and he missed it: "We love transition, we love things that appear like slowly, zoom out". Fade each new layer in and zoom out from the chops to the full loop.
- **One letter and one colour per sound, not per slice.** The VOGUE test (18 Dec) lettered each slice by position, ABCDE for the opening stutters then ABCD for the longer phrase, so one chop repeated looked like nine samples: "i dont see the diff between the first abcde and the abcd"; "why not just keep the same letter and color when its the same sample repeating?". Match the repeats by ear or by waveform first, give each distinct sound its own letter and colour everywhere in the video, and let the playhead show which repeat is playing.
- **Once the beat comes in, every chop stays on screen with the beat, in its own letter and colour.** The VOGUE test dropped the A chops when B appeared and B when the full mix came in, so the picture never showed how they sit on the beat: "you forgot to put together the voc chops with their respective color over the beat visually". Gather all the chops in one row above the waveform and keep them there through the drums and the full mix.
- **Two passes of a loop before the next stage, not more.** The High Fidelity test played the chop loop eight times before the drums: "You play the loop with the little cuts for so fucking long".
- **Once the drums come in, the chops sound as in the released song.** In the High Fidelity test they were "really low and off compared to like the real song": the loop had dropped almost 8 dB before the drums. Compare each layered stage with the released track at the same moment, for level and for pitch and timing, before rendering.
- The song is a commercial track: the licence rule of the fast edit applies ([His rules still apply](fast-edit.md#his-rules-still-apply)).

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
7. Clay story short and Night Shift: everything the voice or the lines name or do is on screen and reads at a glance, where it belongs: a sign says its word, a key word like "banned" gets a banner, a bar is a building on the street (`reddit-stories.md` in `video-edit-faceless`, step 3; [night-shift.md](night-shift.md)). He gave it on six videos. A named prop, food, paper or money included, is modelled from photos of the real thing.
8. Clay story short: black and white and the heartbeat on 1 to 2 shots at most, counted in `cuts.json` (`reddit-stories.md`, step 3). He gave it three times.
9. Clay story short and Night Shift: every sound or meme his notes name (a "nuh-uh", an "OH", a crowd "ooh"; on Night Shift a record scratch, a vinyl stop, a ba-dum-tss, a "bruh") is in the cut as the real clip and listed in the review message, and so is every meme you added on a Night Shift gag; a clay story also logs it in `memes-used.txt` (`reddit-stories.md`, step 3; [night-shift.md](night-shift.md)). He gave it four times on clay stories and four times on Night Shift.
10. Faceless short and Night Shift: every visible action has a sound, and it is that action's own sound, not a stand-in (a trip is not a door) (`video-edit-faceless`, Sound effects). He gave it four times.
11. Night Shift voice with a reference clip: each take played back to back with the clip, and it carries the clip's accent, pace and pitch line, not the speaker's identity ([night-shift.md](night-shift.md#a-voice-from-a-reference-clip)). He gave it four times.
12. Faceless short and Night Shift: nothing passes through anything. A hand, a door or a body meets a prop or a seat and stops there, checked in the first, middle and last frame of every shot (`video-edit-faceless`, Verify every render). He gave it four times.
13. On-camera selfie series: play every cut at full speed. Each sentence keeps its breath, taken from his own pause after the word rather than a beat lifted from elsewhere, a change of topic gets a longer beat, and no cut clicks (Format, on-camera selfie sound). He gave it three times on Bahasa Day 0.
14. Watch it yourself before sending.

His review feedback on shorts is in `feedback.md` of the `video-edit` skill, like the vlogs'; the `video-edit-learner` skill adds it.
