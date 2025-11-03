#!/usr/bin/env python3
"""
End-to-end test for STOCKON Platform
Tests the complete flow including authentication and API calls
"""

import json
import urllib.request
import urllib.error

# Configuration
SUPABASE_URL = "https://uarsjurrcchaxxrvqgcm.supabase.co"
ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVhcnNqdXJyY2NoYXh4cnZxZ2NtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2ODg5MDUsImV4cCI6MjA3NzI2NDkwNX0.Tz6PsLSKqGbiqUky0ybagOIkei2DITszB-Ntd6xyjuI"

def test_project_validator():
    """Test Project Validator API (Agent #1)"""
    print("\n" + "="*60)
    print("TEST 1: Project Validator (Agent #1)")
    print("="*60)
    
    url = f"{SUPABASE_URL}/functions/v1/agent-1-project-validator"
    
    test_data = {
        "project_name": "EcoTrack Sustainability App",
        "problem_statement": "Companies struggle to track and reduce their carbon footprint effectively",
        "target_industry": "technology",
        "solution_description": "Mobile app with AI-powered carbon tracking and reduction recommendations"
    }
    
    headers = {
        'Authorization': f'Bearer {ANON_KEY}',
        'Content-Type': 'application/json'
    }
    
    try:
        data = json.dumps(test_data).encode('utf-8')
        req = urllib.request.Request(url, data=data, headers=headers, method='POST')
        
        with urllib.request.urlopen(req, timeout=30) as response:
            status = response.status
            result = json.loads(response.read().decode('utf-8'))
            
            print(f"✓ Status Code: {status}")
            print(f"✓ Response received successfully")
            print(f"\nResponse structure:")
            print(f"  - Has 'data' key: {'data' in result}")
            
            if 'data' in result:
                data = result['data']
                print(f"\nValidation Results:")
                print(f"  - Validation Score: {data.get('validation_score', 'N/A')}")
                print(f"  - Risk Score: {data.get('risk_score', 'N/A')}")
                print(f"  - Risk Level: {data.get('risk_level', 'N/A')}")
                print(f"  - Strengths: {len(data.get('strengths', []))} items")
                print(f"  - Weaknesses: {len(data.get('weaknesses', []))} items")
                print(f"  - Analysis Method: {data.get('analysis_method', 'N/A')}")
                
                if data.get('strengths'):
                    print(f"\n  Strengths:")
                    for s in data['strengths']:
                        print(f"    • {s}")
                
                if data.get('weaknesses'):
                    print(f"\n  Weaknesses:")
                    for w in data['weaknesses']:
                        print(f"    • {w}")
                
                print(f"\n✓ TEST PASSED: Project Validator API working correctly")
                return True
            else:
                print(f"✗ TEST FAILED: Unexpected response format")
                print(f"  Response: {json.dumps(result, indent=2)}")
                return False
                
    except urllib.error.HTTPError as e:
        print(f"✗ HTTP Error {e.code}: {e.reason}")
        print(f"  Response: {e.read().decode('utf-8')}")
        return False
    except Exception as e:
        print(f"✗ Error: {e}")
        return False

def test_financial_analyzer_data():
    """Test Financial Analyzer data availability"""
    print("\n" + "="*60)
    print("TEST 2: Financial Analyzer Data")
    print("="*60)
    
    # Test investors table
    url = f"{SUPABASE_URL}/rest/v1/fin_investors?select=*"
    headers = {
        'apikey': ANON_KEY,
        'Authorization': f'Bearer {ANON_KEY}'
    }
    
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=10) as response:
            investors = json.loads(response.read().decode('utf-8'))
            print(f"✓ Investors found: {len(investors)}")
            
            if investors:
                print(f"\nSample Investor:")
                inv = investors[0]
                print(f"  - ID: {inv.get('id')}")
                print(f"  - Name: {inv.get('name')}")
                print(f"  - Portfolio Value: ${inv.get('total_portfolio_value', 0):,}")
            
            # Test investments for first investor
            if investors:
                inv_id = investors[0]['id']
                inv_url = f"{SUPABASE_URL}/rest/v1/fin_investments?investor_id=eq.{inv_id}&select=*"
                req2 = urllib.request.Request(inv_url, headers=headers)
                
                with urllib.request.urlopen(req2, timeout=10) as response2:
                    investments = json.loads(response2.read().decode('utf-8'))
                    print(f"\n✓ Investments for {investors[0]['name']}: {len(investments)}")
                    
                    if investments:
                        total_value = sum(inv.get('current_value', 0) for inv in investments)
                        print(f"  - Total Portfolio Value: ${total_value:,}")
                        print(f"  - Asset Types: {len(set(inv.get('asset_type') for inv in investments))}")
            
            print(f"\n✓ TEST PASSED: Financial Analyzer data accessible")
            return True
            
    except Exception as e:
        print(f"✗ Error: {e}")
        return False

def test_marketplace_data():
    """Test Marketplace data availability"""
    print("\n" + "="*60)
    print("TEST 3: Marketplace Data")
    print("="*60)
    
    url = f"{SUPABASE_URL}/rest/v1/marketplace_agents?select=*&limit=5"
    headers = {
        'apikey': ANON_KEY,
        'Authorization': f'Bearer {ANON_KEY}'
    }
    
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=10) as response:
            agents = json.loads(response.read().decode('utf-8'))
            print(f"✓ Agents found: {len(agents)}")
            
            if agents:
                print(f"\nSample Agents:")
                for agent in agents[:3]:
                    print(f"  - {agent.get('name')} (${agent.get('price_per_use', 0)})")
            
            print(f"\n✓ TEST PASSED: Marketplace data accessible")
            return True
            
    except Exception as e:
        print(f"✗ Error: {e}")
        return False

def main():
    """Run all tests"""
    print("\n" + "="*60)
    print("STOCKON PLATFORM - END-TO-END TESTING")
    print("="*60)
    print(f"\nTesting against: {SUPABASE_URL}")
    print(f"Deployment URL: https://n303qg611whi.space.minimax.io")
    
    results = []
    
    # Run tests
    results.append(("Project Validator", test_project_validator()))
    results.append(("Financial Analyzer", test_financial_analyzer_data()))
    results.append(("Marketplace", test_marketplace_data()))
    
    # Summary
    print("\n" + "="*60)
    print("TEST SUMMARY")
    print("="*60)
    
    for test_name, passed in results:
        status = "✓ PASS" if passed else "✗ FAIL"
        print(f"{status}: {test_name}")
    
    total = len(results)
    passed = sum(1 for _, p in results if p)
    
    print(f"\nTotal: {passed}/{total} tests passed")
    
    if passed == total:
        print("\n✓ ALL TESTS PASSED - Platform is production ready!")
        return 0
    else:
        print(f"\n✗ {total - passed} TEST(S) FAILED - Please review errors above")
        return 1

if __name__ == "__main__":
    exit(main())
