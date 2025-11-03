"""
Agent testing module for Stockon Unified platform
Tests agent creation, management, and execution
"""

import unittest
import requests
import json
import os
from unittest.mock import Mock, patch

class TestAgentSystem(unittest.TestCase):
    """Test suite for agent system functionality"""
    
    def setUp(self):
        """Set up test environment"""
        self.base_url = os.getenv('STOCKON_API_URL', 'http://localhost:8000')
        self.api_key = os.getenv('API_KEY', 'test_key')
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
    
    def test_agent_creation(self):
        """Test agent creation with various configurations"""
        agent_configs = [
            {
                'name': 'Momentum Agent',
                'type': 'trading',
                'strategy': 'momentum',
                'risk_level': 'medium',
                'parameters': {'lookback_days': 20}
            },
            {
                'name': 'Value Agent',
                'type': 'screening',
                'strategy': 'value',
                'risk_level': 'low',
                'parameters': {'pe_ratio_max': 15}
            },
            {
                'name': 'Arbitrage Agent',
                'type': 'arbitrage',
                'strategy': 'pairs',
                'risk_level': 'high',
                'parameters': {'spread_threshold': 0.02}
            }
        ]
        
        for config in agent_configs:
            with self.subTest(config=config['name']):
                response = requests.post(f'{self.base_url}/api/agents', 
                                        headers=self.headers, json=config)
                self.assertEqual(response.status_code, 201)
                agent = response.json()
                self.assertIn('id', agent)
                self.assertEqual(agent['status'], 'active')
    
    def test_agent_listing(self):
        """Test listing all agents"""
        response = requests.get(f'{self.base_url}/api/agents', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        agents = response.json()
        self.assertIsInstance(agents, list)
    
    def test_agent_by_id(self):
        """Test retrieving agent by ID"""
        # First create an agent
        agent_data = {
            'name': 'Test Agent for Retrieval',
            'type': 'trading',
            'strategy': 'momentum',
            'risk_level': 'medium'
        }
        create_response = requests.post(f'{self.base_url}/api/agents', 
                                       headers=self.headers, json=agent_data)
        self.assertEqual(create_response.status_code, 201)
        agent_id = create_response.json()['id']
        
        # Retrieve the agent
        response = requests.get(f'{self.base_url}/api/agents/{agent_id}', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        agent = response.json()
        self.assertEqual(agent['id'], agent_id)
        self.assertEqual(agent['name'], agent_data['name'])
    
    def test_agent_update(self):
        """Test updating agent configuration"""
        # Create an agent
        agent_data = {
            'name': 'Agent for Update',
            'type': 'trading',
            'strategy': 'momentum',
            'risk_level': 'medium'
        }
        create_response = requests.post(f'{self.base_url}/api/agents', 
                                       headers=self.headers, json=agent_data)
        self.assertEqual(create_response.status_code, 201)
        agent_id = create_response.json()['id']
        
        # Update the agent
        update_data = {
            'risk_level': 'high',
            'parameters': {'stop_loss': 0.05}
        }
        response = requests.put(f'{self.base_url}/api/agents/{agent_id}', 
                               headers=self.headers, json=update_data)
        self.assertEqual(response.status_code, 200)
        updated_agent = response.json()
        self.assertEqual(updated_agent['risk_level'], 'high')
    
    def test_agent_deletion(self):
        """Test agent deletion"""
        # Create an agent
        agent_data = {
            'name': 'Agent for Deletion',
            'type': 'trading',
            'strategy': 'momentum',
            'risk_level': 'medium'
        }
        create_response = requests.post(f'{self.base_url}/api/agents', 
                                       headers=self.headers, json=agent_data)
        self.assertEqual(create_response.status_code, 201)
        agent_id = create_response.json()['id']
        
        # Delete the agent
        response = requests.delete(f'{self.base_url}/api/agents/{agent_id}', 
                                  headers=self.headers)
        self.assertEqual(response.status_code, 204)
        
        # Verify deletion
        get_response = requests.get(f'{self.base_url}/api/agents/{agent_id}', 
                                   headers=self.headers)
        self.assertEqual(get_response.status_code, 404)

class TestAgentExecution(unittest.TestCase):
    """Test suite for agent execution and monitoring"""
    
    def setUp(self):
        """Set up test environment"""
        self.base_url = os.getenv('STOCKON_API_URL', 'http://localhost:8000')
        self.api_key = os.getenv('API_KEY', 'test_key')
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
    
    def test_agent_start(self):
        """Test starting agent execution"""
        # Create an agent
        agent_data = {
            'name': 'Agent for Start Test',
            'type': 'trading',
            'strategy': 'momentum',
            'risk_level': 'medium'
        }
        create_response = requests.post(f'{self.base_url}/api/agents', 
                                       headers=self.headers, json=agent_data)
        self.assertEqual(create_response.status_code, 201)
        agent_id = create_response.json()['id']
        
        # Start the agent
        response = requests.post(f'{self.base_url}/api/agents/{agent_id}/start', 
                                headers=self.headers)
        self.assertEqual(response.status_code, 200)
        result = response.json()
        self.assertEqual(result['status'], 'started')
    
    def test_agent_stop(self):
        """Test stopping agent execution"""
        # Create and start an agent
        agent_data = {
            'name': 'Agent for Stop Test',
            'type': 'trading',
            'strategy': 'momentum',
            'risk_level': 'medium'
        }
        create_response = requests.post(f'{self.base_url}/api/agents', 
                                       headers=self.headers, json=agent_data)
        self.assertEqual(create_response.status_code, 201)
        agent_id = create_response.json()['id']
        
        # Start the agent
        start_response = requests.post(f'{self.base_url}/api/agents/{agent_id}/start', 
                                      headers=self.headers)
        self.assertEqual(start_response.status_code, 200)
        
        # Stop the agent
        response = requests.post(f'{self.base_url}/api/agents/{agent_id}/stop', 
                                headers=self.headers)
        self.assertEqual(response.status_code, 200)
        result = response.json()
        self.assertEqual(result['status'], 'stopped')
    
    def test_agent_status(self):
        """Test checking agent status"""
        # Create an agent
        agent_data = {
            'name': 'Agent for Status Test',
            'type': 'trading',
            'strategy': 'momentum',
            'risk_level': 'medium'
        }
        create_response = requests.post(f'{self.base_url}/api/agents', 
                                       headers=self.headers, json=agent_data)
        self.assertEqual(create_response.status_code, 201)
        agent_id = create_response.json()['id']
        
        # Check status
        response = requests.get(f'{self.base_url}/api/agents/{agent_id}/status', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        status = response.json()
        self.assertIn('status', status)
        self.assertIn('running_time', status)

class TestAgentPerformance(unittest.TestCase):
    """Test suite for agent performance metrics"""
    
    def setUp(self):
        """Set up test environment"""
        self.base_url = os.getenv('STOCKON_API_URL', 'http://localhost:8000')
        self.api_key = os.getenv('API_KEY', 'test_key')
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
    
    def test_agent_metrics(self):
        """Test agent performance metrics"""
        # Create an agent
        agent_data = {
            'name': 'Agent for Metrics Test',
            'type': 'trading',
            'strategy': 'momentum',
            'risk_level': 'medium'
        }
        create_response = requests.post(f'{self.base_url}/api/agents', 
                                       headers=self.headers, json=agent_data)
        self.assertEqual(create_response.status_code, 201)
        agent_id = create_response.json()['id']
        
        # Get performance metrics
        response = requests.get(f'{self.base_url}/api/agents/{agent_id}/metrics', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        metrics = response.json()
        
        # Verify key metrics
        self.assertIn('total_trades', metrics)
        self.assertIn('win_rate', metrics)
        self.assertIn('total_return', metrics)
        self.assertIn('sharpe_ratio', metrics)
    
    def test_agent_trades(self):
        """Test agent trade history"""
        # Create an agent
        agent_data = {
            'name': 'Agent for Trades Test',
            'type': 'trading',
            'strategy': 'momentum',
            'risk_level': 'medium'
        }
        create_response = requests.post(f'{self.base_url}/api/agents', 
                                       headers=self.headers, json=agent_data)
        self.assertEqual(create_response.status_code, 201)
        agent_id = create_response.json()['id']
        
        # Get trade history
        response = requests.get(f'{self.base_url}/api/agents/{agent_id}/trades', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        trades = response.json()
        self.assertIsInstance(trades, list)

if __name__ == '__main__':
    # Run all tests
    unittest.main(verbosity=2)