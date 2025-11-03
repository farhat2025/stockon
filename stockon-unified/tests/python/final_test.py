"""
Final comprehensive test suite for Stockon Unified platform
Tests all integrated components and workflows
"""

import unittest
import requests
import json
import time
import os
from datetime import datetime

class FinalTestSuite(unittest.TestCase):
    """Comprehensive final testing suite"""
    
    def setUp(self):
        """Set up test environment"""
        self.base_url = os.getenv('STOCKON_API_URL', 'http://localhost:8000')
        self.api_key = os.getenv('API_KEY', 'test_key')
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
    
    def test_01_api_health(self):
        """Test API health endpoint"""
        response = requests.get(f'{self.base_url}/health', headers=self.headers)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['status'], 'healthy')
    
    def test_02_agent_creation(self):
        """Test agent creation workflow"""
        agent_data = {
            'name': 'Test Agent',
            'type': 'trading',
            'strategy': 'momentum',
            'risk_level': 'medium'
        }
        response = requests.post(f'{self.base_url}/api/agents', 
                                headers=self.headers, 
                                json=agent_data)
        self.assertEqual(response.status_code, 201)
        self.assertIn('id', response.json())
    
    def test_03_portfolio_operations(self):
        """Test portfolio management operations"""
        portfolio_data = {
            'name': 'Test Portfolio',
            'initial_balance': 10000,
            'risk_tolerance': 'medium'
        }
        
        # Create portfolio
        response = requests.post(f'{self.base_url}/api/portfolios', 
                                headers=self.headers, 
                                json=portfolio_data)
        self.assertEqual(response.status_code, 201)
        portfolio_id = response.json()['id']
        
        # Get portfolio
        response = requests.get(f'{self.base_url}/api/portfolios/{portfolio_id}', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
    
    def test_04_trading_workflow(self):
        """Test complete trading workflow"""
        # Place a test trade
        trade_data = {
            'symbol': 'AAPL',
            'action': 'buy',
            'quantity': 10,
            'price': 150.00
        }
        
        response = requests.post(f'{self.base_url}/api/trades', 
                                headers=self.headers, 
                                json=trade_data)
        self.assertIn(response.status_code, [200, 201])
    
    def test_05_ml_predictions(self):
        """Test ML prediction services"""
        prediction_data = {
            'symbol': 'AAPL',
            'timeframe': '1d'
        }
        
        response = requests.post(f'{self.base_url}/api/predictions', 
                                headers=self.headers, 
                                json=prediction_data)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn('prediction', data)
        self.assertIn('confidence', data)
    
    def test_06_real_time_data(self):
        """Test real-time data streaming"""
        response = requests.get(f'{self.base_url}/api/market-data', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIsInstance(data, list)
        self.assertGreater(len(data), 0)

class IntegrationTestSuite(unittest.TestCase):
    """Cross-service integration tests"""
    
    def setUp(self):
        """Set up integration test environment"""
        self.base_url = os.getenv('STOCKON_API_URL', 'http://localhost:8000')
        self.websocket_url = os.getenv('STOCKON_WS_URL', 'ws://localhost:8001')
        self.api_key = os.getenv('API_KEY', 'test_key')
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
    
    def test_01_end_to_end_trading(self):
        """Test complete end-to-end trading scenario"""
        # Create agent
        agent_data = {'name': 'E2E Test Agent', 'type': 'algorithmic'}
        agent_response = requests.post(f'{self.base_url}/api/agents', 
                                      headers=self.headers, json=agent_data)
        self.assertEqual(agent_response.status_code, 201)
        agent_id = agent_response.json()['id']
        
        # Create portfolio
        portfolio_data = {'name': 'E2E Portfolio', 'initial_balance': 10000}
        portfolio_response = requests.post(f'{self.base_url}/api/portfolios', 
                                         headers=self.headers, json=portfolio_data)
        self.assertEqual(portfolio_response.status_code, 201)
        portfolio_id = portfolio_response.json()['id']
        
        # Execute trade
        trade_data = {
            'symbol': 'GOOGL',
            'action': 'buy',
            'quantity': 5,
            'agent_id': agent_id,
            'portfolio_id': portfolio_id
        }
        
        trade_response = requests.post(f'{self.base_url}/api/trades', 
                                     headers=self.headers, json=trade_data)
        self.assertIn(trade_response.status_code, [200, 201])
    
    def test_02_performance_monitoring(self):
        """Test performance monitoring across services"""
        # Get performance metrics
        response = requests.get(f'{self.base_url}/api/performance/metrics', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        metrics = response.json()
        
        # Verify key performance indicators
        required_metrics = ['trades_executed', 'success_rate', 'total_return']
        for metric in required_metrics:
            self.assertIn(metric, metrics)

if __name__ == '__main__':
    # Run tests with verbose output
    unittest.main(verbosity=2)