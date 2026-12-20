# Night Shift asset map

Start in `~/videos/shorts/toy-kit-studio` on the Surface. **Neil is A**, the sleepy one in red stripes. **Ed is E**, with round glasses and a skinny tie. Use names when searching. The letters came from one audition. See `assets/cast/NightShift/README.md` for the older ten-character lineup.

## Open the editable Remotion kit

For an edit on another machine, extract `out/night-shift-remotion-v1/Night-Shift-Remotion-v1.zip` into an empty folder. Use Node 22.13+ on the 22 line or Node 24+. Run `npm ci`, then `npm run dev`. The project includes the lockfile, composition source, selected media in `public/`, Atlas sounds and props in `assets/atlas/`, and both GLB libraries. In the extracted project the two series folders below are `library/rigs/` and `library/static/`. The standalone GLB ZIPs contain models and guides only. The older cast ZIP predates the export rigs.

The portable kit has a selection of compositions including DoubleToast, NightStoryClean and NightShiftAtlas. In that folder use `python3 sound-library/retro.py <clip>`. The full composition list, production checks and rebuild scripts in the main guide apply to the Surface checkout.

On the Surface, run `python3 scripts/pack-night-shift-remotion.py --base` for the eight original demos. Omit `--base` to include NeilAndEd when its complete `src/rig-duo/` and `public/night-shift/rig-duo/` folders are present. Both commands replace the same ZIP, so keep a copy before switching editions. Check a fresh extraction with `npm ci`, `npx tsc --noEmit` and `npx remotion compositions`. Verify the chosen composition loads all its media. Keep private studies, unrelated kits, credentials and trend music out of the project.

## Pick the source for the shot

| Need | Start here | What is there |
| --- | --- | --- |
| Animate an exported character | `out/night-shift-rigs-v1/series/index.json` | 20 characters plus June in uniform and Neil's shadow. Each GLB has a skeleton, poses, sample clips and embedded materials. |
| Place a set or a still figure | `out/night-shift-glb-v1/series/index.json` | 44 sets and scenic pieces, 20 static characters and the same two variants. The set entries include suggested camera positions and targets. |
| Edit the original performance | `src/everyman/Human.tsx`, `src/breakfast/Cast.tsx`, `src/nightshift/Actor.tsx`, `src/atlas/Guests.tsx`, `src/beau/Beau.tsx` | The six audition leads, June and Pep, Rye and Moss, Brine and Dot, and Beau respectively. These components retain procedural acting controls. |
| Find props, sounds and voices | `assets/atlas/FIND.md`, `assets/atlas/night-shift-atlas.md` | Search the 48 prop models, location beds, stings, dry voice takes and timed effects. The Atlas finder covers its own bank. Use the two indexes above for standalone GLBs. |

Resolve each asset's `file` relative to its own index. Nextcloud backups are **Night Shift - Rigged Characters - v1** and **Night Shift - Standalone GLBs - v1**. Each contains a `series/` folder and a main ZIP. On a fresh machine restore the matching series folder under its output path. Keep the two delivery studies and the chamber in their separate private archives. Keep Night Shift outside the SemiOriginalReels clay and SemiPlaneFacts HyperFrames libraries. Preserve the `night-shift-rig-` and `night-shift-` filenames.

## Animate a GLB in a short

1. Read `out/night-shift-rigs-v1/series/README.md` and the character entry. For the leads load `cast/night-shift-rig-neil.glb` and `cast/night-shift-rig-ed.glb` from that series folder. Stage only the chosen files under a dedicated Night Shift subfolder of the project's `public/` for Remotion. Keep the original +Y up, +Z front scale. Supply the scene lighting, camera and grade from [the production guide](night-shift.md).
2. The optional `performance.mjs` next to the rig index exports `nightShiftRig(gltf.scene)`. Use a separate instance per actor. Drive the named bones from the current frame. The shared lead controls include Root, Hips, Spine, Neck, Head and paired arms, hands and legs. Sample absolute rotations and positions on each frame so seeking and separate render chunks agree.
3. On the 15 speaking rigs, use the mesh ending in `_Expressions`. The 16 painted shapes switch at 0 or 1. Combine one mouth, one eye pose and one brow pose, for example `actor.pose("Mouth_AH", "LookRight", "BrowUp")`. Clear with `actor.pose()`. Sample timed poses with `actor.at(frame / fps, keys)` after any mixer update. Use the recorded line for timing. Talk and Reaction are examples. The seven creatures and sky characters each have their own controls.
4. Check the matching pose JPEG, a blink, an open vowel and a gesture after reloading the GLB. Verify the hands follow the arms and glasses follow the head. For a rebuild, read `scripts/night-shift-glb/README.md` and `scripts/night-shift-rigs/README.md`. The rig exporter checks the v1 source hashes because the bone assignments depend on mesh order. Preserve the working v1 files.

For dialogue, run `python3 src/atlas/find.py --actor Neil` or substitute Ed. The WAV and JSON pairs in `assets/atlas/voices/<name>/` give the reading and timing. For Beau, use his approved take C (Beau-Question) and `src/beau/voice.py`, as `assets/cast/Beau/README.md` says ([night-shift.md](night-shift.md#a-voice-from-a-reference-clip)). For other new lines use the matching direction in `src/atlas/lines.txt` and the recording code in `src/atlas/voice.py`. Find a contact cue with `python3 src/atlas/find.py --scene summit --take 1 --contact 45 swish`. Keep the sound attached to the action.
