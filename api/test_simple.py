#!/usr/bin/env python3
"""
Simple test script for the clean AgentCore-13 FastAPI routes
Tests the structure and models without requiring Supabase environment
"""

import os
import sys
from pathlib import Path

# Set mock environment variables for testing
os.environ.setdefault('SUPABASE_URL', 'https://test.supabase.co')
os.environ.setdefault('SUPABASE_ANON_KEY', 'test-key')

# Add current directory to path
sys.path.append(str(Path(__file__).parent))

def test_pydantic_models():
    """Test Pydantic models without Supabase"""
    print("🔍 Testing Pydantic models...")
    try:
        from risk_routes_clean import (
            SimpleProjectData,
            DetailedProjectData,
            RiskAssessmentResult,
            RiskLevelEnum,
            ProjectComplexityEnum,
            MarketStageEnum,
            BudgetRangeEnum,
            TimelineEnum
        )
        
        # Test SimpleProjectData
        simple_project = SimpleProjectData(
            name="Test Mobile App",
            project_type="MOBILE_APP",
            target_industry="HEALTHTECH",
            budget_range="10K_50K",
            timeline="6_12MONTHS"
        )
        print("✅ SimpleProjectData model created successfully")
        
        # Test conversion to detailed model
        detailed_dict = simple_project.to_detailed_model()
        assert 'market_size' in detailed_dict
        assert 'funding_requested' in detailed_dict
        print("✅ Simple to detailed conversion works")
        
        # Test enums
        assert RiskLevelEnum.LOW == "low"
        assert ProjectComplexityEnum.HIGH == "high"
        print("✅ Enums work correctly")
        
        # Test RiskAssessmentResult model
        result = RiskAssessmentResult(
            overall_score=75.5,
            risk_level=RiskLevelEnum.MEDIUM,
            confidence=0.85,
            category_scores={
                'market': 80.0,
                'execution': 70.0,
                'financial': 75.0,
                'team': 78.0
            },
            risk_breakdown={
                "market_risks": [],
                "execution_risks": [],
                "financial_risks": [],
                "team_risks": []
            },
            processing_time_ms=150
        )
        print("✅ RiskAssessmentResult model created successfully")
        
        return True
    except Exception as e:
        print(f"❌ Model test failed: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_enums():
    """Test enum definitions"""
    print("\n🔍 Testing enums...")
    try:
        from risk_routes_clean import (
            RiskLevelEnum,
            ProjectComplexityEnum,
            MarketStageEnum,
            BudgetRangeEnum,
            TimelineEnum
        )
        
        # Test risk levels
        assert RiskLevelEnum.LOW == "low"
        assert RiskLevelEnum.MEDIUM == "medium"
        assert RiskLevelEnum.HIGH == "high"
        assert RiskLevelEnum.CRITICAL == "critical"
        print("✅ RiskLevelEnum works correctly")
        
        # Test project complexity
        assert ProjectComplexityEnum.LOW == "low"
        assert ProjectComplexityEnum.MEDIUM == "medium"
        assert ProjectComplexityEnum.HIGH == "high"
        print("✅ ProjectComplexityEnum works correctly")
        
        # Test market stages
        assert MarketStageEnum.EMERGING == "emerging"
        assert MarketStageEnum.EARLY == "early"
        assert MarketStageEnum.MATURE == "mature"
        assert MarketStageEnum.DECLINING == "declining"
        print("✅ MarketStageEnum works correctly")
        
        # Test budget ranges
        assert BudgetRangeEnum.UNDER_10K == "UNDER_10K"
        assert BudgetRangeEnum.K_10_50K == "10K_50K"
        assert BudgetRangeEnum.K_50_100K == "50K_100K"
        assert BudgetRangeEnum.K_100_PLUS == "100K_PLUS"
        print("✅ BudgetRangeEnum works correctly")
        
        # Test timelines
        assert TimelineEnum.UNDER_3MONTHS == "UNDER_3MONTHS"
        assert TimelineEnum.M_3_6MONTHS == "3_6MONTHS"
        assert TimelineEnum.M_6_12MONTHS == "6_12MONTHS"
        assert TimelineEnum.OVER_12MONTHS == "OVER_12MONTHS"
        print("✅ TimelineEnum works correctly")
        
        return True
    except Exception as e:
        print(f"❌ Enum test failed: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_security_classes():
    """Test security middleware classes"""
    print("\n🔍 Testing security classes...")
    try:
        from risk_routes_clean import SecurityMiddleware
        
        # Test SecurityMiddleware
        security = SecurityMiddleware()
        
        # Test rate limiting
        result = security.check_rate_limit("test_user", "test_endpoint")
        assert result == True
        print("✅ Rate limiting works")
        
        # Test rate limit exceeded
        for i in range(101):  # Exceed the default limit
            security.check_rate_limit("test_user", "test_endpoint")
        
        result = security.check_rate_limit("test_user", "test_endpoint")
        assert result == False
        print("✅ Rate limiting properly blocks after limit")
        
        return True
    except Exception as e:
        print(f"❌ Security class test failed: {e}")
        import traceback
        traceback.print_exc()
        return False

def main():
    """Run all tests"""
    print("🚀 Testing AgentCore-13 Clean FastAPI Routes (Simplified)\n")
    print("=" * 60)
    
    tests = [
        ("Pydantic Models", test_pydantic_models),
        ("Enums", test_enums),
        ("Security Classes", test_security_classes)
    ]
    
    passed = 0
    total = len(tests)
    
    for test_name, test_func in tests:
        print(f"\n🧪 Running {test_name} test...")
        try:
            if test_func():
                passed += 1
                print(f"✅ {test_name} test PASSED")
            else:
                print(f"❌ {test_name} test FAILED")
        except Exception as e:
            print(f"❌ {test_name} test FAILED with exception: {e}")
    
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests PASSED! Models and structure are working correctly.")
        print("📝 Note: Full API tests would require Supabase environment setup")
        return True
    else:
        print("⚠️  Some tests FAILED. Please review the issues above.")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
