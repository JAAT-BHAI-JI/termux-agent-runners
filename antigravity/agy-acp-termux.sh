#!/data/data/com.termux/files/usr/bin/bash
source /data/data/com.termux/files/usr/etc/profile

# Kill any older agy acp instance before starting a new one (prevents 5x 200MB pileups)
pkill -9 -f "/.local/bin/agy acp" 2>/dev/null

export HOME="/data/data/com.termux/files/home"
export TMPDIR="/data/data/com.termux/files/usr/tmp"
export PREFIX="/data/data/com.termux/files/usr"
export PATH="/data/data/com.termux/files/usr/bin:/data/data/com.termux/files/home/.local/bin:$PATH"

export GOGC=20
export GOMEMLIMIT=24MiB
export GOMAXPROCS=1
export GODEBUG=madvdontneed=1,scavtrace=0

mkdir -p "$TMPDIR/agy-empty"
cd "$TMPDIR/agy-empty" || exit 1

exec /data/data/com.termux/files/home/.local/bin/agy acp --disable-telemetry "$@"
