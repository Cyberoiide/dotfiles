---
name: video-edit
description: Router for all of cbosle's video-edit skills. Use when editing any of his videos in Remotion - a long YouTube travel vlog, or a short for Instagram Reels, TikTok or YouTube Shorts (a fast edit cut to music, a music video with a VHS look and lyrics on top, a humor sketch, or a faceless explainer). Decides vlog or short, then loads video-edit-vlog or video-edit-shorts (plus video-edit-music-video for a music video, video-edit-humor for a humor sketch, video-edit-faceless for a faceless short, video-edit-hyperframes for a short made with HyperFrames such as the aviation channel @semiplanefacts). Remotion work edits live in Remotion Studio on the Surface (video-edit-studio) and renders on Remotion Lambda, or on his idle ROG laptop when the job can wait, with the cost reported (video-edit-lambda). Read before touching ~/Videos/<trip>-vlog, ~/Videos/trip-edit, ~/Developer/shorts or ~/videos on the Surface.
---

# video-edit

cbosle edits his videos with you in Remotion, and the aviation channel's shorts in HyperFrames. They are of two kinds, and each has its own skill. Load the right one first.

## Vlog or short?

| Signal | Kind | Load |
|---|---|---|
| A trip told end to end, 20 min or more, horizontal, for YouTube; talk with subtitles; `~/Videos/<trip>-vlog`, `~/videos/vlogs` | **Vlog** | `video-edit-vlog` |
| Vertical, under a minute or two, for Instagram Reels, TikTok or YouTube Shorts; "edit", "reel", "short", "TikTok", "montage", "aura", a TikTok or Reel link as reference; cut to music, or faceless with a TTS voice; `~/Videos/trip-edit`, `~/Developer/shorts`, `~/videos/shorts` | **Short** | `video-edit-shorts`, plus `video-edit-music-video` for a music video (his footage cut to one song, VHS or camcorder look, lyrics on top), plus `video-edit-humor` for a humor sketch (an absurd joke told in a few still shots, the timing is the joke, "funny", "for humor", "meme", "skit"), plus `video-edit-faceless` when it has no footage (every frame rendered, TTS voice, `~/Developer/shorts`, `~/videos/shorts`) |
| Made with HyperFrames (HTML and GSAP rendered to video, three.js in a canvas), not Remotion; the aviation channel @semiplanefacts, a Semi video `semiplanefacts-*`, `~/Developer/shorts/aviation` | **Short (HyperFrames)** | `hyperframes` and `hyperframes-cli`, then `video-edit-hyperframes`, plus `video-edit-shorts` for the format |

For clay animation, including a comedy sketch, also load `video-edit-faceless` and follow its clay style guide. Preserve the chosen visual version across edits.

Trip footage with no format given: a vlog. If the signals still disagree, ask him in one line and start on the parts both kinds share.

## Both kinds, always

He asked for these for every project, the first four on 4 and 5 Dec 2026.

- **Edit live in Remotion Studio on the Surface,** in the Surface's own files, so he watches each change appear and can take over. An edit made in a copy on dellpro or claude-host is invisible to him. Load `video-edit-studio`.
- **Every render goes to Remotion Lambda,** test clips, A/B shots, 540p previews, stills, title windows, the phone copy and the master, **or to his ROG laptop when it is free and the job can wait** (overnight, or the least urgent reel of a batch). On 18 Dec he asked for the ROG to save Lambda cost on work nobody is waiting for: `rog.md` in `video-edit-lambda` says which jobs, how to check it is free and how to render there. Never `npx remotion render` or `still` on dellpro, claude-host or the Surface, unless Lambda cannot render, the ROG is busy and he says yes for that render. Never Studio's Render button. Load `video-edit-lambda`.
- **Report the cost of each render** and the project's total so far. The render script prints both.
- **Footage** (Samsung USB, iCloud, shared albums, which machine has what): load `video-edit-footage`.
- **Keep the sounds he liked in the channel's sound bank,** with what each is and where it played, and look there before searching online. Add each sound when its video goes to review and mark it approved once he approves the video. On 18 Dec he asked that every sound from an approved video be kept "so that at least we will reuse the sound that we currently have". Night Shift's bank is `~/videos/shorts/sound-library/README.md` (`video-edit-shorts/night-shift.md`), the aviation channel's `shorts/aviation/kit/sfx/SOUNDS.md` (`video-edit-hyperframes`, Sound).
- **Split a big build across subagents.** When a job has parts that do not depend on each other (new sets, props, characters, a sound bank), give each part to its own subagent and run them at the same time. On 18 Dec, building the Night Shift brand kit, he said "you can spawn as many sub agents as you need" and "it would be great if we can have like speed and quality at the same time". Keep the final checks and the putting together in the main agent, and keep the machine's total load under its core count. Renders have their own cap: no more than 4 full Lambda renders at once (`video-edit-faceless/reddit-stories.md`, A batch in parallel). Ask each subagent to write its code one file of about 250 lines at a time and type-check after each: on 22 Dec a subagent that tried to write a whole Night Shift 3D scene in one response hit the 600 s API timeout (`API_TIMEOUT_MS`), ran about 2 hours and saved nothing, while the retry in small files finished in about 17 minutes.

HyperFrames shorts are not Remotion, so the first two rules do not apply to them: they are made in their project folder (`shorts/aviation` in the `Cyberoiide/videos` repo, on any agent machine) and render on the HyperFrames Lambda stack (`video-edit-hyperframes`). Report the cost of each render all the same.

| Skill | For |
|---|---|
| `video-edit-vlog` | Long travel vlogs: pipeline, subtitles, taste, trips, checklist |
| `video-edit-shorts` | Reels, TikToks, Shorts: fast edits, format, checklist |
| `video-edit-music-video` | Music video shorts: VHS look, lyrics on top, timing the lyrics |
| `video-edit-humor` | Humor sketch shorts: the comic timing, the dead pause, the hard cut out, the loop |
| `video-edit-faceless` | Faceless shorts: three.js kit, voice, reference compare loop, hand and flicker rules |
| `video-edit-hyperframes` | HyperFrames shorts (the aviation channel): project layout, draft and master build, 3D world, sound, HyperFrames Lambda, checks |
| `video-edit-studio` | Studio on the Surface: live editing, editable markup, hand-off |
| `video-edit-lambda` | Rendering on Lambda or the free ROG (`rog.md`), cost, limits, AWS login |
| `video-edit-footage` | Importing footage, machines |

## Remotion skills do the Remotion part

These skills wrap Remotion's official skills (`remotion-dev/skills`, installed next to these). They are the source for how to write Remotion code: load them for any Remotion work. These skills add only his setup, his taste, and what was learned on his projects. Where the two disagree, the right column wins.

| Task | Load | What is different for him |
|---|---|---|
| Any Remotion work | `remotion-best-practices` (the router) | Its "preserve user changes" rule matters here: he edits in Studio between your turns |
| Write or restructure an edit | `remotion-interactivity` (with `timeline-structure.md`), `remotion-markup` (`video-editing.md`, `transitions.md`, `color-correction.md`, `sfx.md`, `local-fonts.md`, `video-matting.md`) | `video-edit-studio` (Make an edit Studio can change) |
| Preview in Studio | `remotion-studio` | Do not start `npx remotion studio` for his projects. Studio already runs on the Surface: send him its link. A Studio you start has no listen-address flag, so it is open on every network of that machine. Never deploy Studio as a static bundle (`npx remotion bundle`): that cannot save his edits |
| Subtitles | `remotion-captions` for the `Caption` type and display | Keep transcribing with faster-whisper on CPU (`pipeline.md` in `video-edit-vlog`). Its cached transcripts and fixes feed the whole pipeline. Remotion's `whisper-webgpu` needs a compatible GPU and has not been tried on his machines |
| Render | `remotion-render` for flags, stills and frame ranges | Every render, still and preview goes to Lambda, or to the free ROG when it can wait: `video-edit-lambda`. Not a render on the agent machines, not Studio's Render button |
| Set up Lambda | `remotion-saas` (`rendering.md`) has Remotion's generic steps | Not its IAM user and `.env` keys: he logs in with AWS SSO. Not `npx remotion lambda functions deploy`: the function is in Terraform |
| Upgrade Remotion | `remotion-upgrade` | Pin the version the Lambda function uses: `npx remotion upgrade --version=4.0.548`, not the latest |
| Look something up | `remotion-docs` | |

## How he works with you

He hands the edit over, often for the night, and follows from his phone. Most of his messages in past threads were not about taste: they were "Up", "Is it finished yet", "And now". Each of those is a thing he should not have had to ask.

- **Work without him.** Deliver something he can watch, plus the questions. Never stop and wait for an answer when a sensible guess lets the edit go on; note the guess in `QUESTIONS.md`.
- **Say when it will be done, as a clock time,** when a render starts, and report progress on your own.
- **Send a preview before committing to a full export.** Each kind's skill says which: the first 2 min of a vlog, one A/B shot of a short.
- **Send the verified phone file as soon as it is ready.** Skill changes and their PR can finish independently of the edit. Keep the current plan, approved style, changed shots, open decisions, and named job or log in a short project note so the work can resume after compaction.
- **He watches on his phone.** Embed the **540p phone MP4** in T3 or attach it in another client that supports video. Use a private link he can open on his phone if the client lacks attachments.
- **Before changing the style, show 1 or 2 screenshot examples (A / B)** and let him pick. That is how "mot fort" replaced the pop-ups without another wasted render.
- **Ask with pictures, in numbered one-line questions.** He said "screenshots would be better" than file names.
- **Disk:** he is careful about it on both machines. Check free space before a big download and keep a guard on it. Old versions in `out/` are the big eaters; once a new version is checked and sent, delete the older versions, tests and drafts without asking (he asked for this on 5 Dec 2026), but keep `out/lambda-costs.tsv`.

## Things that have already cost a night

- **Run long jobs under `systemd-run --user --unit=<trip>-<job>`** on hosts with a systemd user manager. On other hosts, use a job runner that survives the agent session and keeps logs. T3 stopped a render at frame 8999 of 9000 after the session ended despite `setsid nohup`.
- **Never `pkill -f` or `pgrep -f` with a pattern that is also in your own command line.** It kills your own shell (exit 144). Stop only your own systemd units, by name. Never `pkill node` or `pkill chrome`: another trip's render may be running.
- **Renders on dellpro or claude-host (only with his OK):** each trip has its own Remotion port (Japan 3001, Albania 3011, Taiwan 3021, fast edit 3041; Studio on the Surface uses 3031), so two renders can run side by side.
- **Semi's `/media/<video>/v<k>.mp4` link answers 403 from dellpro.** Take the current version from the project's `out/` on the Surface instead (night-shift-001, 18 Dec).
- **An upload to Semi that answers 408 was too slow, not refused.** Semi's server gives one request 5 minutes, so a 39 MB master needs about 130 KB/s, and dellpro managed about 46 KB/s (semiplanefacts-021, 22 Dec). Copy the MP4 to the Surface, compare the checksums, and run the same upload `curl` there. The URL is still good if it is under 1 hour old: only a complete upload uses it up.
- **Read a file into a variable before you write it back.** In Python, `open(p, 'w').write(f(open(p).read()))` empties the file before it is read: it wiped a HyperFrames template and every frame of reel 006 came out blank.
- **Pass `-nostdin` to every `ffmpeg` in a script.** ffmpeg reads stdin, so inside `while read` or `ssh host bash -s < script` it eats the rest of the input and the script stops early without an error (Bahasa Day 0 voice cleanup, 20 Dec).
- **`--scale` must give whole pixels**: `0.6666666666666666` or `0.5`, never `0.6667`.
- **Local render memory:** concurrency 8 got OOM-killed twice on dellpro (30 GB, `/tmp` is tmpfs). On dellpro, use `CONC=4` and `systemd-run -p MemoryMax=20G`; on claude-host (15 GB, shared) cap each job lower, see `incremental.md` in `video-edit-shorts`.

## Keep this skill current

New editing rules, released cuts, and pitfalls belong in the matching skill (the `video-edit-learner` skill writes them there): vlog things in `video-edit-vlog`, shorts things in `video-edit-shorts` (music videos in `video-edit-music-video`, humor sketches in `video-edit-humor`, faceless ones in `video-edit-faceless`, HyperFrames ones in `video-edit-hyperframes`), Studio and Lambda things in theirs, review feedback in [feedback.md](feedback.md). The source is the private `Cyberoiide/video-edit` repository (named `vlog-edit` before v2.0.0). If this installation came from a release archive, make source changes in a repository checkout so the next release includes them.

**Every correction he makes goes back into the skills, without being asked again** (17 Dec 2026: "every time I correct you... put it back into the skill... and commit it, so that we don't do the same mistake ever again"). The `video-edit-learner` skill does the writing: when Semi wakes it with new feedback, it turns his comments into rules, merges repeats, logs each change in [learning-log.md](learning-log.md) and releases. He edits many videos at once, and one writer keeps parallel agents from racing on the same files. So in a video thread, fix the video and do not edit the skills yourself. Instead, report to Semi as [reporting.md](reporting.md) says:

- **A standalone edit** (not a Semi video thread) registers itself once, before his first correction.
- **Every message of his** gets one decision in the same turn: `candidate` for a rule worth keeping, `reviewed` for a one-off, an approval or a question.
- **What you found on your own** (a tool that failed, a sound that worked) is a `candidate` too, plus a `Lesson: [<key>] ...` line at the end of your message.
- **If reporting fails,** write the `Lesson:` line and keep editing. Reporting never holds up a render, an upload or your answer.

Never commit to `main`. Every change, however small, goes through a reviewed pull request, a squash merge, and a release. Follow [the release steps](releasing.md).
