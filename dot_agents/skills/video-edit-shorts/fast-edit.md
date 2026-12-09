# Fast edits (TikTok style)

Besides the long vlog, he can ask for an "edit": a short vertical montage cut to music, fast, color-graded, "with aura". The long vlog stays the default; do this when he says edit, TikTok, Reel, montage, fast-paced or aura, or sends TikTok links as references.

The kit lives in `~/Videos/trip-edit` (claude-host). It was built for the Sept to Nov 2026 Asia edit. It reuses the clips and day logs (`analysis/log/`) of `~/Videos/taiwan26-vlog` and `~/Videos/vietnam26-vlog` in place, plus its own iCloud import for Japan and Hanoi; the source folders are listed in `SRC` in `tools/build.py` and `TRIPS` in `tools/shortlist.py`. The building happens there. The edit itself happens in Studio on the Surface: copy the project and its build outputs there first, see Edit live in Studio (the `video-edit-studio` skill).

| File | What it does |
|---|---|
| `tools/import_icloud.py <dir>` | Links iCloud videos into `clips/` named by local time (the iPhone `creationdate` carries the UTC offset), GPS → nearest city, one 6-frame strip each → `analysis/inventory_jp.json` |
| `tools/shortlist.py` | Candidate shots with stable ids and numbered review sheets: `#N` = day-log clips with quality ≥ 3, a visual shot type (or `use` broll/hook) and interest ≥ 3 or listed in `hook_candidates`/`nostalgia_candidates`, sorted by file name → `logs/shortlist.json`, `review/sheets/`. `JN` = the iCloud import → `analysis/inventory_jp.json.ids`, `review/sheets_jp/` |
| `tools/plan_v2.py` | The shot list, one comment line per 8-beat block, clips by id → `plan.json`; refuses still photos (`plan_v1.py` is the first version) |
| `tools/motion.py D REF...` | Slides a D-second window over each source and prints the in-points where the picture changes most |
| `tools/sky.py` | Sky cut-out for titles behind the buildings: non-sky RGBA frames → `edit/public/fg/<seg>/`, plus the white subject silhouette for the last 2 frames. Called by `build.py` |
| `tools/sky_check.py` | Sky mask preview of a few frames with a 192 px grid, to place a title |
| `tools/static_check.py` | After `build.py`: lists the shots where nothing moves |
| `tools/sample_titles.py` | A 12 s title-style sample (3 title shots × styles) → `edit/public/sample.json`, composition `TitleSample` |
| `tools/build.py [--dry]` | Lays the shots on the drum grid, pre-cuts each one (vertical crop, speed, grade) into `edit/public/seg/`, builds the music bed, writes `edit/public/edl.json`. `--dry` prints where every shot and title lands |
| `tools/shots_sheet.py` | The middle frame of every shot, numbered with chapter and time → `review/shots_<n>.jpg`: check in-points before the render |
| `edit/src/TripEdit.tsx`, `Titles.tsx` | Remotion composition `TripEdit`, 1080×1920, 30 fps; chapter titles, the cut-out and its blink |
| `review/` | Strip sheets, `picks.txt` (A = hero, B = filler), `grade/grades.sh` + `grade/stills.sh` → `grade/grade_ab.jpg` |

## Recipe

1. **Study the references.** `uv tool install yt-dlp`, download each link with `--write-info-json`, then make a 4 fps frame grid and list the cuts (`select='gt(scene,0.2)',showinfo`). Note the cut length, transitions, text, grade and aspect ratio.
2. **Get the music.** `shazamio` identifies the sound (TikTok labels it "original sound"). On claude-host YouTube asks for a bot check, Piped proxies hit the same block, and SoundCloud copies can be DRM-protected. Deezer's public search API (`api.deezer.com/search?q=`) gives a short preview (20 s for this track) that is often the same section the TikTok uses; check by cross-correlating chroma with the TikTok audio. If he wants a longer cut, ask him for the file or fetch it from dellpro.
3. **Map the drums.** With librosa: onsets in 20–120 Hz are kicks, 1.5–5 kHz snares. Cut points = kicks + snares, in beats. Find the phrase length from the kick pattern (it repeats), loop the hook on a downbeat, and use a beat-less break as the intro. After building the bed, re-detect the kicks and check each is within one frame (33 ms) of its cut.
4. **Pick the shots by eye.** Run `python3 tools/shortlist.py`, read every sheet, and write picks with an in-point. Light, motion and landmarks beat talking: neon, fireworks, concerts, golden hour, transport, food from above. No still images: Taiwan's photo-burst clips (`shot: "photo"`, files named `*_P*.mp4`) are photos made into 2.5 s clips, and a tripod-still shot reads the same way. Use `tools/motion.py` to find the moving part of a clip.
5. **Grade A/B.** `cd review/grade && bash stills.sh` renders the same six frames (night, day, food, concert, fire, skin) as original / A / B from `grades.sh`; send the sheet. The first try crushed daylight and turned skin red; vibrance plus `selectivecolor` on blues/cyans fixed it. The chosen grade is `GRADE` in `build.py`.
6. **Show one A/B first.** In `tools/sample_titles.py`, set `SHOTS` to one landmark and keep both `STYLES`. Use the same footage, mask and music for both. Send the smallest phone clip that shows the exact choice. Start with the Saigon-style wide title if the user already approved that look. See [incremental review](incremental.md#review-in-order-of-cost).
7. **Build the draft and check the hard shots.** Run `uv run --with onnxruntime --with pillow --with numpy --with rembg python tools/build.py` from the trip directory. The sky model is `skyseg.onnx` from huggingface.co/JianyuanWang/skyseg in `~/.cache/skyseg/`. Run `python3 tools/shots_sheet.py` and `python3 tools/static_check.py` before export. For title placement, run `uv run --with onnxruntime --with pillow --with numpy python tools/sky_check.py "NAME|video|seconds" ...`. Use `top` to position the title and `hero_cut` when the white flash picks a person. Keep the shared `TITLE_SIZE` for every city. If the title is too obscured, move it or choose a different in-point or shot. Use `behind: false` when a foreground layer would make the title unreadable. Review every title in motion or on a sheet of settled text, colored blink and white-flash frames.
8. **Export the phone draft, review it, and render the master** on Lambda with the `video-edit-lambda` skill, and tell him the cost. Follow [incremental export](incremental.md#export-and-revise-with-cached-ranges) for the order. Keep title shots independently replaceable and deliver the checked phone file in T3.


## Style (v2, his picks)

- Vertical 1080×1920, about 54 s: break intro (8 beats) → 3 loops of the 8-bar hook → 6-beat outro card.
- Every cut on a kick or snare: shots of 0.25 to 1.5 s, holds of 3 beats for hero shots.
- One chapter per city, opened by the big city name **behind the buildings**, like the reference "SAIGON". The font is Archivo Expanded Black (variable font, `wdth` 125, `wght` 900, `edit/public/fonts/Archivo.ttf` from github.com/google/fonts; the closest free match to the reference). It blurs in with a white flash on the downbeat, all cities at the same size, with no country line. The buildings blink in a hue shift (pink on warm lights) on the hook's first snare and kick, and the main subject goes solid white for the 2 frames before the cut. He chose this over a handwritten marker style (`hand` in `Titles.tsx`).
- Corner HUD: arrow + the shot's real date (from the file name) on the left, `CITY +` on the right. Day trips keep the chapter and change the HUD place (`place: "NARA"`).
- Punch-in on every cut, whip and zoom-blur entrances, a shake on crowd shots, film grain. No freeze-frames: he wants no static images.
- Slow motion only on 60 fps sources; Taiwan Live Photo clips are 30 fps.
- Music plus a soft whoosh on whip and zoom-blur cuts, levelled to -14 LUFS. No clip audio.
- TikTok covers the top ~150 px, the bottom ~350 px and the button column on the right of the lower half (~140 px): keep text out of those. The HUD sits at `top: 168`.

## His rules still apply

- On-screen words are facts only: city, country, real date. No jokes of your own.
- Leave out clips that were forwarded to him: iCloud `.mp4` files without a capture date look like downloads and WhatsApp forwards (one was a TikTok file). UUID-named 720p `.MOV` files without a capture date are clips shared by friends on the trip: real footage, but check with him before using a friend's clip. Leave out couples and intimate club moments.
- Friends appear in public edits too: ask before posting, suggest he checks the faces.
- The song is a commercial track, not licensed for upload, unlike the CC-BY music of the vlogs. Tell him to post with TikTok's own sound for that track, or ask him first.

## Pitfalls hit on the first one

- `ffmpeg` inside `while read` eats the loop's stdin: pass `-nostdin`.
- zsh does not word-split `$var`: run multi-argument loops in a bash script.
- `icloudpd --dry-run` and a real download keep scanning the whole library (about 49k items) after the date range ends: stop the unit once the log shows dates before the range.
- The sky cut-out runs at about 5 s per frame on a busy claude-host, so `sky.py` runs the model on every 2nd frame; a 3-beat title shot takes about 2 min. The general salient-object models (rembg u2net, isnet) find one object (just the tower, or just the people), not "everything that isn't sky": use the sky model for the occlusion and rembg only for the white flash.
- Older plans may have separate rounding for pre-cut and timeline lengths. Carry the actual matte length as `fgn` for these builds. For new builds derive the clip, matte and EDL lengths from one pair of integer endpoints. The first v2 render stopped on a missing white-flash frame.
- For an older single-file master without cached ranges, the capped `-itsoffset` and `overlay=eof_action=pass` patch method is a fallback. It re-encodes the video. Check a frame well inside each patched range against the patch itself. The first near-white title flash can hide a patch that never appeared.
- Chrome does not wait for an `@font-face` in a `<style>` tag: load local fonts with `new FontFace(...)` inside `delayRender`, as `Titles.tsx` does.
- On a busy claude-host (another trip rendering), pre-cutting HEVC takes 10 to 20 s per shot: 73 shots built in about 10 min with two workers. Remotion rendered 1080×1920 at about 1.7 fps with `--concurrency=2` (54 s in about 16 min).
