"""
Venture Crew testing module for Stockon Unified platform
Tests the venture building and crew management functionality
"""

import unittest
import requests
import json
import os
from datetime import datetime, timedelta

class TestVentureCreation(unittest.TestCase):
    """Test suite for venture creation and management"""
    
    def setUp(self):
        """Set up test environment"""
        self.base_url = os.getenv('STOCKON_API_URL', 'http://localhost:8000')
        self.api_key = os.getenv('API_KEY', 'test_key')
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
    
    def test_create_venture(self):
        """Test venture creation with complete details"""
        venture_data = {
            'name': 'AI-Powered Trading Platform',
            'description': 'Next-generation automated trading system using AI',
            'industry': 'FinTech',
            'stage': 'idea',
            'funding_goal': 500000,
            'equity_offered': 15.0,
            'team_size': 5,
            'timeline_months': 18,
            'target_market': 'Retail and institutional traders',
            'business_model': 'SaaS subscription with performance fees'
        }
        
        response = requests.post(f'{self.base_url}/api/ventures', 
                                headers=self.headers, json=venture_data)
        self.assertEqual(response.status_code, 201)
        
        venture = response.json()
        self.assertIn('id', venture)
        self.assertEqual(venture['name'], venture_data['name'])
        self.assertEqual(venture['industry'], venture_data['industry'])
        self.assertEqual(venture['stage'], 'idea')
        self.assertEqual(venture['status'], 'active')
    
    def test_venture_with_minimal_data(self):
        """Test venture creation with minimal required data"""
        minimal_data = {
            'name': 'Simple Startup',
            'description': 'Basic venture description',
            'industry': 'Technology'
        }
        
        response = requests.post(f'{self.base_url}/api/ventures', 
                                headers=self.headers, json=minimal_data)
        self.assertEqual(response.status_code, 201)
        
        venture = response.json()
        self.assertIn('id', venture)
        self.assertEqual(venture['name'], minimal_data['name'])
        self.assertEqual(venture['stage'], 'idea')  # Default stage
        self.assertEqual(venture['status'], 'active')  # Default status
    
    def test_list_ventures(self):
        """Test listing all ventures"""
        response = requests.get(f'{self.base_url}/api/ventures', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        ventures = response.json()
        self.assertIsInstance(ventures, list)
    
    def test_get_venture_by_id(self):
        """Test retrieving specific venture by ID"""
        # Create a venture first
        venture_data = {
            'name': 'Test Venture for Retrieval',
            'description': 'Test venture description',
            'industry': 'Healthcare',
            'stage': 'prototype'
        }
        
        create_response = requests.post(f'{self.base_url}/api/ventures', 
                                       headers=self.headers, json=venture_data)
        self.assertEqual(create_response.status_code, 201)
        venture_id = create_response.json()['id']
        
        # Get the venture
        response = requests.get(f'{self.base_url}/api/ventures/{venture_id}', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        venture = response.json()
        self.assertEqual(venture['id'], venture_id)
        self.assertEqual(venture['name'], venture_data['name'])
    
    def test_update_venture(self):
        """Test updating venture information"""
        # Create a venture
        venture_data = {
            'name': 'Original Venture Name',
            'description': 'Original description',
            'industry': 'E-commerce',
            'stage': 'idea',
            'funding_goal': 100000
        }
        
        create_response = requests.post(f'{self.base_url}/api/ventures', 
                                       headers=self.headers, json=venture_data)
        self.assertEqual(create_response.status_code, 201)
        venture_id = create_response.json()['id']
        
        # Update the venture
        update_data = {
            'name': 'Updated Venture Name',
            'description': 'Updated description',
            'stage': 'fundraising',
            'funding_goal': 250000
        }
        
        response = requests.put(f'{self.base_url}/api/ventures/{venture_id}', 
                               headers=self.headers, json=update_data)
        self.assertEqual(response.status_code, 200)
        
        updated_venture = response.json()
        self.assertEqual(updated_venture['name'], update_data['name'])
        self.assertEqual(updated_venture['stage'], update_data['stage'])
        self.assertEqual(updated_venture['funding_goal'], update_data['funding_goal'])
    
    def test_delete_venture(self):
        """Test deleting a venture"""
        # Create a venture
        venture_data = {
            'name': 'Venture for Deletion',
            'description': 'Test deletion',
            'industry': 'Education'
        }
        
        create_response = requests.post(f'{self.base_url}/api/ventures', 
                                       headers=self.headers, json=venture_data)
        self.assertEqual(create_response.status_code, 201)
        venture_id = create_response.json()['id']
        
        # Delete the venture
        response = requests.delete(f'{self.base_url}/api/ventures/{venture_id}', 
                                  headers=self.headers)
        self.assertEqual(response.status_code, 204)
        
        # Verify deletion
        get_response = requests.get(f'{self.base_url}/api/ventures/{venture_id}', 
                                   headers=self.headers)
        self.assertEqual(get_response.status_code, 404)

class TestVentureTeamManagement(unittest.TestCase):
    """Test suite for venture team management"""
    
    def setUp(self):
        """Set up test environment"""
        self.base_url = os.getenv('STOCKON_API_URL', 'http://localhost:8000')
        self.api_key = os.getenv('API_KEY', 'test_key')
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
    
    def test_add_team_member(self):
        """Test adding team member to venture"""
        # Create a venture
        venture_data = {
            'name': 'Team Test Venture',
            'description': 'Test team management',
            'industry': 'Software',
            'team_size': 3
        }
        
        create_response = requests.post(f'{self.base_url}/api/ventures', 
                                       headers=self.headers, json=venture_data)
        self.assertEqual(create_response.status_code, 201)
        venture_id = create_response.json()['id']
        
        # Add team member
        member_data = {
            'name': 'John Doe',
            'role': 'CEO',
            'expertise': 'Leadership, Strategy',
            'equity_percentage': 30.0,
            'commitment_hours_per_week': 40
        }
        
        response = requests.post(f'{self.base_url}/api/ventures/{venture_id}/team', 
                                headers=self.headers, json=member_data)
        self.assertEqual(response.status_code, 201)
        
        member = response.json()
        self.assertIn('id', member)
        self.assertEqual(member['name'], member_data['name'])
        self.assertEqual(member['role'], member_data['role'])
    
    def test_list_team_members(self):
        """Test listing team members"""
        # Create a venture
        venture_data = {
            'name': 'Multiple Team Venture',
            'description': 'Test team listing',
            'industry': 'Biotech'
        }
        
        create_response = requests.post(f'{self.base_url}/api/ventures', 
                                       headers=self.headers, json=venture_data)
        self.assertEqual(create_response.status_code, 201)
        venture_id = create_response.json()['id']
        
        # Add multiple team members
        members = [
            {'name': 'Alice Smith', 'role': 'CTO', 'expertise': 'Technology'},
            {'name': 'Bob Johnson', 'role': 'CMO', 'expertise': 'Marketing'},
            {'name': 'Carol Wilson', 'role': 'CFO', 'expertise': 'Finance'}
        ]
        
        for member in members:
            response = requests.post(f'{self.base_url}/api/ventures/{venture_id}/team', 
                                    headers=self.headers, json=member)
            self.assertEqual(response.status_code, 201)
        
        # List team members
        response = requests.get(f'{self.base_url}/api/ventures/{venture_id}/team', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        team = response.json()
        self.assertIsInstance(team, list)
        self.assertEqual(len(team), 3)
    
    def test_update_team_member(self):
        """Test updating team member information"""
        # Create a venture and add member
        venture_data = {
            'name': 'Update Team Venture',
            'description': 'Test member update',
            'industry': 'Consulting'
        }
        
        create_response = requests.post(f'{self.base_url}/api/ventures', 
                                       headers=self.headers, json=venture_data)
        self.assertEqual(create_response.status_code, 201)
        venture_id = create_response.json()['id']
        
        # Add team member
        member_data = {
            'name': 'David Brown',
            'role': 'Developer',
            'expertise': 'Backend Development'
        }
        
        add_response = requests.post(f'{self.base_url}/api/ventures/{venture_id}/team', 
                                    headers=self.headers, json=member_data)
        self.assertEqual(add_response.status_code, 201)
        member_id = add_response.json()['id']
        
        # Update team member
        update_data = {
            'role': 'Senior Developer',
            'expertise': 'Backend Development, System Architecture',
            'commitment_hours_per_week': 30
        }
        
        response = requests.put(f'{self.base_url}/api/ventures/{venture_id}/team/{member_id}', 
                               headers=self.headers, json=update_data)
        self.assertEqual(response.status_code, 200)
        
        updated_member = response.json()
        self.assertEqual(updated_member['role'], update_data['role'])
        self.assertEqual(updated_member['expertise'], update_data['expertise'])
    
    def test_remove_team_member(self):
        """Test removing team member"""
        # Create a venture and add member
        venture_data = {
            'name': 'Remove Team Venture',
            'description': 'Test member removal',
            'industry': 'Retail'
        }
        
        create_response = requests.post(f'{self.base_url}/api/ventures', 
                                       headers=self.headers, json=venture_data)
        self.assertEqual(create_response.status_code, 201)
        venture_id = create_response.json()['id']
        
        # Add team member
        member_data = {
            'name': 'Eve Davis',
            'role': 'Designer',
            'expertise': 'UI/UX Design'
        }
        
        add_response = requests.post(f'{self.base_url}/api/ventures/{venture_id}/team', 
                                    headers=self.headers, json=member_data)
        self.assertEqual(add_response.status_code, 201)
        member_id = add_response.json()['id']
        
        # Remove team member
        response = requests.delete(f'{self.base_url}/api/ventures/{venture_id}/team/{member_id}', 
                                  headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        # Verify removal
        team_response = requests.get(f'{self.base_url}/api/ventures/{venture_id}/team', 
                                    headers=self.headers)
        self.assertEqual(team_response.status_code, 200)
        
        team = team_response.json()
        self.assertEqual(len(team), 0)

class TestVentureFunding(unittest.TestCase):
    """Test suite for venture funding and investment"""
    
    def setUp(self):
        """Set up test environment"""
        self.base_url = os.getenv('STOCKON_API_URL', 'http://localhost:8000')
        self.api_key = os.getenv('API_KEY', 'test_key')
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
    
    def test_create_funding_round(self):
        """Test creating funding round"""
        # Create a venture
        venture_data = {
            'name': 'Funding Round Venture',
            'description': 'Test funding functionality',
            'industry': 'CleanTech',
            'stage': 'prototype',
            'funding_goal': 1000000
        }
        
        create_response = requests.post(f'{self.base_url}/api/ventures', 
                                       headers=self.headers, json=venture_data)
        self.assertEqual(create_response.status_code, 201)
        venture_id = create_response.json()['id']
        
        # Create funding round
        round_data = {
            'round_type': 'Series A',
            'target_amount': 1000000,
            'equity_offered': 20.0,
            'valuation': 5000000,
            'end_date': (datetime.now() + timedelta(days=90)).isoformat(),
            'use_of_funds': 'Product development and market expansion'
        }
        
        response = requests.post(f'{self.base_url}/api/ventures/{venture_id}/funding', 
                                headers=self.headers, json=round_data)
        self.assertEqual(response.status_code, 201)
        
        funding_round = response.json()
        self.assertIn('id', funding_round)
        self.assertEqual(funding_round['round_type'], round_data['round_type'])
        self.assertEqual(funding_round['target_amount'], round_data['target_amount'])
    
    def test_list_funding_rounds(self):
        """Test listing funding rounds"""
        # Create a venture
        venture_data = {
            'name': 'Multiple Rounds Venture',
            'description': 'Test multiple funding rounds',
            'industry': 'HealthTech'
        }
        
        create_response = requests.post(f'{self.base_url}/api/ventures', 
                                       headers=self.headers, json=venture_data)
        self.assertEqual(create_response.status_code, 201)
        venture_id = create_response.json()['id']
        
        # Create multiple funding rounds
        rounds = [
            {
                'round_type': 'Pre-Seed',
                'target_amount': 250000,
                'equity_offered': 10.0
            },
            {
                'round_type': 'Seed',
                'target_amount': 1000000,
                'equity_offered': 15.0
            }
        ]
        
        for round_data in rounds:
            response = requests.post(f'{self.base_url}/api/ventures/{venture_id}/funding', 
                                    headers=self.headers, json=round_data)
            self.assertEqual(response.status_code, 201)
        
        # List funding rounds
        response = requests.get(f'{self.base_url}/api/ventures/{venture_id}/funding', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        funding_rounds = response.json()
        self.assertIsInstance(funding_rounds, list)
        self.assertEqual(len(funding_rounds), 2)
    
    def test_make_investment(self):
        """Test making investment in venture"""
        # Create a venture and funding round
        venture_data = {
            'name': 'Investment Test Venture',
            'description': 'Test investment functionality',
            'industry': 'EdTech'
        }
        
        create_response = requests.post(f'{self.base_url}/api/ventures', 
                                       headers=self.headers, json=venture_data)
        self.assertEqual(create_response.status_code, 201)
        venture_id = create_response.json()['id']
        
        # Create funding round
        round_data = {
            'round_type': 'Series Seed',
            'target_amount': 500000,
            'equity_offered': 12.0
        }
        
        round_response = requests.post(f'{self.base_url}/api/ventures/{venture_id}/funding', 
                                      headers=self.headers, json=round_data)
        self.assertEqual(round_response.status_code, 201)
        round_id = round_response.json()['id']
        
        # Make investment
        investment_data = {
            'investor_name': 'Test Investor LLC',
            'investment_amount': 50000,
            'equity_percentage': 1.2,
            'investment_date': datetime.now().isoformat()
        }
        
        response = requests.post(f'{self.base_url}/api/ventures/{venture_id}/funding/{round_id}/investments', 
                                headers=self.headers, json=investment_data)
        self.assertEqual(response.status_code, 201)
        
        investment = response.json()
        self.assertIn('id', investment)
        self.assertEqual(investment['investor_name'], investment_data['investor_name'])
        self.assertEqual(investment['investment_amount'], investment_data['investment_amount'])
    
    def test_get_funding_progress(self):
        """Test getting funding progress"""
        # Create a venture with funding round
        venture_data = {
            'name': 'Progress Tracking Venture',
            'description': 'Test funding progress',
            'industry': 'AI/ML',
            'funding_goal': 1000000
        }
        
        create_response = requests.post(f'{self.base_url}/api/ventures', 
                                       headers=self.headers, json=venture_data)
        self.assertEqual(create_response.status_code, 201)
        venture_id = create_response.json()['id']
        
        # Create funding round
        round_data = {
            'round_type': 'Series A',
            'target_amount': 1000000,
            'equity_offered': 20.0
        }
        
        round_response = requests.post(f'{self.base_url}/api/ventures/{venture_id}/funding', 
                                      headers=self.headers, json=round_data)
        self.assertEqual(round_response.status_code, 201)
        round_id = round_response.json()['id']
        
        # Get funding progress
        response = requests.get(f'{self.base_url}/api/ventures/{venture_id}/funding/{round_id}/progress', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        progress = response.json()
        self.assertIn('total_raised', progress)
        self.assertIn('target_amount', progress)
        self.assertIn('percentage_complete', progress)
        self.assertIn('investors_count', progress)

class TestVentureAnalytics(unittest.TestCase):
    """Test suite for venture analytics and reporting"""
    
    def setUp(self):
        """Set up test environment"""
        self.base_url = os.getenv('STOCKON_API_URL', 'http://localhost:8000')
        self.api_key = os.getenv('API_KEY', 'test_key')
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
    
    def test_venture_metrics(self):
        """Test venture performance metrics"""
        # Create a venture
        venture_data = {
            'name': 'Metrics Test Venture',
            'description': 'Test venture metrics',
            'industry': 'FinTech',
            'funding_goal': 500000
        }
        
        create_response = requests.post(f'{self.base_url}/api/ventures', 
                                       headers=self.headers, json=venture_data)
        self.assertEqual(create_response.status_code, 201)
        venture_id = create_response.json()['id']
        
        # Get venture metrics
        response = requests.get(f'{self.base_url}/api/ventures/{venture_id}/metrics', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        metrics = response.json()
        self.assertIsInstance(metrics, dict)
        self.assertIn('total_funding_raised', metrics)
        self.assertIn('investor_count', metrics)
        self.assertIn('team_size', metrics)
        self.assertIn('milestones_completed', metrics)
        self.assertIn('risk_score', metrics)
    
    def test_venture_comparison(self):
        """Test venture comparison analytics"""
        # Create multiple ventures in different industries
        industries = ['Tech', 'Healthcare', 'Finance', 'E-commerce']
        
        venture_ids = []
        for industry in industries:
            venture_data = {
                'name': f'{industry} Venture',
                'description': f'Test {industry} venture',
                'industry': industry
            }
            
            response = requests.post(f'{self.base_url}/api/ventures', 
                                    headers=self.headers, json=venture_data)
            self.assertEqual(response.status_code, 201)
            venture_ids.append(response.json()['id'])
        
        # Get comparison data
        params = {'venture_ids': ','.join(venture_ids)}
        response = requests.get(f'{self.base_url}/api/ventures/compare', 
                               headers=self.headers, params=params)
        self.assertEqual(response.status_code, 200)
        
        comparison = response.json()
        self.assertIsInstance(comparison, dict)
        self.assertIn('ventures', comparison)
        self.assertIn('metrics', comparison)
        self.assertEqual(len(comparison['ventures']), 4)
    
    def test_venture_market_analysis(self):
        """Test venture market analysis"""
        # Create ventures in different markets
        markets = ['B2B', 'B2C', 'B2B2C', 'Enterprise']
        
        for market in markets:
            venture_data = {
                'name': f'{market} Market Venture',
                'description': f'Test {market} market',
                'target_market': market,
                'industry': 'Technology'
            }
            
            response = requests.post(f'{self.base_url}/api/ventures', 
                                    headers=self.headers, json=venture_data)
            self.assertEqual(response.status_code, 201)
        
        # Get market analysis
        response = requests.get(f'{self.base_url}/api/ventures/market-analysis', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        analysis = response.json()
        self.assertIsInstance(analysis, dict)
        self.assertIn('market_segments', analysis)
        self.assertIn('competition_level', analysis)
        self.assertIn('opportunity_score', analysis)
    
    def test_venture_success_prediction(self):
        """Test venture success prediction"""
        # Create a test venture
        venture_data = {
            'name': 'Success Prediction Venture',
            'description': 'Test success prediction',
            'industry': 'AI',
            'stage': 'prototype',
            'team_size': 5,
            'funding_goal': 750000
        }
        
        create_response = requests.post(f'{self.base_url}/api/ventures', 
                                       headers=self.headers, json=venture_data)
        self.assertEqual(create_response.status_code, 201)
        venture_id = create_response.json()['id']
        
        # Get success prediction
        response = requests.get(f'{self.base_url}/api/ventures/{venture_id}/prediction', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        prediction = response.json()
        self.assertIsInstance(prediction, dict)
        self.assertIn('success_probability', prediction)
        self.assertIn('risk_factors', prediction)
        self.assertIn('recommendations', prediction)
        self.assertIn('market_timing', prediction)

if __name__ == '__main__':
    # Run all venture crew tests
    unittest.main(verbosity=2)