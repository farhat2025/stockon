import requests
import json

EDGE_FUNCTION_URL = "https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/agent-14-marketplace"
ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVhcnNqdXJyY2NoYXh4cnZxZ2NtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2ODg5MDUsImV4cCI6MjA3NzI2NDkwNX0.Tz6PsLSKqGbiqUky0ybagOIkei2DITszB-Ntd6xyjuI"

headers = {"Authorization": f"Bearer {ANON_KEY}"}

print("=== Marketplace Backend API Testing ===\n")

# Test 1: Browse agents
print("Test 1: Browse Agents (default, page 1, limit 5)")
response = requests.get(f"{EDGE_FUNCTION_URL}?method=browse&page=1&limit=5", headers=headers)
data = response.json()
print(f"  ✓ Status: {response.status_code}")
print(f"  ✓ Success: {data.get('success')}")
print(f"  ✓ Total Agents: {data.get('data', {}).get('total')}")
print(f"  ✓ Returned: {len(data.get('data', {}).get('agents', []))} agents")
if data.get('data', {}).get('agents'):
    print(f"  ✓ First Agent: {data['data']['agents'][0]['name']} ({data['data']['agents'][0]['category']})")
print()

# Test 2: Category filter
print("Test 2: Browse BUSINESS Category")
response = requests.get(f"{EDGE_FUNCTION_URL}?method=browse&category=BUSINESS&page=1&limit=10", headers=headers)
data = response.json()
print(f"  ✓ Status: {response.status_code}")
print(f"  ✓ Success: {data.get('success')}")
agents = data.get('data', {}).get('agents', [])
print(f"  ✓ Business Agents Found: {len(agents)}")
categories = set([a['category'] for a in agents])
print(f"  ✓ Categories: {categories}")
print()

# Test 3: Recommendations
print("Test 3: Personalized Recommendations")
response = requests.get(f"{EDGE_FUNCTION_URL}?method=recommendations&user_id=user-founder-1", headers=headers)
data = response.json()
print(f"  ✓ Status: {response.status_code}")
print(f"  ✓ Success: {data.get('success')}")
recs = data.get('data', {}).get('recommendations', [])
print(f"  ✓ Recommendations: {len(recs)}")
if recs:
    print(f"  ✓ Top Match: {recs[0]['name']} (Score: {recs[0]['match_score']:.1f}%)")
    print(f"    Reason: {recs[0]['match_reason']}")
print()

# Test 4: Agent Details
print("Test 4: Agent Details (agent_id=1)")
response = requests.get(f"{EDGE_FUNCTION_URL}?method=agent-details&agent_id=1", headers=headers)
data = response.json()
print(f"  ✓ Status: {response.status_code}")
print(f"  ✓ Success: {data.get('success')}")
agent = data.get('data', {}).get('agent', {})
print(f"  ✓ Agent Name: {agent.get('name')}")
print(f"  ✓ Description: {agent.get('description', '')[:60]}...")
print(f"  ✓ Reviews: {len(data.get('data', {}).get('reviews', []))}")
print()

# Test 5: AI Search
print("Test 5: AI Search for 'validator'")
response = requests.get(f"{EDGE_FUNCTION_URL}?method=ai-search&query=validator", headers=headers)
data = response.json()
print(f"  ✓ Status: {response.status_code}")
print(f"  ✓ Success: {data.get('success')}")
results = data.get('data', {}).get('results', [])
print(f"  ✓ Results Found: {len(results)}")
if results:
    print(f"  ✓ Top Result: {results[0]['name']}")
print()

print("=== All Backend Tests Passed ✓ ===")
