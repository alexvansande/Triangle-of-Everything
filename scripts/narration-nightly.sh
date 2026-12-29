#!/bin/sh
# The nightly render, run by launchd at 23:50 (scripts/launchd/, see docs/narration.md, "Batches
# and publishing"): brings in main, and if any short's render is out of date (a new cut, a scene
# change, a chart fix), renders and publishes those (scripts/narration-overnight.sh), starting the
# dev server on :5184 for the night if it isn't up. After 14 days with nothing to render it
# uninstalls itself: the author's rule, "if I spend two weeks without touching any of them,
# cancel the worker" (2026-10-28). Reinstall: scripts/launchd/install.sh.
# Log: output/videos/nightly.log. State: output/videos/nightly-last-change (the last night that
# had something to render).
cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)" || exit 1
# run from a copy: it merges main, which can rewrite this file while sh is reading it
if [ -z "$NIGHTLY_COPY" ]; then
  mkdir -p output/videos && cp "$0" output/videos/narration-nightly.sh.running &&
    NIGHTLY_COPY=1 exec sh output/videos/narration-nightly.sh.running "$@"
fi
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
LABEL=com.triangleofeverything.nightly-renders
STATE=output/videos/nightly-last-change
QUIET_DAYS=${QUIET_DAYS:-14}
mkdir -p output/videos
log() { echo "[$(date '+%F %H:%M:%S')] $*"; }

log "nightly check"
# a round started earlier still running: wait for it, then check (the author's rule, 2026-10-29:
# at 23:50, whatever changed since its render gets queued and rendered)
# Busy = a round (output/videos/narration-overnight.sh.running) or a hand job named output/videos/narration-overnight.sh.*.
# Only processes that run such a script count, not any command line that mentions the name (a watcher's `pgrep` loop
# matched itself and would hold the nightly forever); and a hand job that itself waits on this nightly is skipped, or
# the two wait on each other (2026-11-09: a chain waiting on "narration-nightly.sh.running" and this loop on the chain
# stalled the renders from 01:49 to 05:45). Hand jobs that must follow a round wait on narration-overnight.sh.running only.
# A job counts only while it renders (the author, 2026-12-29: "check if there's a job really running before waiting all
# night when there's a list of videos to be rendered"; the Hexagon diary's job had slept from 22:22 to 06:26, waiting on a
# job that waited on it, with four videos behind it): one that has only slept for IDLE_MIN minutes in a row is passed by.
IDLE_MIN=${IDLE_MIN:-15}
# the jobs' process ids, one per line (the hand jobs that wait on this nightly left out)
jobs_open() {
  pgrep -fl '^(/bin/)?sh [^ ]*narration-overnight\.sh' | while read -r pid _ f _; do
    grep -q 'pgrep.*narration-nightly\.sh\.running' "$f" 2>/dev/null && [ "${f##*/}" != narration-overnight.sh.running ] && continue
    echo "$pid"
  done
}
# is anything under this process doing work: a program other than a shell or a sleep, the whole tree using over 2% of a core
working() {
  ps -axo pid=,ppid=,%cpu=,comm= | awk -v top="$1" '
    { pid[NR] = $1; up[$1] = $2; cpu[$1] = $3; c = $4; sub(/.*\//, "", c); sub(/^-/, "", c); name[$1] = c }
    END { for (i = 1; i <= NR; i++) { p = pid[i]; q = p; n = 0; while (q != top && q > 1 && n++ < 60) q = up[q]
            if (q == top) { sum += cpu[p]; if (name[p] !~ /^(sh|bash|zsh|sleep|pgrep|grep|ps|awk)$/) work = 1 } }
          exit !(work && sum > 2) }'
}
idle="" said="" passed=""   # idle: "pid:minutes" of the jobs found asleep
while :; do
  wait_for="" next=""
  for p in $(jobs_open); do
    case " $passed " in *" $p "*) continue ;; esac
    n=0
    if ! working "$p"; then
      n=$(echo "$idle" | tr ' ' '\n' | sed -n "s/^$p://p"); n=$((${n:-0} + 1))
      if [ "$n" -gt "$IDLE_MIN" ]; then
        log "passed by, it only slept for $IDLE_MIN minutes: $(ps -o command= -p "$p") (pid $p)"; passed="$passed $p"; continue
      fi
    fi
    next="$next $p:$n"; wait_for=1
  done
  idle=$next
  [ -n "$wait_for" ] || break
  [ -n "$said" ] || { log "a render job is open: waiting while it renders ($(for p in $(jobs_open); do ps -o command= -p "$p"; done | tr '\n' ';'))"; said=1; }
  sleep "${POLL:-60}"
done
[ -n "$WAIT_ONLY" ] && { log "test: would go on now"; exit 0; }
# (before the merge: a hand-started render may be reading this checkout)
# a "# hold" line in the render queue: a session is still changing the videos; not tonight
if grep -q '^# hold' video/render-queue.txt 2>/dev/null; then log "render queue on hold (video/render-queue.txt): nothing rendered tonight"; exit 0; fi
git fetch -q origin && { git merge -q --no-edit origin/main 2>/dev/null || { git merge --abort; log "merging main conflicts: checking the branch as it is"; }; }

# (its lines: "stale <take> <kind> <ranges>": the take alone)
stale=$(DRY=1 scripts/narration-render-stale.sh | sed -n 's/^stale \([^ ]*\).*/\1/p')
# a "# only queued" line in the queue: only the out-of-date takes it lists render, the rest wait (the author, 2026-11-08:
# the new opening of long video 2 held until its audio is settled)
if grep -q '^# only queued' video/render-queue.txt 2>/dev/null; then
  stale=$(for t in $stale; do grep -qx "$t" video/render-queue.txt && echo "$t"; done)
fi
if [ -z "$stale" ]; then
  [ -f "$STATE" ] || date +%s > "$STATE"   # the first quiet night starts the count
  quiet=$(( ($(date +%s) - $(cat "$STATE")) / 86400 ))
  log "nothing to render ($quiet of $QUIET_DAYS quiet days)"
  if [ "$quiet" -ge "$QUIET_DAYS" ]; then
    log "$QUIET_DAYS days without a change: uninstalling the nightly render"
    rm -f "$HOME/Library/LaunchAgents/$LABEL.plist"
    launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null
  fi
  exit 0
fi
date +%s > "$STATE"
log "out of date: $(echo $stale)"
# into the queue too, so the videos page shows them as behind their render until they're done
for t in $stale; do grep -qx "$t" video/render-queue.txt || echo "$t" >> video/render-queue.txt; done
git add video/render-queue.txt && git commit -q -m "Render queue: takes changed since their render (nightly check)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" 2>/dev/null

# the dev server for the night, unless one is already up (the app's "shorts" preview)
started=""
if ! curl -s -o /dev/null --max-time 5 http://localhost:5184/; then
  npx vite --port 5184 --strictPort > output/videos/nightly-vite.log 2>&1 &
  started=$!
  for i in $(seq 60); do curl -s -o /dev/null --max-time 5 http://localhost:5184/ && break; sleep 2; done
  log "started the dev server (pid $started)"
fi

# the most changed first (the author's rule, 2026-10-28): a whole take (no "changed:" note in the
# queue) by its length, a partial one by the seconds its note covers
weight() {
  note=$(sed -n "s/^# $1 changed: //p" video/render-queue.txt 2>/dev/null | head -1)
  [ -n "$note" ] && echo "$note" | tr ',;' '\n\n' | awk -F'[-–]' 'function s(x){gsub(/ /,"",x); n=split(x,a,":"); return n>1?a[1]*60+a[2]:x}
    NF==2{t+=s($2)-s($1)} END{print t+0}' && return
  python3 -c "import json;m=json.load(open('public/narration/$1/words.json'));print(m['duration'])"
}
order=$(for t in $stale; do echo "$(weight "$t") $t"; done | sort -rn | cut -d' ' -f2 | tr '\n' ' ')   # one line, so the jumps below can find a take
# a "# next: <take>" note in the queue jumps that take ahead (the author's "render this next")
for t in $(sed -n 's/^# priority: //p;s/^# next: //p' video/render-queue.txt | tail -r); do   # (macOS has no tac)
  echo " $order " | grep -q " $t " && order="$t $(echo $order | tr ' ' '\n' | grep -vx "$t" | tr '\n' ' ')"
done
log "order: $(echo $order)"
WORKERS=${WORKERS:-4} caffeinate -i nice -n 10 scripts/narration-overnight.sh $order

# (npx starts vite as a child: stop whatever holds the port, but only if we started it)
[ -n "$started" ] && { lsof -ti tcp:5184 | xargs kill 2>/dev/null; kill "$started" 2>/dev/null; log "stopped the dev server"; }
log "nightly render done"
