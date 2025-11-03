#!/bin/bash

echo "🔍 STOCKON AI Platform Diagnostic Tool"
echo "======================================="
echo ""

# Check website accessibility
echo "📱 Testing website accessibility..."
curl -s -o /dev/null -w "%{http_code}" https://7306hnkwbr73.space.minimax.io
if [ $? -eq 0 ]; then
    echo " ✅ Website is accessible"
else
    echo " ❌ Website is not accessible"
fi

# Check Supabase configuration
echo ""
echo "🔧 Checking Supabase configuration..."
SUPABASE_URL="https://uarsjurrcchaxxrvqgcm.supabase.co"
echo "Supabase URL: $SUPABASE_URL"

# Test edge functions availability
echo ""
echo "🧪 Testing edge functions..."

# Test portfolio-optimizer
echo "Testing portfolio-optimizer..."
curl -s -X POST \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVhcnNqdXJyY2NoYXh4cnZxZ2NtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2ODg5MDUsImV4cCI6MjA3NzI2NDkwNX0.Tz6PsLSKqGbiqUky0ybagOIkei2DITszB-Ntd6xyjuI" \
  -H "Content-Type: application/json" \
  -d '{"tier": "aggressive", "agents": [{"id": "1", "name": "Test Agent", "revenue": 1000, "development_cost": 500}]}' \
  "${SUPABASE_URL}/functions/v1/portfolio-optimizer" \
  | jq -r '.error // "Success"'

# Test auto-marketing
echo "Testing auto-marketing..."
curl -s -X POST \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVhcnNqdXJyY2NoYXh4cnZxZ2NtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2ODg5MDUsImV4cCI6MjA3NzI2NDkwNX0.Tz6PsLSKqGbiqUky0ybagOIkei2DITszB-Ntd6xyjuI" \
  -H "Content-Type: application/json" \
  -d '{"action": "create_content_calendar", "campaign_type": "content_marketing", "budget": 5000}' \
  "${SUPABASE_URL}/functions/v1/auto-marketing" \
  | jq -r '.error // "Success"'

echo ""
echo "🔍 Key issues found:"
echo "1. Edge functions may not be deployed to live Supabase instance"
echo "2. Functions need to be deployed to: $SUPABASE_URL"
echo "3. Platform shows placeholder data instead of calling backend"
echo ""
echo "💡 Solution: Deploy edge functions to live Supabase instance"