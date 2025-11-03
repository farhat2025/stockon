# 🚨 URGENT: Complete Cache Clearing Instructions

## Step 1: Kill All Development Servers
In your terminal, run:
```bash
# Kill all node/vite processes
pkill -f vite
pkill -f node
```

## Step 2: Clear Browser Cache Completely
### Chrome/Edge:
1. Press `F12` to open Developer Tools
2. Right-click the refresh button in DevTools
3. Select "Empty Cache and Hard Reload"
4. OR: Press `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)

### Firefox:
1. Press `F12` to open Developer Tools  
2. Right-click refresh button → "Reload Ignoring Cache"

## Step 3: Restart Server with Cache Busting
```bash
cd Desktop/stockon-agent-platform/stockon-agent-platform
rm -rf node_modules/.vite
rm -rf dist
pnpm dev
```

## Step 4: Force Hard Refresh
After the server starts:
1. Press `Ctrl+Shift+Delete` (Windows) or `Cmd+Shift+Delete` (Mac)
2. Select "Cached images and files"
3. Click "Clear data"
4. Refresh the page with `Ctrl+F5` (Windows) or `Cmd+Shift+R` (Mac)

## What You Should See:
- **Background**: Light red/pink color
- **Header**: Yellow background  
- **Title**: "🚨 NEW VERSION WITH AI VALIDATOR 🚨"
- **Badge**: "14 IMPROVEMENTS"
- **First Tab**: 💡 AI Validator (should be active/blue)

## If Still Not Working:
Check browser console (F12 → Console tab) for any JavaScript errors.