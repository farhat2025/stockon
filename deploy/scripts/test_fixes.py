#!/usr/bin/env python3
"""
STOCKON Platform - Integration Test Suite
==========================================

This script tests the fixed integrations and deployment configurations.
Run this to verify all fixes are working correctly.

Usage:
    python test_fixes.py
"""

import sys
import os
import subprocess
import json
import time
import requests
from pathlib import Path

# Add the deploy directory to path
sys.path.insert(0, str(Path(__file__).parent / "deploy" / "configs"))

class TestRunner:
    def __init__(self):
        self.passed = 0
        self.failed = 0
        self.total = 0
        
    def test(self, name, func):
        """Run a test and record results"""
        self.total += 1
        print(f"\n🧪 Testing: {name}")
        try:
            func()
            print(f"✅ PASS: {name}")
            self.passed += 1
        except Exception as e:
            print(f"❌ FAIL: {name} - {str(e)}")
            self.failed += 1
    
    def assert_file_exists(self, filepath):
        """Assert that a file exists"""
        if not os.path.exists(filepath):
            raise AssertionError(f"File not found: {filepath}")
    
    def assert_import_works(self, module_name, import_path):
        """Assert that an import works correctly"""
        try:
            __import__(import_path)
        except ImportError as e:
            raise AssertionError(f"Import failed for {module_name}: {str(e)}")
    
    def assert_docker_compose_valid(self, filepath):
        """Assert that docker-compose file is valid"""
        try:
            result = subprocess.run([
                "docker-compose", "-f", filepath, "config"
            ], capture_output=True, text=True, timeout=30)
            
            if result.returncode != 0:
                raise AssertionError(f"Docker Compose validation failed: {result.stderr}")
        except FileNotFoundError:
            raise AssertionError("docker-compose command not found")
        except subprocess.TimeoutExpired:
            raise AssertionError("Docker Compose validation timed out")
    
    def assert_env_file_valid(self, filepath):
        """Assert that environment file is valid"""
        if not os.path.exists(filepath):
            raise AssertionError(f"Environment file not found: {filepath}")
        
        with open(filepath, 'r') as f:
            content = f.read()
            
        # Check for required sections
        required_sections = [
            "DATABASE_URL", "REDIS_URL", "JWT_SECRET", "SUPABASE_URL"
        ]
        
        for section in required_sections:
            if section not in content and "#" not in content.split(section)[0].split('\n')[-1]:
                raise AssertionError(f"Required section not found: {section}")
    
    def run(self):
        """Run all tests"""
        print("🚀 STOCKON Platform - Integration Test Suite")
        print("=" * 50)
        
        # Test file existence
        self.test("Fixed Python Agent Exists", 
                 lambda: self.assert_file_exists("deploy/configs/agentcore_13_clean.py"))
        
        self.test("Fixed API Routes Exists", 
                 lambda: self.assert_file_exists("deploy/configs/risk_routes_clean.py"))
        
        self.test("Requirements File Exists", 
                 lambda: self.assert_file_exists("deploy/configs/requirements.txt"))
        
        self.test("Package.json Exists", 
                 lambda: self.assert_file_exists("deploy/configs/package.json"))
        
        self.test("Docker Compose Exists", 
                 lambda: self.assert_file_exists("deploy/docker/docker-compose.yml"))
        
        self.test("Backend Dockerfile Exists", 
                 lambda: self.assert_file_exists("deploy/docker/Dockerfile.backend"))
        
        self.test("Frontend Dockerfile Exists", 
                 lambda: self.assert_file_exists("deploy/docker/Dockerfile.frontend"))
        
        self.test("Environment Template Exists", 
                 lambda: self.assert_file_exists("deploy/environments/.env.example"))
        
        self.test("Production Environment Exists", 
                 lambda: self.assert_file_exists("deploy/environments/.env.production"))
        
        self.test("Deployment Script Exists", 
                 lambda: self.assert_file_exists("deploy/scripts/deploy.sh"))
        
        self.test("Nginx Config Exists", 
                 lambda: self.assert_file_exists("deploy/configs/nginx.conf"))
        
        self.test("Documentation Exists", 
                 lambda: self.assert_file_exists("deploy/docs/DEPLOYMENT_FIXES.md"))
        
        # Test Python imports
        self.test("Python Agent Import", 
                 lambda: self.assert_import_works("agentcore_13_clean", "agentcore_13_clean"))
        
        # Test Docker Compose validation
        self.test("Docker Compose Configuration Valid", 
                 lambda: self.assert_docker_compose_valid("deploy/docker/docker-compose.yml"))
        
        # Test environment files
        self.test("Environment Template Valid", 
                 lambda: self.assert_env_file_valid("deploy/environments/.env.example"))
        
        self.test("Production Environment Valid", 
                 lambda: self.assert_env_file_valid("deploy/environments/.env.production"))
        
        # Test configuration files
        self.test("Requirements File Valid", self.test_requirements)
        self.test("Package.json Valid", self.test_package_json)
        self.test("Nginx Config Valid", self.test_nginx_config)
        
        # Test deployment script
        self.test("Deployment Script Valid", self.test_deployment_script)
        
        # Print results
        print("\n" + "=" * 50)
        print(f"📊 Test Results: {self.passed}/{self.total} passed, {self.failed}/{self.total} failed")
        
        if self.failed == 0:
            print("🎉 All tests passed! Deployment fixes are working correctly.")
            return True
        else:
            print(f"⚠️  {self.failed} tests failed. Please review the issues above.")
            return False
    
    def test_requirements(self):
        """Test requirements.txt file"""
        filepath = "deploy/configs/requirements.txt"
        self.assert_file_exists(filepath)
        
        with open(filepath, 'r') as f:
            content = f.read()
        
        # Check for required packages
        required_packages = [
            "fastapi", "uvicorn", "PyJWT", "asyncpg", "sqlalchemy", "redis"
        ]
        
        for package in required_packages:
            if package not in content:
                raise AssertionError(f"Required package not found: {package}")
    
    def test_package_json(self):
        """Test package.json file"""
        filepath = "deploy/configs/package.json"
        self.assert_file_exists(filepath)
        
        with open(filepath, 'r') as f:
            content = json.load(f)
        
        # Check structure
        if "name" not in content:
            raise AssertionError("package.json missing 'name' field")
        
        if "dependencies" not in content:
            raise AssertionError("package.json missing 'dependencies' field")
        
        if "scripts" not in content:
            raise AssertionError("package.json missing 'scripts' field")
        
        # Check for required dependencies
        required_deps = [
            "react", "@supabase/supabase-js", "@tanstack/react-query"
        ]
        
        for dep in required_deps:
            if dep not in content["dependencies"]:
                raise AssertionError(f"Required dependency not found: {dep}")
    
    def test_nginx_config(self):
        """Test nginx configuration"""
        filepath = "deploy/configs/nginx.conf"
        self.assert_file_exists(filepath)
        
        with open(filepath, 'r') as f:
            content = f.read()
        
        # Check for required sections
        required_sections = [
            "upstream backend_api", "upstream frontend", "server {"
        ]
        
        for section in required_sections:
            if section not in content:
                raise AssertionError(f"Required nginx section not found: {section}")
    
    def test_deployment_script(self):
        """Test deployment script"""
        filepath = "deploy/scripts/deploy.sh"
        self.assert_file_exists(filepath)
        
        with open(filepath, 'r') as f:
            content = f.read()
        
        # Check for required functions
        required_functions = [
            "main()", "validate_environment", "start_services", "run_health_checks"
        ]
        
        for func in required_functions:
            if func not in content:
                raise AssertionError(f"Required function not found: {func}")

def main():
    """Main test function"""
    runner = TestRunner()
    success = runner.run()
    
    # Exit with appropriate code
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()