#!/bin/bash
# wait-heavy.sh [MB the job needs, default 2500] : returns when the machine can take ONE MORE heavy job (founder,
# 2026-12-11: « make it flexible in function of the battery consumption and the cpu ram capacity »).
#   how many at once   on the mains: 3 from 40 % of battery, 2 from 25 %, else 1; on battery: 2 above 60 %, 1 above
#                      25 %, none below; at 15 % or less everything waits until 30 %
#   memory             the job must leave 2 GB available
#   processor          the load of the last minute under 70 % of the threads
# Admissions are 25 s apart, so that each one sees the weight of the one before. Only real programs are counted: a shell
# whose command line merely NAMES a heavy job is not one. FAKE_* variables serve its own test.
NEED=${1:-2500}; D=${XDG_RUNTIME_DIR:-/tmp}; B=/sys/class/power_supply/BMBT
jobs_now() { ps -eo comm=,args= | awk '$1 !~ /^(bash|sh|zsh|awk|grep|ugrep|pgrep|timeout|tail|setsid|npm)$/' \
  | grep -E '\.bin/vitest run|\.bin/vite build|\.bin/eslint|node [^ ]*generate-voice|node (apps/web/)?e2e/[a-z0-9-]+\.mjs' | grep -v chrome-devtools; }
why=''; resting=''
ok() {
  cap=${FAKE_CAP:-$(cat $B/capacity)}; st=${FAKE_ST:-$(cat $B/status)}
  mem=${FAKE_MEM:-$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo)}
  load=${FAKE_LOAD:-$(cut -d' ' -f1 /proc/loadavg)}; n=${FAKE_N:-$(jobs_now | wc -l)}
  if [ "$st" = Discharging ]; then
    if [ "$cap" -gt 60 ]; then max=2; elif [ "$cap" -gt 25 ]; then max=1; else max=0; fi
  elif [ "$cap" -ge 40 ]; then max=3; elif [ "$cap" -ge 25 ]; then max=2; else max=1; fi
  [ "$cap" -le 15 ] && resting=1; [ "$cap" -ge 30 ] && resting=''; [ -n "$resting" ] && max=0
  why=''
  [ "$n" -ge "$max" ] && why="$n heavy running, $max allowed"
  [ $((mem - NEED)) -lt 2000 ] && why="$why; memory $mem MB for $NEED"
  awk -v l="$load" -v c="$(nproc)" 'BEGIN{exit !(l >= c*0.7)}' && why="$why; load $load"
  [ -z "$why" ]
}
[ -n "$FAKE_CAP" ] && { ok && echo "yes ($max allowed)" || echo "no: $why"; exit 0; }
exec 9>"$D/smarter-heavy.lock"; flock 9
t=0; last=$(cat "$D/smarter-heavy.last" 2>/dev/null || echo 0)
until [ $(( $(date +%s) - last )) -ge 25 ] && ok; do [ $((t % 120)) -eq 0 ] && [ -n "$why" ] && echo "waiting: $why"; sleep 5; t=$((t+5)); done
date +%s > "$D/smarter-heavy.last"
echo "go after $t s: $n heavy running of $max, $mem MB free, load $load, battery $cap % $st"
