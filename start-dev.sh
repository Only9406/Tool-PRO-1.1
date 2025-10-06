#!/bin/bash

# Kill any existing processes on ports 3000 and 3001
echo "Killing existing processes..."
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
lsof -ti:3001 | xargs kill -9 2>/dev/null || true
sleep 2

# Start the development server
echo "Starting development server on port 3001..."
npm run dev