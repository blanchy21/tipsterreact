#!/bin/bash

# Kill any processes using port 3000
echo "🔪 Killing processes on port 3000..."
lsof -ti:3000 | xargs kill -9 2>/dev/null || echo "No processes found on port 3000"

# Wait a moment for processes to fully terminate
sleep 2

# Start the development server on port 3000
echo "🚀 Starting development server on port 3000..."
npm run dev -- --port 3000