# Incremental review and rendering

The travel montage is fast to revise when the user makes one creative choice at a time and a title correction can replace one rendered range. On the first trip edit, the author rendered three short title fixes successfully, then tried to splice them into a single encoded master with a full-video filter and encode. The shared host ran out of memory and left an unreadable MP4.

## Review in order of cost

Render every clip and still below on Lambda with `lambda-render.sh` from the `video-edit-lambda` skill (`FRAMES` for a window, `STILL` for one frame, scale `0.5` for the phone), as that skill says. Each render prints its cost: tell him.

1. **One A/B on the phone.** Use one title shot and vary one thing. Hold the footage, mask, grade, crop and music fixed. A still answers typography or placement. A short clip answers rhythm, motion and blinking. In the TripEdit kit, set one entry in `SHOTS` in `tools/sample_titles.py`. The stock sampler gives about 2 s per option and music plays continuously. For a controlled beat comparison, cue the same 3–5 s music phrase at the start of each option and use matching lengths and in-points for the clip and matte. Run the stock sampler from the trip directory:

   ```bash
   uv run --with onnxruntime --with pillow --with numpy --with rembg python tools/sample_titles.py
   cd edit
   COMP=TitleSample bash ~/.agents/skills/video-edit-lambda/lambda-render.sh out/title-ab.mp4 0.5
   ```

   The sample needs the music bed in `edit/public/music/bed.wav`. Prepare it before the sample if it is missing. Embed the MP4 in T3 and keep sourcing clips and checking in-points while the user decides. Capture the approved style in the trip notes.
2. **Opening, first drop and weak spots.** Review an 8–12 s window first, then render the whole phone draft for pacing. Use the same crop, speed and beat grid. Keep the phone profile separate from the master. When raw decoding slows scrubbing, prepare lower-resolution cut proxies for the draft and relink the originals for the master. Check still-photo flags and low motion before export. For a 30 fps TripEdit opening use `COMP=TripEdit FRAMES=0-299` at scale `0.5`.
3. **Every title before the master.** Check the settled letters, both color hits and the final two white frames. Look for hidden letters, the flash hitting a person instead of the landmark, and edges that wobble or drift. Render an individual title window in the original composition using its inclusive frame range. Use the exact same layers and title positions as the main cut. Keep the base sky mask and subject flash independent when modifying the matte generator. A title position needs neither mask rebuilt. A changed flash silhouette needs only the last two hero masks rebuilt.

## Export and revise with cached ranges

The exporter below renders on the local machine, so it runs only when neither Lambda nor the free ROG (`rog.md` in `video-edit-lambda`) can render and he said yes. On Lambda, render the phone draft and the master whole. Review a changed title window first with `FRAMES`, then render the whole file again: a short edit costs cents there and takes minutes. Never re-encode the whole master on a shared host to splice one range in: that is what ran it out of memory.

The packaged [TripEdit exporter](render_trip.py) supports the 30 fps hard-cut `TripEdit` kit with its existing `public/edl.json` and Remotion install. It uses Python 3.10+, the project's local Remotion CLI, FFmpeg and ffprobe on Linux. It expects shot-local effects, grain and fades in absolute timeline coordinates, and audio from the music bed and the shot effects. If the composition adds effects or audio that span shots in new ways, review the range and audio cache dependencies before reusing the exporter.

Run from the trip root after preparing the EDL and assets. Set `SKILL_DIR` to this skill's folder (`~/.agents/skills/video-edit-shorts`).

```bash
python3 "$SKILL_DIR/render_trip.py" edit edit/out/trip-draft-phone.mp4 \
  --scale=0.5 --crf=23
python3 "$SKILL_DIR/render_trip.py" edit edit/out/trip-master.mp4
```

- Use `--dry-run` for the number of ranges and frames that would render. For a full export on a shared host, use a named durable job with a memory limit. Start at concurrency 2, benchmark 1 versus 2 on the same short range, and give previews priority over simultaneous batch renders. Keep the project inputs stable during a job.
- The exporter splits at the edges of title shots, groups the cuts between them, and preserves global frame positions and shot indices. It keys each video range on its inputs and their content, shared assets, composition code, and export settings. A changed matte invalidates a range even when its path stays the same. It renders the audio mix separately over the whole timeline and reuses it across scales and visual-only revisions. Timing and sound-effect changes invalidate the audio.
- Rendered ranges live in `edit/out/.trip-render-cache/`. A completed validated range survives a failed or interrupted job. Re-run the same command to resume. The next run clears stopped work and regenerates cache files that fail validation. The exporter validates compatible H.264 streams, a keyframe at every range start, continuous video timestamps and audio duration. It joins by stream copy and publishes atomically. Keep the cache while the edit is under review. A cold segmented export has per-range startup work. For a one-off delivery, a single Remotion export can be quicker once the preview and title checks pass.
- In new build code, round each beat-grid endpoint once. Use `end_frame - start_frame` for the pre-cut clip, EDL duration and masks, with white-flash files at the last two frame indices. For an older clip whose matte length differs by one frame, keep the existing `fgn` mapping until that clip is rebuilt. The exporter checks for the matte files the composition expects before opening Chrome.

## Verify the speedup

Time the first watchable A/B, media preparation, cold export, a warm edit, and an unchanged retry separately. Compare the same resolution and encoding settings and record other jobs on the host. Aim for a phone A/B within four minutes once the assets exist, and spend the finish budget on the approved cut. A title-only update should render just the affected range and reuse the audio. After the merge, check frame count, timestamps, audio, and at least one settled frame inside each changed shot. Inspect the seams on both sides of each replacement.

For delivery, check beat alignment and loudness. Send the approved phone file as soon as it passes. Log the plan revision, completed ranges and delivery path before working on any skill release.

