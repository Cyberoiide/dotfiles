---
name: darkfindr
description: House rules for writing code, PRs and tickets in the Quiet Mind darkfindr repo (crawligator, control_api, admin, api_gateway, api_mongodb). Use whenever writing or reviewing code in /home/claude/quiet-mind/darkfindr or its worktrees.
---

# darkfindr house rules

## Comments: as few as possible
- Code should explain itself: clear names, straightforward flow.
- Comment only a non-obvious reason, invariant or workaround. One short, simple, precise line.
- Never more comment than code. No docstrings that restate the signature, no narration, no change history.
- Measurements, incident notes and reasoning go in the PR description, not in code.
- Before committing, re-read every comment you added and delete the ones the code already says.

## PRs
- Linear ticket (linear-quietmind MCP) assigned to the user, with an estimate and the PR link; `(DAR-###)` in the PR title.
- Never mention Claude in PRs (title, body) or in commit messages for this repo.
- Crawligator work goes in a PR into `staging`. Test it end to end (real brain image vs `origin/staging` against real Postgres/RabbitMQ/Redis, unique `dar825-*`-style container names) before merging.
- Squash merge, and only when the user says to merge.
