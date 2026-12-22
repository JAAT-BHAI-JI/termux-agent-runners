# termux-agent-runners

**Run AI coding agents on Android/Termux (aarch64) without fighting glibc, V8 heap limits, or half-broken updaters.**

![license](https://img.shields.io/badge/license-MIT-green)
![platform](https://img.shields.io/badge/platform-Termux%20%7C%20Android%20arm64-3DDC84)
![language](https://img.shields.io/badge/wrappers-Shell-89e051)
![agents](https://img.shields.io/badge/agents-OMP%20%C2%B7%20OpenCode%20%C2%B7%20Antigravity%20%C2%B7%20Pi-6e56cf)

Prebuilt Linux ARM64 agent binaries assume a normal glibc distro with plenty of RAM. Android does not give you either. These wrappers close that gap: one `install.sh`, three agents working, updates that can't brick a working install.

```bash
git clone https://github.com/JAAT-BHAI-JI/termux-agent-runners.git
cd termux-agent-runners
./install.sh --dry-run   # see exactly what changes
./install.sh             # install into ~/bin and ~/.local/bin
```

## What breaks on Termux, and what this does about it

| Problem on Android | Symptom | Fix in this repo |
|---|---|---|
| Binary needs the Termux glibc loader | `No such file or directory` on a binary that exists | Launchers exec through `ld-linux-aarch64.so.1`, clear `LD_PRELOAD`, set `UV_THREADPOOL_SIZE=2` |
| V8 heap grows until the OOM killer hits | Process silently `Killed` | `--max-old-space-size=128` on Node-based agents |
| Go runtime ignores container-ish limits | Swap thrash, app frozen | `GOMEMLIMIT=24MiB`, `GOGC=20`, `GOMAXPROCS=1` |
| Duplicate processes pile up after a crash | Two daemons, two locks, corrupt state | Stale-process cleanup before every launch |
| Upstream releases are unverified tarballs | A bad update leaves you with nothing | SHA-256 verify → smoke test → atomic swap → rollback on failure |

## What's included

| Agent | Path | What you get |
|---|---|---|
| **OMP** | `omp/` | `omp` glibc launcher, `omp-update` (SHA-256 verified, smoke-tested), Android SAF file picker extension |
| **OpenCode** | `opencode/` | glibc launcher, background `serve` daemon control (`start`/`stop`/`restart`/`status`), npm tarball updater |
| **Antigravity** | `antigravity/` | `agy` with V8 heap cap + duplicate cleanup, `agy-acp-termux.sh` ACP runner, `agy-kimi` local-gateway launcher |
| **Pi** | `pi/` | Setup notes for `@earendil-works/pi-coding-agent` and the shared skills layout |

Nothing is forked or patched. The wrappers fetch upstream binaries and make them behave on Android, so you keep tracking the real releases.

## Requirements

- Termux on Android, `aarch64`
- `glibc-repo` for `omp` and `opencode` — `pkg install glibc-repo` puts `ld-linux-aarch64.so.1` in `$PREFIX/glibc/lib`
- `curl`, `tar`, `sha256sum`, `python3`, `nodejs`

## Per-agent quickstart

```bash
# OMP — launch, then update safely at any time
omp
omp update

# OpenCode — run the daemon and attach
opencode start
opencode status
opencode update

# Antigravity — memory-capped, one process only
agy

# Antigravity over a local OpenAI-compatible gateway
export AGY_LLM_GATEWAY_API_KEY=...
agy-kimi
```

## Troubleshooting

**`ld-linux-aarch64.so.1: not found`** — `pkg install glibc-repo`, then confirm `ls $PREFIX/glibc/lib/ld-linux-aarch64.so.1`.

**Process gets `Killed` right after starting** — lower the heap cap in the wrapper (`--max-old-space-size=96`) or close other Android apps; 128 MB is a working ceiling, not a floor.

**`omp update` refuses to install** — that's the smoke test doing its job. The staged binary failed to run, the old one is still in place. Re-run and check `curl` connectivity.

**Two `agy` processes** — run `agy` once; it cleans up stale processes before launching a new one.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md). Issues with your device model, Android version, and `termux-info` output are genuinely useful — Android memory behaviour varies a lot by OEM.

## License

[MIT](LICENSE)
