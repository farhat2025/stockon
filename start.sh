#!/bin/bash
cd "$(dirname "$0")/stockon-agent-platform"
echo "🚀 Starting STOCKON Platform..."
echo "Platform will be available at: http://localhost:5173"
echo ""
npm run dev
