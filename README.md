# termux-agent-runners

Termux/Android (ARM64) runner wrappers, glibc loaders, memory-capped launchers, and verified updaters for AI coding agents:

- **OMP (`omp/`)** — glibc-backed launcher (`omp`), SHA-256 verified updater (`omp-update`), and Android SAF file-picker extension (`extensions/android-file-picker.js`).
- **OpenCode (`opencode/`)** — glibc-backed launcher with background `serve` daemon management (`start`/`stop`/`restart`/`status`) and npm tarball updater (`opencode`).
- **Antigravity (`antigravity/`)** — V8 memory-capped launcher with duplicate-process cleanup (`agy`), Go-memory-capped ACP runner (`agy-acp-termux.sh`), and local gateway launcher (`agy-kimi`).
- **Pi (`pi/`)** — Termux setup notes for `@earendil-works/pi-coding-agent` and shared skills layout.

## Why This Exists

Running modern AI coding CLIs on Android Termux hits several platform constraints:
- Prebuilt Linux ARM64 glibc binaries need `ld-linux-aarch64.so.1` with `LD_PRELOAD` unset and `UV_THREADPOOL_SIZE=2`.
- Memory-constrained devices need explicit V8 (`--max-old-space-size=128`) and Go (`GOMEMLIMIT=24MiB`, `GOGC=20`, `GOMAXPROCS=1`) limits plus duplicate-process cleanup.
- Updaters must verify SHA-256 digests and smoke-test staged binaries before replacing working installs.

## Prerequisites

- Android Termux (`aarch64`) with `glibc-repo` (`ld-linux-aarch64.so.1` in `$PREFIX/glibc/lib`) for `omp` and `opencode`
- `curl`, `tar`, `sha256sum`, `python3`, `nodejs` (for `opencode` npm lookup and `android-file-picker.js`)

## Quickstart

Preview what would be installed without modifying anything:

```bash
./install.sh --dry-run
```

Install wrappers into `~/bin` and `~/.local/bin`:

```bash
./install.sh
```

Ensure `~/bin` and `~/.local/bin` are in your `PATH`.

## Components

| Component | Path | Purpose |
|---|---|---|
| `omp` | `omp/omp` | Runs `omp.bin` via Termux glibc loader; delegates `update` to `omp-update` |
| `omp-update` | `omp/omp-update` | Downloads latest `can1357/oh-my-pi` ARM64 release, verifies SHA-256, smoke-tests, and atomically swaps |
| `android-file-picker.js` | `omp/extensions/android-file-picker.js` | OMP extension for picking Android files on Termux |
| `opencode` | `opencode/opencode` | Runs `opencode` via glibc, manages background `serve` daemon, and supports `opencode update` |
| `agy` | `antigravity/agy` | Caps V8 heap (`128 MB`) and cleans up stale `agy.real` processes |
| `agy-acp-termux.sh` | `antigravity/agy-acp-termux.sh` | Runs `agy acp --disable-telemetry` with strict Go/V8 memory bounds |
| `agy-kimi` | `antigravity/agy-kimi` | Routes `agy` through a local OpenAI-compatible gateway (`AGY_LLM_GATEWAY_API_KEY` required) |

## License

[MIT](LICENSE)
