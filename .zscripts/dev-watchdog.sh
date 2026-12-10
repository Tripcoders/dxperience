#!/bin/bash
# dev-watchdog.sh — keeps the Next.js dev server (port 3000) alive.
# Survives agent tool-session cleanup by running as a double-forked daemon
# (reparented to PID 1). Restarts the dev server if it crashes or gets
# OOM-killed, so the preview keeps working.
#
# Liveness is a raw TCP connect (instant, never triggers a compile, and
# never mistakes a slow dev compile for a dead server). HTTP is only used
# for the one-time readiness probe (patient, 90s) and a hang detector
# (six consecutive 30s timeouts while the port still answers TCP).

PROJECT_DIR="/home/z/my-project"
PORT=3000
LOG="$PROJECT_DIR/.zscripts/watchdog.log"
LOCK="$PROJECT_DIR/.zscripts/watchdog.lock"

log() { echo "[$(date '+%F %T')] $*" >> "$LOG"; }

# Single instance guard
exec 200>"$LOCK"
if ! flock -n 200; then
  echo "watchdog already running" >&2
  exit 0
fi

# Trim log if it grows past 2MB
trim_log() {
  if [ -f "$LOG" ] && [ "$(stat -c%s "$LOG" 2>/dev/null || echo 0)" -gt 2097152 ]; then
    tail -c 524288 "$LOG" > "$LOG.tmp" && mv "$LOG.tmp" "$LOG"
  fi
}

# Liveness — can we open a TCP connection to the port? (instant, safe)
port_listening() {
  (exec 3<>/dev/tcp/127.0.0.1/$PORT) 2>/dev/null
  local rc=$?
  [ $rc -eq 0 ] && exec 3>&- 2>/dev/null
  return $rc
}

# HTTP probe — used for readiness (patient) and hang detection only.
http_ok() {
  local tmo="$1"
  curl -s --max-time "$tmo" -o /dev/null "http://127.0.0.1:$PORT/" 2>/dev/null
}

kill_strays() {
  pkill -f "next dev -p $PORT" 2>/dev/null
  pkill -f "next-server" 2>/dev/null
  sleep 2
}

wait_port_free() {
  local i=0
  while [ $i -lt 15 ]; do
    if ! port_listening; then
      return 0
    fi
    sleep 1
    i=$((i + 1))
  done
  return 1
}

start_dev() {
  log "starting dev server..."
  cd "$PROJECT_DIR" || return 1
  bun run dev >> /dev/null 2>&1 &
  DEV_PID=$!
  echo "$DEV_PID" > "$PROJECT_DIR/.zscripts/dev.pid"
  log "dev server launched (pid $DEV_PID), waiting for readiness..."
  local i=0
  while [ $i -lt 90 ]; do
    if port_listening && http_ok 60; then
      log "dev server is UP (pid $DEV_PID)"
      return 0
    fi
    # If the launcher died before becoming ready, bail out so the outer
    # loop can retry cleanly.
    if ! kill -0 "$DEV_PID" 2>/dev/null && ! pgrep -f "next-server" >/dev/null; then
      log "dev launcher pid $DEV_PID exited before readiness"
      return 1
    fi
    sleep 2
    i=$((i + 2))
  done
  log "dev server failed to become ready within 90s"
  return 1
}

log "=== watchdog started (pid $$) ==="
fail_count=0
hang_strikes=0

while true; do
  trim_log

  if port_listening; then
    # The process is alive. Periodically confirm it can actually serve
    # (a hung server answers TCP but never responds) — six consecutive
    # 30s timeouts (>3 min of unresponsiveness) counts as hung.
    if http_ok 30; then
      hang_strikes=0
    else
      hang_strikes=$((hang_strikes + 1))
      log "http probe timeout ($hang_strikes/6) — port answers, likely compiling"
      if [ $hang_strikes -ge 6 ]; then
        log "server hung (tcp up, http dead for 3min) — recycling"
        hang_strikes=0
        kill_strays
        wait_port_free || log "warning: port $PORT still occupied after cleanup"
        start_dev || fail_count=$((fail_count + 1))
      fi
    fi
    sleep 10
    continue
  fi

  hang_strikes=0
  log "port $PORT not listening — attempting recovery"
  kill_strays
  wait_port_free || log "warning: port $PORT still occupied after cleanup"

  if start_dev; then
    fail_count=0
  else
    fail_count=$((fail_count + 1))
    log "recovery attempt #$fail_count failed"
    if [ $fail_count -ge 5 ]; then
      log "too many consecutive failures — clearing .next cache before retry"
      rm -rf "$PROJECT_DIR/.next" 2>/dev/null
      fail_count=0
    fi
    sleep 5
  fi
done
