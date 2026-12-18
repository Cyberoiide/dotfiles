---
name: video-edit-studio
description: Edit cbosle's videos live in Remotion Studio on the Surface, so he watches every change and can take over. Covers where Studio runs, switching the served project, putting a project and its media on the Surface, editing only the Surface's files, writing markup Studio can change, and handing the edit back and forth. Use for every edit, vlog or short.
---

# Edit live in Remotion Studio

Since 4 Dec 2026 every edit goes through Remotion Studio, so he can always see the edit, take over, and hand it back. He decided this in the MYS-142 thread, and on 5 Dec 2026 made it explicit: do the edit live in the Studio on the Surface so he can watch what you do. This holds for vlogs and shorts alike. Every render goes to Lambda, or to the free ROG when it can wait: load the `video-edit-lambda` skill. He watches renders on his phone but never edits there: Studio is for a computer.

The first project done this way is the dog short, `~/videos/shorts/toy-kit-studio` on the Surface (composition `PuppyStudio`, `src/Edit.tsx`). No long vlog or fast edit has gone through Studio or Lambda yet. The first one will hit new problems: write them down here.

## Where Studio runs

| What | Where |
|---|---|
| Host | the Surface (user `bosle`), always on, 452 GB disk |
| Projects | `~/videos` on the Surface: a clone of the private `Cyberoiide/videos` repo, code only (no footage, renders or `node_modules`). Subfolders `vlogs/<trip>-vlog` and `shorts/<name>`. Commit and push there after each session. |
| Studio | Docker stack `remotion-studio`, defined in the homelab repo (`composes/remotion-studio.yaml`). It runs `npx remotion studio --port=3031` in one project folder. |
| His link | `https://studio.cyberoiide.qzz.io` (Cloudflare Access, his account only). On NetBird: `http://surface.netbird.cloud:3031`. |

The stack serves one project at a time: the folder mounted on `/project`. To switch projects, change that volume in `composes/remotion-studio.yaml` through a homelab pull request, then deploy it. Every homelab change goes through the repo, never by hand. The project needs `npm ci` on the Surface first, and its media in `public/`.

## Edit live in Studio

He wants to watch the edit happen, so the edit lives where Studio reads it.

1. **Before the first change, check that Studio serves this project.** If it serves another one, switch it as above. Switching closes the project he may have open: tell him first, and wait if he is editing.
2. **Put the project on the Surface.** Its code goes in `~/videos` (`vlogs/<trip>-vlog/edit` or `shorts/<name>`). Copy its media into `public/` with `rsync` from the machine that has the footage, after checking free space on both ends. Footage prep (import, Whisper, logging, proxies, pre-cuts) still runs where the footage is, usually dellpro. Only its outputs go to the Surface.
3. **Send him the link** (`https://studio.cyberoiide.qzz.io`) when you start, and say which shot or scene you are on as you go.
4. **Change only the Surface's files.** He may change the same files in Studio between your edits. If your session runs on another machine, do not keep a working copy and sync it back, which would overwrite his changes. For each change, fetch the file (`scp surface:<path> /tmp/`), edit it, and copy it back right away. For a one-line change, edit it in place over `ssh surface`. Each save reloads in his Studio.
5. **Change one shot at a time,** and save after each, so he sees the edit build up instead of one jump at the end.
6. **Commit and push `~/videos` on the Surface** at the end of each session, as the hand-off below says.

## Make an edit Studio can change

Follow `remotion-interactivity` and its `timeline-structure.md`, and `video-editing.md` in `remotion-markup`. They define how Studio edits markup. Studio writes visual edits back to the code only when it runs as a server (`remotion studio`), not from a static bundle, and only from Remotion 4.0.475. What his projects added:

- **Each shot is its own JSX node,** with a literal name and inline timing. A shot made by `.map()` shows as one item that Studio cannot edit.
- **Pick the cut behavior first**, as `video-editing.md` says:
  - `TransitionSeries` keeps consecutive shots adjacent, so a shot that gets longer or shorter moves the later ones. That fits shots that stay back to back, as in a vlog.
  - A named `Track` keeps independent start times. That may fit a fast edit better: every cut there sits on a kick or snare, and a ripple would move the later cuts off the beat.
  - Neither has been tried on his projects yet.
- **The dog short uses plain `<Sequence from=…>`** (`src/Edit.tsx` in `toy-kit-studio`), and that does not ripple. Deleting a shot leaves a gap, and lengthening one overlaps the next. On that file, ask after he trims whether the following shots should move up, unless he already said.
- **Inside a shot, read its length with `useVideoConfig().durationInFrames`.** It returns the length of the enclosing Sequence, so a trim in Studio also retimes the shot's camera move.
- **Converting an existing composition:** render a few frames of the old and new versions and compare them. `toy-kit-studio` had 0 differing pixels at frames 120, 252 and 380.
- **A generated edit (`edl.json` from `assemble.py` or `build.py`)** is overwritten on the next build. Studio can show it, but his changes there would be lost. To make a vlog editable, write a timeline file with one shot node per EDL item once. From then on, that file is the edit. This has not been done on a vlog yet: tell him before you start.

## Hand the edit back and forth

1. Before handing over, commit the project so his changes show up as a clean diff.
2. Tell him which shots to look at, and send the link.
3. While he edits, do not write to the files Studio is editing.
4. When he says he is done, `git diff` shows exactly what he changed. Commit it as `cbosle in Studio: <what>` (for example `cbosle in Studio: shot 2 lasts 82 frames`), then carry on from there.
5. Your own file edits reload in his open Studio by themselves, so he can watch you work.

Do not use Studio's Render button: it would render inside the container on the Surface (an image without Chrome), not on Lambda. Render with the `video-edit-lambda` skill.

