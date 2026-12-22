# On-camera selfie series

A personal series he films on his phone, talking to the camera in his room, such as the Bahasa challenge. Most of it was learned on Bahasa Day 0, versions 1 to 6, on 20 Dec 2026; the parts marked "Bahasa challenge" came from a reference reel he sent on 22 Dec 2026 and hold for that series only. The faceless pace does not carry over: this is his own face and voice, so the edit follows the creator he names as the model and keeps his speech natural.

## Look

- **Subtitles at about 69% of the height, on his chest.** His face fills the middle of the frame; at 59% the subtitles covered his mouth.
- **Big coloured words stay rare, as in the model creator's videos** (omgadrian for the Bahasa challenge): only the hook and the section numbers, small subtitles for the rest. He did not like the yellow text on v1: "It should be like omgadrian".
- **Dynamic, but subtle, so everything blends.** He asked for "a little bit more dynamics with like more effects": punch-ins, text behind his head, a photo burst, instead of big coloured words. Then on v2 he asked to "even everything" so it "blends together": one photo burst, not two, and the sound evened out too (Sound, steps 3 and 4).
- **Text behind his head:** cut him out with mediapipe selfie segmentation on CPU (`uv run --python 3.11 --with "mediapipe<0.10.22"`, works on dellpro). Remotion's own video matting needs a GPU.
- **Bahasa challenge: small icons pop in next to his face, on their word.** A key on "unlock", a computer on "beginner", an app's logo on its name, as in the ericalately reel `Dg0HkKENNWe` he sent on 22 Dec 2026: "this is nice too, lets see if we can add that for clay and bahasa one", then "dont touch aviation or clay then, just for bahasa". They add motion far more often than a cutaway and he never leaves the frame. Keep them clear of his face and of the subtitles.
- **Cut away from his face now and then to a short animation.** He asked for "a few animation on the screen ... I love my face and everything but sometimes you could add switch up", such as a map, or a calendar for a 30-day challenge showing the first day, made in Remotion, in 3D if it suits. Put one on a line that names a place, a count or a thing, keep his voice running under it, and keep it in the video's own look (the title card's).

## Script: Bahasa challenge

From the same ericalately reel, for the Bahasa challenge only ("dont touch aviation or clay then, just for bahasa"):

1. **Hook, 0 to 5 s: a promise** the video keeps ("I can tell a beginner instantly... because of one thing").
2. **A short intro:** his name, then the series name.
3. **The beats,** short, one idea each.
4. **End on a call to action that asks for a comment** ("comment X and I'll send it"), as on-screen text, not spoken ("1 text").

## Pace: his own breaths

Match the pace of the creator he names, not the faceless pace. Cutting every pause made v1 feel rushed ("The pace is a little bit too fast").

- **Keep the breath after each sentence:** about 0.55 s after a sentence, about 0.75 s at a change of topic, 0.15 s inside a sentence.
- **Take each breath and topic beat from his own pause.** Check the waveform after the word, not Whisper's word end, and let the shot run on into the silence that follows it. On cut 5 the cut from "a bit of Indonesian" to "We met a few months back" was "way too fast"; cut 6 then added a silent beat lifted from elsewhere in the take as a jump cut, and he did not "like the fake pause", though the take held 2 s of real silence after that word.
- **Only when no silence follows the word at all,** add a beat of his face from a quiet pause in the same take, and keep it short.

## Sound: a clean voice, silent cuts

He records in his room, so clean his voice first, then level it, and make every cut silent. He asked for "a gate ... because I'm recording in my room and there's a lot of reverb", to sound "really professional as if I had a mic".

1. **Clean:** remove the room's reverb and noise first. DeepFilterNet on CPU took the pauses from -32.6 to -50.8 dB with his speech unchanged.
2. **Mic chain:** a gate, EQ and compression.
3. **Level, only after the cleanup,** since levelling lifts the room noise in the pauses too. Run this chain once on the source file: `highpass=f=80,dynaudnorm=f=200:g=11:p=0.7:m=6,acompressor=threshold=-22dB:ratio=2.5`. It goes in the source because Remotion's `volume` stops at 1 and cannot lift a quiet take. His level swung 14 dB between shots on v2; it must be the same loudness from shot to shot, so everything "blends together".
4. **Sound effects 14 to 20 dB under his voice, never above it.** On v2 the shutter clicks peaked about 13 dB above his speech: "the camera sound is like really, really strong compared to my voice". Use clean sound effects: the Night Shift sound bank is 8-bit processed and only fits that retro look.
5. **Bahasa challenge: a sound on every transition, text and pop-in, plus meme sounds.** A whoosh on each transition or layout change (not on the small jump cuts between his sentences), a click or pop when text or an icon appears, a hit on the key line, and meme sounds on the funny beats, as real clips fetched as `video-edit-faceless` says (Sound effects and meme sounds). Each sound starts a few frames before the picture changes, so the ear leads. The ericalately reel says it itself, "you hear before you see"; he asked for it ("yes and that for all reels right ... i love meme sounds too") and then said to leave aviation and clay as they are. Step 4 still holds: every one of them sits 14 to 20 dB under his voice.
6. **Every cut of his voice is silent.** Fade his voice over 2 to 3 frames at both ends, and cut on the quietest frame of the waveform, not on Whisper's word times, which are off by about 0.1 s. Cut 3 made "this little click sonnet [sound] every time you cut it, which is really not good", and some cuts clipped words. Keep about 0.2 s of room before a shot's first word, and 0.28 s after its last word when the sentence goes on.
