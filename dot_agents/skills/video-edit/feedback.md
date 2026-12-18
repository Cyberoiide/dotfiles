# What he said in reviews

Taken from every editing thread up to 29 Nov 2026. One line per remark: what he said, and the rule it turned into. Add new ones at the bottom after each review; if a remark changes a rule, change the rule in the matching skill too (`video-edit-vlog`, `video-edit-shorts`, or `style.md` in `video-edit-vlog`).

## Editing

| When | Trip | What he said | Rule |
|---|---|---|---|
| 13 Nov | Japan | 43 min is fine as long as it is under 1 hour; it is a big vlog over 2 weeks | Do not cut for length alone |
| 14 Nov | Japan | Review from the start, I think one take plays twice | Check for overlapping pieces of the same clip before sending |
| 14 Nov | Albania | I like the rhythm, the little pop-ups, the zoom in and out, the funny side | Sickos kit is the base style |
| 14 Nov | Albania | The pop-ups are too goofy and do not come at the right moment; look at how Sickos does it; show me 1 or 2 screenshot examples | Words actually said, on the word. Show examples before a style change |
| 14 Nov | Albania | I prefer A, "mot fort"; keep the pop sound; use the label B for big numbers or when something needs explaining | `say` for punchlines, `tag` only for numbers and explanations |
| 14 Nov | Albania | The cut came just before my friend showed what he bought; ask yourself whether something was about to happen | Payoff check on every out point |
| 15 Nov | Albania | Some pop-ups are cut outside the frame | Render a still of every overlay |
| 16 Nov | Albania | (sent a reel) add b-roll to hide the rough cuts | Tried as v5 |
| 17 Nov | Albania | These b-rolls are bad: they sit between two shots in the same place. B-roll only makes sense when we move from one place to another | Tried as v6 |
| 17 Nov | Albania | Still not good, I preferred the version with no b-roll at all | No b-roll over talk. v4 is final |
| 27 Nov | Japan | Add my iPhone videos and the shared album too; blurred sides for vertical clips, yes | Check every source (Samsung, iCloud library, shared album) before planning; vertical = blurred sides |
| 28 Nov | Japan | Can I adjust the cuts by hand, on a real timeline? | Shotcut round trip |
| 30 Nov | Asia edit | Can we make cool fast edits too, with color correction and aura (sent 2 TikToks) | Fast edits mode, Fast edits (`fast-edit.md` in the `video-edit-shorts` skill) |
| 30 Nov | Asia edit | Titles more handwritten? Avoid static images | Taiwan photo-burst stills and freeze-frames out; `static_check.py` after every build |
| 30 Nov | Asia edit | Give me some samples first so I can choose before a long render | `TitleSample` before any full render |
| 30 Nov | Asia edit | I like the Saigon font, that it appears behind the buildings, and the building blinking; A is better (over handwritten) | Titles behind the buildings, Archivo Expanded, blink on the beat |
| 1 Dec | Asia edit | TOKYO is not the same size as the others; it should always be the same size and style, hidden is fine. No country under it | One title size for every city; no country line |

## Subtitles

| When | Trip | What he said | Rule |
|---|---|---|---|
| 14 Nov | Japan | How can I edit the subs? | `subs/fixes.tsv`, or he says "mm:ss wrong → right" |
| 14 Nov | Japan | There are capitals in the middle of sentences, it looks wrong | First word of a sentence only |
| 14 Nov | Japan | French in white, and English underneath in yellow, smaller, so English speakers can watch | Two-line subtitles on every vlog |
| 14 to 16 Nov | Japan, Albania | Several misheard lines, names and nicknames corrected one by one | Each goes in `fixes.tsv`; a name goes in `FIXES` so it is right everywhere |
| 14 Nov | Albania | The French subtitles are worse than the English ones on names and context | Reviewers correct the French too (`fr_fixes`) |

## Working together

| When | Trip | What he said | Rule |
|---|---|---|---|
| 13 Nov | Japan | I am going to sleep; make something I can watch in the morning and a list of things I should answer | Watchable version + `QUESTIONS.md`, no waiting |
| 13 Nov | Japan | Use the skills we already have, Remotion and so on | Load the Remotion skills first |
| 13 Nov | Japan | The preview does not work on my phone, I am on the T3 app | Embedded MP4 only |
| 13 to 16 Nov | all | "Is it done yet", "And now", "Up", "Where is v2", "How long does it take to render?" (about 10 times) | Give a finish time and progress unasked; send an early preview |
| 13 Nov | Japan | Review your own work and fix what is not right | Self-review before sending |
| 14 Nov | Albania | Give me pictures of the people and I will tell you their names; make it easy for me to answer | Numbered face sheet, one-line questions |
| 14 Nov | Albania | Careful when you open a Remotion server, the Japan thread is running | One port and one unit prefix per trip |
| 16 Nov | Taiwan | Can I have a small preview render? | Early preview |
| 16 Nov | Taiwan | What about August? | State what was left out and why |
| 27 Nov | Japan | I do not know the clips you skipped; screenshots would be better | Frame strips, not file names |
| 13, 19, 27 Nov | all | Only 60 GB left; why did the disk fill so fast; do not fill my disk to the max | Disk guard; offer to delete old versions |
| 15 Nov | Taiwan | Anything applied by hand on the EC2 must also be in Terraform; copying files and skills by hand is fine | See the `video-edit-footage` skill, Machines |
| 4 Dec | dog short | Everything goes through Studio, so I always see the edit, can take over, and give it back to the AI | Edit in Studio, see the `video-edit-studio` skill |
| 4 Dec | dog short | Rendering should happen where Studio runs, on the Lambdas | Final render on Lambda from the Surface |
| 4 Dec | dog short | I am never going to edit on my phone | Studio is for a computer; the phone is for watching |
| 5 Dec | all | The skill is for editing as a whole, not only vlogs | Renamed `vlog-edit` to `video-edit` |
| 5 Dec | all | Do the edit on the remote Studio on the Surface, so I can see what you are doing | Every edit is made live in the Surface's files, see the `video-edit-studio` skill, Edit live in Studio |
| 5 Dec | all | Every time you render, render through the Lambdas, and tell me the cost if you can | Every render, previews and stills included, goes to Lambda; the script prints and logs each cost and the project total |
| 5 Dec | Vietnam | At the bowling you don't even show the aftermath after she throws | Action clips keep their result (pins, reaction); look at a frame strip after each out point, see `video-edit-vlog`, His taste |
| 5 Dec | Vietnam | Don't cut an interesting video too fast: if there is a flop at the end, show the whole length. Be very careful, it's very important | Same rule: if the action ends with the clip, the shot runs to the end of the clip, past the length caps |
| 5 Dec | Vietnam | What is this random music at the club? Use the video's own sound, it's super loud anyway | Nightclub shots: the track fades out and the club plays at full volume |
| 6 Dec | Vietnam | Make sure everything fits the vlog skill, no scene cut too soon, review everything | Every out point gets a frame strip, not only the good clips: 27 clips were cut before their result, mostly by the b-roll caps |
| 6 Dec | all | As you fix everything and I correct you, update the vlog skill too: a continuous improvement loop | Every correction becomes a rule in the skill and a row here (superseded 17 Dec: the `video-edit-learner` skill writes them) |
| 6 Dec | Vietnam | (found in our own check of v4d) | A range split a long Whisper segment and left "c'était" alone on screen, and a copied `say` landed 20 s before the words: blank the word with an empty `fr_fixes`, re-time the `say` |
| 7 Dec | all | T'as mis quoi dans code-assist ? Surtout pas sur un compte AWS de Heka; nothing should live in code-assist, put it in stratumn-shared-services | The Lambda stack in code-assist was deleted (bucket, function, role, logs); Terraform `renovate/` now targets shared-services-stratumn |
| 7 Dec | all | Anything with Remotion must not be on code-assist, but Bedrock can use an IAM that is already there | Skill states the Bedrock exception; Terraform `renovate/` refuses any account but shared-services |
| 9 Dec | Vietnam | Upload the high quality one on YouTube yourself via Composio, unlisted, timestamps in the description, a cool thumbnail like Ramy | The upload rules are in pipeline.md (Publishing on YouTube): a 1080p master, RAM limits, check the playlist rather than the CLI's answer, the quota, thumbnail set in Studio |
| 9 Dec | Reddit short | Hell no, don't do the survival stories; use the toy pack | Reddit stories use the clay toy kit only (`video-edit-faceless`, Reddit stories) |
| 9 Dec | Reddit short | The rules are pretty lame; tell the story as he would have, "how I skipped work for a year" | First person, the poster's own voice; no list format |
| 9 Dec | confessions | (asked) do you keep the Reddit text as is? | It is a condensed retelling with a hook first and only the post's facts; say so |
| 9 Dec | confessions | They have something on a little belly that you need to remove | The torso bump in `people.tsx` is gone, in every project and `_kit` |
| 9 Dec | confessions | Stop the zooms... keep the zooms, it's normal | Camera moves stay as planned |
| 9 Dec | confessions | Self verify a video, identify visual artifacts, make a verification loop, report to the skill | `artifacts.py` plus the strip review in `video-edit-faceless` (Verify every render), run on every render |
| 9 Dec | blocky town | (sent myinstants and TikTok links) for the FAHHH, the 67 and huss huss | Meme sounds come from the real clip |
| 9 Dec | blocky town | For sound effects like that, always go fetch the real sound effect on the internet | `video-edit-faceless`, Sound effects and meme sounds: myinstants first, yt-dlp plus word timestamps for a video link, never TTS |
| 9 Dec | all shorts | (sent the "kicking kid" reel) very great for storytelling, plans, zooms, captions, story and especially the sound effects; analyze it and improve the shorts skill | `story-reel.md` in `video-edit-shorts`, measured shot by shot, and `ref_scan.py` to measure the next one |
| 9 Dec | all shorts | I love the fast pace and the funny guys, but we use our own design system, the clay system | Take the reel's pace, deadpan characters and sound; keep the clay kit |
| 10 Dec | all shorts | (sent the "roommate" reel) love the sound effects here too, the cuts, the plans, the zoom, the story and text and all | Second reference in `story-reel.md`: sound plays an action in a pause of the voice, one hit per item of a tally, a long quiet stretch before the hits |
| 10 Dec | 01-smelly-coworker | The very fast shot on the feet is super fucking fast; if it's too fast like this, just remove it | No shot under 0.5 s (`story-reel.md`, Shots and pace) |
| 10 Dec | 01-smelly-coworker | It says T-O and not "to" | Capital keyword chunks are said in lowercase (`spoken()` in the confessions `_kit` `voice.py`, `video-edit-faceless` Voice); the captions keep the capitals |
| 10 Dec | 01-smelly-coworker | The deodorant has some kind of airplane sound; the transport sound is like an airplane too | Short action sounds or sounds the picture explains; no long hiss, no drive-by (`video-edit-faceless`, Sound effects and meme sounds) |
| 14 Dec | confessions 11 to 13 | (posts picked by fit, against the score rule) Read the AFFiNE doc carefully first | `video-edit-faceless` `reddit-stories.md`: read the doc first; rank by score, drop poor fits, show the shortlist |
| 14 Dec | confessions 11 to 13 | Too direct, every sentence is "so this, then that"; so scattered, so unnatural, hard to actually watch; it should sound like someone actually telling a story | `story-reel.md`, Story: told in flowing sentences, no fragment strings |
| 14 Dec, 17 Dec, 18 Dec | confessions 11 to 13, 19 v1, 16 v1 | The black and white with the heartbeat lasts too long, over several shots; one to two shots max. 17 Dec: "heartbeat and b&w is too long"; 18 Dec: "avoid too long heartbeat and black and white screens" | `story-reel.md`, Colour: 1 to 2 shots; given three times, now in the shorts checklist; count the shots in `cuts.json` before the render |
| 14 Dec | confessions 11 to 13 | Before you rewrite everything, give me a very low-quality render of the first one to check | `reddit-stories.md`: one rough 540p preview before a batch rework |
| 14 Dec | 11 wife-plants | "She passed away" can have the funny violin meme sound | Sad violin meme on the sad beat, once per reel |
| 14 Dec | 11 wife-plants | Keep a line that interacts with the viewer: "Would you have done the same? Comment down below" | End on a question plus "Tell me in the comments.", into the lens |
| 14 Dec | 12 fake-bad-cook | (watched an old copy in Nextcloud) Are you sure Nextcloud updated? It's still the old files | Rescan the folder in Nextcloud after copying a master (`reddit-stories.md`, step 5) |
| 14 Dec | confessions 11 to 13 | Pretty great, I really like them, ship them | v2 of 11 to 13 is the model for the series |
| 14 Dec | confessions 14 to 17 | Why are you fetching so much? 6000 posts is huge already | `reddit-stories.md`, step 1: fetch a few days, write each page to a file |
| 15 Dec | confessions 18 to 27 | I don't need that many posts, I need about 10 more reels to schedule | Fetch about 1,500 posts for 10 picks, then build them in parallel |
| 15 Dec | confessions 18 to 27 | Analyze the ones that work well and those that don't, then select the Reddit posts from that; read the faceless-channel research | `reddit-stories.md`, step 1: pull the Instagram stats, pick by what works on the account |
| 17 Dec, 18 Dec, 18 Dec | 17 gas-station-sixpack v1, 16 v1, 27 v1 (Semi frame notes) | You mentioned beer but these don't look like beers at all; take a beer image as an example and replicate it. 18 Dec, on footlongs, brown lettuce, a burnt footlong, a coupon and money: "take real refs of footlong and then modelize them from real pics"; "check real images online for reference"; 27 v1: "how is that a tooth kit" | `reddit-stories.md`, step 3: build a named real-world prop from a photo of the real thing |
| 17 Dec | 17 gas-station-sixpack v1 | What is that laugh? Take a real laugh, like the cat pointing and laughing very hard meme | `reddit-stories.md`, step 3: a laugh is a laugh face plus a real laugh clip, in its own pause |
| 17 Dec, 17 Dec, 18 Dec, 18 Dec | 17 gas-station-sixpack v1, 18 v2, 16 v1, 27 v1 (Semi frame notes) | (on "He said he never asked for it") nuh uh sound effect; "yo add a OH sound or the famous omagad"; "good with the scratch. add the nuh uh sound effect before"; 27 v1: "OUHH sound effect", "pop sound when it comes off with ppl saying oooh exclamation surprise" | `reddit-stories.md`, step 3: a meme the owner names is used, even past one per reel; given four times, in the shorts checklist |
| 17 Dec | 17 gas-station-sixpack v1 | Stop the heartbeat here, it's angriness, like steam noises | `reddit-stories.md`, step 3: the feeling sound follows the feeling; anger gets steam, not the heartbeat |
| 17 Dec | all | Every time I correct you, put what you learned back into the skill and commit it, so we don't make the same mistake again | `SKILL.md`, Keep this skill current (superseded 17 Dec: the `video-edit-learner` skill writes them) |
| 17 Dec | all | Learn from every comment live, across the many videos I edit at once; merge repeats, keep the skills concise with the skill-creator rules, change them on your own but log every change | `video-edit-learner` is the only writer: learn every 10 min, tidy nightly, [learning-log.md](learning-log.md) |
| 17 Dec, 17 Dec, 18 Dec, 18 Dec | 19 v1, 21 v1, 16 v1, 27 v1 (Semi frame notes) | "thats not a close sign"; "how does it represent holidays ?"; "where are all the papers in it to draw from it"; "paper is really big and says nothing"; "nothing is shown banned. it should have a big banned banner with the buzz sound"; "he is not grabbing it"; 18 Dec, 16 v1: "we cannot see the guy calling"; 27 v1: "show no money", "thats not grinding", "show the tooth and then he pops it off" | `reddit-stories.md`, step 3: the picture shows what the line says, at a glance; with the 17 v1 beer, given on five videos, in the shorts checklist |
| 17 Dec, 17 Dec, 18 Dec | 21 v1 (Semi frame notes), Night Shift, 27 v1 (Semi frame notes) | "the bag sound is really exhausing thoguhout the video"; "there's like this kind of like cutting sound, but the guy's not cutting... Anything should have a meaning behind it"; 27 v1: "pop sound when it comes off" | `reddit-stories.md`, step 3: one object's sound plays on its action, once or twice per reel; `video-edit-faceless`, Sound effects: a sound plays only with its action on screen, a small sound on each visible action ("it's what drives attention") |
| 17 Dec, 18 Dec | 19 v1, 16 v1 (Semi frame notes) | "door is going thought the guy"; "his hand is clipping"; "his hand is inside" | `video-edit-faceless`, Verify every render: anything through a face, a body or a prop, checked in the strips |
| 18 Dec | 27 v1 (Semi frame notes) | "the clock is blinking" (the agent found the minute hand turning half a turn per frame) | `reddit-stories.md`, Things that went wrong once: a turning part moves under a twentieth of a turn per frame |
| 17 Dec | clay shorts | Keep the old clay animation available by name or number as the style improves. The big eyes felt scary. D looked funny and simple. | `video-edit-faceless` → `clay-styles.md` preserves V1 Classic and V2 Deadpan (D) in separate snapshots and pins each episode. |
| 17 Dec | Night Shift | "don't put the face of the guy directly from the video game inside the milk... we don't want to have copyright claims"; "every asset should have a meaning" | `video-edit-faceless`, Night Shift: game art is a reference, never an asset; every prop has a reason in the story |
| 17 Dec | Night Shift | Meme sounds should be "low poly bit crush" so they fit the style; store the edited ones so you don't bit crush the same download again | `video-edit-faceless`, Sound effects: light bitcrush in a retro look, voice clean, reuse `~/videos/shorts/sound-library` |
| 17 Dec, 17 Dec, 18 Dec | Night Shift | "we don't want to be clay animation... we still want to keep the Psychonauts style"; "save its asset for later" (Pep); "let's cook with the A and E... you should always keep them somewhere as assets"; "i also liked the women on the og ones", "and the alien too" | `video-edit-faceless`, Night Shift: game look, not clay; keep every character as a reusable asset; Neil and Ed are the leads; characters from earlier episodes (June, Pep) stay in the cast |
| 17 Dec | sample breakdown concepts | "It should just be a screen with like waveform"; "I don't want to see like the Ableton device and like the whole timeline"; Ableton Live 10 colours, "the color is a little bit too much"; the sound "should be exactly like the song I give"; "the animation is a little bit too fast", same length and speed as the Tracklib one | `video-edit-shorts`, Sample breakdowns |
| 17 Dec | 21 v2 (Semi frame notes) | "the voice of the girls cuts there" (a 450 ms pause after "I banned" for the buzzer) | `reddit-stories.md`, step 2: a pause goes at a full stop or comma, never inside a phrase; elsewhere the sound plays under the voice |
| 17 Dec | sample breakdown, High Fidelity test | "it needs to have transition like on track lib"; "You play the loop with the little cuts for so fucking long"; with the drums, the chops "are like really low and off compared to like the real song" | `video-edit-shorts`, Sample breakdowns: a transition between stages, two passes of a loop, chops as in the released song |
| 18 Dec, 18 Dec | 18 v3, 16 v1 (Semi frame notes) | "no more sad music after the graveyars scene + the laptop is floating"; 16 v1: "why is it flying" | `video-edit-faceless`, Sound effects: a mood sound ends with its scene; Verify every render: a held prop rests on the hands, hand-offs included |
| 18 Dec | sample breakdown, High Fidelity test | "what if u use this font ... so that its kind of that style yk"; "the B actually" (bold over regular) | `video-edit-shorts`, Sample breakdowns: titles in a narrow, bold, lowercase sans with tight spacing |
| 18 Dec | sample breakdown, VOGUE test | "i dont see the diff between the first abcde and the abcd ? whats this supposed to mean"; "so why not just keep the same letter and color when its the same sample repeating?" | `video-edit-shorts`, Sample breakdowns: one letter and one colour per sound, not per slice |
| 18 Dec | sample breakdown, VOGUE test | "yea but then you forgot to put together the voc chops with their respective color over the beat visually" | `video-edit-shorts`, Sample breakdowns: once the beat comes in, every chop stays on screen with it, in its own letter and colour |
| 18 Dec | Night Shift, Automatic Doors | "can we use the actual In This Town music in the background too?" | `video-edit-shorts/night-shift.md`, Sound and checks: a trend remake keeps the trend's own music, matched by waveform and ducked under the dialogue |
| 18 Dec | Night Shift | "documenting all of that, all the tech u used, the assets, the props, the colors, the camera and all. update the sub skill of video edit shorts for this specific genre psychonauts too" | Route Night Shift requests through the dedicated shorts reference and the illustrated AFFiNE guide. |
| 18 Dec | semiplanefacts-004 (Aloha 243) | Stopped the thread because its OCR jobs held dellpro's CPU at 100% (paraphrased in the takeover brief) and moved the video to another machine | `video-edit-hyperframes`, Make a reel, Facts first: OCR only the pages you need, threads capped |
| 18 Dec | semiplanefacts-004 (Aloha 243) | "actually you can run several onnxruntime processes in parallel, just make sure to not crash the machine" | `video-edit-hyperframes`, Make a reel, Facts first: parallel OCR (onnxruntime) processes are fine, each with `OMP_NUM_THREADS=4` and together under the core count (replaces "one at a time") |
| 18 Dec | semiplanefacts-006 v1 (Helios 522, Semi frame notes) | "the mask is wrongly put. add the criket noise for silence"; "they dont look like pilots"; "not a pilot + his hand are in the wrong place"; "he is not slumped"; "he is not steering anything"; "mayday sound" | `video-edit-hyperframes/three-world.md`, Rigs and acting: each character reads as its role and its pose does what the voice says, a worn mask on the face; `video-edit-hyperframes`, Sound: a call the voice quotes and a silence it names get their sound (sharpens sounds on named actions) |

## Things he believed that turned out wrong

Tell him early when one of these comes up again, instead of working around it silently.

- "All my videos have location metadata." The Samsung files have none; only the iPhone ones do.
- "Remotion is a timeline." It is code. Since 4.0.475, Studio's timeline writes his edits back into that code, but only when each shot is its own JSX node (see the `video-edit-studio` skill). Before that, Shotcut was the timeline.
- "Symlink the videos from my phone." The phone unplugs; copy them.
