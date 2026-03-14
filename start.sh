#!/bin/bash

# Nexus Chat App - Start Script
echo "⚡ Starting Nexus Chat App..."

# Check if .env exists
if [ ! -f "backend/.env" ]; then
  echo "📝 Creating .env from template..."
  cp backend/.env.example backend/.env
  echo "⚠️  Please edit backend/.env with your MongoDB URI and JWT secret!"
fi

# Install dependencies if needed
if [ ! -d "backend/node_modules" ]; then
  echo "📦 Installing backend dependencies..."
  cd backend && npm install && cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
  echo "📦 Installing frontend dependencies..."
  cd frontend && npm install && cd ..
fi

# Start both servers
echo "🚀 Starting backend on :5000 and frontend on :5173"
echo "   Frontend: http://localhost:5173"
echo "   Backend:  http://localhost:5000"
echo ""

# Use concurrently if available, otherwise print instructions
if command -v concurrently &> /dev/null; then
  concurrently \
    "cd backend && npm run dev" \
    "cd frontend && npm run dev"
else
  echo "Run these in separate terminals:"
  echo "  Terminal 1: cd backend && npm run dev"
  echo "  Terminal 2: cd frontend && npm run dev"
fi
