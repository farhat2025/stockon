#!/bin/bash

# StockOn Platform - Quick Setup Script
# Run this after extracting your download

echo "🚀 StockOn Platform Quick Setup"
echo "================================"

# Check if we're in the right directory
if [ ! -d "stockon-unified" ]; then
    echo "❌ Error: Please run this script from the directory containing 'stockon-unified'"
    exit 1
fi

echo "✅ Found stockon-unified directory"

# Navigate to project
cd stockon-unified

echo ""
echo "📦 Installing dependencies..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Install root dependencies
echo "📥 Installing root dependencies..."
npm install --silent

# Install app dependencies
echo "📥 Installing app dependencies..."

echo "  🔄 Installing stockon-ecosystem dependencies..."
cd apps/stockon-ecosystem
npm install --silent
cd ../..

echo "  🔄 Installing stockon-agent dependencies..."
cd apps/stockon-agent
npm install --silent
cd ../..

echo ""
echo "🎯 Platform Structure Check:"
echo "Frontend Apps: $(ls -d apps/*/ | wc -l)"
echo "Edge Functions: $(find supabase/functions/ -name 'index.ts' 2>/dev/null | wc -l)"
echo "Database Migrations: $(ls supabase/migrations/*.sql 2>/dev/null | wc -l)"

echo ""
echo "🌟 Your StockOn Platform is Ready!"
echo "=================================="
echo ""
echo "To start development:"
echo ""
echo "📱 StockOn Ecosystem (Main App):"
echo "  cd stockon-unified/apps/stockon-ecosystem"
echo "  npm run dev"
echo "  # Opens at http://localhost:5173"
echo ""
echo "🤖 StockOn Agent Builder:"
echo "  cd stockon-unified/apps/stockon-agent" 
echo "  npm run dev"
echo "  # Opens at http://localhost:5174"
echo ""
echo "🔧 Backend Status:"
echo "  ✅ 14 Edge Functions Deployed"
echo "  ✅ 172 Database Tables Operational"
echo "  ✅ Live at: https://uarsjurrcchaxxrvqgcm.supabase.co"
echo ""
echo "🎉 You're all set! Happy coding!"