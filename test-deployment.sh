#!/bin/bash

SUPABASE_URL="https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1"
ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVhcnNqdXJyY2NoYXh4cnZxZ2NtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2ODg5MDUsImV4cCI6MjA3NzI2NDkwNX0.Tz6PsLSKqGbiqUky0ybagOIkei2DITszB-Ntd6xyjuI"

echo "Testing Bundling Engine..."
curl -s -X POST "$SUPABASE_URL/bundling-engine" \
  -H "Authorization: Bearer $ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"action":"get_bundles"}' | jq -r '.bundles // .error // "No response"'

echo -e "\nTesting A/B Test Optimizer..."
curl -s -X POST "$SUPABASE_URL/ab-test-optimizer" \
  -H "Authorization: Bearer $ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"action":"create","test_name":"Test","variant_a":{},"variant_b":{}}' | jq -r '.test_id // .message // "No response"'

echo -e "\nTesting Pivot Engine..."
curl -s -X POST "$SUPABASE_URL/pivot-engine" \
  -H "Authorization: Bearer $ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"action":"diagnose_agent","agent_id":"test-1"}' | jq -r '.diagnosis // .error // "No response"'

echo -e "\nTesting ML Success Predictor..."
curl -s -X POST "$SUPABASE_URL/ml-success-predictor" \
  -H "Authorization: Bearer $ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"agent_idea":"test","target_market":"enterprise","pricing_model":"subscription","competition_level":0.5,"development_time":14}' | jq -r '.success_probability // .error // "No response"'
