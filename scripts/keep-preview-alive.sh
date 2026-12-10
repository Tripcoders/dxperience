#!/bin/bash
# Dev server watchdog — keeps the Next.js preview alive.
# Checks every 30s; if port 3000 is not responding, restarts `bun run dev`
# fully detached (setsid) so it survives shell session cleanup.

cd /home/z/my-project

while true; do
  # -o /dev/null: discard body; --max-time gives slow cold compiles room
  if ! curl -s -o /dev/null --max-time 30 http://localhost:3000/; then
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] preview down — restarting dev server" >> /home/z/my-project/watchdog.log
    # Kill any zombie instances first (port conflict protection)
    pkill -f "next dev" 2>/dev/null
    pkill -f "next-server" 2>/dev/null
    sleep 3
    setsid nohup bun run dev < /dev/null > /dev/null 2>&1 &
    # Give it generous time to boot before the next check cycle
    sleep 45
  fi
  sleep 30
done
