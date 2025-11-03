"""
Debate system testing module for Stockon Unified platform
Tests the AI debate and discussion functionality
"""

import unittest
import requests
import json
import os
import time
from datetime import datetime

class TestDebateSystem(unittest.TestCase):
    """Test suite for debate system functionality"""
    
    def setUp(self):
        """Set up test environment"""
        self.base_url = os.getenv('STOCKON_API_URL', 'http://localhost:8000')
        self.api_key = os.getenv('API_KEY', 'test_key')
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
        self.debate_topics = [
            "Market volatility impact on growth stocks",
            "ESG investing effectiveness",
            "Cryptocurrency regulation benefits",
            "AI in financial decision making"
        ]
    
    def test_create_debate(self):
        """Test creating a new debate"""
        debate_data = {
            'title': 'Test Debate: Market Analysis',
            'topic': self.debate_topics[0],
            'description': 'A test debate about market analysis',
            'debate_type': 'formal',
            'max_participants': 2,
            'duration_minutes': 30,
            'moderated': True
        }
        
        response = requests.post(f'{self.base_url}/api/debates', 
                                headers=self.headers, json=debate_data)
        self.assertEqual(response.status_code, 201)
        
        debate = response.json()
        self.assertIn('id', debate)
        self.assertEqual(debate['title'], debate_data['title'])
        self.assertEqual(debate['topic'], debate_data['topic'])
        self.assertEqual(debate['status'], 'pending')
    
    def test_list_debates(self):
        """Test listing all debates"""
        response = requests.get(f'{self.base_url}/api/debates', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        debates = response.json()
        self.assertIsInstance(debates, list)
    
    def test_get_debate_by_id(self):
        """Test getting specific debate by ID"""
        # Create a debate first
        debate_data = {
            'title': 'Test Debate for Retrieval',
            'topic': self.debate_topics[1],
            'description': 'Test debate retrieval',
            'debate_type': 'casual',
            'max_participants': 3
        }
        
        create_response = requests.post(f'{self.base_url}/api/debates', 
                                       headers=self.headers, json=debate_data)
        self.assertEqual(create_response.status_code, 201)
        debate_id = create_response.json()['id']
        
        # Get the debate
        response = requests.get(f'{self.base_url}/api/debates/{debate_id}', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        debate = response.json()
        self.assertEqual(debate['id'], debate_id)
        self.assertEqual(debate['title'], debate_data['title'])
    
    def test_update_debate(self):
        """Test updating debate configuration"""
        # Create a debate
        debate_data = {
            'title': 'Original Test Debate',
            'topic': self.debate_topics[2],
            'description': 'Original description',
            'debate_type': 'formal',
            'max_participants': 2
        }
        
        create_response = requests.post(f'{self.base_url}/api/debates', 
                                       headers=self.headers, json=debate_data)
        self.assertEqual(create_response.status_code, 201)
        debate_id = create_response.json()['id']
        
        # Update the debate
        update_data = {
            'title': 'Updated Test Debate',
            'description': 'Updated description',
            'duration_minutes': 45
        }
        
        response = requests.put(f'{self.base_url}/api/debates/{debate_id}', 
                               headers=self.headers, json=update_data)
        self.assertEqual(response.status_code, 200)
        
        updated_debate = response.json()
        self.assertEqual(updated_debate['title'], update_data['title'])
        self.assertEqual(updated_debate['description'], update_data['description'])
    
    def test_delete_debate(self):
        """Test deleting a debate"""
        # Create a debate
        debate_data = {
            'title': 'Test Debate for Deletion',
            'topic': self.debate_topics[3],
            'description': 'Test debate deletion'
        }
        
        create_response = requests.post(f'{self.base_url}/api/debates', 
                                       headers=self.headers, json=debate_data)
        self.assertEqual(create_response.status_code, 201)
        debate_id = create_response.json()['id']
        
        # Delete the debate
        response = requests.delete(f'{self.base_url}/api/debates/{debate_id}', 
                                  headers=self.headers)
        self.assertEqual(response.status_code, 204)
        
        # Verify deletion
        get_response = requests.get(f'{self.base_url}/api/debates/{debate_id}', 
                                   headers=self.headers)
        self.assertEqual(get_response.status_code, 404)

class TestDebateParticipants(unittest.TestCase):
    """Test debate participant management"""
    
    def setUp(self):
        """Set up test environment"""
        self.base_url = os.getenv('STOCKON_API_URL', 'http://localhost:8000')
        self.api_key = os.getenv('API_KEY', 'test_key')
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
    
    def test_join_debate(self):
        """Test joining a debate"""
        # Create a debate
        debate_data = {
            'title': 'Test Debate for Joining',
            'topic': 'Market volatility analysis',
            'max_participants': 3
        }
        
        create_response = requests.post(f'{self.base_url}/api/debates', 
                                       headers=self.headers, json=debate_data)
        self.assertEqual(create_response.status_code, 201)
        debate_id = create_response.json()['id']
        
        # Join the debate
        participant_data = {
            'user_id': 'test_user_1',
            'position': 'pro',
            'strategy': 'aggressive'
        }
        
        response = requests.post(f'{self.base_url}/api/debates/{debate_id}/join', 
                                headers=self.headers, json=participant_data)
        self.assertEqual(response.status_code, 200)
        
        result = response.json()
        self.assertEqual(result['status'], 'joined')
        self.assertIn('participant_id', result)
    
    def test_leave_debate(self):
        """Test leaving a debate"""
        # Create a debate
        debate_data = {
            'title': 'Test Debate for Leaving',
            'topic': 'ESG investing discussion',
            'max_participants': 2
        }
        
        create_response = requests.post(f'{self.base_url}/api/debates', 
                                       headers=self.headers, json=debate_data)
        self.assertEqual(create_response.status_code, 201)
        debate_id = create_response.json()['id']
        
        # Join the debate
        participant_data = {
            'user_id': 'test_user_2',
            'position': 'con'
        }
        join_response = requests.post(f'{self.base_url}/api/debates/{debate_id}/join', 
                                     headers=self.headers, json=participant_data)
        self.assertEqual(join_response.status_code, 200)
        participant_id = join_response.json()['participant_id']
        
        # Leave the debate
        response = requests.delete(f'{self.base_url}/api/debates/{debate_id}/leave/{participant_id}', 
                                  headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        result = response.json()
        self.assertEqual(result['status'], 'left')
    
    def test_list_participants(self):
        """Test listing debate participants"""
        # Create a debate
        debate_data = {
            'title': 'Test Debate for Participant Listing',
            'topic': 'AI in finance',
            'max_participants': 4
        }
        
        create_response = requests.post(f'{self.base_url}/api/debates', 
                                       headers=self.headers, json=debate_data)
        self.assertEqual(create_response.status_code, 201)
        debate_id = create_response.json()['id']
        
        # Add participants
        participants = [
            {'user_id': 'user_1', 'position': 'pro'},
            {'user_id': 'user_2', 'position': 'con'}
        ]
        
        for participant in participants:
            response = requests.post(f'{self.base_url}/api/debates/{debate_id}/join', 
                                    headers=self.headers, json=participant)
            self.assertEqual(response.status_code, 200)
        
        # List participants
        response = requests.get(f'{self.base_url}/api/debates/{debate_id}/participants', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        participant_list = response.json()
        self.assertIsInstance(participant_list, list)
        self.assertEqual(len(participant_list), 2)

class TestDebateSession(unittest.TestCase):
    """Test debate session execution"""
    
    def setUp(self):
        """Set up test environment"""
        self.base_url = os.getenv('STOCKON_API_URL', 'http://localhost:8000')
        self.api_key = os.getenv('API_KEY', 'test_key')
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
    
    def test_start_debate(self):
        """Test starting a debate session"""
        # Create and prepare a debate
        debate_data = {
            'title': 'Test Debate for Starting',
            'topic': 'Cryptocurrency regulation',
            'debate_type': 'formal',
            'max_participants': 2
        }
        
        create_response = requests.post(f'{self.base_url}/api/debates', 
                                       headers=self.headers, json=debate_data)
        self.assertEqual(create_response.status_code, 201)
        debate_id = create_response.json()['id']
        
        # Add participants
        participants = [
            {'user_id': 'user_pro', 'position': 'pro'},
            {'user_id': 'user_con', 'position': 'con'}
        ]
        
        for participant in participants:
            response = requests.post(f'{self.base_url}/api/debates/{debate_id}/join', 
                                    headers=self.headers, json=participant)
            self.assertEqual(response.status_code, 200)
        
        # Start the debate
        response = requests.post(f'{self.base_url}/api/debates/{debate_id}/start', 
                                headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        result = response.json()
        self.assertEqual(result['status'], 'started')
        self.assertIn('session_id', result)
    
    def test_post_message(self):
        """Test posting messages during debate"""
        # Create and start a debate
        debate_data = {
            'title': 'Test Debate for Messages',
            'topic': 'Market analysis debate',
            'debate_type': 'formal',
            'max_participants': 2
        }
        
        create_response = requests.post(f'{self.base_url}/api/debates', 
                                       headers=self.headers, json=debate_data)
        self.assertEqual(create_response.status_code, 201)
        debate_id = create_response.json()['id']
        
        # Add participants and start debate
        participants = [
            {'user_id': 'user_1', 'position': 'pro'},
            {'user_id': 'user_2', 'position': 'con'}
        ]
        
        for participant in participants:
            response = requests.post(f'{self.base_url}/api/debates/{debate_id}/join', 
                                    headers=self.headers, json=participant)
            self.assertEqual(response.status_code, 200)
        
        start_response = requests.post(f'{self.base_url}/api/debates/{debate_id}/start', 
                                      headers=self.headers)
        self.assertEqual(start_response.status_code, 200)
        
        # Post a message
        message_data = {
            'user_id': 'user_1',
            'content': 'Market volatility creates opportunities for informed investors.',
            'message_type': 'argument'
        }
        
        response = requests.post(f'{self.base_url}/api/debates/{debate_id}/messages', 
                                headers=self.headers, json=message_data)
        self.assertEqual(response.status_code, 200)
        
        result = response.json()
        self.assertEqual(result['status'], 'posted')
        self.assertIn('message_id', result)
    
    def test_get_debate_messages(self):
        """Test retrieving debate messages"""
        # Create, prepare and start a debate
        debate_data = {
            'title': 'Test Debate for Message Retrieval',
            'topic': 'ESG investing effectiveness',
            'debate_type': 'formal',
            'max_participants': 2
        }
        
        create_response = requests.post(f'{self.base_url}/api/debates', 
                                       headers=self.headers, json=debate_data)
        self.assertEqual(create_response.status_code, 201)
        debate_id = create_response.json()['id']
        
        # Add participants and start debate
        participants = [
            {'user_id': 'user_1', 'position': 'pro'},
            {'user_id': 'user_2', 'position': 'con'}
        ]
        
        for participant in participants:
            response = requests.post(f'{self.base_url}/api/debates/{debate_id}/join', 
                                    headers=self.headers, json=participant)
            self.assertEqual(response.status_code, 200)
        
        start_response = requests.post(f'{self.base_url}/api/debates/{debate_id}/start', 
                                      headers=self.headers)
        self.assertEqual(start_response.status_code, 200)
        
        # Post messages
        messages = [
            {'user_id': 'user_1', 'content': 'ESG factors improve long-term returns.', 'message_type': 'opening'},
            {'user_id': 'user_2', 'content': 'ESG criteria limit investment opportunities.', 'message_type': 'rebuttal'}
        ]
        
        for message in messages:
            response = requests.post(f'{self.base_url}/api/debates/{debate_id}/messages', 
                                    headers=self.headers, json=message)
            self.assertEqual(response.status_code, 200)
        
        # Get messages
        response = requests.get(f'{self.base_url}/api/debates/{debate_id}/messages', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        message_list = response.json()
        self.assertIsInstance(message_list, list)
        self.assertGreaterEqual(len(message_list), 2)
    
    def test_end_debate(self):
        """Test ending a debate session"""
        # Create, prepare and start a debate
        debate_data = {
            'title': 'Test Debate for Ending',
            'topic': 'AI in financial decision making',
            'debate_type': 'formal',
            'max_participants': 2
        }
        
        create_response = requests.post(f'{self.base_url}/api/debates', 
                                       headers=self.headers, json=debate_data)
        self.assertEqual(create_response.status_code, 201)
        debate_id = create_response.json()['id']
        
        # Add participants and start debate
        participants = [
            {'user_id': 'user_1', 'position': 'pro'},
            {'user_id': 'user_2', 'position': 'con'}
        ]
        
        for participant in participants:
            response = requests.post(f'{self.base_url}/api/debates/{debate_id}/join', 
                                    headers=self.headers, json=participant)
            self.assertEqual(response.status_code, 200)
        
        start_response = requests.post(f'{self.base_url}/api/debates/{debate_id}/start', 
                                      headers=self.headers)
        self.assertEqual(start_response.status_code, 200)
        
        # End the debate
        response = requests.post(f'{self.base_url}/api/debates/{debate_id}/end', 
                                headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        result = response.json()
        self.assertEqual(result['status'], 'ended')
        self.assertIn('winner', result)

class TestDebateAnalytics(unittest.TestCase):
    """Test debate analytics and results"""
    
    def setUp(self):
        """Set up test environment"""
        self.base_url = os.getenv('STOCKON_API_URL', 'http://localhost:8000')
        self.api_key = os.getenv('API_KEY', 'test_key')
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
    
    def test_debate_statistics(self):
        """Test debate statistics and analytics"""
        # Create a debate
        debate_data = {
            'title': 'Test Debate for Analytics',
            'topic': 'Market volatility analysis',
            'debate_type': 'formal',
            'max_participants': 2
        }
        
        create_response = requests.post(f'{self.base_url}/api/debates', 
                                       headers=self.headers, json=debate_data)
        self.assertEqual(create_response.status_code, 201)
        debate_id = create_response.json()['id']
        
        # Get debate statistics
        response = requests.get(f'{self.base_url}/api/debates/{debate_id}/statistics', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        stats = response.json()
        self.assertIsInstance(stats, dict)
        self.assertIn('total_messages', stats)
        self.assertIn('participant_count', stats)
        self.assertIn('duration', stats)
    
    def test_debate_results(self):
        """Test debate results and outcomes"""
        # Create a debate
        debate_data = {
            'title': 'Test Debate for Results',
            'topic': 'ESG investing discussion',
            'debate_type': 'formal',
            'max_participants': 2
        }
        
        create_response = requests.post(f'{self.base_url}/api/debates', 
                                       headers=self.headers, json=debate_data)
        self.assertEqual(create_response.status_code, 201)
        debate_id = create_response.json()['id']
        
        # Get debate results
        response = requests.get(f'{self.base_url}/api/debates/{debate_id}/results', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        results = response.json()
        self.assertIsInstance(results, dict)
        self.assertIn('outcome', results)
        self.assertIn('scoring', results)
    
    def test_debate_history(self):
        """Test debate history and search"""
        # Create multiple debates
        topics = [
            'Market volatility impact',
            'ESG investing benefits',
            'Cryptocurrency future'
        ]
        
        for topic in topics:
            debate_data = {
                'title': f'Debate: {topic}',
                'topic': topic,
                'debate_type': 'casual'
            }
            
            response = requests.post(f'{self.base_url}/api/debates', 
                                    headers=self.headers, json=debate_data)
            self.assertEqual(response.status_code, 201)
        
        # Get debate history
        response = requests.get(f'{self.base_url}/api/debates/history', 
                               headers=self.headers)
        self.assertEqual(response.status_code, 200)
        
        history = response.json()
        self.assertIsInstance(history, list)
        self.assertGreaterEqual(len(history), 3)

if __name__ == '__main__':
    # Run all debate system tests
    unittest.main(verbosity=2)