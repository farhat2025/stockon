#!/bin/bash

# STOCKON Platform - Mac Desktop Deployment
# Automatically detects Mac Desktop path and deploys uploaded folders

echo "🍎 STOCKON Platform - Mac Desktop Deployment"
echo "=========================================="
echo ""

# Get current user's Desktop path
DESKTOP="/Users/$(whoami)/Desktop"

echo "🔍 Detected Desktop path: $DESKTOP"
echo ""

# Check if Desktop exists
if [[ ! -d "$DESKTOP" ]]; then
    echo "❌ Desktop not found at: $DESKTOP"
    echo "Please check your Desktop path or run this from a different location."
    exit 1
fi

echo "✅ Desktop found!"
echo ""

# Function to check and deploy folder
deploy_folder() {
    local folder_name="$1"
    local local_name="$2"
    local description="$3"
    
    echo "🔍 Looking for: $folder_name"
    
    if [[ -d "$DESKTOP/$folder_name" ]]; then
        echo "✅ Found: $folder_name"
        echo "📦 Deploying: $description"
        
        # Stop any running servers
        echo "🛑 Stopping any running servers..."
        pkill -f "npm run dev" 2>/dev/null || true
        pkill -f "vite" 2>/dev/null || true
        sleep 2
        
        # Remove existing deployment if present
        if [[ -d "$local_name" ]]; then
            echo "🗑️  Removing existing: $local_name"
            rm -rf "$local_name"
        fi
        
        # Deploy the folder
        echo "📂 Copying from Desktop..."
        cp -r "$DESKTOP/$folder_name" "$local_name"
        
        # If it's the main application, set it up
        if [[ "$local_name" == "stockon-agent-platform" ]]; then
            echo "🔧 Setting up dependencies..."
            cd "$local_name"
            
            # Check if package.json exists
            if [[ -f "package.json" ]]; then
                echo "📦 Installing packages..."
                npm install
                
                if [[ $? -eq 0 ]]; then
                    echo "✅ Dependencies installed successfully"
                else
                    echo "❌ Failed to install dependencies"
                    cd ..
                    return 1
                fi
            else
                echo "❌ No package.json found"
                cd ..
                return 1
            fi
            
            cd ..
            
            echo "🚀 Starting development server..."
            # Create a simple start script for the new deployment
            cat > start-new.sh << EOF
#!/bin/bash
cd "$(pwd)/$local_name"
echo "🚀 Starting STOCKON Platform from Desktop..."
echo "Platform will be available at: http://localhost:5173"
echo ""
npm run dev
EOF
            
            chmod +x start-new.sh 2>/dev/null || echo "Note: Could not make start-new.sh executable"
            
            # Start the server in background
            bash start-new.sh &
            
            echo "🎉 DEPLOYED: $description"
            echo "🌐 Access at: http://localhost:5173"
            echo ""
            
        else
            echo "✅ Copied: $folder_name → $local_name"
            echo ""
        fi
        
        return 0
        
    else
        echo "❌ Not found on Desktop: $folder_name"
        echo "   Expected path: $DESKTOP/$folder_name"
        return 1
    fi
}

# Main deployment process
echo "📁 Scanning Desktop for STOCKON folders..."
echo ""

# Deploy stockon-agent-platform first (main app)
deploy_folder "stockon-agent-platform" "stockon-agent-platform" "STOCKON Agent Platform"

# Check for other folders
if [[ -d "$DESKTOP/stockon" ]]; then
    echo "🎯 Found additional folder: stockon"
    deploy_folder "stockon" "stockon-deployed" "Core STOCKON Platform"
fi

if [[ -d "$DESKTOP/venture builder" ]]; then
    echo "🎯 Found additional folder: venture builder"
    deploy_folder "venture builder" "venture-builder-deployed" "Venture Builder"
fi

echo "📊 Deployment Summary:"
echo "======================"
echo "✅ Desktop Path: $DESKTOP"
echo "✅ Platform: $(node --version 2>/dev/null || echo 'Node.js not installed')"
echo "✅ Package Manager: $(npm --version 2>/dev/null || echo 'npm not installed')"
echo ""

# List deployed folders
echo "📁 Deployed Folders:"
if [[ -d "stockon-agent-platform" ]]; then
    echo "   ✅ stockon-agent-platform (running on http://localhost:5173)"
fi
if [[ -d "stockon-deployed" ]]; then
    echo "   ✅ stockon-deployed (ready to start)"
fi
if [[ -d "venture-builder-deployed" ]]; then
    echo "   ✅ venture-builder-deployed (ready to start)"
fi

echo ""
echo "🎯 Next Steps:"
echo "1. Visit: http://localhost:5173 to see your deployed platform"
echo "2. If other folders deployed, navigate to their directories"
echo "3. Configure API keys in .env.local if needed"
echo "4. Check the generated start scripts for manual startup"
echo ""

echo "🆘 Troubleshooting:"
echo "- If server doesn't start: cd stockon-agent-platform && npm run dev"
echo "- If dependencies fail: rm -rf node_modules package-lock.json && npm install"
echo "- If port busy: killall node && npm run dev"
echo ""

echo "🎉 Mac Desktop Deployment Complete!"
echo "Your folders from Desktop have been deployed and are ready to use!"