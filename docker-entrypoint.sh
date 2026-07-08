#!/bin/sh
set -e

# Start the API server in the background
PORT=8080 node --enable-source-maps /app/artifacts/api-server/dist/index.mjs &
API_PID=$!

# Serve the frontend static files
serve -s /app/public -l 3000 &
FRONTEND_PID=$!

echo "LearnFlow API Server started (PID: $API_PID)"
echo "LearnFlow Frontend started on port 3000 (PID: $FRONTEND_PID)"

# Wait for either process to exit
wait -n $API_PID $FRONTEND_PID
