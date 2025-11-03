#!/bin/bash

# StockOn Unified Project - Quick Setup Script
# This script sets up the development environment

set -e

echo "🚀 StockOn Unified Project - Quick Setup"
echo "========================================"

# Check prerequisites
echo "📋 Checking prerequisites..."

command -v node >/dev/null 2>&1 || { echo "❌ Node.js is required but not installed. Aborting." >&2; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "❌ npm is required but not installed. Aborting." >&2; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "❌ Docker is required but not installed. Aborting." >&2; exit 1; }
command -v docker-compose >/dev/null 2>&1 || { echo "❌ Docker Compose is required but not installed. Aborting." >&2; exit 1; }

echo "✅ Prerequisites check passed"

# Setup environment variables
echo "🔧 Setting up environment..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ Environment file created (.env)"
else
    echo "⚠️  Environment file already exists (.env)"
fi

# Install dependencies
echo "📦 Installing project dependencies..."
npm install

# Install workspace dependencies
echo "📦 Installing workspace dependencies..."
npm run install:workspaces

# Create necessary directories
echo "📁 Creating necessary directories..."
mkdir -p logs
mkdir -p tmp
mkdir -p backups

# Set up git hooks (if git repository)
if [ -d .git ]; then
    echo "🔗 Setting up git hooks..."
    npx husky install || echo "⚠️  Husky setup skipped"
fi

# Build shared resources
echo "🏗️  Building shared resources..."
npm run build:shared

# Start development services
echo "🐳 Starting Docker services..."
docker-compose up -d postgres redis elasticsearch

echo "⏳ Waiting for services to be ready..."
sleep 30

# Run database migrations
echo "🗄️  Running database migrations..."
cd backend/schemas/migrations
ls *.sql | xargs -I {} psql -h localhost -p 5432 -U stockon -d stockon -f {} || true
cd ../../../..

# Run tests
echo "🧪 Running tests..."
npm run test:all

echo ""
echo "🎉 Setup Complete!"
echo "=================="
echo ""
echo "Next steps:"
echo "  1. Review and update .env file with your API keys"
echo "  2. Start the application: npm run dev"
echo "  3. Open your browser to http://localhost:3000"
echo ""
echo "Services:"
echo "  - Main App: http://localhost:3000"
echo "  - API Gateway: http://localhost:8000"
echo "  - Orchestrator: http://localhost:8002"
echo "  - Supabase: http://localhost:54321"
echo "  - Grafana: http://localhost:3001 (admin/admin)"
echo ""
echo "Useful commands:"
echo "  npm run dev              - Start all development servers"
echo "  npm run test:all         - Run all tests"
echo "  npm run build            - Build for production"
echo "  docker-compose up -d     - Start all services"
echo "  docker-compose down      - Stop all services"
echo ""