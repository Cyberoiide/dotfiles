# Night Shift · Psychonauts-inspired shorts

Use for the retro 3D comedy series, including “Plaitronaut”, Double Toast, and stories with Neil, Ed, June or Pep. Keep the existing Night Shift finish when the request is about casting or a simpler face. A sample breakdown with a game influence still follows the sample breakdown workflow.

Open **Night Shift · Psychonauts-inspired shorts production guide** in AFFiNE Personal (document `E1PQUTWYog`) for the frame strips and asset pack. The editable source on the Surface is `~/videos/shorts/toy-kit-studio`. Use `video-edit-studio`, `video-edit-lambda` and the sound and verification sections of `video-edit-faceless`.

## Start with the closest performance

- **Two-person sketch** — Open `DoubleToast` in Studio and read `src/everyman/DoubleToast.tsx`. Neil (A, red stripes) and Ed (E, glasses) are the usual leads. In this example the first impact at frame 56 sets up Neil's close-up at 64–85. His smirk lasts from 66 to 89. The second at 110 earns the shared look. Reuse the timing idea when it fits. The toaster stays in this story.
- **Narrated story** — Compare `NightStory` with `NightStoryClean`. The latter removes captions for checking the acting. June and Pep are recurring characters. Import them by name from `src/breakfast/Cast.tsx`. June wears her checked apron by default and her work blouse with `uniform`. Keep Pep's mint face and red spikes. Use `src/breakfast/Stage.tsx` for camera and acting, `Edit.tsx` in that folder for shot lengths and captions.
- **Casting** — Read `assets/cast/NightShift/cast.json` and its README. Use `Human` from `src/everyman/Human.tsx` for the six human audition rigs with free hands. Len, Kit, Walt, Toby, Rye and Moss are available for supporting or guest parts. Check `HumanLineup` and `NightSmooth` by name because the audition letters overlap. Save a new actor separately from the routine, with a portrait and reusable controls.

## Match the approved picture

1. Start from the chosen scene's camera, lights and grade. The vertical master is 1080 × 1920 at 30 fps. The 3D layer uses `res={1 / 6}` (180 × 320), pixelated enlargement and a 48° vertical field of view. Leave captions at master resolution.
2. Keep the smooth geometry and the rough painted surfaces together. `src/nightshift/Mesh.tsx` supplies SmoothCast, the profiles and stable grain. `Portrait.tsx` and `src/everyman/Heads.tsx` paint small eyes, lids, brows and mouth shapes. For a blocky face, check SmoothCast before changing pixel size. For an uncanny stare, check pupil placement and lower the lids.
3. The normal scene uses `saturate(.86) contrast(1.04) brightness(.86)`, amber key #ffdc8c, mint rim #70fada and dark teal fog #061b1c. Leave the desaturated and sepia variants to their story beats. Check a face against the same approved angle before adjusting the grade.
4. Stage one clear action. Show the hand meeting the prop, let the eyes lead the turn, then land on the listener's reaction. For speech, retime mouth plates to the recording. Keep the camera and prop motion continuous where the faces hold for two frames. Use original props, labels and characters. Game footage is a style reference.

## Sound and checks

- Use `../sound-library/README.md` and `python3 ../sound-library/retro.py <clip>` from the project root. The cached 48 kHz mono effect uses 8-bit processing mixed at 71% with a three-sample hold. Keep speech clean. Time the audible transient to contact, even if the file starts earlier. No chopping under a fork lift.
- For a new take, inspect a few poses before the full render. Check the first, middle and last frame of each shot, plus one frame either side of contact. Check at phone size with sound off, then with the mix.
- On a fresh render use `bash scripts/check-cast.sh out/duo/double-toast.mp4 DoubleToast` or `bash scripts/check-breakfast.sh out/breakfast/night-shift.mp4` for those compositions. These normalize in place. For new scenes point the checks to their actual cut list. Check the last timestamp as well as the frame count. A clean flash report once missed a repeated final timestamp.
- Run `python3 scripts/pack-night-shift.py` after updating the roster, portraits and source allowlist. Check the extracted archive builds and includes the right audio before handing it over.
