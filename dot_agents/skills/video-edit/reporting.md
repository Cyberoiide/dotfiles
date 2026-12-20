# Reporting what you learned

The `video-edit-learner` skill turns his remarks into rules. It no longer reads every thread on a timer: Semi wakes it only when an editor reports a lesson, or when Semi's own check finds a message of his that nobody reported on (MYS-386, 20 Dec 2026). So an edit that reports nothing costs the learner an extra look, and a standalone edit that never registers is not seen at all. Reporting takes one tool call and never holds up the edit.

## The tool

`report_video_lesson` on Semi's MCP server (`semi`). It answers only with an acknowledgement. Its arguments, all top-level:

| Argument | What to send |
|---|---|
| `threadId` | This T3 thread: `echo "$T3CODE_THREAD_ID"` |
| `videoId` | In a Semi thread, the video ID from Semi's brief. Leave out `series` |
| `series` | In a standalone edit (a vlog, a trip edit, a short in Studio outside Semi), a short slug for the series or project, such as `japan-vlog` or `night-shift`. Leave out `videoId` |
| `registrationKey` | Standalone edits, on the first call only: a fresh UUID (`python3 -c 'import uuid; print(uuid.uuid4())'`). If that call fails, call again with the identical key |
| `reports` | The decisions, below: at most 20 per call (a longer burst takes more calls). Empty on the registration call |

Keep the same `videoId` or `series` for the whole thread: Semi refuses a change of scope. A `lesson` is 1 to 500 characters, a `topic` 1 to 80, a `key` up to 64: lowercase words joined by single hyphens.

## 1. Register a standalone edit first

When you load the video skills in a thread that is not a Semi video thread, and before you act on his first correction, call the tool once with `threadId`, `series`, a fresh `registrationKey` and `reports: []`. Make the call yourself in this thread, not from a subagent or a script: Semi checks the key against this thread's own tool calls. Register only the thread you are in, and only for a video edit. A Semi thread never registers: it already belongs to its video.

## 2. One decision for every message of his

Every message he sends in the edit gets exactly one report, in the same turn you act on it: a Semi note, a frame note, the note on an imported video, a correction typed into the thread, an approval, a question, "Up". Skip Semi's own brief, its `Continue where you stopped.` prompt and the `Frame note … of …: images only.` or `Frame notes … of …: images only.` attachments. Report the message with the actual frame comments and his note inside an imported video's brief. One invalid ID rejects the whole batch.

Read `$T3CODE_THREAD_ID` with `t3_thread_read` and list every `user_message` of his that you have not reported yet. When several arrive together (a burst of frame notes, excluding images-only attachments), each one gets its own report with its own exact `messageId`, copied from that item. Never report only the newest, and never reuse one ID for two messages. Keep every point of one message in one report.

- `{messageId, decision: "candidate", lesson, topic}`: a taste, a preference or a mistake that could happen on the next video. `lesson` is one or two sentences, with his own words where they are short. `topic` is a short lowercase label such as `sound-on-action` or `caption-timing`.
- `{messageId, decision: "reviewed", topic}`: a fix for this video only, such as "move this caption 2 s later". The `topic` lets Semi notice the same fix on another video of the same account and style.
- `{messageId, decision: "reviewed"}`: an approval, a question, "Up". No text.

Do not decide whether the rule already exists: the learner merges repeats.

## 3. What you found on your own

A tool that failed, a sound that worked, a check that saved a render: report `{runId, key, decision: "candidate", lesson}`. `runId` is `activeRunId` from the same thread read. `key` is unique within this run, such as `hyperframes-cache-perms`. The learner only ships it after checking it on its own, so say what you ran and what you saw.

Also end your message with the line `Lesson: [<key>] <lesson>`. It carries the same key, so Semi counts it once, and it keeps the lesson visible to the old scheduled learner while that one still runs.

## 4. When the tool fails, keep editing

Try the call once more with the same `messageId` or `key` (and the same `registrationKey`); Semi keeps one receipt per message, so a retry never counts twice. If it still fails, or the tool is not there, write the decision as a line in your message and go on with the edit:

- his message: `Lesson: [message=<messageId>] <lesson>` for a candidate; nothing for a one-off, an approval or a question;
- your own lesson: `Lesson: [<key>] <lesson>`.

If you cannot even read the thread, do nothing: Semi's check queues any message of his with no report after 10 minutes. Never wait on reporting before a render, an upload or your answer to him.

## What goes in a lesson

No secret, upload link, private URL or friend's name: the skills outlive the thread. Do not edit the skills yourself; the learner is their only writer.
