#!/bin/bash

# STOCKON Platform - Deploy User's Uploaded Folders
# This script helps deploy the user's uploaded folders

echo "🚀 Deploying User's Uploaded Folders"
echo "===================================="
echo ""

# Function to check if folder exists
check_folder() {
    local folder_name="$1"
    if [[ -d "../Desktop/$folder_name" ]]; then
        echo "✅ Found folder: $folder_name"
        return 0
    else
        echo "❌ Folder not found: Desktop/$folder_name"
        return 1
    fi
}

# Function to backup current installation
backup_current() {
    echo "📦 Backing up current installation..."
    if [[ -d "stockon-agent-platform" ]]; then
        mv stockon-agent-platform stockon-agent-platform-backup-$(date +%Y%m%d_%H%M%S)
        echo "✅ Current installation backed up"
    fi
}

# Function to deploy folder
deploy_folder() {
    local source_path="$1"
    local dest_name="$2"
    local desc="$3"
    
    echo "🔄 Deploying $desc..."
    
    if [[ -d "$source_path" ]]; then
        cp -r "$source_path" "$dest_name"
        echo "✅ $desc deployed successfully"
        return 0
    else
        echo "❌ Source path not found: $source_path"
        return 1
    fi
}

# Main deployment process
main() {
    echo "📁 Checking uploaded folders..."
    
    # Check current working directory
    if [[ ! -f "deploy-user-folders.sh" ]]; then
        echo "❌ Please run this script from the workspace directory"
        echo "Current directory: $(pwd)"
        exit 1
    fi
    
    # Check user's uploaded folders
    DESKTOP="../Desktop"
    
    echo ""
    echo "🔍 Scanning for user folders..."
    
    # Check each folder
    USER_FOLDERS=()
    
    if [[ -d "$DESKTOP/stockon" ]]; then
        USER_FOLDERS+=("stockon|stockon|Core STOCKON platform")
        echo "✅ Found: stockon (Core platform)"
    fi
    
    if [[ -d "$DESKTOP/venture builder" ]]; then
        USER_FOLDERS+=("venture builder|venture-builder|Venture Builder application")
        echo "✅ Found: venture builder"
    fi
    
    if [[ -d "$DESKTOP/stockon-agent-platform" ]]; then
        USER_FOLDERS+=("stockon-agent-platform|stockon-agent-platform-deployed|STOCKON Agent Platform")
        echo "✅ Found: stockon-agent-platform"
    fi
    
    if [[ ${#USER_FOLDERS[@]} -eq 0 ]]; then
        echo "❌ No user folders found in Desktop/"
        echo "Please ensure your folders are uploaded to Desktop:"
        echo "- stockon"
        echo "- venture builder"  
        echo "- stockon-agent-platform"
        exit 1
    fi
    
    echo ""
    echo "🎯 Found ${#USER_FOLDERS[@]} folder(s) to deploy"
    echo ""
    
    # Deploy options
    echo "📋 Deployment Options:"
    echo "1. Deploy all folders and merge them"
    echo "2. Deploy only STOCKON Agent Platform (recommended)"
    echo "3. Deploy stockon + venture builder separately"
    echo "4. Stop current server and deploy fresh"
    echo ""
    
    read -p "Choose option (1-4): " choice
    
    case $choice in
        1)
            echo "🔄 Deploying all folders..."
            backup_current
            
            for folder_info in "${USER_FOLDERS[@]}"; do
                IFS='|' read -r source_folder dest_name desc <<< "$folder_info"
                deploy_folder "$DESKTOP/$source_folder" "$dest_name" "$desc"
            done
            
            echo "🎉 All folders deployed!"
            ;;
        2)
            echo "🔄 Deploying STOCKON Agent Platform only..."
            
            # Stop current server if running
            if pgrep -f "npm run dev" > /dev/null; then
                echo "🛑 Stopping current server..."
                pkill -f "npm run dev"
                sleep 2
            fi
            
            backup_current
            deploy_folder "$DESKTOP/stockon-agent-platform" "stockon-agent-platform" "STOCKON Agent Platform"
            
            echo "🔧 Running deployment setup..."
            cd stockon-agent-platform
            npm install
            cd ..
            
            echo "🚀 Starting new server..."
            bash start.sh &
            
            echo "🎉 STOCKON Agent Platform deployed and started!"
            echo "🌐 Access at: http://localhost:5173"
            ;;
        3)
            echo "🔄 Deploying stockon + venture builder separately..."
            backup_current
            
            # Deploy stockon
            if [[ -d "$DESKTOP/stockon" ]]; then
                deploy_folder "$DESKTOP/stockon" "stockon-deployed" "Core STOCKON platform"
            fi
            
            # Deploy venture builder  
            if [[ -d "$DESKTOP/venture builder" ]]; then
                deploy_folder "$DESKTOP/venture builder" "venture-builder-deployed" "Venture Builder"
            fi
            
            echo "🎉 Both applications deployed!"
            echo "📝 Note: You'll need to start each separately"
            ;;
        4)
            echo "🛑 Fresh deployment..."
            
            # Stop all servers
            pkill -f "npm run dev" 2>/dev/null || true
            pkill -f "vite" 2>/dev/null || true
            
            # Remove current installation
            rm -rf stockon-agent-platform*
            
            # Deploy from user's stockon-agent-platform
            if [[ -d "$DESKTOP/stockon-agent-platform" ]]; then
                deploy_folder "$DESKTOP/stockon-agent-platform" "stockon-agent-platform" "STOCKON Agent Platform"
                
                echo "🔧 Setting up fresh deployment..."
                cd stockon-agent-platform
                npm install
                cd ..
                
                echo "🚀 Starting fresh server..."
                bash start.sh &
                
                echo "🎉 Fresh deployment complete!"
                echo "🌐 Access at: http://localhost:5173"
            else
                echo "❌ stockon-agent-platform folder not found on Desktop"
                exit 1
            fi
            ;;
        *)
            echo "❌ Invalid choice"
            exit 1
            ;;
    esac
    
    echo ""
    echo "📋 Deployment Summary:"
    echo "- Checked: Desktop/ for user folders"
    echo "- Current workspace: $(pwd)"
    echo "- Node.js: $(node --version 2>/dev/null || echo 'Not installed')"
    echo "- npm: $(npm --version 2>/dev/null || echo 'Not installed')"
    echo ""
    echo "📚 Next Steps:"
    echo "1. Check if the deployment was successful"
    echo "2. Configure API keys in .env.local if needed"
    echo "3. Test the applications"
    echo "4. Visit the running server at http://localhost:5173"
    echo ""
    echo "🆘 Troubleshooting:"
    echo "- If you get permission errors, run: sudo chown -R \$USER .\n"
    echo "- If ports are busy, check: netstat -tulpn | grep :5173\n"
    echo "- If dependencies fail, run: rm -rf node_modules && npm install\n"
}

# Run main function
main