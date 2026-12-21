# Contributing to termux-agent-runners

Contributions for Termux/Android compatibility, safer updaters, and memory-management improvements are welcome.

## Guidelines

1. Never hardcode API keys, tokens, or personal credentials in scripts. Use environment variables.
2. Keep scripts POSIX `sh` or `bash` compatible with Termux coreutils.
3. Run syntax checks before opening a PR:
   ```bash
   sh -n omp/omp opencode/opencode
   bash -n omp/omp-update antigravity/agy antigravity/agy-acp-termux.sh antigravity/agy-kimi install.sh
   node --check omp/extensions/android-file-picker.js
   ```
