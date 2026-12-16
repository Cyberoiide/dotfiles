# Clean UI Design

[![skills.sh](https://skills.sh/b/theophile-wallez/clean-ui-design)](https://skills.sh/theophile-wallez/clean-ui-design)

A compact, opinionated design system for building **calm, high-craft product UI** —
dashboards, SaaS web apps, admin panels, and mobile apps.

**This repo is itself an installable agent skill.** It works with **OpenCode**, **Claude Code**,
and 70+ other agents (all read the same `SKILL.md` format). Install it in one command on any machine.

The philosophy in one line: **neutral-first, restrained color, obsessive spacing, thin icons,
big bold numbers, and surfaces separated by fine shadows instead of borders.**

> Simple systems make polished products.

## What's inside

- **[SKILL.md](./SKILL.md)** — the skill (agent-readable): the full system — typography, color, spacing,
  radius, shadows, iconography, component patterns, implementation defaults, and a ship checklist.
- **[examples/](./examples/)** — self-contained HTML demos (Tailwind CDN) you can open in a browser:
  - `dashboard-light.html` — light SaaS dashboard
  - `dashboard-dark.html` — dark dashboard
  - `mobile-app.html` — iOS-style mobile screen
  - `landing-redesign.html` — editorial landing / onboarding hero

Rendered previews live in [`examples/screenshots/`](./examples/screenshots/).

## Install (as a skill)

**Recommended — via the [`skills`](https://skills.sh) CLI** (works with OpenCode, Claude Code, Cursor, Codex, and 70+ agents):

```bash
npx skills add theophile-wallez/clean-ui-design
```

Manage it later with `npx skills list`, `npx skills update`, `npx skills remove clean-ui-design`.

**Alternative — clone + symlink manually:**

```bash
git clone https://github.com/theophile-wallez/clean-ui-design.git
cd clean-ui-design
./install.sh          # symlinks the repo into your OpenCode & Claude Code skills dirs
```

`install.sh` symlinks so the skill stays in sync with the repo — `git pull` updates it everywhere:

- OpenCode → `~/.config/opencode/skills/clean-ui-design`
- Claude Code → `~/.claude/skills/clean-ui-design`

Both tools use the same `SKILL.md` (frontmatter `name` + `description`), so a single file is
cross-compatible — no separate `AGENTS.md`/`CLAUDE.md` needed for the skill itself.
Uninstall with `./install.sh --uninstall`.

## Quick start (the 60-second version)

1. **Neutral-first.** ~90% of the UI is white/near-white and gray (Tailwind `zinc`/`neutral`).
   Color appears only for the primary action, status, and one data highlight. One accent per screen.
2. **Type:** Inter or SF Pro, weights **400/500** only (600 rare). Slight negative tracking (`-0.15px`).
   Keep the scale tiny — **12 / 13 / 14 / 24px** (base 13–14). Text hierarchy with 3 grays:
   `#292929` → `#5D5D5D` → `#9E9E9E`.
3. **Shadow, not border.** Separate surfaces with a **fine shadow (1px ring + a 1–2px micro-drop)**,
   never a wide blur and never a hard border + shadow together. Put cards on a slightly tinted page
   (two-surface background) so the shadow reads.
4. **Radius:** 6–16px only (commonly 6/8/12). Pills for toggles and primary CTAs.
5. **Icons:** thin (~1.2 stroke), one family, **14px in nav / 20px in cards**, monochrome.
6. **Numbers dominate.** Big, bold metric values with small muted units/labels beside them.

## Preview

**Light dashboard**

![Light dashboard](./examples/screenshots/dashboard-light.png)

**Dark dashboard**

![Dark dashboard](./examples/screenshots/dashboard-dark.png)

**Mobile app & editorial landing**

<p>
  <img src="./examples/screenshots/mobile-app.png" width="46%" alt="Mobile app" />
  &nbsp;
  <img src="./examples/screenshots/landing-redesign.png" width="52%" alt="Editorial landing" />
</p>

## License

MIT — see [LICENSE](./LICENSE).
