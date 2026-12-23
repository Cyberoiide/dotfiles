# Changing this skill

cbosle asked that every change to this skill ship the same way: a pull request, a review, a squash merge, a release. `main` then only holds reviewed states, and any git checkout can be traced to a version. This applies to a one-line fix as much as to a new section.

GitHub does not enforce it. Branch rules for a private repository need a paid plan, so a direct push to `main` would succeed. Do not do it. The repository settings do enforce two things: squash is the only merge method, and the branch is deleted on merge.

## Steps

1. **Branch.** In a checkout of `Cyberoiide/video-edit`, start from an up-to-date `main` and create a branch. Other agents may be using the installed copy in the skills directory, so prefer a separate clone or worktree for the change. Never edit the installed copy in `~/.agents/skills`: the hourly `video-edit-update` timer replaces it with the latest release, and on 14 Dec 2026 edits made there vanished within the hour.

2. **Pick the next version** from the latest release (`gh release list --limit 1`):

   | Change | Bump |
   |---|---|
   | A correction, a reworded line, a new row in `feedback.md`, a nightly tidy (it moves text, never changes a rule) | patch |
   | A new rule, section or reference file | minor |
   | Files moved or renamed, or a rule reversed | major |

   Replace the old version with the new one everywhere in `README.md`, in the same branch, so the tagged commit documents its own tag.

3. **Open the pull request.** Say what changed and why, and how it was checked.

4. **Get it reviewed by someone who did not write it.** That is a fresh subagent or another agent that is given the diff and the files but not your reasoning, or cbosle himself. The reviewer runs `python3 scripts/check_links.py` and checks that the change is true (paths, commands and names exist), that it does not contradict another file, that no secret or friend's name went in, and that links resolve. Post the review on the pull request with `gh pr review <n> --comment --body-file <file>`; GitHub does not let the author approve their own pull request, so a comment review is the record. Fix what it finds in the same branch and say so in a reply. If no independent reviewer is available, leave the pull request open and tell cbosle. Do not merge on your own review.

5. **Squash merge, then release straight away.** A merged pull request without its release leaves `README.md` pointing at a tag that does not exist. First run `gh release list --limit 1` again: if another change took your version, bump again in the branch. Then:

   ```bash
   gh pr merge <n> --squash
   ```

6. **Release the merged commit.** Use its SHA, so the tag and the archive are the same commit whatever branch you are on:

   ```bash
   sha=$(gh pr view <n> --json mergeCommit --jq .mergeCommit.oid)
   git fetch origin main
   git archive --format=zip --prefix=video-edit/ -o /tmp/video-edit.zip "$sha" skills
   gh release create vX.Y.Z /tmp/video-edit.zip --target "$sha" \
     --title "video-edit vX.Y.Z" --notes-file <notes>
   ```

   The notes explain what changed, why it changed, and how it was verified. For visual and rendering workflow changes, include paired before-and-after screenshots and measured results with their scope. Use matching frames where possible and crop personal details before attaching the images. End the notes with `Merged in #<n>`. The archive holds `skills/` under a `video-edit/` folder. Before v4.0.0 it held `SKILL.md` and `references/` (under `vlog-edit/` before v2.0.0).

7. **Check that the installed copies moved,** or the change is released but not in use. On a machine with the update timer, `scripts/update.sh` runs every hour: it replaces each `~/.agents/skills/<name>` with that skill from the latest release, links it from `~/.claude/skills/<name>`, and moves the git checkout to the release. To update at once, run it by hand. It skips a checkout that has local changes, local commits or another branch checked out, because another session is editing there: leave it and tell cbosle. The installed copies are still updated in that case. It does not delete a skill that a release drops: remove that folder and its link by hand.

   | Where | Kind | Updated by |
   |---|---|---|
   | Surface `~/.local/share/video-edit` and `~/.agents/skills/video-edit*` | checkout and installed copies; verify the resolved `~/.claude/skills/` links too | the learner runs `scripts/update.sh` after release |
   | claude-host `~/.local/share/video-edit` | git checkout of `main` | the timer |
   | claude-host `~/.agents/skills/video-edit*`, linked from `~/.claude/skills/` | one extracted copy per skill | the timer |
   | dellpro `~/.local/share/video-edit` | git checkout of `main` | the timer |
   | dellpro `~/.agents/skills/video-edit*`, linked from `~/.claude/skills/` | one extracted copy per skill | the timer |

   On a new machine, run the two commands in `README.md`. They need git, a signed-in `gh`, rsync and tar, and a systemd user manager for the timer. Git must reach `origin` without a prompt: an HTTPS remote with `gh auth setup-git` works inside a timer, an SSH remote only if the key needs no agent. On a machine nobody is logged in to, the timer only runs with `loginctl enable-linger`. The timer's log is `journalctl --user -u video-edit-update`.

   The script updates itself along with the skills, so a published release runs on every machine with the timer within the hour. That is one more reason nothing reaches `main` without a review.

## Moving a machine to several skills (v4.0.0)

Until v3.0.0 the repository was one skill, and its git checkout was the skill itself, in `~/.claude/skills/video-edit` (`vlog-edit` before v2.0.0). From v4.0.0 it holds one folder per skill in `skills/`, and the checkout lives in `~/.local/share/video-edit`. An old update script cannot install the new layout (its `git archive` of `SKILL.md references` fails), so an old install with an extracted copy in `~/.agents/skills/video-edit` stays at v3.0.0 until the machine is moved. An old install without one fast-forwards its checkout to v4.0.0, and the skill disappears, because the repository root has no `SKILL.md` any more. Move each machine once, right after the release:

```bash
gh repo clone Cyberoiide/video-edit ~/.local/share/video-edit
~/.local/share/video-edit/scripts/migrate_v4.sh --install
```

`gh repo clone` uses the machine's own git protocol (SSH on dellpro) and fetches the release tags. The script checks every old install before changing anything, and stops if an old checkout has local changes, unpushed commits or linked worktrees, or if a folder it would move is not an old install. It then checks that `gh`, the network and the release tag work, stops the old timers, moves the old checkout, old copies and the merged `faceless-shorts` skill to `~/.local/share/video-edit-old/` (never deletes them), and runs `update.sh`. It is safe to re-run. Once the new skills work, offer cbosle to delete `~/.local/share/video-edit-old/`. With `--install`, every moved machine gets the hourly timer, dellpro included.

## Changing the update script

`scripts/` is not part of the release archive; it reaches a machine through the git checkout. After a change to `scripts/update.sh` or `scripts/migrate_v4.sh`, run `bash scripts/test_update.sh`. It needs no network: it builds a fake origin with two releases and checks that the checkout and every skill copy move and get linked, that a second run changes nothing, that a checkout with local changes is left alone, and that a folder that is not the skill is never overwritten. It also runs the migration on a fake old machine.
