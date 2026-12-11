#!/bin/bash
# watch-machine.sh : reads the battery, the memory and the load once a minute WHILE heavy jobs run (founder, 2026-12-11:
# « but you have to check frequently ») and prints a line only when the state changes; scripts/wait-heavy.sh decides
# before a job. ONCE=1 prints the state and stops; FAKE_* variables serve its own test.
B=/sys/class/power_supply/BMBT; before=''; low=0
while :; do
  cap=${FAKE_CAP:-$(cat $B/capacity)}; st=${FAKE_ST:-$(cat $B/status)}
  mem=${FAKE_MEM:-$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo)}; load=${FAKE_LOAD:-$(cut -d' ' -f2 /proc/loadavg)}
  if [ "$cap" -le 15 ]; then b="STOP: commit, then wait until 30 %"
  elif [ "$st" = Discharging ]; then
    if [ "$cap" -gt 70 ]; then b="on battery: 2 jobs at most"; elif [ "$cap" -gt 35 ]; then b="on battery: 1 job at most"; else b="on battery: light work only"; fi
  elif [ "$cap" -ge 70 ]; then b="on the mains: 3 jobs at most"; elif [ "$cap" -ge 45 ]; then b="on the mains: 2 jobs at most"
  elif [ "$cap" -gt 20 ]; then b="on the mains: 1 job at most"; else b="on the mains: light work only"; fi
  # memory and load must stay bad for two readings: a peak of a few seconds is not a state
  if [ "$mem" -lt 1200 ] || awk -v l="$load" -v c="$(nproc)" 'BEGIN{exit !(l > c*0.9)}'; then low=$((low+1)); else low=0; fi
  m='memory and load fine'; [ $low -ge 2 ] && m="OVERLOADED: stop the youngest job"
  if [ "$b|$m" != "$before" ]; then echo "$(date +%H:%M) battery $cap % $st, $mem MB free, load $load — $b; $m"; before="$b|$m"; fi
  [ -n "$ONCE" ] && exit 0
  sleep "${EVERY:-60}"
done
