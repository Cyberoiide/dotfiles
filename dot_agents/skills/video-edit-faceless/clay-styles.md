# Clay styles for shorts

A visual version belongs to an episode. Keep it through recuts, re-voices, new exports and skill updates. A filename like `episode-v2.mp4` says nothing about the look.

A new episode starts in **V3 Wings** ([clay-v3.md](clay-v3.md)), the look, edit and sound cbosle approved on 22 Dec 2026.

| Ask for | Save as | What to keep |
|---|---|---|
| “Old clay animation style”, “original”, “classic”, “V1” | V1 Classic | Original round clay people, simple eyes, broad shapes and the original toy sets. |
| “D”, “deadpan”, “V2” | V2 Deadpan | Small half-lidded eyes, a crooked mouth and simple hair. Put detail into warm window light, cool shadows, cloth and miniature props. Let a glance lead the turn. |
| Nothing named, “V3”, “wings”, “like the wings reel”, “new clay style” | V3 Wings | The round V1 people with real acting (held props, eating, sneaking), props modelled from real photos, full sets, close framing, one big hit, and a sound on every action. |

Keep the large-eyed experimental face as a lighting study only. For a fresh episode without a style request, use V3 (until 22 Dec 2026 it was V1). When the user asks for the new style, resolve that to the newest selected look and save its number. On a revision read `clay-style.json` first. Leave older unpinned projects intact. To restyle one, create a sibling project and port its shots and edit there.

## Make or switch an episode

Use the Surface checkout of `~/videos/shorts/confessions/_kit` for the project setup and scripts. The released skill supplies the renderers. Run from any directory with Python 3.9 or newer. Choose a fresh slug.

```bash
skill="$HOME/.agents/skills/video-edit-faceless"
episode="$HOME/videos/shorts/semioriginalreels/example-cook"
python3 "$skill/clay_style.py" new V3 "$episode"   # or V1, or D
cd "$episode" && npm ci
```

The rest of V3 is in [clay-v3.md](clay-v3.md). For V1 and V2: Write the script, voice and cuts as in [Reddit stories](reddit-stories.md). Put shots in `src/Story.tsx`. Each V1 or V2 episode owns both of those renderers, its style file and its edits; a V3 episode holds V3 only, with its own cast, props, sets and scripts. Keep those files with the project.

To change a V1 or V2 episode to the other **only when asked**, run one command. No need to regenerate the cut or voice.

```bash
python3 "$skill/clay_style.py" use "old clay style" "$episode"
# To return to D later
python3 "$skill/clay_style.py" use V2 "$episode"
```

To move an episode into or out of V3, create a sibling project and port its shots: there is no switch.

## What switches between V1 and V2

The shared shot keys in `scripts/cuts.json` are `clayMedium` and `clayClose`. The timing proof uses 39 and 49 frames at 30 fps. V1 shows the classic cast. V2 stages D chopping an onion, with held poses at 12 per second and faster accents. The dialogue and prop action are specific to that line. For new lines, retime the mouth plates, holds and gestures in the episode's `src/v2/Acting.ts` and adjust the close-up offset and staging in `src/v2/Deadpan.tsx`.

Existing V1 scenes such as the bedroom have no automatic V2 conversion. For a V2 story, build each additional setup with the D puppet, lighting and materials and give its shot key both versions in the episode's `Story.tsx`. Check the whole shot list for accidental mixed styles. Compare the same short range on Lambda, with the same voice, captions and cut. Inspect the first, middle and last pictures of both shots and run both verification checks.

## Add a look

Keep the numbered folders under `assets/clay` and their stable aliases. Add the next selected design alongside them, extend the creator, aliases and shot dispatch, and update the tests. Only the “new” alias moves (it moved from V2 to V3 on 22 Dec 2026). V4 is reserved until a fourth look exists. Reject unavailable numbers. Never overwrite an earlier renderer or silently upgrade an existing episode. Test the new look, and that each older look still builds, before releasing.
