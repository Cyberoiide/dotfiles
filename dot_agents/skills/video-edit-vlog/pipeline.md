# Pipeline

Run from `~/Videos/<trip>-vlog`. Each step is rerun-safe and caches its output. The edit and the renders happen in Studio on the Surface and on Lambda (or the free ROG when a render can wait): copy the outputs there, see Edit live in Studio (the `video-edit-studio` skill).

Check the trip's scripts and notes for their tool paths. The core pipeline uses Python, ffmpeg and ffprobe, faster-whisper for transcription, and Node.js with the trip's Remotion dependencies for rendering. Footage import and Shotcut hand edits have separate requirements.

| # | Step | What it does |
|---|---|---|
| 1 | `pull.sh` / icloudpd | Copy footage (the `video-edit-footage` skill) |
| 2 | `tools/inventory.py` | Duration, codec, rotation, fps, GPS → `analysis/inventory.json` |
| 3 | `tools/strips.sh` | One 6-frame contact strip per clip with name, local time and duration burned in → `analysis/strips/` for reviewing the footage. |
| 4 | `tools/transcribe*.sh` | faster-whisper `large-v3-turbo`, CPU int8, French forced, word timestamps, one JSON per clip. Two workers of 7 threads beat one big one. |
| 5 | Logger agents | About 6 agents read strips + transcripts per day and write `analysis/log/*.json`, following `analysis/LOGGING_BRIEF.md` (Albania and Taiwan briefs include `gags`). |
| 6 | Faces (Sickos trips) | `tools/faces/faces.py` (OpenCV YuNet + SFace) → `cluster.py` → `analysis/people.jpg` for him to name → `name.py` makes the round stickers in `edit/public/people/`. `place.py` puts "mot fort" text beside the face. |
| 7 | `tools/build_plan.py` | Day logs + transcripts → `analysis/edit_plan.json` + `timeline.json`. Chapters, talk budget, skip list, auto punch-ins. |
| 8 | Payoff reviewers | `tools/payoff_todo.py` → reviewer agents follow `analysis/payoff/BRIEF.md` → `ans_*.json` (ranges, `fr_fixes`, `say`, `tag`). `build_plan.py` reads them; reviewed clips skip the length caps. Reviewers look at a frame strip after each out point as well as the transcript: an action keeps its result (throw → pins → reaction), up to the whole clip. A later `ans_*.json` replaces the whole entry for that clip, so copy its `fr_fixes`, `say` and `tag` from the earlier answer when you only change `ranges`. Pin each range end in a gap between Whisper segments, or snapping moves it. When new ranges split one long Whisper segment, a lone word can be left at the end of a range ("c'était" with the rest 20 s later): blank its subtitle with an empty `fr_fixes` entry `[a, b, ""]`. Re-time each copied `say` to where the word is actually spoken in the new ranges. |
| 8b | Club sound | A shot gets the club's own sound (music faded out, clip at full volume) only when its log entry has `shot: "party"` and "club" in `what`. Check every club shot in the plan has the `CLUB` note: a stage shot inside the club had neither word and played under the music. |
| 9 | `tools/cut.py 10` | ffmpeg pre-cut into uniform 1080p30 CFR segments with the grade, cached by hash |
| 10 | `tools/assemble.py` | → `edit/public/edl.json` (absolute times for Remotion) and `subs/todo.json` (lines still to translate) |
| 11 | Lambda: `lambda-render.sh` from the `video-edit-lambda` skill | master + 540p phone copy. `tools/render_chunks.sh` (local) only with his OK |

If the agent can delegate, assign independent day logs and payoff reviews. Otherwise, work through the same briefs in batches and write the same JSON files.

Load the Remotion skills for the Remotion code: which one for what, and where his setup differs, is in `SKILL.md` under "Remotion skills do the Remotion part". Clips and music play through `@remotion/media`.

Deliberately not used: HyperFrames (a second video engine makes fixes harder; maybe for a short teaser), Video-Use (paid ElevenLabs key), MoneyPrinterTurbo's own pipeline (stock footage).

## Editorial structure

- Study the references first (copies in `~/Videos/japan-vlog/references/`; keep yt-dlp updated).
- Cold open of about 12 quick moments with big punch captions (0:00 to 0:35) → title card → one chapter per city, each opened by a city card.
- A talk budget per clip plus a skip list keeps monologues from dragging.
- Cut points snap to Whisper segment edges, pad 0.15 s before and 0.25 s after.
- End on a strong shot, not on the last clip in time order.
- A name sticker the first time each person appears, and only while they are on screen.

## Subtitles (where most of the bugs were)

Whisper with French forced:
- splits elisions ("qu" + "'il") → `clean()` in `build_plan.py` glues them back;
- invents credits and "abonnez-vous" lines → `HALLU` regex;
- turns Japanese speech into kana soup → dropped (`KANA`);
- gets stuck in loops → anything repeated 3 times is dropped;
- misspells names and slang the same way every time → `FIXES` regex list.

Rules:
- **Hand fixes** go in `subs/fixes.tsv` (`file<TAB>start<TAB>end<TAB>real text`). They survive rebuilds and never move a cut. Never edit `edl.json` by hand: it is regenerated.
- Raw Whisper French was worse than the English, because the translator fixed things from context. So the reviewers' `fr_fixes` correct the French too.
- Split pages at sentence ends (`.?!…`) **before** timing-based paging. v1 had 238 of 953 lines spilling into the next sentence.
- Translations are keyed by the source line: `subs/en.json` (Japan, Albania) or `subs/tr.json` (Taiwan, three languages). After each `assemble.py`, translate what is in `subs/todo.json`.

## Audio

- `loudnorm=I=-14:TP=-1.5:LRA=11` at the join step (YouTube's target). v1 was -17 LUFS.
- Music tracks are loudness-matched. One track continues across items; a chapter over about 4 min rotates to the next track.
- Music in `music/` is Kevin MacLeod (incompetech), **CC-BY**: the YouTube description needs "Music by Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0".
- Sound effects (`pop`, `whoosh`, `boom`) are synthesized with ffmpeg, so no licence.

## Rendering

Every render goes to Remotion Lambda, previews and stills included, or to the free ROG when it can wait (`rog.md` in the `video-edit-lambda` skill): load the `video-edit-lambda` skill. The local render below runs only when neither can render and he said yes for that render.

On a host with a systemd user manager, run the local render as a named unit:

```bash
systemd-run --user --unit=<trip>-render -p MemoryMax=20G -E CONC=4 \
  bash ~/Videos/<trip>-vlog/tools/render_chunks.sh 0.6666666666666666 v2
```

- With a different job runner, run the same command starting at `bash` with `CONC=4` in the job's environment. Set resource limits for the machine doing the render.
- About 7 to 15 fps at 720p on CPU: roughly 8 min per 5-min chunk when the machine is free, 80 min for 42 min of video.
- The legacy script skips existing chunks by filename. After the old job stops, move `edit/out/parts` aside before exporting a different edit. The version argument only changes the final filenames. See [Cached ranges for long vlogs](#cached-ranges-for-long-vlogs).
- Before committing to a full render, send a 540p opening or changed scene for review and check half-resolution stills or a contact sheet (one frame every 2 min). After export, check the chunk seams.
- Outputs: `edit/out/<trip>-vlog-<v>.mp4` and `-phone.mp4`. Send him the phone copy in the chat.
- After a small change, review the changed windows on Lambda with `FRAMES`, then render the whole file again on Lambda. Albania's `tools/cutaways_patch.sh <in> <out>` (local windows overlaid on the master with ffmpeg) re-encodes the whole video: use it only for a local render he agreed to, and not on a shared host.

### Cached ranges for long vlogs

A long vlog renders whole on Lambda, or in `FRAMES` ranges if chunks time out (Limits in the `video-edit-lambda` skill). The trip's five-minute range exporter, stream-copy join and whole-video loudness pass are the local fallback, only with his OK. Review the opening at 540p first, then review the particular changed scene in context. When adding reuse to a long-vlog project, key chunks by the intersecting EDL items, subtitle, title and asset contents, absolute timing, shared settings and composition source. Include any music or transition that crosses the range boundary. A subtitle spelling fix should invalidate the affected range. A timing ripple may legitimately invalidate later ranges. Exercise both before turning on reuse. The TripEdit exporter (`incremental.md` in the `video-edit-shorts` skill) is specific to the short montage's EDL and audio routing.

## Publishing on YouTube

He asks for the upload himself and says which privacy setting he wants. Suggest unlisted (see Friends in SKILL.md).

- **The master is 1080p.** A 540p render is for previews only: the cut must be redone at 1080 (`cut.py` without a 540 `SEG_H`) and the video rendered at scale 1. Before uploading, check the master is 1920x1080, has the right length and reads about -14 LUFS. Look at a contact sheet and the chunk seams.
- **Upload** with Composio: `composio execute YOUTUBE_MULTIPART_UPLOAD_VIDEO -d @yt-args.json --file <master>.mp4`. Run it from the folder that holds the file. `yt-args.json` holds `title`, `description`, `categoryId` (`19`, Travel & Events), `privacyStatus` and `tags`. Take the title and description from `DESCRIPTION.md`, and drop its header line and `Title:` line.
- **Description:** chapters start at `0:00`, each one at least 10 s long. Give each chapter the time from the version you are uploading. Add the Kevin MacLeod credit (see Audio).
- **The CLI holds the whole file in RAM.** It needs about 2.8 times the file size: a 2.8 GB master was killed at 7 GB and needed a peak of 7.8 GB. Run it as a `systemd-run` unit with a memory limit and nothing heavy beside it.
- **Do not trust its answer.** It can print `"successful": true` with an empty message both when it worked and when it did not. Look for the new video in the uploads playlist: `composio proxy "https://www.googleapis.com/youtube/v3/playlistItems?playlistId=UU<channel id without UC>&part=snippet,status" -t youtube`. Then check its `fileDetails.fileSize` with `videos?id=…&part=status,fileDetails`. It can show up 20 s after the CLI exits. Check before you retry, or you upload it twice.
- **Quota:** `quotaExceeded` stops every YouTube call until 08:00 UTC, which is midnight Pacific. Wait for the reset; do not retry in a loop.
- **Thumbnail:** 1280x720 JPG under 2 MB. Make it big, readable and shot from the trip, in the style of the travel channels he likes (Ramy). Composio cannot send it: `composio proxy -d @file` breaks binary data (`invalidImage`), and `YOUTUBE_UPDATE_THUMBNAIL` needs a public URL. Give him the file to set in Studio. Never host it in a Heka AWS account.
- An older upload of the same vlog stays up: tell him it exists, and let him decide whether to delete it.

## Hand edits in Shotcut (Japan)

For new edits, his hand edits happen in Remotion Studio: load the `video-edit-studio` skill. The Shotcut round trip below still works for Japan.

He asked for a way to trim by hand. Shotcut round trip, `tools/shotcut.py`:

1. `python3 tools/shotcut.py export` → `edit/shotcut/japan-vlog.mlt`. Track V1 holds every plan item on the original footage, clip name `#<id> note`.
2. He trims, moves, deletes or splits clips in Shotcut and saves.
3. `python3 tools/shotcut.py import` → `analysis/manual_cut.json`. `build_plan.py` then uses it instead of its auto cut. Overlays and music follow their clip id, a deleted clip's overlay moves to the next clip, subtitles are recomputed.
4. Run `cut.py`, `assemble.py` and the render as usual.

Only V1 is read; Shotcut's own effects and other tracks are ignored. If the day logs change, ids shift and the import stops with "auto plan changed": export again first. Delete `manual_cut.json` to return to the auto cut.
