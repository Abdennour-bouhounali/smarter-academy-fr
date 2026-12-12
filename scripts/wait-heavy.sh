#!/bin/bash
# wait-heavy.sh [MB the job needs, default 2500] [threads it needs, default 5] : returns when the machine can take ONE
# MORE heavy job. The founder,
# 2026-12-11: « forget about the battery, forget also about the number of parallel tasks: just watch the ram and cpu
# always and be sure do not surpass them ». So only two limits, and no count of jobs:
#   memory      the job must leave 2 GB available
#   processor   the load of the last minute PLUS the threads the job will take stays under 85 % of the threads (a walk
#               with its twin takes about 5: two browsers at 130 % each and its node; measured 2026-12-11, three walks admitted one by one on the
#               load alone reached 21 of 16 once they ran)
# Admissions are 60 s apart, so that each one sees the weight of the one before. FAKE_MEM / FAKE_LOAD serve a test.
NEED=${1:-2500}; CPU=${2:-5}; D=${XDG_RUNTIME_DIR:-/tmp}
why=''
ok() {
  mem=${FAKE_MEM:-$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo)}
  # the load of the last minute lags behind jobs just started (2026-12-12 04:01: four walks and a voice admitted one by
  # one reached 21 of 16): take the larger of it and the cores the running processes use now
  busy=$(ps -eo pcpu= | awk '{s+=$1} END{printf "%.2f", s/100}')
  # a walk swings between idle and ~5 cores (four of them measured at 16.4 cores, 2026-12-12 04:35), so each walk
  # running counts at least 4 even in a quiet moment
  walks=$(pgrep -fc '^node e2e/[a-z-]+\.mjs' || true)
  load=${FAKE_LOAD:-$(awk -v a="$(cut -d' ' -f1 /proc/loadavg)" -v b="$busy" -v w="$walks" 'BEGIN{m=(a>b)?a:b; if (4*w>m) m=4*w; print m}')}
  why=''
  [ $((mem - NEED)) -lt 2000 ] && why="memory $mem MB for $NEED"
  awk -v l="$load" -v n="$CPU" -v c="$(nproc)" 'BEGIN{exit !(l + n > c*0.85)}' && why="$why; load $load + $CPU of $(nproc)"
  [ -z "$why" ]
}
[ -n "$FAKE_MEM$FAKE_LOAD" ] && { ok && echo yes || echo "no: $why"; exit 0; }
# A light job (one thread: a single test file) does not queue behind the heavy ones nor space them: it only checks the
# two limits (2026-12-12: after an overload, unit tests waited up to 55 min in the queue of walks while the load was 4).
if [ "$CPU" -le 1 ]; then
  t=0; until ok; do [ $((t % 120)) -eq 0 ] && echo "waiting: $why"; sleep 5; t=$((t+5)); done
  echo "go after $t s: $mem MB free, load $load of $(nproc)"; exit 0
fi
exec 9>"$D/smarter-heavy.lock"; flock 9
t=0; last=$(cat "$D/smarter-heavy.last" 2>/dev/null || echo 0)
until [ $(( $(date +%s) - last )) -ge 60 ] && ok; do [ $((t % 120)) -eq 0 ] && [ -n "$why" ] && echo "waiting: $why"; sleep 5; t=$((t+5)); done
date +%s > "$D/smarter-heavy.last"
echo "go after $t s: $mem MB free, load $load of $(nproc)"
