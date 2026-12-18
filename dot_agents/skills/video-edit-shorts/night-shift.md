# Night Shift · Psychonauts-inspired shorts

Use for the retro 3D comedy series, including “Plaitronaut”, Double Toast, and stories with Neil, Ed, June or Pep. Keep the existing Night Shift finish when the request is about casting or a simpler face. A sample breakdown with a game influence still follows the sample breakdown workflow.

Open **Night Shift · Psychonauts-inspired shorts production guide** in AFFiNE Personal (document `E1PQUTWYog`) for the frame strips and asset pack. The editable source on the Surface is `~/videos/shorts/toy-kit-studio`. Use `video-edit-studio`, `video-edit-lambda` and the sound and verification sections of `video-edit-faceless`.

For a cast handoff, GLB animation, sets, props or audio, start with the [Night Shift asset map](night-shift-assets.md). It distinguishes the rigged cast from static exports and the original Studio components.

## What he asked of the series

- **Game look, not clay:** rounded shapes, painted shadows, a low render resolution with visible pixels, warm light. When he asked for a simpler, funnier lead, the new faces drifted to clay and he pulled them back: "we don't want to be clay animation... we still want to keep the Psychonauts style".
- **Game art is a reference, never an asset.** Study screenshots and wikis for props and mood, then make your own props, labels and characters: he rejected a game character's face on the milk carton ("we don't want to have copyright claims").
- **Change the place from one episode to the next.** He liked the look but not seeing it in the same spot every time: "right now it's the same buildings, you know, it's the same like city, it's the same environment". Pick or build a location that fits the episode instead of opening on the same street. A new place still has to fit what the lead does: House Call is a man bringing houses door to door, and the remake on a harbour pier lost that ("he's talking about bringing houses and stuff so why is he on the port"). He should move through a city, a different street and house for each delivery, in every shot.
- **Every prop has a reason in the story.** Do not add one because the reference has it: the medal and the crown went ("every asset should have a meaning").
- **Keep every character you design as a reusable asset.** He liked Pep, the green alien, and asked to keep him while trying other leads: his rig, faces and approved performance are in `assets/cast/Pep/`. From the six-lead casting he picked A (Neil) and E (Ed) as the two recurring leads and asked to keep all six, "maybe they can be some protagonist or other people": save each one as its own rig, apart from the scene it was cast in. Characters from earlier episodes belong to the cast too: when the cast pack listed only the six from the casting, he asked for June (the woman with the high bun who catches Pep cooking) and Pep back ("i also liked the women on the og ones", "and the alien too"). The casting is in `assets/cast/NightShift/`.

## Start with the closest performance

- **Two-person sketch** — Open `DoubleToast` in Studio and read `src/everyman/DoubleToast.tsx`. Neil (A, red stripes) and Ed (E, glasses) are the usual leads. In this example the first impact at frame 56 sets up Neil's close-up at 64–85. His smirk lasts from 66 to 89. The second at 110 earns the shared look. Reuse the timing idea when it fits. The toaster stays in this story.
- **Narrated story** — Compare `NightStory` with `NightStoryClean`. The latter removes captions for checking the acting. June and Pep are recurring characters. Import them by name from `src/breakfast/Cast.tsx`. June wears her checked apron by default and her work blouse with `uniform`. Keep Pep's mint face and red spikes. Use `src/breakfast/Stage.tsx` for camera and acting, `Edit.tsx` in that folder for shot lengths and captions.
- **Casting** — Read `assets/cast/NightShift/cast.json` and its README. Use `Human` from `src/everyman/Human.tsx` for the six human audition rigs with free hands. Len, Kit, Walt, Toby, Rye and Moss are available for supporting or guest parts. Check `HumanLineup` and `NightSmooth` by name because the audition letters overlap. Save a new actor separately from the routine, with a portrait and reusable controls.

## Match the approved picture

1. Start from the chosen scene's camera, lights and grade. The vertical master is 1080 × 1920 at 30 fps. The 3D layer uses `res={1 / 6}` (180 × 320), pixelated enlargement and a 48° vertical field of view. Leave captions at master resolution.
2. Keep the smooth geometry and the rough painted surfaces together. `src/nightshift/Mesh.tsx` supplies SmoothCast, the profiles and stable grain. `Portrait.tsx` and `src/everyman/Heads.tsx` paint small eyes, lids, brows and mouth shapes. For a blocky face, check SmoothCast before changing pixel size. For an uncanny stare, check pupil placement and lower the lids.
3. The normal scene uses `saturate(.86) contrast(1.04) brightness(.86)`, amber key #ffdc8c, mint rim #70fada and dark teal fog #061b1c. Leave the desaturated and sepia variants to their story beats. Check a face against the same approved angle before adjusting the grade.
4. Stage one clear action. Show the hand meeting the prop, let the eyes lead the turn, then land on the listener's reaction. For speech, retime mouth plates to the recording. Keep the camera and prop motion continuous where the faces hold for two frames.

## Sound and checks

- Use `../sound-library/README.md` and `python3 ../sound-library/retro.py <clip>` from the project root. The cached 48 kHz mono effect uses 8-bit processing mixed at 71% with a three-sample hold. Keep speech clean. Time the audible transient to contact, even if the file starts earlier. No chopping under a fork lift.
- **An episode that remakes a trend keeps the trend's own music under it,** unlike other faceless shorts, which leave the music to the app: the joke lives in that track. On Automatic Doors (an "In This Town" remake) he asked for "the actual In This Town music in the background too". Find the track by matching its waveform against the reference TikTok, loop it where the TikTok loops, duck it under the dialogue, and keep the drop before the punchline. Tell him once that the track is someone else's audio and the rights are unverified.
- For a new take, inspect a few poses before the full render. Check the first, middle and last frame of each shot, plus one frame either side of contact. Check at phone size with sound off, then with the mix.
- On a fresh render use `bash scripts/check-cast.sh out/duo/double-toast.mp4 DoubleToast` or `bash scripts/check-breakfast.sh out/breakfast/night-shift.mp4` for those compositions. These normalize in place. For new scenes point the checks to their actual cut list. Check the last timestamp as well as the frame count. A clean flash report once missed a repeated final timestamp.
- For the original ten-character source archive only, run `python3 scripts/pack-night-shift.py` after updating the roster, portraits and source allowlist. Check the extracted archive builds and includes the right audio before handing it over.
