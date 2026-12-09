---
name: chezmoi-dotfiles
description: How to back up, manage, and push cbosle's dotfiles with chezmoi + GitHub. Use whenever the user wants to add/track a config file, back up dotfiles, sync or apply dotfiles, edit a tracked config, commit/push dotfile changes, set up chezmoi on a new machine, or asks about their dotfiles repo. Also trigger on mentions of chezmoi, ~/.config backups, "track this config", or the dotfiles GitHub repo — even if chezmoi isn't named explicitly.
---

# chezmoi dotfiles (cbosle)

chezmoi manages this machine's dotfiles as a git repo. The **source** lives in
`~/.local/share/chezmoi` (a real git repo); your **home** files (`~/.zshrc`,
`~/.config/...`) are the live copies. `chezmoi add` copies a live file *into* the
source; `chezmoi apply` copies the source *back out* to home.

## Setup facts (this machine)

- Source dir: `~/.local/share/chezmoi`
- Remote: `git@github.com:Cyberoiide/dotfiles.git` (branch `main`)
- SSH: `github.com` uses `~/.ssh/id_ed25519_github` (see `~/.ssh/config`)
- Source-file naming: `~/.zshrc` → `dot_zshrc`, `~/.config/sway` → `dot_config/sway`,
  private files get a `private_` prefix, executables `executable_`. chezmoi handles
  this automatically — don't rename by hand.

## The golden rule: secrets never enter the source

Before adding anything or committing, **scan for secrets**. GitHub push protection
will block a push containing a token, and a leaked secret in git history is
permanent even after deletion.

- Real secrets (tokens, keys, passwords) live in `~/.config/zsh/secrets.zsh`
  (untracked, chmod 600, listed in `.chezmoiignore`). `.zshrc` sources it and
  references the vars (`$HEKA_GITLAB_TOKEN`, etc.) — never inline literals.
- To add a new secret: put the literal in `~/.config/zsh/secrets.zsh`, reference
  the var in the tracked file, `chezmoi add` the tracked file.
- Always run this before committing:
  ```bash
  cd ~/.local/share/chezmoi
  grep -rlIE "glpat-|gho_[A-Za-z0-9]|ghp_[A-Za-z0-9]|AKIA[A-Z0-9]|-----BEGIN|xox[baprs]-" . --exclude-dir=.git 2>/dev/null || echo CLEAN
  ```

## Daily workflow

### Track a new / changed file
```bash
chezmoi add ~/.config/foo/bar.conf     # copy live file into source
chezmoi diff                            # preview what apply would change (safe)
```
`chezmoi add` on an already-tracked file re-imports the current live version — this
is how you capture edits made directly in `~`.

### Edit a tracked file
Prefer editing the live file then `chezmoi add`, OR edit the source then apply:
```bash
chezmoi edit ~/.zshrc     # opens the SOURCE file in $EDITOR
chezmoi apply             # writes changes back to ~/.zshrc
```

### What NOT to add
`~/.config` holds app state and caches, not just config. Do **not** add:
- App state/caches: browsers (`BraveSoftware`, `mozilla`, `microsoft-edge`),
  `Code - OSS`, `~/.config/Claude` (Claude **Desktop** app cache, 600M+),
  `spotify`, `chezmoi` itself
- Secret stores: `gh/`, `glab-cli/`, `netbird/`
- Binaries / runtime state: wallpaper PNGs, `go/telemetry`, log files

When adding a directory that pulls in junk, remove it from the source afterward
(`rm` inside `~/.local/share/chezmoi/dot_config/...`) and add a matching rule to
`.chezmoiignore` so `apply` never recreates it and future `add`s skip it.

### Claude Code config (`~/.claude`)
Tracked (real config): `CLAUDE.md`, `RTK.md`, `settings.json`, `skills/`, `hooks/`.
`~/.claude` is a mix of config and heavy runtime state — add only the config, the
same way you'd curate `~/.config`:
```bash
chezmoi add ~/.claude/CLAUDE.md ~/.claude/RTK.md ~/.claude/settings.json \
            ~/.claude/skills ~/.claude/hooks
```
Do **not** add (all ignored in `.chezmoiignore`):
- `.credentials.json` — auth secret, never commit
- `settings.local.json` — machine-specific by convention (the `.local` suffix)
- Caches / runtime state: `plugins/` (100M+, re-downloadable), `security/`,
  `projects/`, `sessions/`, `session-env/`, `jobs/`, `cache/`, `paste-cache/`,
  `file-history/`, `shell-snapshots/`, `backups/`, `telemetry/`, `daemon/`,
  `ide/`, `downloads/`, `plans/`

Note: `~/.claude` (Claude **Code**) ≠ `~/.config/Claude` (Claude **Desktop** cache).
Track the former's config; never the latter.
`settings.json` carries machine-specific values (AWS profile, `/home/cbosle` paths)
— fine for a personal backup, but adjust on a new machine.

## Commit and push

Work inside the source repo. Commit in **small logical groups** (one concern per
commit), not one giant commit. **Never mention Claude / AI in commit messages.**

```bash
cd ~/.local/share/chezmoi      # or: chezmoi cd
# ... after the secret scan above passes ...
git add dot_config/sway
git commit -m "Add sway WM config"
git add dot_config/waybar dot_config/mako
git commit -m "Add waybar and mako configs"
git push -u origin main
```

If `git push` is rejected by GitHub push protection, a secret is in a commit —
**do not click the allow-secret URL**. Remove the secret from the file, move it to
`secrets.zsh`, and rewrite the offending commit (`git commit --amend` if it's the
last/only commit, otherwise rebase). Re-scan, then push.

## New machine (restore)
```bash
sh -c "$(curl -fsLS get.chezmoi.io)" -- init --apply Cyberoiide
```
Then recreate `~/.config/zsh/secrets.zsh` by hand (it's not in the repo) with the
current rotated tokens.

Re-register Claude Code MCP servers (`~/.claude.json` is runtime state, not tracked):
```bash
claude mcp add affine -- affine-mcp
claude mcp add --transport http outline https://wiki.sia.partners/mcp
# Darkfindr Outline has no dynamic client registration → API-key header, not OAuth.
# Key comes from secrets.zsh ($OUTLINE_DARKFINDR_API_KEY).
claude mcp add --scope user --transport http outline-darkfindr https://docs.quiet-mind.io/mcp \
  -H "Authorization: Bearer $OUTLINE_DARKFINDR_API_KEY"
```

### Skills: every machine, Claude Code and Codex
Codex reads user skills from `~/.agents/skills` (it follows symlinks), Claude Code
from `~/.claude/skills`. Each skill is real in one of them and linked from the other,
on the laptop, surface and claude-host alike:
- **Lock-managed** (`npx skills`, sources in `~/.agents/.skill-lock.json`: remotion,
  supabase, antialgorithm, apple-design, design-taste-frontend…): real in
  `~/.agents/skills`, linked into `~/.claude/skills` by the tool. Not in chezmoi. On a
  machine that lacks one: `npx skills add <source> -g -a codex -a claude-code -y -s <name>`.
- **Hand-made** (affine-mcp, ig-*, web-search, darkfindr, glab-cli…): real in
  `~/.claude/skills`, tracked; `~/.agents/skills/<name>` is a tracked symlink
  `../../.claude/skills/<name>`. video-edit-* and composio-cli are the other way round.
- caveman-*: `~/.agents/skills` only (Claude has the caveman plugin).
- ponytail, logo-design: Codex links into the Claude plugin marketplaces
  (`symlink_*.tmpl`; logo-design falls back to claude-host's `~/.claude/skills` copy).
- Git repos, per machine, untracked: clear-ui (laptop: link to `~/Developer/clear-ui`;
  elsewhere `npx skills add Cyberoiide/clear-ui`), codixel (`npx skills add
  mankidev/codixel` off the laptop), tiktok-to-maps (private: `git clone` where github
  ssh works; claude-host has a copy). Their Codex link is made by hand on the laptop.
Old copies in `~/.codex/skills` (pre-`.agents` Codex) moved to
`~/.codex/skills-old-20261209`; keep only `.system` there.
New hand-made skill: write it in `~/.claude/skills/<name>`, then
`ln -s ../../.claude/skills/<name> ~/.agents/skills/<name>` and
`chezmoi add ~/.claude/skills/<name> ~/.agents/skills/<name>`.

### claude-host (cloud EC2) — skills and teams-lite
claude-host (`ssh claude-host`, user `claude`) also runs chezmoi on this repo, but a
`{{ if eq .chezmoi.username "claude" }}` block in `.chezmoiignore` limits it to
every skill (`.claude/skills/**`, `.agents/**`) plus `~/.local/bin/teams-post`,
`teams-mr-posted` and the teams-lite drop-ins. The laptop's `.ssh`, `.aws`, `.kube`,
`.zshrc` never land there. A file that must differ per host is a `.tmpl` with
`{{ if eq .chezmoi.username "claude" }}` (see `executable_teams-post.tmpl`).

After pushing from the laptop, update the host:
```bash
ssh claude-host
chezmoi update
```
Its `~/.config/chezmoi/chezmoi.toml` sets `umask = 0o022` (the host's default umask
would make `~/.claude` group-writable).

### surface (Debian homelab box) — coding setup
surface (`ssh surface`, user `bosle`) runs chezmoi on this repo too. A
`{{ if eq .chezmoi.username "bosle" }}` block in `.chezmoiignore` gives it the
coding setup only: `~/.claude` config (CLAUDE.md, RTK.md, settings.json, hooks,
rules, skills), `~/.agents/skills`, `~/.aws/config`, `~/.kube/config`,
`~/.config/rtk`, plus two surface-only files:
- `dot_zshenv` — PATH (`~/.local/bin`, `~/.npm-global/bin`), sources
  `~/.config/zsh/secrets.zsh`, kube aliases. Surface's `~/.zshrc` is owned by
  Ansible (homelab `server_shell` role), so shell additions go here, not there.

Bedrock env on surface lives in `/etc/claude-code/managed-settings.json` (root,
outside chezmoi): `CLAUDE_CODE_USE_BEDROCK`, `AWS_PROFILE=code-assist-admin`,
`AWS_REGION`, `ANTHROPIC_DEFAULT_OPUS_MODEL`, and a device-code `awsAuthRefresh`.
Not `~/.claude/settings.local.json`: Claude reads that only when the project is
`~` itself. The laptop gets the same env from T3 provider settings and ccflip's
`~/.claude/bedrock.env`.

T3 on surface (`t3code.service`, user unit) needs more than that, because it judges
"signed in" from the Agent SDK init result, which only sees the real process env:
- Claude provider binary = `claude-bedrock` (set in `~/.t3/userdata/settings.json`
  → `providerInstances.claudeAgent.config.binaryPath`). It's a hand-made sh wrapper
  in `~/.local/bin` that sources `~/.claude/bedrock.env` and `secrets.zsh` (github
  plugin MCP reads `$GITHUB_PERSONAL_ACCESS_TOKEN`), then execs `claude`.
- `/usr/local/bin/claude-bedrock` symlink (root): `t3 serve` resolves binary names
  on its own PATH (`/usr/local/bin:/usr/bin:/bin`), not the login shell's.
- `~/.config/systemd/user/t3code.service.d/path.conf` adds `~/.local/bin` etc.
  (that's how T3 finds `codex`).
- Grafana plugin MCP runs `docker`: `bosle` is in the `docker` group, plus a
  `setfacl u:bosle:rw /var/run/docker.sock` until the user manager restarts (the
  ACL is lost when docker restarts; the group then covers it).
After changing any of it: `systemctl --user restart t3code.service`, then wait about
90 s for the relay tunnel before T3 answers again.

Hook and statusline commands in `settings.json` use `$HOME`, never `/home/cbosle`,
so they work for every user. Tools on surface are user-level binaries in
`~/.local/bin` (no sudo); codex is in `~/.npm-global`.

After pushing from the laptop: `ssh surface chezmoi update --force` (Claude rewrites
surface's `settings.json` on plugin installs; the repo version wins).

Work shell helpers (`gitlab`, `setup-helm`, `getme`, `bastion`, `stratumn`) live in
the tracked `~/.config/zsh/work.zsh`, sourced by the laptop's `.zshrc` and surface's
`.zshenv`. Edit them there, not in `.zshrc`.

Surface state that is NOT in the repo (copied by hand; redo on a rebuild):
- `~/.config/zsh/secrets.zsh`, `~/.config/glab-cli/config.yml`, `~/.config/affine-mcp/`
- git SSH keys (github, heka and stratumn GitLab) + their `~/.ssh/config` blocks
  (no `ProxyJump hetzner` there: surface reaches port 22 directly)
- `~/.claude.json` `mcpServers` and `~/.claude/.credentials.json` `mcpOAuth` /
  `pluginSecrets`, merged from the laptop; Docket MCP in `~/.codex/config.toml`
- `~/.codex/auth.json` (API key), `~/.stratumn/config`
- stratumn CLI snapshot in `~/.local/share/stratumn-cli` (`STRATUMN_CLI_DIR`); the
  CLI is not on master. Refresh: `rsync -a --delete --exclude node_modules
  ~/stratumn/stratumn/platform/stratumn/tooling/cli/ surface:.local/share/stratumn-cli/`
  then `bun install` there.
- AWS SSO: surface never logs in. The laptop's `sso-guard push` (`sso-push.path`)
  sends access tokens only to every host in `SSO_GUARD_PUSH` in
  `~/.config/ccflip/policy.env` (`claude-host surface`); surface runs
  `~/.local/bin/sso-guard receive`. Never copy the laptop's full `~/.aws/sso/cache`
  there: its refresh token would rotate the laptop's.

### Known gaps (audit 2026-12-09)

**ccflip on surface (2026-12-09): installed, Bedrock tier only.**
- `~/Projects/ccflip` + `install.sh`, claude-swap pinned to `0.25.0` (the laptop's;
  ccflip is tested against it). `cswap-auto` and `ccflip-watch` units run.
  `install.sh` links `bin/aws`; it is removed again on surface (it would start a
  login on a box that must never log in).
- `~/.config/ccflip/policy.env`: the laptop's, without `SSO_GUARD_PUSH`.
- `~/.claude/bedrock.env`: the tier env, plus `ANTHROPIC_DEFAULT_OPUS_MODEL`.
- Shim: `~/.local/lib/ccflip-shim/claude` -> `bin/claude-shim`, first on PATH in
  `dot_zshenv` and in `t3code.service.d/path.conf`. Every bare `claude` goes
  through ccflip.
- T3 binary path: `/home/bosle/.local/bin/claude-t3` (sources `secrets.zsh`, execs
  ccflip). Replaces `claude-bedrock`; backup in `settings.json.bak-ccflip`.
  `/usr/local/bin/claude-bedrock` (root) is now unused.
- No account in cswap yet, so every launch logs
  `ccflip: no usable subscription account -> Bedrock`.
To finish, in this order:
1. On the laptop: `claude setup-token` as the sia account, then on surface
   `cswap add-token <token>` and `cswap map <sia email> /home/bosle`. The map
   matters: a setup-token account can't read the usage API, and ccflip uses such
   an account only for its own mapped dirs.
2. sudo on surface: remove the `env` block from
   `/etc/claude-code/managed-settings.json` (keep `awsAuthRefresh`). Managed env is
   applied inside claude after ccflip unsets it, so it forces Bedrock on every
   launch. Do this only after step 1: one claude-mem worker has no shim on PATH and
   no Bedrock env, and it relies on the managed env.
3. `rm /usr/local/bin/claude-bedrock ~/.local/bin/claude-bedrock`.

**Laptop sia login is dead (2026-12-09).** `~/.claude/.credentials.json` has
`expiresAt: 0`, and `cswap list` shows sia as `no credentials`. `ccflip who` shows every
laptop session on Bedrock. Fix: `/login` as sia in `claude`, then `cswap add`.

**Laptop config not in the repo** (lost on a rebuild):
- `~/.claude/bedrock.env`, `~/.config/ccflip/policy.env` (no secrets)
- `sso-push.path`, `sso-push.service`, `ccflip-watch.service`, `cswap-auto.service`
  (install.sh copies the last two; the sso-push pair is manual), the `ccflip`,
  `ccflip-watch`, `ccflip-statusline`, `aws` symlinks (install.sh makes them)
- LiteLLM Bedrock gateway: `~/.config/litellm/config.yaml`, `gpt56_bedrock.py`,
  `litellm-bedrock.service`, `~/.local/bin/claudex`. `~/.config/litellm/env` has
  the master key: secrets.zsh territory, not the repo.
- `docket-agent.service`

**Leftovers.** surface has a failed transient `aws-sso-login.service` from 2026-12-05
(a device-code login nobody answered). The managed `awsAuthRefresh` starts one each
time the pushed token lapses. A device-code login there would also create
surface's own refresh token, against the "surface never logs in" rule.
claude-host has `ccflip` but no `cswap`.

### System files chezmoi can't track (`/etc`, out of `$HOME`)
chezmoi only manages paths under `$HOME` — `chezmoi target-path /etc/...` errors
with "not in ~/.local/share/chezmoi". Anything outside home needs manual redo on a
new machine. Current one:

- **pam_faillock disabled** in `/etc/pam.d/system-auth` (all 3 `pam_faillock.so`
  lines commented out) — prevents soft-locking yourself out after N wrong
  passwords at gtklock/login/sudo. Re-apply on a new machine:
  ```bash
  sudo sed -i -E 's/^(auth.*pam_faillock\.so.*)$/# \1/' /etc/pam.d/system-auth
  ```
  Note: a `pambase` package update can silently restore the original file —
  re-check this after major system upgrades.

## Verify before pushing (checklist)
1. Secret scan prints `CLEAN`.
2. `git status` shows only intended files; no app-state dirs or binaries.
3. `git log --oneline` messages are descriptive and Claude-free.
4. `du -sh --exclude=.git ~/.local/share/chezmoi` is small (KB, not MB) unless
   binaries were intentionally included.
