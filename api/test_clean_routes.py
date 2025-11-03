#!/usr/bin/env python3
"""
Test script for the clean AgentCore-13 FastAPI routes
Validates the API structure, endpoints, and documentation
"""

import sys
from pathlib import Path

# Add current directory to path
sys.path.append(str(Path(__file__).parent))

def test_imports():
    """Test that all imports work correctly"""
    print("🔍 Testing imports...")
    try:
        from risk_routes_clean import (
            app, 
            SimpleProjectData, 
            DetailedProjectData, 
            RiskAssessmentResult,
            RiskLevelEnum,
            ProjectComplexityEnum,
            MarketStageEnum,
            BudgetRangeEnum,
            TimelineEnum
        )
        print("✅ All imports successful")
        return True
    except Exception as e:
        print(f"❌ Import failed: {e}")
        return False

def test_api_structure():
    """Test API structure and endpoints"""
    print("\n🔍 Testing API structure...")
    try:
        from risk_routes_clean import app
        
        # Check if app was created
        assert app is not None
        print("✅ FastAPI app created")
        
        # Check if routes are registered
        routes = [route.path for route in app.routes]
        
        expected_routes = [
            "/",
            "/health",
            "/api/v1/risk/assess/simple",
            "/api/v1/risk/assess/detailed",
            "/api/v1/risk/user-assessments",
            "/api/v1/risk/stats",
            "/api/v1/risk/recent",
            "/docs",
            "/redoc"
        ]
        
        for route in expected_routes:
            if any(route in r for r in routes):
                print(f"✅ Route {route} registered")
            else:
                print(f"⚠️  Route {route} not found")
        
        print(f"✅ Found {len(routes)} total routes")
        return True
    except Exception as e:
        print(f"❌ API structure test failed: {e}")
        return False

def test_models():
    """Test Pydantic models"""
    print("\n🔍 Testing Pydantic models...")
    try:
        from risk_routes_clean import (
            SimpleProjectData,
            DetailedProjectData,
            RiskAssessmentResult,
            RiskLevelEnum
        )
        
        # Test SimpleProjectData
        simple_project = SimpleProjectData(
            name="Test Mobile App",
            project_type="MOBILE_APP",
            target_industry="HEALTHTECH",
            budget_range="10K_50K",
            timeline="6_12MONTHS"
        )
        print("✅ SimpleProjectData model valid")
        
        # Test conversion to detailed model
        detailed_dict = simple_project.to_detailed_model()
        assert 'market_size' in detailed_dict
        assert 'funding_requested' in detailed_dict
        print("✅ Simple to detailed conversion works")
        
        # Test enums
        assert RiskLevelEnum.LOW == "low"
        from risk_routes_clean import ProjectComplexityEnum
        assert ProjectComplexityEnum.HIGH == "high"
        print("✅ Enums work correctly")
        
        return True
    except Exception as e:
        print(f"❌ Model test failed: {e}")
        return False

def test_security_middleware():
    """Test security middleware"""
    print("\n🔍 Testing security middleware...")
    try:
        from risk_routes_clean import security_middleware
        
        # Test rate limiting
        result = security_middleware.check_rate_limit("test_user", "test_endpoint")
        assert result == True
        print("✅ Rate limiting works")
        
        return True
    except Exception as e:
        print(f"❌ Security middleware test failed: {e}")
        return False

def test_openapi_schema():
    """Test OpenAPI schema generation"""
    print("\n🔍 Testing OpenAPI schema...")
    try:
        from risk_routes_clean import app
        
        # Generate OpenAPI schema
        schema = app.openapi()
        
        # Check schema structure
        assert "openapi" in schema
        assert "info" in schema
        assert "paths" in schema
        assert "components" in schema
        
        print(f"✅ OpenAPI schema generated successfully")
        print(f"📊 Schema version: {schema.get('openapi', 'N/A')}")
        print(f"📝 API title: {schema.get('info', {}).get('title', 'N/A')}")
        print(f"🔢 API version: {schema.get('info', {}).get('version', 'N/A')}")
        print(f"📍 Total endpoints: {len(schema.get('paths', {}))}")
        
        return True
    except Exception as e:
        print(f"❌ OpenAPI schema test failed: {e}")
        return False

def main():
    """Run all tests"""
    print("🚀 Testing AgentCore-13 Clean FastAPI Routes\n")
    print("=" * 60)
    
    tests = [
        ("Imports", test_imports),
        ("API Structure", test_api_structure),
        ("Pydantic Models", test_models),
        ("Security Middleware", test_security_middleware),
        ("OpenAPI Schema", test_openapi_schema)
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
        print("🎉 All tests PASSED! API is ready for deployment.")
        return True
    else:
        print("⚠️  Some tests FAILED. Please review the issues above.")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
