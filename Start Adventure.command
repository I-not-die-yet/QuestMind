#!/bin/zsh
cd "${0:A:h}" || exit 1
export PATH="$HOME/.local/share/nodejs/current/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
  echo 'Node is unavailable. Open QuestMind-Adventure.html for the offline edition.'
  exit 1
fi
node server.mjs &
pid=$!
trap 'kill "$pid" 2>/dev/null' EXIT
sleep 1
if kill -0 "$pid" 2>/dev/null; then
  open http://127.0.0.1:4178/adventure
  wait "$pid"
else
  echo 'If QuestMind is already running, visit http://127.0.0.1:4178/adventure'
fi
