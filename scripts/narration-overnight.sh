#!/bin/sh
# Overnight renders, one take after another:
#   caffeinate -i nice -n 19 scripts/narration-overnight.sh [take …]
# For each take in order (default: every short, in number order): bring in
# what's new on main, render it if its render is out of date (scripts/narration-render-stale.sh:
# the full render in output/videos/, the web copy in video/web/, a dated copy in iCloud), then
# commit the render queue and push it. The web copy isn't committed or put on the site (the author,
# 2026-11-18: "remove the action of uploading the videos to the site when they're rendered. Lets
# try to just use this chat for that"): the videos go to the author in the chat, from iCloud. The order is picked again before every take, after bringing main in:
# the queue's "# next:" takes first, then the list given, then any other take that went out of
# date meanwhile, so a change pushed mid-round (even to a take this round already rendered)
# renders next (the author, 2026-11-01). A take that fails isn't tried again this round, and none
# renders more than twice. It never forces anything: a
# merge that conflicts is undone and that push waits for the next take.
# Needs the dev server on :5184 (the "shorts" preview) and Google Chrome.
cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)" || exit 1
# run from a copy: merging main between takes can rewrite this file, and sh reads it as it goes
if [ -z "$OVERNIGHT_COPY" ]; then
  mkdir -p output/videos && cp "$0" output/videos/narration-overnight.sh.running &&
    OVERNIGHT_COPY=1 exec sh output/videos/narration-overnight.sh.running "$@"
fi
log() { echo "[$(date +%H:%M:%S)] $*"; }

ORDER="$*"
[ -n "$ORDER" ] || ORDER=$(ls -d public/narration/short-*/ | xargs -n1 basename)   # number order

sync_main() {   # bring main in; false (and undone) if it conflicts
  git fetch -q origin || return 1
  git merge -q --no-edit origin/main 2>/dev/null && return 0
  # the render queue alone (we took takes off, another session added some): main's list, less
  # the takes rendered since main last touched that line
  if [ "$(git diff --name-only --diff-filter=U)" = "video/render-queue.txt" ]; then
    git checkout -q --theirs video/render-queue.txt
    for t in $(sed -n 's/^# next: //p;/^[^#]/p' video/render-queue.txt | sort -u); do
      # rendered from a commit that already has main's last change to this line (the stamp)
      added=$(git log -1 --format=%H -S"$t" origin/main -- video/render-queue.txt)
      stamp=$(cat "output/videos/$t.commit" 2>/dev/null)
      [ -n "$added" ] && [ -n "$stamp" ] && git merge-base --is-ancestor "$added" "$stamp" 2>/dev/null &&
        sed -i '' "/^$t\$/d;/^# $t changed: /d;/^# next: $t$/d" video/render-queue.txt
    done
    git add video/render-queue.txt && git commit -q --no-edit && { log "merged main (render queue: main's, less what rendered since)"; return 0; }
  fi
  git merge --abort 2>/dev/null; log "merging main conflicts: left for the morning"; return 1
}
publish() {     # commit the render queue and push it (the videos themselves stay off the site)
  git add video/render-queue.txt 2>/dev/null
  git diff --cached --quiet && return 0
  git commit -q -m "Render queue: $1 rendered (overnight render, $(date +%F))

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" || return 1
  sync_main || return 1
  if ! npm run build > output/videos/overnight-build.log 2>&1; then log "site build failed (output/videos/overnight-build.log): not pushed"; return 1; fi
  # on the video branch (the edits under review; the author, 2026-11-20: "avoid touching main unless we want to deploy"):
  # the queue goes to that branch only, never to main
  if [ "$(git branch --show-current)" = video ]; then git push -q origin HEAD:video && log "rendered $1 (iCloud output videos; queue pushed to the video branch, not main)"; return; fi
  git push -q origin HEAD:main && git push -q origin HEAD && log "rendered $1 (iCloud output videos; not put on the site)"
}

# a "# hold" line in the render queue (a session still changing the videos) stops the round
# before its next take, as soon as main has it (the author, 2026-11-01: "delay the start of the
# render queue until you finish the job"); deleting the line lets the next round go on
held() { grep -q '^# hold' video/render-queue.txt 2>/dev/null; }
# the next take: the first out-of-date one among the queue's "# priority:" and "# next:" lines, the list given, then
# any other (every short and long video, less video/render-skip.txt), not yet tried this round
pick() {
  stale=" $(DRY=1 scripts/narration-render-stale.sh 2>/dev/null | sed -n 's/^stale \([^ ]*\).*/\1/p' | tr '\n' ' ') "
  # a "# only queued" line: only the queued takes (as in scripts/narration-nightly.sh; the author, 2026-11-08)
  if grep -q '^# only queued' video/render-queue.txt 2>/dev/null; then
    stale=" $(for t in $stale; do grep -qx "$t" video/render-queue.txt && echo "$t"; done | tr '\n' ' ') "
  fi
  for t in $(sed -n 's/^# priority: //p;s/^# next: //p' video/render-queue.txt) $ORDER $stale; do
    case "$stale" in *" $t "*) case " $TRIED " in *" $t "*) ;; *)
      # rendered twice this round already: it keeps changing, leave it for the next round
      [ "$(echo $DONE | tr ' ' '\n' | grep -cx "$t")" -ge 2 ] && continue
      echo "$t"; return ;; esac ;; esac
  done
}
# a "# take turns: <name>" line in the queue (the author, 2026-11-30: "take turns with the hexagon trip videos"):
# after each rendered take the other project gets a turn. output/videos/turn-<name>.cmd, if there, is run (it renders
# their next video); otherwise output/videos/turn-<name> is created and the round waits until they delete it (4 h at most)
turn() {
  name=$(sed -n 's/^# take turns: *\([A-Za-z0-9_-]*\).*/\1/p' video/render-queue.txt | head -1)
  [ -n "$name" ] || return 0
  f="output/videos/turn-$name"
  [ -n "$(pick)" ] || return 0   # (the last one of the round: the machine is free anyway)
  if [ -x "$f.cmd" ]; then log "turn: $name ($f.cmd)"; "$f.cmd" >> "$f.log" 2>&1; log "turn: $name done"; return 0; fi
  echo waiting > "$f"; log "turn: $name (waiting for $f to go)"
  # they write "rendering" into it when they start; nobody there after 5 minutes: go on (20 until 2026-12-29: "it's a waste to do nothing when there's a queue")
  for i in $(seq 240); do [ -e "$f" ] || break
    [ "$i" -ge 5 ] && grep -qx waiting "$f" 2>/dev/null && { rm -f "$f"; log "turn: $name didn't answer, going on"; return 0; }
    sleep 60; done
  [ -e "$f" ] && { rm -f "$f"; log "turn: $name took over 4 h, going on"; } || log "turn: $name done"
}
round() {
  TRIED="" DONE=""
  while :; do
    sync_main
    if held; then log "render queue on hold (video/render-queue.txt): stopping"; return; fi
    t=$(pick); [ -n "$t" ] || return
    out=$(scripts/narration-render-stale.sh "$t" 2>&1); echo "$out"
    # a take that failed isn't tried again this round; one that rendered is, if it changes again
    case "$out" in *"web copy"*) publish "$t"; DONE="$DONE $t"; turn ;; *) TRIED="$TRIED $t" ;; esac
  done
}

log "overnight renders: $ORDER"
round
log "all done"
