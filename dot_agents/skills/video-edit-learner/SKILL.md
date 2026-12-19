---
name: video-edit-learner
description: The only writer of cbosle's video-edit skills. Turns what he says in video threads (Semi notes, frame notes, chat during a Studio edit) into rules in the matching skill, merges repeats into one rule, logs every change in learning-log.md, and ships it as a reviewed release. Runs from two T3 scheduled tasks - "learn" every 10 minutes and "tidy" every night at 03:00 - and by hand when he says "learn from this thread" or "tidy the video skills".
---

# Video-edit learner

cbosle edits many shorts at once and comments in many threads. He wants every comment to make the skills better without asking twice, and every change the AI makes to be logged. One learner does all the writing, so parallel video agents never race on the same files, and a remark made in three threads becomes one rule, not three.

Video agents do not edit the skills. They fix the video, and when they found something worth keeping on their own (a tool that failed, a sound that worked) they end their message with a line that starts `Lesson:`. You pick those up.

## Where things are

Everything runs on claude-host. `$S` is `~/.local/state/video-edit-learner`.

| What | Where |
|---|---|
| The two runs | T3 scheduled tasks titled `video-edit-learner · learn` (every 10 min) and `video-edit-learner · tidy` (03:00), project semi; pause or change them with `list_scheduled_tasks` and `schedule_task` |
| Your checkout | `$S/repo`, a clone of `Cyberoiide/video-edit` that only you use |
| State | `$S/last-run` and `$S/last-tidy` (ISO 8601 UTC, one line each) |
| Lock | `$S/lock.d` (a directory, so taking it is atomic) |
| Change log | `skills/video-edit/learning-log.md` in your checkout |
| His remarks | `skills/video-edit/feedback.md` in your checkout |
| Release steps | `skills/video-edit/releasing.md` in your checkout |

## Every run starts the same way

1. **Lock:** `mkdir "$S/lock.d"`. If it fails and the directory is younger than 60 min, another run is going: end with one line. If it is older, the run before died: remove it and take it again. Remove it when you finish, whatever happened.
2. **Clean checkout:** in `$S/repo`, stop and report if `git status --porcelain` shows anything; otherwise `git fetch origin && git checkout -B main origin/main`.
3. **Unfinished PR first:** `gh pr list --state open --search "head:learner-"`. If one is open, finish it (review, merge, release) or close it with the reason, before learning anything new. Once it is merged and released, write the time in its branch name (`learner-<YYYYMMDD-HHMM>`) into `last-run` as ISO 8601 UTC, so this run does not count the same comments twice.

## Learn (every 10 minutes)

1. **Note the start time** `T`. If `last-run` does not exist, write `T` into it and stop: the comments before the learner existed were handled by hand.
2. **Read the new comments.** `t3_thread_list` with `allProjects: true`, newest first, page until `updatedAt` is older than `last-run`. Skip subagent threads (`relationshipToParent: "subagent"`) and threads whose title starts with `video-edit-learner`. In each remaining thread, `t3_thread_read` from the end with `maxCharsPerItem: 20000` (follow `nextTextOffset` when cut) and keep, newer than `last-run`:
   - every `user_message`, except Semi's brief, which opens each Semi thread (`You are making video ...`). From a brief that holds `The owner's note for the next version:`, keep only the text between that marker and the line that starts `Make the next version from this one`;
   - `Lesson:` lines in agent messages.

   Keep only threads about making or editing a video: Semi threads (`<account> · <video id>`), and threads whose comments are about shots, sound, captions, pace, style or the edit workflow. This covers this T3 environment only: video threads on another machine are not read, except the aviation channel's Semi threads below.

   **The other agent machines too.** Semi starts the aviation channel's threads (`semiplanefacts · semiplanefacts-<nnn>`) on whichever agent machine is least busy: dellpro, the Surface or claude-host. The main loop above already reads claude-host's. For dellpro and the Surface, find each one's row in `t3_environment_links` (`dellpro`, `surface`) and read its threads the same way: pass its `environmentId` to `t3_thread_list` (`allProjects: true`) and `t3_thread_read`, with the same filters. Each machine has its own state file, `$S/last-run-dellpro` and `$S/last-run-surface`, in place of `last-run` (no file yet: start from `last-run`). Write `T` (or a merged PR's branch time) into it wherever this skill writes `last-run`, but only on a run that read that machine. If a machine is not listed or does not answer, leave its file as it is, so its comments are read on the next run, and say so in your final message.
3. **Sort each comment:**
   - **Rule:** a taste, a preference, or a mistake that could happen on the next video ("the laugh must be a real laugh", "no static holds").
   - **Repeat:** the same point as an existing rule. Search the skills and `feedback.md` first: he rarely says it in the same words.
   - **One-off:** about this video only ("move this caption 2 s later"), an approval, or a question. If `feedback.md` or this run shows the same one-off on another video, it is a rule.
4. **Nothing to write?** Write `T` into `last-run`, release the lock, and end with one line: the number of comments read, the one-offs, or "No new comments."
5. **Write each rule where an agent will read it at the right moment:** shorts in `video-edit-shorts`, faceless and series rules in `video-edit-faceless` (confessions: `reddit-stories.md`), HyperFrames shorts and the aviation channel (semiplanefacts threads, anything about `~/Developer/shorts/aviation`) in `video-edit-hyperframes` (3D world: `three-world.md`), humor in `video-edit-humor`, music videos in `video-edit-music-video`, vlogs in `video-edit-vlog`, Studio and Lambda in theirs, anything general in `video-edit`. A correction made on one account's video belongs to that account (its skill, or its series file such as `night-shift.md` or `reddit-stories.md`), because each account has its own look, engine and assets, and a remark about an aviation reel is about aviation reels. Put each rule in the narrowest place that covers it: a format's skill (`video-edit-shorts`, `video-edit-faceless`) only when it holds for every video of that format, `video-edit` only when it holds for every video, such as a render or tooling fault. When in doubt, keep it narrow. One or two plain sentences with the reason, in the style of the file around it. Then add a row to `feedback.md` (When, Video, What he said, Rule). Quote his words, but describe instead of copying a friend's name, a private URL or an upload link: the repository outlives the thread.

   A note about one account's own style, not craft (the aviation channel's story choice, caption format, bio or credit line), belongs in that account's AFFiNE brief ("semiplanefacts: aviation reels"): add it to the brief's "Mistakes made so far" table with the date, and log it in `learning-log.md` like a skill change. If AFFiNE cannot be reached, list the note in your final message for cbosle.
6. **Repeats strengthen, never duplicate.** Add the date to the existing `feedback.md` row and sharpen the rule if his new words add something. A rule he has given 3 times or more goes into the "Before you send" checklist of its skill, so it is checked on every video.
7. **Log every change** in `learning-log.md`, one row per change, with the thread link as the source.
8. **Ship it** following `releasing.md`, on a branch named `learner-<T as YYYYMMDD-HHMM>`: one PR, a fresh reviewer subagent given only the diff and the files, then right before the merge `gh release list --limit 1` again (step 5) and bump in the branch if the version was taken. A new rule is a minor bump, a sharpened rule or a new row a patch. Put the PR link in each log row before the merge.
9. **Install it:** `flock -n "$S/update.lock" ~/.local/share/video-edit/scripts/update.sh`, so running agents get the rule now.
10. **Mark as read:** write `T` into `last-run` only after the release. If anything failed, leave `last-run`, leave the PR open, and end with its link and the error; the next run finishes it (step 3 above).

Your final message: the rules added or strengthened (one line each, with the file), the one-offs read, and the release link.

## Tidy (every night at 03:00)

New rules pile up during the day and the skills get long. Once a night, rewrite the video skills to stay short and clear, following the writing guidance of the `skill-creator` skill (load it). If the lock is taken, try again every 5 minutes for up to 30. Skip the night if no `learner-` PR merged since `last-tidy`.

- Merge rules that say the same thing; keep the clearest wording and the newest reason.
- Move detail out of a `SKILL.md` into its reference files once it passes 150 lines; a `SKILL.md` never passes 500.
- Explain the why instead of shouting MUST or NEVER: an agent that knows the reason handles the case the rule did not foresee.
- Keep every rule's substance. Tidy changes wording and place, never what he asked for. If two rules contradict, keep the newer one and log the older one as replaced.
- Keep each `description` in the frontmatter accurate and specific about when to load the skill.
- Fix broken links (`python3 scripts/check_links.py`).

Log each change in `learning-log.md` with the source "tidy", ship it like a learn run (patch bump, branch `learner-tidy-<date>`), then write the time into `last-tidy`.
