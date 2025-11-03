#!/bin/bash
# 
# Quick Setup Script for STOCKON Agent Marketplace Database
# Run this after setting up your environment variables
#

set -e  # Exit on error

echo "🚀 STOCKON Agent Marketplace - Database Setup"
echo "=============================================="
echo ""

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "❌ Error: .env.local file not found!"
    echo ""
    echo "Please create .env.local with the following variables:"
    echo ""
    echo "VITE_SUPABASE_URL=https://your-project.supabase.co"
    echo "VITE_SUPABASE_ANON_KEY=your-anon-key"
    echo "SUPABASE_SERVICE_ROLE_KEY=your-service-role-key"
    echo ""
    exit 1
fi

# Load environment variables
export $(cat .env.local | grep -v '^#' | xargs)

echo "✅ Environment variables loaded"
echo ""

# Check if required variables are set
if [ -z "$VITE_SUPABASE_URL" ] || [ -z "$SUPABASE_SERVICE_ROLE_KEY" ]; then
    echo "❌ Error: Missing required environment variables!"
    echo "   Required: VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY"
    exit 1
fi

echo "🔍 Detected Supabase URL: $VITE_SUPABASE_URL"
echo ""

# Option 1: Run migration via psql (if installed)
if command -v psql &> /dev/null; then
    echo "📊 Option 1: Run migration via psql"
    echo "   Would you like to run the migration now? (y/n)"
    read -r response
    
    if [ "$response" = "y" ]; then
        # Extract database connection details from Supabase URL
        PROJECT_REF=$(echo $VITE_SUPABASE_URL | sed -E 's/https:\/\/([^.]+).*/\1/')
        DB_HOST="db.$PROJECT_REF.supabase.co"
        
        echo "   Running migration..."
        PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -U postgres -d postgres -f supabase/migrations/20251102042138_create_agent_marketplace.sql
        
        if [ $? -eq 0 ]; then
            echo "   ✅ Migration completed successfully!"
        else
            echo "   ❌ Migration failed. Please check the error above."
            exit 1
        fi
    fi
else
    echo "⚠️  psql not found. Please run migration manually via Supabase Dashboard:"
    echo "   1. Go to your Supabase project"
    echo "   2. Navigate to SQL Editor"
    echo "   3. Copy contents of supabase/migrations/20251102042138_create_agent_marketplace.sql"
    echo "   4. Paste and run"
fi

echo ""
echo "🌱 Step 2: Seed Database"
echo "========================"
echo ""

# Check if node modules are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check if @supabase/supabase-js is installed
if [ ! -d "node_modules/@supabase" ]; then
    echo "📦 Installing Supabase client..."
    npm install @supabase/supabase-js
fi

echo "🌱 Running seed script..."
npx tsx scripts/seedAgents.ts

if [ $? -eq 0 ]; then
    echo ""
    echo "🎉 Database setup complete!"
    echo ""
    echo "Next steps:"
    echo "1. Verify data in Supabase Dashboard (Table Editor)"
    echo "2. Update frontend to use Supabase (see DATABASE_SETUP.md)"
    echo "3. Test the integration"
else
    echo "❌ Seed script failed. Please check the error above."
    exit 1
fi
