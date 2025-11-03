#!/bin/bash

# STOCKON Platform - Quick Deployment (No permissions needed)
# Run with: bash quick-deploy.sh

echo "🚀 STOCKON Platform - Quick Local Deployment"
echo "==============================================="
echo ""

# Check if we're in the right directory
if [[ ! -d "stockon-agent-platform" ]] && [[ ! -d "database" ]] && [[ ! -d "supabase" ]]; then
    echo "❌ This doesn't look like the STOCKON platform directory."
    echo "Please run this script from the platform root directory."
    echo ""
    echo "Expected structure:"
    echo "├── stockon-agent-platform/"
    echo "├── database/"
    echo "├── supabase/"
    echo "└── deploy scripts"
    exit 1
fi

echo "✅ Found STOCKON platform structure"
echo ""

# Check Node.js
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo "✅ Node.js: $NODE_VERSION"
else
    echo "❌ Node.js not found. Please install Node.js 16+ first."
    exit 1
fi

# Check npm
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo "✅ npm: $NPM_VERSION"
else
    echo "❌ npm not found. Please install npm first."
    exit 1
fi

echo ""
echo "🔧 Setting up environment..."

# Create basic .env.local if it doesn't exist
if [[ ! -f ".env.local" ]]; then
    cat > .env.local << 'EOF'
# STOCKON Platform - Local Environment
# Configure these values with your actual API keys

# Supabase (Required)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Optional APIs
VITE_OPENAI_API_KEY=your-openai-key
VITE_ANTHROPIC_API_KEY=your-anthropic-key
VITE_STRIPE_PUBLISHABLE_KEY=your-stripe-key
EOF
    echo "✅ Created .env.local template"
else
    echo "✅ .env.local already exists"
fi

# Setup frontend if directory exists
if [[ -d "stockon-agent-platform" ]]; then
    echo ""
    echo "📦 Setting up frontend..."
    cd stockon-agent-platform
    
    if [[ ! -d "node_modules" ]]; then
        echo "Installing dependencies (this may take a few minutes)..."
        npm install
    else
        echo "✅ Dependencies already installed"
    fi
    
    # Create a simple start script
    cat > ../start.sh << 'EOF'
#!/bin/bash
cd "$(dirname "$0")/stockon-agent-platform"
echo "🚀 Starting STOCKON Platform..."
echo "Platform will be available at: http://localhost:5173"
echo ""
npm run dev
EOF
    
    chmod +x ../start.sh 2>/dev/null || echo "Note: Could not make start.sh executable, but it will still work"
    
    cd ..
    echo "✅ Frontend setup complete"
    echo "   Start with: bash start.sh"
else
    echo "⚠️  Frontend directory not found, skipping frontend setup"
fi

# Database setup info
if [[ -d "database" ]]; then
    echo ""
    echo "🗄️  Database setup:"
    echo "   Found SQL files in database/ directory"
    echo "   1. Create a Supabase project"
    echo "   2. Go to SQL Editor"
    echo "   3. Run the SQL files from database/ directory"
    echo ""
fi

# Edge Functions info
if [[ -d "supabase/functions" ]]; then
    echo "⚡ Edge Functions:"
    echo "   Found functions in supabase/functions/"
    echo "   1. Install: npm install -g supabase"
    echo "   2. Login: supabase login"
    echo "   3. Deploy: supabase functions deploy"
    echo ""
fi

echo "🎉 Quick deployment complete!"
echo ""
echo "📋 Next Steps:"
echo "1. Configure your API keys in .env.local"
echo "2. Start development: bash start.sh"
echo "3. Visit: http://localhost:5173"
echo ""
echo "📚 Documentation:"
echo "- README-DEPLOYMENT.md - Quick start guide"
echo "- DEPLOYMENT_OPTIONS.md - All deployment methods"
echo "- LOCAL_DEPLOYMENT_GUIDE.md - Complete guide"
echo ""
echo "🆘 Need help? Check the documentation files!"
echo ""
echo "Happy coding! 🚀"