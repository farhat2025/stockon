"""
API testing module for Stockon Unified platform
Comprehensive API endpoint testing
"""

import unittest
import requests
import json
import os
from datetime import datetime, timedelta

class TestAPIBasic(unittest.TestCase):
    """Test basic API functionality"""
    
    def setUp(self):
        """Set up test environment"""
        self.base_url = os.getenv('STOCKON_API_URL', 'http://localhost:8000')
        self.api_key = os.getenv('API_KEY', 'test_key')
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
    
    def test_health_check(self):
        """Test health check endpoint"""
        response = requests.get(f'{self.base_url}/health')
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn('status', data)
        self.assertEqual(data['status'], 'healthy')
    
    def test_api_version(self):
        """Test API version endpoint"""
        response = requests.get(f'{self.base_url}/version')
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn('version', data)
        self.assertIn('build_date', data)
    
    def test_invalid_endpoint(self):
        """Test handling of invalid endpoints"""
        response = requests.get(f'{self.base_url}/invalid-endpoint')
        self.assertEqual(response.status_code, 404)
    
    def test_invalid_method(self):
        """Test handling of invalid HTTP methods"""
        response = requests.patch(f'{self.base_url}/health')
        self.assertEqual(response.status_code, 405)

class TestPortfolioAPI(unittest.TestCase):
    """Test portfolio-related API endpoints"""
    
    def setUp(self):
        """Set up test environment"""
        self.base_url = os.getenv('STOCKON_API_URL', 'http://localhost:8000')
        self.api_key = os.getenv('API_KEY', 'test_key')
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
    
    def test_create_portfolio(self):
        """Test portfolio creation"""
        portfolio_data = {
            'name': 'Test Portfolio',
            'description': 'Portfolio for API testing',
            'initial_balance': 10000,
            'risk_tolerance': 'medium',
            'currency': 'USD'
        }
        
        response = requests.post(f'{self.base_url}/api/portfolios', 
                                headers=self.headers, json=portfolio_data)
        self.assertEqual(response.status_code, 201)
        
        portfolio = response.json()
        self.assertIn('id', portfolio)
        self.assertEqual(portfolio['name'], portfolio_data['name'])
        self.assertEqual(portfolio['initial_balance'], portfolio_data['initial_balance'])
    
    def test_list_portfolios(self):
        """Test listing all portfolios"""
        response = requests.get(f'{self.base_url}/api/portfolios', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        portfolios = response.json()
        self.assertIsInstance(portfolios, list)
    
    def test_get_portfolio(self):
        """Test getting specific portfolio"""
        # Create a portfolio first
        portfolio_data = {
            'name': 'Test Portfolio for Retrieval',
            'initial_balance': 5000,
            'risk_tolerance': 'low'
        }
        create_response = requests.post(f'{self.base_url}/api/portfolios', 
                                       headers=self.headers, json=portfolio_data)
        self.assertEqual(create_response.status_code, 201)
        portfolio_id = create_response.json()['id']
        
        # Get the portfolio
        response = requests.get(f'{self.base_url}/api/portfolios/{portfolio_id}', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        portfolio = response.json()
        self.assertEqual(portfolio['id'], portfolio_id)
        self.assertEqual(portfolio['name'], portfolio_data['name'])
    
    def test_update_portfolio(self):
        """Test updating portfolio"""
        # Create a portfolio
        portfolio_data = {
            'name': 'Test Portfolio for Update',
            'initial_balance': 8000,
            'risk_tolerance': 'medium'
        }
        create_response = requests.post(f'{self.base_url}/api/portfolios', 
                                       headers=self.headers, json=portfolio_data)
        self.assertEqual(create_response.status_code, 201)
        portfolio_id = create_response.json()['id']
        
        # Update the portfolio
        update_data = {
            'name': 'Updated Test Portfolio',
            'risk_tolerance': 'high',
            'description': 'Updated description'
        }
        response = requests.put(f'{self.base_url}/api/portfolios/{portfolio_id}', 
                               headers=self.headers, json=update_data)
        self.assertEqual(response.status_code, 200)
        
        updated_portfolio = response.json()
        self.assertEqual(updated_portfolio['name'], update_data['name'])
        self.assertEqual(updated_portfolio['risk_tolerance'], update_data['risk_tolerance'])
    
    def test_delete_portfolio(self):
        """Test deleting portfolio"""
        # Create a portfolio
        portfolio_data = {
            'name': 'Test Portfolio for Deletion',
            'initial_balance': 3000,
            'risk_tolerance': 'low'
        }
        create_response = requests.post(f'{self.base_url}/api/portfolios', 
                                       headers=self.headers, json=portfolio_data)
        self.assertEqual(create_response.status_code, 201)
        portfolio_id = create_response.json()['id']
        
        # Delete the portfolio
        response = requests.delete(f'{self.base_url}/api/portfolios/{portfolio_id}', 
                                  headers=self.headers)
        self.assertEqual(response.status_code, 204)
        
        # Verify deletion
        get_response = requests.get(f'{self.base_url}/api/portfolios/{portfolio_id}', 
                                   headers=self.headers)
        self.assertEqual(get_response.status_code, 404)

class TestTradeAPI(unittest.TestCase):
    """Test trade-related API endpoints"""
    
    def setUp(self):
        """Set up test environment"""
        self.base_url = os.getenv('STOCKON_API_URL', 'http://localhost:8000')
        self.api_key = os.getenv('API_KEY', 'test_key')
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
    
    def test_create_trade(self):
        """Test trade creation"""
        trade_data = {
            'symbol': 'AAPL',
            'action': 'buy',
            'quantity': 10,
            'price': 150.25,
            'order_type': 'market',
            'timestamp': datetime.now().isoformat()
        }
        
        response = requests.post(f'{self.base_url}/api/trades', 
                                headers=self.headers, json=trade_data)
        self.assertIn(response.status_code, [200, 201])
        
        if response.status_code in [200, 201]:
            trade = response.json()
            self.assertIn('id', trade)
            self.assertEqual(trade['symbol'], trade_data['symbol'])
            self.assertEqual(trade['action'], trade_data['action'])
    
    def test_list_trades(self):
        """Test listing trades"""
        response = requests.get(f'{self.base_url}/api/trades', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        trades = response.json()
        self.assertIsInstance(trades, list)
    
    def test_get_trade(self):
        """Test getting specific trade"""
        # Create a trade first
        trade_data = {
            'symbol': 'GOOGL',
            'action': 'sell',
            'quantity': 5,
            'price': 2800.00,
            'order_type': 'limit'
        }
        create_response = requests.post(f'{self.base_url}/api/trades', 
                                       headers=self.headers, json=trade_data)
        
        if create_response.status_code in [200, 201]:
            trade_id = create_response.json().get('id')
            
            # Get the trade
            response = requests.get(f'{self.base_url}/api/trades/{trade_id}', 
                                   headers=self.headers)
            self.assertEqual(response.status_code, 200)
            
            trade = response.json()
            self.assertEqual(trade['symbol'], trade_data['symbol'])
    
    def test_trade_history_filtering(self):
        """Test trade history with filters"""
        # Test with date filters
        params = {
            'start_date': (datetime.now() - timedelta(days=30)).isoformat(),
            'end_date': datetime.now().isoformat(),
            'symbol': 'AAPL'
        }
        
        response = requests.get(f'{self.base_url}/api/trades', 
                               headers=self.headers, params=params)
        self.assertEqual(response.status_code, 200)
        
        trades = response.json()
        self.assertIsInstance(trades, list)

class TestMarketDataAPI(unittest.TestCase):
    """Test market data API endpoints"""
    
    def setUp(self):
        """Set up test environment"""
        self.base_url = os.getenv('STOCKON_API_URL', 'http://localhost:8000')
        self.api_key = os.getenv('API_KEY', 'test_key')
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
    
    def test_get_quote(self):
        """Test getting stock quote"""
        response = requests.get(f'{self.base_url}/api/market/quote/AAPL', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        quote = response.json()
        self.assertIn('symbol', quote)
        self.assertIn('price', quote)
        self.assertIn('change', quote)
        self.assertIn('volume', quote)
    
    def test_get_historical_data(self):
        """Test getting historical market data"""
        params = {
            'symbol': 'AAPL',
            'period': '1d',
            'interval': '1h'
        }
        
        response = requests.get(f'{self.base_url}/api/market/historical', 
                               headers=self.headers, params=params)
        self.assertEqual(response.status_code, 200)
        
        data = response.json()
        self.assertIsInstance(data, list)
        if data:
            self.assertIn('timestamp', data[0])
            self.assertIn('open', data[0])
            self.assertIn('high', data[0])
            self.assertIn('low', data[0])
            self.assertIn('close', data[0])
            self.assertIn('volume', data[0])
    
    def test_market_search(self):
        """Test market symbol search"""
        params = {'query': 'Apple'}
        response = requests.get(f'{self.base_url}/api/market/search', 
                               headers=self.headers, params=params)
        self.assertEqual(response.status_code, 200)
        
        results = response.json()
        self.assertIsInstance(results, list)
    
    def test_market_indices(self):
        """Test getting market indices"""
        response = requests.get(f'{self.base_url}/api/market/indices', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        indices = response.json()
        self.assertIsInstance(indices, list)
        
        for index in indices:
            self.assertIn('name', index)
            self.assertIn('value', index)
            self.assertIn('change', index)

class TestAuthenticationAPI(unittest.TestCase):
    """Test authentication and authorization"""
    
    def setUp(self):
        """Set up test environment"""
        self.base_url = os.getenv('STOCKON_API_URL', 'http://localhost:8000')
        self.api_key = os.getenv('API_KEY', 'test_key')
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
    
    def test_unauthorized_access(self):
        """Test unauthorized API access"""
        response = requests.get(f'{self.base_url}/api/portfolios')
        self.assertEqual(response.status_code, 401)
    
    def test_invalid_api_key(self):
        """Test invalid API key"""
        headers = {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer invalid_key'
        }
        response = requests.get(f'{self.base_url}/api/portfolios', 
                               headers=headers)
        self.assertEqual(response.status_code, 401)
    
    def test_authorized_access(self):
        """Test authorized API access"""
        response = requests.get(f'{self.base_url}/api/portfolios', 
                               headers=self.headers)
        self.assertIn(response.status_code, [200, 404])  # 200 if portfolios exist, 404 if none

if __name__ == '__main__':
    # Run all API tests
    unittest.main(verbosity=2)