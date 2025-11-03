#!/bin/bash

SUPABASE_URL="https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1"
SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVhcnNqdXJyY2NoYXh4cnZxZ2NtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2ODg5MDUsImV4cCI6MjA3NzI2NDkwNX0.Tz6PsLSKqGbiqUky0ybagOIkei2DITszB-Ntd6xyjuI"

echo "Testing ML Success Predictor..."
curl -s -X POST "$SUPABASE_URL/ml-success-predictor" \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"agent_idea":"AI chatbot","target_market":"enterprise","pricing_model":"subscription","competition_level":0.5,"development_time":14}' | jq .

echo -e "\n\nTesting Portfolio Optimizer..."
curl -s -X POST "$SUPABASE_URL/portfolio-optimizer" \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"tier":"aggressive","agents":[{"id":"1","revenue":2500,"development_cost":1000},{"id":"2","revenue":1800,"development_cost":800}]}' | jq .

echo -e "\n\nTesting Auto Marketing..."
curl -s -X POST "$SUPABASE_URL/auto-marketing" \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"action":"create_content_calendar","campaign_type":"content_marketing","budget":5000}' | jq .

echo -e "\n\nTesting A/B Test Optimizer..."
curl -s -X POST "$SUPABASE_URL/ab-test-optimizer" \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"action":"create","test_name":"Pricing Test","variant_a":{"price":99},"variant_b":{"price":79}}' | jq .

echo -e "\n\nTesting Bundling Engine..."
curl -s -X POST "$SUPABASE_URL/bundling-engine" \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"action":"get_bundles"}' | jq .

echo -e "\n\nTesting Pivot Engine..."
curl -s -X POST "$SUPABASE_URL/pivot-engine" \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"action":"diagnose_agent","agent_id":"agent-1"}' | jq .
