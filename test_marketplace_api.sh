#!/bin/bash

EDGE_FUNCTION_URL="https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/agent-14-marketplace"
ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVhcnNqdXJyY2NoYXh4cnZxZ2NtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2ODg5MDUsImV4cCI6MjA3NzI2NDkwNX0.Tz6PsLSKqGbiqUky0ybagOIkei2DITszB-Ntd6xyjuI"

echo "=== Testing Marketplace API Endpoints ==="
echo ""

# Test 1: Browse endpoint
echo "Test 1: Browse agents (default)"
curl -s -X GET "${EDGE_FUNCTION_URL}?method=browse&page=1&limit=5" \
  -H "Authorization: Bearer ${ANON_KEY}" | jq -r '.success, .data.total, (.data.agents | length)'
echo ""

# Test 2: Browse with category filter
echo "Test 2: Browse BUSINESS category"
curl -s -X GET "${EDGE_FUNCTION_URL}?method=browse&category=BUSINESS&page=1&limit=10" \
  -H "Authorization: Bearer ${ANON_KEY}" | jq -r '.success, (.data.agents | map(.category) | unique)'
echo ""

# Test 3: Recommendations
echo "Test 3: Get recommendations for user"
curl -s -X GET "${EDGE_FUNCTION_URL}?method=recommendations&user_id=user-founder-1" \
  -H "Authorization: Bearer ${ANON_KEY}" | jq -r '.success, (.data.recommendations | length), (.data.recommendations[0] | {name, match_score, match_reason})'
echo ""

# Test 4: Agent details
echo "Test 4: Get agent details (agent_id=1)"
curl -s -X GET "${EDGE_FUNCTION_URL}?method=agent-details&agent_id=1" \
  -H "Authorization: Bearer ${ANON_KEY}" | jq -r '.success, .data.agent.name, (.data.reviews | length)'
echo ""

# Test 5: Search
echo "Test 5: AI search for 'validator'"
curl -s -X GET "${EDGE_FUNCTION_URL}?method=ai-search&query=validator" \
  -H "Authorization: Bearer ${ANON_KEY}" | jq -r '.success, (.data.results | length), (.data.results[0].name)'
echo ""

echo "=== All API tests complete ==="
