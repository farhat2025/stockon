#!/bin/bash

# Quick deployment script for user's uploaded folders

echo "🚀 Quick Deploy for User's Uploaded Folders"
echo "=========================================="
echo ""

# Check if we're in the right directory
if [[ ! -d "." ]]; then
    echo "❌ Please run this from the workspace directory"
    exit 1
fi

echo "📁 Looking for uploaded folders on Desktop..."
echo ""

# Check each folder
DESKTOP="../Desktop"

# Function to check and deploy folder
deploy_from_desktop() {
    local folder_name="$1"
    local local_name="$2"
    
    echo "🔍 Checking for: $folder_name"
    
    if [[ -d "$DESKTOP/$folder_name" ]]; then
        echo "✅ Found: $folder_name"
        echo "📦 Deploying to: $local_name"
        
        # Stop any existing server
        pkill -f "npm run dev" 2>/dev/null || true
        
        # Deploy the folder
        if [[ -d "$local_name" ]]; then
            echo "🗑️  Removing existing: $local_name"
            rm -rf "$local_name"
        fi
        
        cp -r "$DESKTOP/$folder_name" "$local_name"
        
        if [[ -d "$local_name" && "$local_name" == "stockon-agent-platform" ]]; then
            echo "🔧 Installing dependencies..."
            cd "$local_name"
            npm install
            cd ..
            
            echo "🚀 Starting server..."
            bash start.sh &
            sleep 3
            
            echo "🎉 DEPLOYED: $folder_name"
            echo "🌐 Access: http://localhost:5173"
        else
            echo "✅ Copied: $folder_name"
        fi
        
        echo ""
    else
        echo "❌ Not found: $folder_name"
    fi
}

# Deploy main application
deploy_from_desktop "stockon-agent-platform" "stockon-agent-platform"

echo ""
echo "📊 Deployment Status:"
echo "- Platform: $(node --version 2>/dev/null || echo 'Node.js not found')"
echo "- NPM: $(npm --version 2>/dev/null || echo 'npm not found')"
echo ""

echo "✅ Deployment complete!"
echo ""
echo "🎯 Next Steps:"
echo "1. If stockon-agent-platform was deployed, visit: http://localhost:5173"
echo "2. If other folders deployed, check the copied directories"
echo "3. Configure API keys in .env.local if needed"
echo ""
echo "🆘 Need help? Check the detailed guide in deploy-user-folders.sh"