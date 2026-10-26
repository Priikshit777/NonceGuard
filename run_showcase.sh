#!/usr/bin/env bash
# NonceGuard Showcase Launcher Shortcut
set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec python3 "${SCRIPT_DIR}/showcase/serve.py" "$@"
