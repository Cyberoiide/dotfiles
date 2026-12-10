---
name: mr-verify-loop
description: Auto-verification loop for a finished GitLab MR. Review the MR with /ponytail:ponytail-review, fix every finding, push, review again, and repeat until the review finds nothing. Then get the MR pipeline green (fix failures, retry flaky jobs, play manual jobs). Only then tell cbosle the MR is ready and ask him to confirm. Use whenever an MR is done and pushed, and when cbosle says "verify the MR", "auto-verify", "review loop", "make it ready", "check the MR", or /mr-verify-loop.
---

# MR auto-verification loop

Goal: cbosle only hears "ready" when the review is clean AND the pipeline passed.
Never say the MR is ready before both are true.

## 0. Find the MR

```bash
git -C <repo> branch --show-current
glab mr view <branch-or-iid> -R git.sia.partners/<group/project> -F json \
  | jq '{iid, web_url, source_branch, target_branch, draft, pipeline: .head_pipeline.id}'
```

Keep the `git.sia.partners/` host prefix (see the teams-approve skill). Stratumn monorepo = `git.sia.partners/stratumn/platform/stratumn`.
Uncommitted or unpushed work? Commit and push it first. The loop reviews what is on the MR.

## 1. Review loop

Repeat until a round has zero findings. There is no round limit: keep going until everything is fixed. Count the rounds.

1. **Review.** Start a fresh `general-purpose` subagent (`run_in_background: false`). Its prompt:
   - "Invoke the `ponytail:ponytail-review` skill on the branch `<source>` in `<repo>`, diff `git diff origin/<target>...HEAD`. Return the full report."
   - From round 2 on, add the list of findings you rejected, each with its reason, so it does not raise them again.
   - Do not give it your opinion of the code. A fresh read is the point.
   - If no subagent is available, invoke `ponytail:ponytail-review` yourself.
2. **Done?** The report says `Looks good. Ship.` or lists no findings: go to step 2 (pipeline).
3. **Fix.** Fix every finding: Must fix, Should fix and Nice to have.
   - Before each fix, check the finding against the code. A finding that is wrong (the caller does not exist, the case cannot happen) is rejected, not fixed. Write down why.
   - A finding that needs a decision only cbosle can make (scope change, product behavior): stop the loop and ask him.
4. **Check locally.** Run the repo's own tests, lint and format for the files you touched (read the README / Makefile / `.gitlab-ci.yml` to find them).
5. **Push.** One commit per round. The message says what the round found and fixed, so cbosle can read the log without opening the diff. Never just "address review round N".
   - Subject: `fix: <the main fix, in a few words>` (under 72 characters). Example: `fix: retry token refresh once, escape ticket titles`.
   - Body: one line per fixed finding, `- <file or area>: <what was wrong> -> <what changed>`. Then `Rejected:` with one line per rejected finding and its reason, if any. Last line: `Review round <N>.`
   - Example:

     ```
     fix: retry token refresh once, escape ticket titles

     - lib/auth.mjs: expired token failed the request -> refresh and retry once
     - public/app.js: ticket title rendered as HTML -> set as text
     Rejected:
     - "null check on cfg.url": loadConfig always sets it
     Review round 2.
     ```

   Push to the MR branch.
6. Go back to 1.

Stop and ask cbosle only when the same finding comes back after you fixed it.
That means the review and the fix disagree, and more rounds will not settle it.
A high round count alone is never a reason to stop.

## 2. Pipeline

Get the pipeline of the latest pushed commit:

```bash
glab ci status -R git.sia.partners/<group/project> -b <source> -F json \
  | jq -c '.pipeline | {id, status, sha}'
```

Check that `sha` is your last pushed commit (`git rev-parse HEAD`). If not, wait for the new pipeline.

**Wait** for it to end. If the T3 `watch_pull_request` tool is available, use it. Otherwise run this with Bash `run_in_background: true`, then `t3_background_wait` on it:

```bash
glab ci status -R git.sia.partners/<group/project> -b <source> --wait
```

**List the jobs:**

```bash
glab ci status -R git.sia.partners/<group/project> -b <source> -F json \
  | jq -r '.jobs[] | "\(.id)\t\(.status)\t\(.allow_failure)\t\(.stage)\t\(.name)"'
```

`<path>` in the `glab api` calls below = URL-encoded `group/project` (`stratumn%2Fgitlab-templates`).

Then handle each job by status:

| Status | Action |
|---|---|
| `failed`, `allow_failure` false | Read the log: `glab ci trace <job-id> -R git.sia.partners/<group/project>`. Caused by the MR: fix it, commit with a message that names the failing job and the fix (`fix(ci): <job>: <what changed>`), then go back to **step 1** (the fix is new code, so it gets reviewed). Flaky or infra (runner died, timeout, network, registry 5xx): retry once with `glab api --hostname git.sia.partners -X POST "projects/<path>/jobs/<id>/retry"`. Fails again the same way: tell cbosle. |
| `failed`, `allow_failure` true | Read the log once. Fix it if the MR caused it. Otherwise leave it and mention it at the end. |
| `manual` | Play it: `glab api --hostname git.sia.partners -X POST "projects/<path>/jobs/<id>/play"`. Then wait again. Exception below. |
| `canceled`, `skipped` blocking the pipeline | Find why (often a manual job before it). Play or retry what unblocks it. |
| `success`, `running`, `pending` | Nothing. Wait. |

**Manual job exception.** Ask cbosle before playing a manual job that changes a shared environment: deploy, `apply`, release, publish, migrate, destroy, or anything on prod/staging. Plans, checks, tests, builds and lints: play them yourself.

The pipeline is done when its status is `success` (or `manual` with only shared-environment jobs left, which cbosle approved to skip).

## 3. Hand off

Only when the last review round was clean AND the pipeline of the last commit passed, send one message:

> !<iid> is verified: <N> review rounds, last one clean. Pipeline <id> passed (<manual jobs played>). <allowed failures, if any>. Can you confirm it is ready?

Then stop and wait for his answer. After his yes, use the teams-approve skill to offer the approval ping.

Not ready yet? Say what is left in one line (a finding came back after its fix, job X failing for infra reasons, manual deploy waiting for his OK). Never say "ready" in that case.
