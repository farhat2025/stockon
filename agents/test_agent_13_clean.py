#!/usr/bin/env python
"""
Simple test for Agent 13 Clean Implementation
Verifies core functionality without external dependencies
"""

import sys
import os
from typing import Dict, Any

# Add current directory to path for imports
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# Set mock environment variables for testing
os.environ.setdefault('SUPABASE_URL', 'https://mock.supabase.co')
os.environ.setdefault('SUPABASE_ANON_KEY', 'mock-anon-key')
os.environ.setdefault('SUPABASE_SERVICE_KEY', 'mock-service-key')

def test_imports():
    """Test that all classes can be imported"""
    try:
        from agentcore_13_clean import (
            RiskScoreAgent,
            RiskLevel,
            RiskCategory,
            RiskScore,
            ProjectEvaluator,
            validate_project_data
        )
        print("✅ All imports successful")
        return True
    except ImportError as e:
        print(f"❌ Import failed: {e}")
        return False

def test_enums():
    """Test enum values"""
    try:
        from agentcore_13_clean import RiskLevel, RiskCategory
        
        assert RiskLevel.LOW.value == "low"
        assert RiskLevel.MEDIUM.value == "medium"
        assert RiskLevel.HIGH.value == "high"
        
        assert RiskCategory.MARKET.value == "market_risk"
        assert RiskCategory.EXECUTION.value == "execution_risk"
        assert RiskCategory.FINANCIAL.value == "financial_risk"
        assert RiskCategory.TEAM.value == "team_risk"
        
        print("✅ Enum tests passed")
        return True
    except AssertionError as e:
        print(f"❌ Enum test failed: {e}")
        return False

def test_risk_score_dataclass():
    """Test RiskScore dataclass"""
    try:
        from agentcore_13_clean import RiskScore, RiskLevel
        
        risk_score = RiskScore(
            overall_score=75.5,
            risk_level=RiskLevel.LOW,
            category_scores={
                'market': 80.0,
                'execution': 75.0,
                'financial': 70.0,
                'team': 85.0
            },
            warnings=['Warning 1'],
            recommendations=['Recommendation 1'],
            timestamp='2025-01-01T00:00:00',
            confidence=0.85,
            user_id='user-123'
        )
        
        # Test to_dict method
        result = risk_score.to_dict()
        assert result['overall_score'] == 75.5
        assert result['risk_level'] == 'low'
        assert 'market' in result['category_scores']
        
        print("✅ RiskScore dataclass test passed")
        return True
    except Exception as e:
        print(f"❌ RiskScore test failed: {e}")
        return False

def test_agent_initialization():
    """Test RiskScoreAgent initialization"""
    try:
        from agentcore_13_clean import RiskScoreAgent
        
        agent = RiskScoreAgent()
        assert agent.version == "2.0.0"
        assert agent.agent_id == "AgentCore_13"
        
        print("✅ Agent initialization test passed")
        return True
    except Exception as e:
        print(f"❌ Agent initialization test failed: {e}")
        return False

def test_sample_project():
    """Test with sample project data"""
    try:
        from agentcore_13_clean import RiskScoreAgent, RiskLevel
        
        agent = RiskScoreAgent()
        
        sample_project = {
            'id': 'test-project-1',
            'user_id': 'test-user-1',
            'name': 'Test SaaS Platform',
            'description': 'A test project for validation',
            'market_size': {'value': 10_000_000},
            'market_growth_rate': 15,
            'market_stage': 'emerging',
            'competitors': ['Competitor1', 'Competitor2'],
            'business_plan': 'plan.pdf',
            'plan_detail_level': 8,
            'timeline_months': 6,
            'complexity': 'medium',
            'milestones': [
                {'name': 'MVP', 'measurable': True},
                {'name': 'Launch', 'measurable': True}
            ],
            'tech_stack': ['React', 'Node.js'],
            'uses_bleeding_edge_tech': False,
            'funding_requested': 50_000,
            'estimated_costs': {
                'development': 30_000,
                'marketing': 15_000,
                'operations': 5_000
            },
            'revenue_projections': {
                'year1': 40_000,
                'year2': 100_000
            },
            'monthly_burn_rate': 4_000,
            'founder': {
                'years_experience': 5,
                'previous_exits': 0,
                'industry_experience': True
            },
            'team': [
                {'role': 'tech', 'commitment': 'full_time'},
                {'role': 'business', 'commitment': 'full_time'}
            ]
        }
        
        result = agent.calculate_risk_score(sample_project)
        
        # Verify result structure
        assert 0 <= result.overall_score <= 100
        assert result.risk_level in [RiskLevel.LOW, RiskLevel.MEDIUM, RiskLevel.HIGH]
        assert 'market' in result.category_scores
        assert 'execution' in result.category_scores
        assert 'financial' in result.category_scores
        assert 'team' in result.category_scores
        assert isinstance(result.warnings, list)
        assert isinstance(result.recommendations, list)
        assert 0 <= result.confidence <= 1
        assert result.user_id == 'test-user-1'
        
        print(f"✅ Sample project test passed")
        print(f"   Risk Score: {result.overall_score}/100")
        print(f"   Risk Level: {result.risk_level.value}")
        print(f"   Confidence: {result.confidence * 100}%")
        
        return True
    except Exception as e:
        print(f"❌ Sample project test failed: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_validation():
    """Test project validation"""
    try:
        from agentcore_13_clean import validate_project_data
        
        # Valid project
        valid_project = {
            'name': 'Valid Project',
            'description': 'A valid test project',
            'funding_requested': 50000,
            'market_size': {'value': 1000000},
            'estimated_costs': {'development': 30000},
            'team': [{'role': 'tech', 'commitment': 'full_time'}],
            'milestones': [{'name': 'MVP', 'measurable': True}]
        }
        
        errors = validate_project_data(valid_project)
        assert len(errors) == 0, f"Valid project should have no errors, got: {errors}"
        
        # Invalid project
        invalid_project = {
            'name': 'ab',  # Too short
            'description': 'x',  # Too short
            'funding_requested': -100,  # Negative
        }
        
        errors = validate_project_data(invalid_project)
        assert len(errors) > 0, "Invalid project should have errors"
        
        print("✅ Validation test passed")
        return True
    except Exception as e:
        print(f"❌ Validation test failed: {e}")
        return False

def main():
    """Run all tests"""
    print("=" * 70)
    print("Agent 13 Clean Implementation - Test Suite")
    print("=" * 70)
    print()
    
    tests = [
        ("Import Test", test_imports),
        ("Enum Test", test_enums),
        ("RiskScore Dataclass Test", test_risk_score_dataclass),
        ("Agent Initialization Test", test_agent_initialization),
        ("Sample Project Test", test_sample_project),
        ("Validation Test", test_validation)
    ]
    
    passed = 0
    failed = 0
    
    for test_name, test_func in tests:
        print(f"Running {test_name}...")
        if test_func():
            passed += 1
        else:
            failed += 1
        print()
    
    print("=" * 70)
    print(f"Test Results: {passed} passed, {failed} failed")
    print("=" * 70)
    
    if failed == 0:
        print("\n🎉 All tests passed! Agent 13 Clean Implementation is working correctly.")
        return 0
    else:
        print(f"\n⚠️  {failed} test(s) failed. Please review the implementation.")
        return 1

if __name__ == "__main__":
    exit(main())
