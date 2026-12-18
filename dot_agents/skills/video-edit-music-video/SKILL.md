---
name: video-edit-music-video
description: Use for cbosle's music video shorts - his footage cut to a song, made to look like old camcorder or VHS tape, with the song's lyrics on top in tall coloured letters that flash a new colour every frame. Triggers on "music video", "clip", "lyrics on top", "lyric video", "VHS", "camcorder", "old camera look", "retro", or a reel like DgtoCHPt3vu as reference. Holds the measured look of the reference reel, how to time the lyrics, the Remotion recipe, and the checklist. Load video-edit-shorts with it for the format, and video-edit-studio and video-edit-lambda as for every edit.
---

# Music video (VHS look, lyrics on top)

His footage, cut to one song, made to look like an old camcorder tape, with the lyrics on top. It is a short: vertical, for Reels, TikTok and Shorts. Load `video-edit-shorts` too for the format, his review order and the checklist, and edit live in Studio (`video-edit-studio`) and render on Lambda, or on the free ROG when it can wait (`video-edit-lambda`), as for every edit.

It differs from the fast edit in `video-edit-shorts` (`fast-edit.md`): the lyrics carry the rhythm, not the cuts. Shots are long and loose, the picture is soft and worn, and there are no city titles, HUD or punch-ins.

## The reference

cbosle sent this reel on 10 Dec 2026: "I love the old camera quality, kinda VHS, plus the lyrics like that on top." `https://www.instagram.com/reel/DgtoCHPt3vu/`. Local copy and its contact sheet (one frame a second) on dellpro: `~/Developer/shorts/ref/reel-DgtoCHPt3vu*`.

The numbers below were measured on it: cuts and words with `ref_scan.py` (in `video-edit-shorts`), the lyric text with [`lyric_scan.py`](lyric_scan.py). Measure the next reference the same way, and compare every A/B still with a frame of the reference.

## Frame

- The reel is 720×1280. The picture is a **near-square box (720×714) on black**, centred, from y 284 to 998. On our 1080×1920 canvas: **1080×1071, top at y 426**. The black bars are part of the look, and they keep the picture clear of the app overlay.
- Phone footage is 16:9 or 9:16: crop it to the box (the `objectFit="cover"` prop of `<Video>`) and pick the crop per shot so the subject stays in.

## The picture: camcorder, not a filter

- **Soft:** it looks like standard definition upscaled. No sharp edge anywhere, text included.
- **Crushed blacks and clipped whites:** 2 % of the pixels are at luma 1 of 255, and 2 % at 250 or more. Skies burn out to white or pale cyan.
- **Strong colour:** median saturation 0.37, cyan skies, green sea, warm skin. Not faded or sepia (the vlog's `retro` item is the faded look, not this one).
- **A slight colour fringe** on edges, mostly a pale halo on the left of bright shapes.
- Not in the reel: scanlines, a date stamp, tracking bars, a 4:3 frame. Offer scanlines and a camcorder date stamp as option B of the first A/B (the vlog's `stamp`, VT323, see `video-edit-vlog` `style.md`), and let him pick.
- Handheld footage: in a car (close on a face, hair in the wind, hands over the face; wide from the back seat; the road through the window), the beach, waves on rocks, sea foam. Few places, each one comes back.

## Shots and pace

- **15 shots in 33.8 s, 2.25 s on average,** from 0.27 s to 6.8 s (the last shot). Slower than the fast edit and the story shorts.
- **Cut on a phrase boundary:** 8 of the 14 cuts land within 5 frames of a lyric coming on or going off (8.93 s on "I'VE BEEN TRYNA", 10.10 s as "ROOT OUT" goes). Most of the others fall in instrumental gaps. A phrase can run on across a cut (19.07 to 20.73 s, cut at 20.27 s).
- One very short shot (0.27 s, sea foam) lands on "zoom out".
- 59 words in 33.8 s (1.7 words/s). The song is the only sound, at -14.1 LUFS.

## The lyrics

- **Only while they are sung.** 19 runs of text in 33.8 s, each 0.15 to 1.7 s, and the screen has no text between phrases (instrumental gaps, breaths of 0.3 s or more).
- **Chunks of 1 to 4 words,** in capitals: "IN MY HEAD", "RENT FREE", "IT'S TIME TO", "IT'S TOO LOUD". A fast list goes one word at a time ("WHEN", "WHY", "WHO", "HOW", 0.15 s each).
- **A 2-word chunk is stacked,** one word a line: "MOVE / OUT", "ROOT / OUT", "ZOOM / OUT".
- **A new colour every frame** (309 changes in 328 text frames), never the same twice in a row, in a fixed order: orange-red `#ea4f0e`, red `#a90508`, magenta `#bf24bf`, blue `#2c29c5`, lime `#abf00e`, then a pale cyan-white (about `#d8f4ff`, too pale for the scan to measure).
- **Tall, very condensed, heavy capitals,** wide letter spacing, no outline and no shadow. Each letter with its space is about 0.28 times the cap height wide. Cap height about 240 px on our canvas for a short chunk; a long chunk shrinks so its line stays within 90 % of the width ("THINK IT'S TIME TO": about 190 px).
- **Centred,** the middle of the text at about y 970 of 1920, over the picture, with the same softness and fringe as the footage.
- **Swear words starred:** "TYPE OF S***".
- Use the real lyrics, not what Whisper hears: it heard "ran free" for "rent free" and "too like anything" for "too locked in".

## Make one

1. **Get the song.** Follow step 2 of `fast-edit.md` in `video-edit-shorts` (identify it with `shazamio`, a Deezer preview, or ask him for the file). A commercial song is not licensed for upload: tell him to post with the app's own sound for that track, as for the fast edit.
2. **Get the lyrics with their timing.** LRCLIB gives line times for free, without a key: `curl -sG --data-urlencode 'artist_name=<artist>' --data-urlencode 'track_name=<track>' https://lrclib.net/api/get | jq -r .syncedLyrics`. Not there: ask him for the lyrics.
3. **Time every word.** Split the vocals with demucs (the command is in the header of `ref_scan.py`), run faster-whisper with word timestamps on `vocals.wav`, and take only the times from it: keep the LRCLIB words. Then cut each line into chunks of 1 to 4 words, on at the first word's start and off at the last word's end.
4. **Choose the shots** from his footage (`video-edit-footage`): few places, long handheld takes, faces and hair in the wind, water, the road through a window. Leave out friends' faces unless he says yes. Every cut on a phrase boundary or in a gap.
5. **First A/B,** two Lambda stills of the same shot and lyric: A as the reference (no scanlines), B with scanlines and a date stamp, both next to a reference frame. Add a font choice if he has not picked one: Anton or League Gothic (both free on Google Fonts), squeezed to the reference's width.
6. **Then the opening through the first chorus** as a 540p phone clip, then the whole song. Order and caching: `incremental.md` in `video-edit-shorts`.

## In Remotion

Each shot and each lyric chunk is its own `<Sequence>` with a literal name, so Studio can retime it (`video-edit-studio`). Write the lyric nodes once from step 3; from then on the file is the edit. The values marked "tune" are starting points, not measured, and the type-size formula is only close (it gives 231 px for "I'VE BEEN TRYNA", the reel about 210): set them against a reference frame on the first still.

```tsx
import {blur} from '@remotion/effects/blur';
import {chromaticAberration} from '@remotion/effects/chromatic-aberration';
import {colorCorrection} from '@remotion/effects/color-correction';
import {noise} from '@remotion/effects/noise';
import {Video} from '@remotion/media';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';

// Measured on reel DgtoCHPt3vu: picture box, lyric palette, text centre.
const BOX = {top: 426, height: 1071};
const PALETTE = ['#ea4f0e', '#a90508', '#bf24bf', '#2c29c5', '#abf00e', '#d8f4ff']; // the reel's order

export const VhsShot: React.FC<{src: string; trimBefore?: number}> = ({src, trimBefore}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top: BOX.top, width: 1080, height: BOX.height, overflow: 'hidden'}}>
      <Video
        src={staticFile(src)}
        trimBefore={trimBefore}
        muted
        objectFit="cover" // a prop: objectFit in style is ignored
        style={{width: '100%', height: '100%'}}
        effects={[
          colorCorrection({contrast: 1.3, saturation: 1.5, blacks: -0.4, whites: 0.3}), // tune
          blur({radius: 2}), // tune: soft like SD upscaled
          chromaticAberration({amount: 4}), // tune
          noise({amount: 0.06, seed: frame}),
        ]}
      />
    </div>
  );
};

// One lyric chunk. Two words stack, one a line.
export const Lyric: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const words = text.split(' ');
  const lines = words.length === 2 ? words : [text];
  const longest = Math.max(...lines.map((l) => l.length));
  const cap = Math.min(240, (1080 * 0.9) / (longest * 0.28)); // cap height in px
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingTop: 20}}>
      {lines.map((line) => (
        <div
          key={line}
          style={{
            fontFamily: 'Anton',
            fontSize: cap / 0.73, // tune: 0.73 = the font's cap height in em
            lineHeight: 0.95,
            letterSpacing: '0.06em',
            transform: 'scaleX(0.62)', // tune: until a letter is as narrow as the reference
            color: PALETTE[frame % PALETTE.length], // a new colour every frame
            filter: 'blur(1.5px)',
            textShadow: '-3px 0 0 rgba(255,255,255,0.5)',
            whiteSpace: 'nowrap',
          }}
        >
          {line}
        </div>
      ))}
    </AbsoluteFill>
  );
};
```

Use it on a black `AbsoluteFill`: the shots first, then the lyrics, then the song as one `<Audio>`.

```tsx
<Sequence name="car close" from={0} durationInFrames={72}><VhsShot src="clips/car-close.mp4" /></Sequence>
<Sequence name="IN MY HEAD" from={10} durationInFrames={20}><Lyric text="IN MY HEAD" /></Sequence>
```

- The effects need WebGL. Studio previews them with the browser's own WebGL. Lambda uses `swangle` by default, which supports WebGL, but these effects have not been rendered on his Lambda yet: make the first still the test, and check that the frame is not black or unfiltered.
- `effects` work on `<Video>` from `@remotion/media` (`npx remotion add @remotion/effects @remotion/media`), not on `<OffthreadVideo>`.
- Load the font with `@remotion/fonts` (`local-fonts.md` in `remotion-markup`), with the file in `public/fonts/`.
- The lyrics stay CSS (blur and a text shadow), not `effects`: `effects` need `<HtmlInCanvas>` on plain HTML, which has not been tried on Lambda.

## Before you send one

Run the shorts checklist (`video-edit-shorts`, "Before you send a short"), plus:

1. Every lyric chunk comes on within 2 frames of its first word, and the screen is empty between sung phrases.
2. The words are the real lyrics, swear words starred, nothing Whisper misheard.
3. A still next to a reference frame: as soft, as saturated, blacks as deep, letters as narrow.
4. The colour changes every frame, and no frame repeats the previous colour.
5. The song's licence: told him if it is a commercial track.
