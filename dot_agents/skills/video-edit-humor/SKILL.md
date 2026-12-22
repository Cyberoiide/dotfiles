---
name: video-edit-humor
description: Use for cbosle's humor sketch shorts - a short absurd joke told in a few still shots (doodles, stick figures, stills of his footage), where the comic timing is the joke - a calm setup, a dead pause, then a hard cut out mid-word that loops back to the start. Triggers on "funny", "for humor", "humour", "skit", "sketch", "meme video", "absurd", "rapid cut at the end", "the timing", or a reel like DfhtisHRZLe as reference. Holds the measured timing of the reference, the beat map to write before anything else, the doodle look, the sound, the Remotion recipe and the checklist. Load video-edit-shorts with it for the format, and video-edit-studio and video-edit-lambda as for every edit.
---

# Humor sketch (absurd joke, timing first)

A short absurd joke, 15 to 20 s, told in a few still shots. It is a short: vertical, for Reels, TikTok and Shorts. Load `video-edit-shorts` for the format and the checklist, edit live in Studio (`video-edit-studio`) and render on Lambda, or on the free ROG when it can wait (`video-edit-lambda`), as for every edit. With no footage it is also faceless: take the TTS voice from `video-edit-faceless`, and its sound effects and meme sounds (see Sound).

The timing is the joke. The drawing, the voice and the premise only carry it. Write the beat map (below) before any drawing or code, and check every render against it.

## The reference

cbosle sent this reel on 10 Dec 2026: "The rapid cut in the end and the absurdity is funny", then "I love the timing of it". `https://www.instagram.com/reel/DfhtisHRZLe/` (diemarchive). Local copy and its contact sheet (2 frames a second) on dellpro: `~/Developer/shorts/ref/reel-DfhtisHRZLe*`. It is someone else's work: make his sketches with his own characters and premise, never these.

The premise: a narrator introduces his cousin, whose tic is either a great dance move or a racial slur. The blank cousin stands in silence, says "I gotta say something real quick", and the video stops on everyone panicking, mid-word, before anything happens. It never shows the punchline. The loop back to "yo what's up guys" is the last beat.

## Measured timing

608×1080 at 29.97 fps, 18.1 s, voices only (no music), -14.1 LUFS, 58 words (3.2 words a second). Shots from `scdet` scores of 2 or more, checked by eye on the contact sheet (the line boil scores 1 to 2; the cut at 3.6 s scores 2.1), words from faster-whisper, silences from `silencedetect=n=-40dB:d=0.3`:

| s | Shot | Voice | Beat |
|---|---|---|---|
| 0.0 to 3.6 | wide, all four | "yo what's up guys, this is my cousin Jeremy, he has Tourette's", "hey what's up man", "Jeremy?" | setup, fast and flat |
| 3.6 to 4.7 | the cousin alone | silence 4.35 to 4.70 | first look at the blank one |
| 4.7 to 6.3 | friend, close | "woah, that was sick, bro what was that?" | reaction |
| 6.3 to 7.9 | narrator and cousin | "oh that's just his tic, he either hits" | the rule |
| 7.9 to 8.9 | same, new pose | "a really sick dance move" | option 1 |
| 8.9 to 10.1 | same, new pose | "or says a racial slur" | option 2, said as flatly as option 1 |
| 10.1 to 11.0 | the cousin | none | cut back to him |
| 11.0 to 12.0 | two friends | "ooo" | |
| 12.0 to 13.1 | the cousin | none | |
| 13.1 to 14.2 | two friends | "oh", "shi", "oh my God" | they have understood |
| 14.2 to 16.8 | the cousin, 2.6 s | **silence 14.27 to 15.75 (1.5 s)**, then "I gotta say something real quick" (15.54 to 16.66) | the dead pause, the longest shot |
| 16.8 to 18.1 | wide, all four, 1.3 s | "hey Jeremy", "no no", "no", "hold on", "Jeremy no": one caption per speaker, replaced in place, 5 changes from 16.83 to 17.67 s, the last state up 0.4 s; voices on top of each other | the hard cut out, ends mid-word ("hold on!" at 17.46) |

The rules this gives, for any sketch:

1. **Setup fast and flat.** The absurd rule is said in the same calm voice as "hey what's up". Nobody reacts to how strange it is.
2. **Name the stakes as a pair:** a harmless option and a terrible one, said the same way. The audience fills in which one comes.
3. **Cut back and forth about every 1 s** between the threat and the reactions (5 cuts in 4 s, from 10.1 to 14.2 s), with shorter and shorter lines ("ooo", "oh", "shi").
4. **One dead pause on the threat: 1.5 s of silence,** the longest silence of the video, in the longest shot after the opening wide (2.6 s; the opening is 3.6 s). Nothing moves except the line boil. Do not fill it with a sound effect, room tone or music.
5. **The trigger line, then cut out after 1.3 s** of panic: a caption change about every 0.2 s, overlapping voices, and the video stops on the last frame, mid-word. No black frame, no fade, no title, no punchline shown. The "rapid cut" he liked is this: one wide shot whose captions swap every 0.2 s, then the hard stop. Panic cut into 0.2 s reaction shots is not in the reference: offer it as B of an A/B, never by default.
6. **The loop is the last beat.** The last frame cuts straight to the first line ("yo what's up guys"). Keep the first frame and the first word at frame 0.

These rules are the timing, not a script. Keep the reference's sentences out of his sketch ("this is my cousin", "he either", "I gotta say something real quick"): a new premise, new words, the same beats.

## The look (doodle version)

- Black wobbly lines on white, no colour, no fill. Hand-drawn characters with small heads on long bodies, a big round-headed one, a cat-like one: draw his own.
- **Line boil:** every drawing is redrawn every 3 frames (10 times a second), so a still shot still lives. In the reel it is the only motion: poses switch, nothing tweens.
- **A pose switch, not animation:** each new line of dialogue gets a new pose (a hand on the shoulder, arms out, a hand on the mouth).
- **Captions are the speech, placed over the speaker's head,** small bold sans (Arial-like), black, lower case as spoken, 1 or 2 lines. Not burned-in subtitles at the bottom: one bubble-less caption per speaker, on while that line is said.
- Wide shots put the characters small in the middle third; a reaction shot is one or two characters, large.
- A watermark sits at the bottom middle in the reference. Put his handle there only if he asks.

Item 3 of the shorts checklist ("no static holds") is met by the line boil: every shot moves, a few pixels at a time. A still of his footage needs the same: a jitter or redraw every 3 frames, never a frozen frame.

Other looks keep the same timing: stills of his own footage, his friends drawn as stick figures, or the clay characters of `video-edit-faceless`. Ask with an A/B still before changing the look.

## Sound

- **Sound effects and meme sounds on the gags, as on Night Shift.** The reference is voices only, but he wants the humor sketches to have sound too: "humour is also from sound effecst lol i like the one we just had on night shift" (22 Dec 2026). Put a sound on the actions and a known meme clip on a gag beat, placed as on Night Shift (`night-shift.md` of `video-edit-shorts`) but blended as `video-edit-faceless` says (Sound effects and meme sounds), without the bitcrush: the doodle look is not the retro game one. No music. The dead pause stays silent (below).
- **The voices.** Faceless: one Edge TTS voice per character (the narrator on `en-US-AndrewNeural` as in `video-edit-faceless`, Voice; pick the others from the Edge voice list, `edge-tts --list-voices`), each line levelled before the mix (`loudnorm=I=-17:TP=-3`, step 5 of "Sound effects and meme sounds" in that skill).
- The panic lines overlap: each starts about 0.1 s before the one before it ends. Mix them into the one voice track with ffmpeg. Each line's delay in ms is the previous line's delay plus its length, minus 100 (for 0.3 s lines: 0, 200, 400): `ffmpeg -i l1.wav -i l2.wav -i l3.wav -filter_complex "[1]adelay=200:all=1[b];[2]adelay=400:all=1[c];[0][b][c]amix=3:normalize=0,alimiter=limit=0.89" panic.wav` (`normalize=0` keeps each line's level, and the limiter stops the sum from clipping), then mix `panic.wav` into the voice track at the last shot's start the same way, so the sketch keeps one voice file.
- The dead pause is real silence (below -40 dB), not room tone with a whoosh.
- The last word is cut, not faded: the audio ends on the same frame as the picture.

## Make one

1. **Write the joke as a beat map** in the table form above: shot, voice line, seconds. Fit the six rules. Show it to him as text before drawing anything. An absurd, slightly dark premise is the genre, but no real person named, and nothing that punches at a real group: the joke is the build-up and the cut, not the slur.
2. **Voice it** and read the word times (faster-whisper, as in `ref_scan.py` of `video-edit-shorts`). Move the shot edges to the words; keep the pause at 1.5 s and the last shot at about 1.3 s.
3. **Draw the poses:** one PNG or SVG per pose per character, plus 2 more boil variants of each (the same pose redrawn slightly off). No footage, so leave friends' faces out unless he says yes.
4. **First A/B:** one Lambda still of the wide shot in two looks, next to a frame of the reference.
5. **Then the whole sketch** as a 540p phone clip (it is under 20 s), watched once to the end and once looped.

## In Remotion

One literal `<Sequence>` per shot and per caption, so Studio can retime them (`video-edit-studio`). The voice is one `<Audio>` for the whole sketch.

```tsx
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';

// Redraws a pose every 3 frames from its boil variants (pose-0.png, pose-1.png, pose-2.png).
export const Doodle: React.FC<{pose: string; x: number; y: number; h: number}> = ({pose, x, y, h}) => {
  const frame = useCurrentFrame();
  const v = Math.floor(frame / 3) % 3;
  return <Img src={staticFile(`doodles/${pose}-${v}.png`)} style={{position: 'absolute', left: x, top: y, height: h}} />;
};

// The speech over a speaker's head.
export const Line: React.FC<{text: string; x: number; y: number}> = ({text, x, y}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', width: 420, textAlign: 'center',
    fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 700, fontSize: 44, lineHeight: 1.15, color: '#111'}}>
    {text}
  </div>
);

// At 30 fps: the dead pause is one long shot, the panic is the last 39 frames.
<AbsoluteFill style={{backgroundColor: '#fff'}}>
  <Sequence name="cousin pause" from={426} durationInFrames={78}>
    <Doodle pose="cousin-stand" x={290} y={420} h={1100} />
  </Sequence>
  <Sequence name="cousin say something" from={466} durationInFrames={38}>
    <Line text="I gotta say something real quick" x={540} y={300} />
  </Sequence>
  <Sequence name="panic wide" from={504} durationInFrames={39}>{/* the last frame of the video */}</Sequence>
</AbsoluteFill>
```

The composition ends on the last panic frame: set `durationInFrames` to the end of the last `<Sequence>`, with nothing after it.

## Before you send one

Run the shorts checklist (`video-edit-shorts`, "Before you send a short"), plus:

1. The beat map still holds: the pause is the longest silence (1.2 to 1.8 s), in the longest shot after the opening, and the last shot is 1 to 1.6 s.
2. `silencedetect=n=-40dB:d=0.3` finds the pause and no other silence over 0.5 s.
3. The last frame is the panic, not black, and the audio stops on it mid-word. Played looped, the last frame goes straight to the first word.
4. The punchline is never shown or said.
5. The boil runs on every shot (no frozen span: `artifacts.py` of `video-edit-faceless` flags them), and no pose tweens.
6. Original characters and premise, no frame traced from the reference.
7. Each action and gag beat has its sound, and the dead pause has none.
