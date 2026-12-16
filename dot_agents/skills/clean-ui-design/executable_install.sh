#!/usr/bin/env bash
# Install the clean-ui-design skill into OpenCode and Claude Code by symlinking
# this repository into their skills directories. Re-run after moving the repo.
#
#   ./install.sh              install (symlink)
#   ./install.sh --uninstall  remove the symlinks
#   ./install.sh --copy       install by copying instead of symlinking
set -euo pipefail

SKILL_NAME="clean-ui-design"
REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" && pwd)"

# tool skills directories (add more here if needed)
TARGETS=(
  "$HOME/.config/opencode/skills"   # OpenCode
  "$HOME/.claude/skills"            # Claude Code
)

MODE="link"
case "${1:-}" in
  --uninstall) MODE="uninstall" ;;
  --copy)      MODE="copy" ;;
  "" )         MODE="link" ;;
  *) echo "Unknown option: $1"; echo "Usage: ./install.sh [--uninstall|--copy]"; exit 1 ;;
esac

for base in "${TARGETS[@]}"; do
  target="$base/$SKILL_NAME"
  mkdir -p "$base"

  # always clear an existing entry first (link, dir, or file)
  if [ -L "$target" ] || [ -e "$target" ]; then
    rm -rf "$target"
  fi

  case "$MODE" in
    uninstall)
      echo "removed  $target"
      ;;
    copy)
      cp -R "$REPO_DIR" "$target"
      rm -rf "$target/.git"
      echo "copied   $REPO_DIR -> $target"
      ;;
    link)
      ln -s "$REPO_DIR" "$target"
      echo "linked   $target -> $REPO_DIR"
      ;;
  esac
done

if [ "$MODE" != "uninstall" ]; then
  echo
  echo "Done. Skill '$SKILL_NAME' is installed for OpenCode and Claude Code."
  echo "Restart your agent (or reload skills) to pick it up."
fi
