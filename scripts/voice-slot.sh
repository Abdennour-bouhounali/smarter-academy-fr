#!/bin/bash
# voice-slot.sh <the voice command and its arguments> : runs at most VOICE_SLOTS (default 2) lessons' voices at once.
# The founder, 2026-12-12, after five voices at once (each with its ear.py check, ~3.5 cores) pushed the load to 20 of 16
# and held every other job at the gate: « generate lessons and in the same time generate the voice of others ». So voices
# queue on their own locks while the other lessons go on being coded and walked; each voice also passes the gate at its
# real weight (4 threads). One slot made voices the bottleneck (five waiting, ~20 min each): two slots, both gated.
#   bash scripts/voice-slot.sh node scripts/voice/generate-voice.mjs --script <story.js> --out <dir> [--missing]
# A --count (no sound made, no ear) needs no slot: run it directly.
[ $# -gt 0 ] || { echo "usage: voice-slot.sh <voice command…>" >&2; exit 2; }
D=${XDG_RUNTIME_DIR:-/tmp}; HERE=$(cd "$(dirname "$0")" && pwd); N=${VOICE_SLOTS:-2}
said=
while :; do
  for i in $(seq 1 "$N"); do
    lock="$D/smarter-voice.lock"; [ "$i" -gt 1 ] && lock="$D/smarter-voice-$i.lock"
    exec 8>"$lock"
    if flock -n 8; then
      bash "$HERE/wait-heavy.sh" 1500 4
      "$@"; exit $?
    fi
    exec 8>&-
  done
  [ -n "$said" ] || { echo "voice slots busy ($N): waiting…"; said=1; }
  sleep 10
done
