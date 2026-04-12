#!/bin/bash
PORT=49838

echo "Terminating existing server/tunnel processes..."
pkill -f "serve web -l $PORT" || true
pkill -f "lt --port $PORT" || true

echo "Starting local server on port $PORT..."
nohup npx serve web -l $PORT > server.log 2>&1 &
sleep 3

echo "Establishing public LocalTunnel..."
# We use nohup and redirect to localtunnel.log
nohup npx -y localtunnel --port $PORT --subdomain taxease-app-v2 > localtunnel.log 2>&1 &
sleep 7

echo "LocalTunnel status:"
grep -o 'https://[a-zA-Z0-9.-]*\.loca\.lt' localtunnel.log || echo "Waiting for link... check localtunnel.log manually in a moment."
