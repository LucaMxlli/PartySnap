#!/usr/bin/env bash
# =========================================================
#  PartySnap – double-click to start (macOS)
#  Starts the app and shows you the public ngrok URL.
# =========================================================

cd "$(dirname "$0")" || exit 1

echo "🎉  Starting PartySnap ..."
echo

# 1) Is Node.js installed?
if ! command -v node >/dev/null 2>&1; then
  echo "❌  Node.js is missing. Please install it: https://nodejs.org  (LTS)"
  echo "    Then double-click this script again."
  read -r -p "Press Enter to close ..."
  exit 1
fi

# 2) Install dependencies (first time only)
if [ ! -d node_modules ]; then
  echo "📦  Installing the app (first time only, may take 1–2 min) ..."
  npm install || { echo "❌ Installation failed"; read -r -p "Enter ..."; exit 1; }
fi

# 3) Start the app in the background
echo "🚀  Starting the app on http://localhost:3000 ..."
npm run dev >/tmp/partysnap.log 2>&1 &
APP_PID=$!

# stop the app when this window closes
trap 'kill $APP_PID 2>/dev/null' EXIT

# wait until the app responds
for i in $(seq 1 30); do
  if curl -s http://localhost:3000 >/dev/null 2>&1; then break; fi
  sleep 1
done
echo "✅  App is running."
echo

# 4) ngrok for the public URL
if ! command -v ngrok >/dev/null 2>&1; then
  echo "ℹ️   ngrok is not installed yet."
  echo "    1) Install:        brew install ngrok"
  echo "    2) Account + token (free) at https://ngrok.com"
  echo "    3) Set the token:  ngrok config add-authtoken YOUR_TOKEN"
  echo "    4) Double-click this script again."
  echo
  echo "    (The app keeps running on http://localhost:3000 while this window is open.)"
  read -r -p "Press Enter to quit ..."
  exit 0
fi

echo "🌍  Opening the tunnel ... your party URL appears next to \"Forwarding\":"
echo "    (Share/scan that URL. Keep this window open during the party.)"
echo
ngrok http 3000
