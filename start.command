#!/bin/sh
# Double-click this file in Finder to play Imperial Simulator on this Mac.
# It starts a small local web server and opens the game in your browser. Close the Terminal window to stop it.
cd "$(dirname "$0")" || exit 1
PORT=8765
echo ""
echo "  Close this window to stop the game server."
echo ""
( sleep 1; open "http://localhost:$PORT" ) &
exec python3 tools/serve.py "$PORT"
