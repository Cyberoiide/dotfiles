# Clay styles for shorts

A visual version belongs to an episode. Keep it through recuts, re-voices, new exports and skill updates. A filename like `episode-v2.mp4` says nothing about the look.

| Ask for | Save as | What to keep |
|---|---|---|
| “Old clay animation style”, “original”, “classic”, “V1” | V1 Classic | Original round clay people, simple eyes, broad shapes and the original toy sets. |
| “D”, “deadpan”, “V2”, “new clay style” | V2 Deadpan | Small half-lidded eyes, a crooked mouth and simple hair. Put detail into warm window light, cool shadows, cloth and miniature props. Let a glance lead the turn. |

Keep the large-eyed experimental face as a lighting study only. For a fresh episode without a style request, keep the series look (V1 for classic confessions). When the user asks for the new style, resolve that to the newest selected look and save its number. On a revision read `clay-style.json` first. Leave older unpinned projects intact. To restyle one, create a sibling project and port its shots and edit there.

## Make or switch an episode

Use the Surface checkout of `~/videos/shorts/confessions/_kit` for the project setup and scripts. The released skill supplies the renderers. Run from any directory with Python 3.9 or newer. Choose a fresh slug.

```bash
skill="$HOME/.agents/skills/video-edit-faceless"
episode="$HOME/videos/shorts/confessions/example-cook"
python3 "$skill/clay_style.py" new D "$episode"
cd "$episode" && npm ci
```

For the original use `new V1` in the same command. Write the script, voice and cuts as in [Reddit stories](reddit-stories.md). Put shots in `src/Story.tsx`. Each episode owns both renderers, its style file and its edits. Keep those files with the project.

To change an already versioned episode **only when asked**, run one command. No need to regenerate the cut or voice.

```bash
python3 "$skill/clay_style.py" use "old clay style" "$episode"
# To return to D later
python3 "$skill/clay_style.py" use V2 "$episode"
```

## What switches

The shared shot keys in `scripts/cuts.json` are `clayMedium` and `clayClose`. The timing proof uses 39 and 49 frames at 30 fps. V1 shows the classic cast. V2 stages D chopping an onion, with held poses at 12 per second and faster accents. The dialogue and prop action are specific to that line. For new lines, retime the mouth plates, holds and gestures in the episode's `src/v2/Acting.ts` and adjust the close-up offset and staging in `src/v2/Deadpan.tsx`.

Existing V1 scenes such as the bedroom have no automatic V2 conversion. For a V2 story, build each additional setup with the D puppet, lighting and materials and give its shot key both versions in the episode's `Story.tsx`. Check the whole shot list for accidental mixed styles. Compare the same short range on Lambda, with the same voice, captions and cut. Inspect the first, middle and last pictures of both shots and run both verification checks.

## Add a look

Keep the numbered folders under `assets/clay` and their stable aliases. Add the next selected design alongside them, extend the creator, aliases and shot dispatch, and update the tests. Only the “new” alias moves. V3 is reserved until a third look exists. Reject unavailable numbers. Never overwrite an earlier renderer or silently upgrade an existing episode. Test the new look and a round trip back to each older look before releasing.
