#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
SRC_DIR="$REPO_ROOT/skills"

DEST_DIR="$HOME/.gemini/config/skills"
if [[ "${1:-}" == "--workspace" ]]; then
  if [[ -z "${2:-}" ]]; then
    echo "Usage: $0 [--workspace <project-dir>]" >&2
    exit 1
  fi
  DEST_DIR="$2/.agents/skills"
fi

mkdir -p "$DEST_DIR"

count=0
for skill_path in "$SRC_DIR"/*/; do
  skill_name="$(basename "$skill_path")"
  rm -rf "$DEST_DIR/$skill_name"
  cp -R "$skill_path" "$DEST_DIR/$skill_name"
  echo "Installed: $skill_name -> $DEST_DIR/$skill_name"
  count=$((count + 1))
done

echo ""
echo "Done! Installed $count skills into $DEST_DIR"
