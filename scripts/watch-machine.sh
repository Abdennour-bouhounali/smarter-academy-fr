#!/bin/bash
# watch-machine.sh : reads the memory and the load every minute WHILE heavy jobs run and prints a line only when the
# state changes; scripts/wait-heavy.sh decides before a job. The founder, 2026-12-11: « just watch the ram and cpu always
# and be sure do not surpass them » (the battery is no longer a limit). ONCE=1 prints the state and stops; FAKE_MEM /
# FAKE_LOAD serve a test.
before=''; low=0
while :; do
  mem=${FAKE_MEM:-$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo)}; load=${FAKE_LOAD:-$(cut -d' ' -f2 /proc/loadavg)}
  # memory and load must stay bad for two readings: a peak of a few seconds is not a state
  if [ "$mem" -lt 1200 ] || awk -v l="$load" -v c="$(nproc)" 'BEGIN{exit !(l > c*0.95)}'; then low=$((low+1)); else low=0; fi
  m='memory and processor fine'; [ $low -ge 2 ] && m="OVERLOADED: stop the youngest job"
  if [ "$m" != "$before" ]; then echo "$(date +%H:%M) $mem MB free, load $load of $(nproc) — $m"; before="$m"; fi
  [ -n "$ONCE" ] && exit 0
  sleep "${EVERY:-60}"
done
