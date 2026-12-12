#!/bin/bash
# voice-slot.sh <the voice command and its arguments> : runs ONE lesson's voice at a time on this machine.
# The founder, 2026-12-12, after five voices at once (each with its ear.py check, ~3.5 cores) pushed the load to 20 of 16
# and held every other job at the gate: « generate lessons and in the same time generate the voice of others ». So voices
# queue on their own lock, one after the other, while the other lessons go on being coded and walked; each voice also
# passes the gate at its real weight (4 threads).
#   bash scripts/voice-slot.sh node scripts/voice/generate-voice.mjs --script <story.js> --out <dir> [--missing]
# A --count (no sound made, no ear) needs no slot: run it directly.
[ $# -gt 0 ] || { echo "usage: voice-slot.sh <voice command…>" >&2; exit 2; }
D=${XDG_RUNTIME_DIR:-/tmp}; HERE=$(cd "$(dirname "$0")" && pwd)
exec 8>"$D/smarter-voice.lock"
flock -n 8 || { echo "voice slot busy: waiting for the voice before this one…"; flock 8; }
bash "$HERE/wait-heavy.sh" 1500 4
"$@"
