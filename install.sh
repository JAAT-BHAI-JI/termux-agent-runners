#!/usr/bin/env bash
set -euo pipefail

DRY_RUN=0
if [ "${1:-}" = "--dry-run" ]; then
  DRY_RUN=1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BIN_DIR="${HOME}/bin"
LOCAL_BIN_DIR="${HOME}/.local/bin"
OMP_EXT_DIR="${HOME}/.omp/agent/extensions"

install_file() {
  local src="$1"
  local dst="$2"
  local mode="$3"
  if [ "$DRY_RUN" -eq 1 ]; then
    echo "[dry-run] install -m $mode $src -> $dst"
  else
    mkdir -p "$(dirname "$dst")"
    cp "$src" "$dst"
    chmod "$mode" "$dst"
    echo "installed $dst"
  fi
}

install_file "$SCRIPT_DIR/omp/omp" "$BIN_DIR/omp" 755
install_file "$SCRIPT_DIR/omp/omp-update" "$LOCAL_BIN_DIR/omp-update" 700
install_file "$SCRIPT_DIR/omp/extensions/android-file-picker.js" "$OMP_EXT_DIR/android-file-picker.js" 644
install_file "$SCRIPT_DIR/opencode/opencode" "$BIN_DIR/opencode" 700
install_file "$SCRIPT_DIR/antigravity/agy" "$LOCAL_BIN_DIR/agy" 700
install_file "$SCRIPT_DIR/antigravity/agy-acp-termux.sh" "$LOCAL_BIN_DIR/agy-acp-termux.sh" 700
install_file "$SCRIPT_DIR/antigravity/agy-kimi" "$LOCAL_BIN_DIR/agy-kimi" 700
