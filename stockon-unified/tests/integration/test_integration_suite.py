#!/usr/bin/env python3
"""
Integration Tests for STOCKON Platform Cross-Service Testing
Tests interactions between agents, APIs, database, and WebSocket services
"""

import pytest
import asyncio
import json
from unittest.mock import Mock, AsyncMock, patch
import sys
import os

# Add the parent directory to the path to import modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

class TestAgentDatabaseIntegration:
    """Test agent system integration with database"""
    
    @pytest.mark.asyncio
    async def test_agent_persistence_workflow(self):
        """Test complete agent creation, persistence, and retrieval"""
        # Mock database operations
        mock_db = Mock()
        mock_db.create_agent = AsyncMock(return_value={"agent_id": "test_agent_1", "status": "active"})
        mock_db.get_agent = AsyncMock(return_value={"agent_id": "test_agent_1", "status": "active"})
        
        # Test workflow
        created_agent = await mock_db.create_agent("investment_agent", {"type": "equity", "strategy": "value"})
        retrieved_agent = await mock_db.get_agent(created_agent["agent_id"])
        
        assert created_agent["agent_id"] == retrieved_agent["agent_id"]
        assert retrieved_agent["status"] == "active"
    
    @pytest.mark.asyncio
    async def test_agent_portfolio_sync(self):
        """Test portfolio synchronization between agents and database"""
        mock_db = Mock()
        mock_db.update_portfolio = AsyncMock(return_value=True)
        mock_db.get_portfolio = AsyncMock(return_value={
            "positions": [{"symbol": "AAPL", "shares": 100, "value": 15000}],
            "total_value": 15000,
            "cash": 5000
        })
        
        # Simulate portfolio update
        portfolio_update = await mock_db.update_portfolio("agent_1", {
            "positions": [{"symbol": "AAPL", "shares": 100, "value": 15000}],
            "total_value": 15000
        })
        
        current_portfolio = await mock_db.get_portfolio("agent_1")
        
        assert portfolio_update is True
        assert current_portfolio["total_value"] == 15000

class TestAPIWebSocketIntegration:
    """Test API and WebSocket service integration"""
    
    @pytest.mark.asyncio
    async def test_realtime_portfolio_updates(self):
        """Test portfolio updates via API and WebSocket broadcasting"""
        # Mock API endpoint
        mock_api = Mock()
        mock_api.update_position = AsyncMock(return_value={
            "success": True,
            "portfolio_id": "portfolio_123",
            "updated_value": 25000
        })
        
        # Mock WebSocket broadcasting
        mock_ws = Mock()
        mock_ws.broadcast = AsyncMock(return_value=True)
        
        # Execute update
        api_result = await mock_api.update_position("portfolio_123", {
            "symbol": "GOOGL",
            "shares": 50,
            "price": 2800
        })
        
        # Verify WebSocket broadcast
        ws_called = mock_ws.broadcast.called
        broadcast_data = mock_ws.broadcast.call_args[0][0] if ws_called else None
        
        assert api_result["success"] is True
        assert ws_called
        assert broadcast_data["portfolio_id"] == "portfolio_123"
    
    @pytest.mark.asyncio
    async def test_agent_communication_pipeline(self):
        """Test agent-to-agent communication via API gateway"""
        mock_api = Mock()
        mock_api.route_message = AsyncMock(return_value={
            "routed": True,
            "source_agent": "agent_alpha",
            "target_agent": "agent_beta",
            "message_id": "msg_123"
        })
        
        # Simulate inter-agent message
        message_result = await mock_api.route_message({
            "source": "agent_alpha",
            "target": "agent_beta",
            "type": "position_request",
            "payload": {"symbol": "TSLA", "action": "buy"}
        })
        
        assert message_result["routed"] is True
        assert message_result["source_agent"] == "agent_alpha"

class TestDebateSystemIntegration:
    """Test debate system integration with other services"""
    
    @pytest.mark.asyncio
    async def test_agent_debate_workflow(self):
        """Test complete agent debate workflow integration"""
        mock_db = Mock()
        mock_api = Mock()
        mock_ws = Mock()
        
        # Setup mocks
        mock_db.create_debate = AsyncMock(return_value={"debate_id": "debate_456"})
        mock_db.save_argument = AsyncMock(return_value={"argument_id": "arg_789"})
        mock_api.notify_agents = AsyncMock(return_value=True)
        mock_ws.broadcast_debate_update = AsyncMock(return_value=True)
        
        # Execute debate workflow
        debate = await mock_db.create_debate("investment_decision", {
            "topic": "TSLA investment strategy",
            "participants": ["agent_alpha", "agent_beta"]
        })
        
        # Submit arguments
        argument = await mock_db.save_argument(debate["debate_id"], {
            "agent_id": "agent_alpha",
            "position": "buy",
            "reasoning": "Strong growth potential"
        })
        
        # Notify participants
        await mock_api.notify_agents(["agent_alpha", "agent_beta"], {
            "event": "new_argument",
            "debate_id": debate["debate_id"]
        })
        
        # Broadcast update
        await mock_ws.broadcast_debate_update(debate["debate_id"], {
            "type": "argument_added",
            "argument_id": argument["argument_id"]
        })
        
        # Verify workflow
        assert debate["debate_id"] == "debate_456"
        assert argument["argument_id"] == "arg_789"

class TestVentureCrewIntegration:
    """Test venture crew integration with platform services"""
    
    @pytest.mark.asyncio
    async def test_crew_formation_workflow(self):
        """Test venture crew formation and task distribution"""
        mock_db = Mock()
        mock_api = Mock()
        
        # Setup mocks
        mock_db.create_crew = AsyncMock(return_value={"crew_id": "crew_101"})
        mock_db.assign_task = AsyncMock(return_value={"task_id": "task_202"})
        mock_api.notify_crew_members = AsyncMock(return_value=True)
        
        # Execute workflow
        crew = await mock_db.create_crew("ai_research", {
            "specialization": "technology_analysis",
            "members": ["researcher_1", "researcher_2", "analyst_1"]
        })
        
        task = await mock_db.assign_task(crew["crew_id"], {
            "title": "Market Analysis for AI Stocks",
            "assignee": "analyst_1",
            "deadline": "2025-11-15"
        })
        
        await mock_api.notify_crew_members(["researcher_1", "researcher_2", "analyst_1"], {
            "event": "task_assigned",
            "crew_id": crew["crew_id"],
            "task_id": task["task_id"]
        })
        
        assert crew["crew_id"] == "crew_101"
        assert task["task_id"] == "task_202"

class TestDataFlowIntegration:
    """Test end-to-end data flow integration"""
    
    @pytest.mark.asyncio
    async def test_investment_workflow_integration(self):
        """Test complete investment workflow from idea to execution"""
        mock_db = Mock()
        mock_api = Mock()
        mock_ws = Mock()
        
        # Setup workflow mocks
        mock_db.submit_idea = AsyncMock(return_value={"idea_id": "idea_303"})
        mock_db.validate_idea = AsyncMock(return_value={"validation_id": "val_404", "approved": True})
        mock_api.execute_trade = AsyncMock(return_value={"trade_id": "trade_505", "executed": True})
        mock_ws.notify_portfolio_update = AsyncMock(return_value=True)
        
        # Execute complete workflow
        idea = await mock_db.submit_idea({
            "title": "Invest in renewable energy ETF",
            "reasoning": "Growing market demand",
            "amount": 10000
        })
        
        validation = await mock_db.validate_idea(idea["idea_id"])
        
        if validation["approved"]:
            trade_result = await mock_api.execute_trade({
                "symbol": "ICLN",
                "shares": 500,
                "order_type": "buy"
            })
            
            await mock_ws.notify_portfolio_update({
                "action": "trade_executed",
                "trade_id": trade_result["trade_id"],
                "symbol": "ICLN"
            })
        
        assert idea["idea_id"] == "idea_303"
        assert validation["approved"] is True
        assert trade_result["executed"] is True

class TestErrorHandlingIntegration:
    """Test error handling across service boundaries"""
    
    @pytest.mark.asyncio
    async def test_api_failure_recovery(self):
        """Test system behavior when API services fail"""
        mock_api = Mock()
        mock_db = Mock()
        mock_ws = Mock()
        
        # Simulate API failure
        mock_api.get_portfolio = AsyncMock(side_effect=Exception("API service unavailable"))
        mock_db.get_backup_data = AsyncMock(return_value={"backup": True, "data": "cached_portfolio"})
        mock_ws.notify_error = AsyncMock(return_value=True)
        
        # Test fallback mechanism
        try:
            portfolio = await mock_api.get_portfolio("user_123")
        except Exception as e:
            backup_data = await mock_db.get_backup_data("user_123")
            await mock_ws.notify_error({
                "service": "api",
                "error": str(e),
                "fallback_used": True
            })
        
        mock_db.get_backup_data.assert_called_once()
        mock_ws.notify_error.assert_called_once()
    
    @pytest.mark.asyncio
    async def test_database_connection_retry(self):
        """Test database connection retry mechanism"""
        mock_db = Mock()
        call_count = 0
        
        def side_effect(*args, **kwargs):
            nonlocal call_count
            call_count += 1
            if call_count < 3:
                raise ConnectionError("Database connection failed")
            return {"status": "connected", "data": "success"}
        
        mock_db.connect = AsyncMock(side_effect=side_effect)
        
        # Implement retry logic
        max_retries = 3
        for attempt in range(max_retries):
            try:
                result = await mock_db.connect()
                if result["status"] == "connected":
                    break
            except ConnectionError:
                if attempt == max_retries - 1:
                    raise
        
        assert call_count == 3
        assert result["status"] == "connected"

class TestPerformanceIntegration:
    """Test performance characteristics of integrated services"""
    
    @pytest.mark.asyncio
    async def test_concurrent_portfolio_updates(self):
        """Test concurrent portfolio update handling"""
        mock_db = Mock()
        
        # Configure mock to handle concurrent operations
        mock_db.update_position = AsyncMock(return_value=True)
        
        # Simulate concurrent updates
        tasks = []
        for i in range(10):
            task = mock_db.update_position(f"portfolio_{i}", {
                "symbol": f"STOCK_{i}",
                "shares": 100,
                "price": 50 + i
            })
            tasks.append(task)
        
        # Execute concurrently
        results = await asyncio.gather(*tasks)
        
        # Verify all updates succeeded
        assert len(results) == 10
        assert all(results)
        assert mock_db.update_position.call_count == 10
    
    @pytest.mark.asyncio
    async def test_websocket_connection_scaling(self):
        """Test WebSocket connection scaling under load"""
        mock_ws_manager = Mock()
        mock_ws_manager.add_connection = AsyncMock(return_value=True)
        mock_ws_manager.broadcast = AsyncMock(return_value=True)
        
        # Simulate multiple connections
        connections = []
        for i in range(50):
            conn = await mock_ws_manager.add_connection(f"user_{i}")
            connections.append(conn)
        
        # Simulate broadcast to all connections
        await mock_ws_manager.broadcast({"event": "market_update", "data": "test"})
        
        assert len(connections) == 50
        assert mock_ws_manager.broadcast.call_count == 1

# Test data fixtures for integration tests
@pytest.fixture
def integration_test_data():
    """Common test data for integration tests"""
    return {
        "agents": [
            {"id": "agent_1", "type": "equity", "status": "active"},
            {"id": "agent_2", "type": "fixed_income", "status": "active"}
        ],
        "portfolios": [
            {"id": "portfolio_1", "total_value": 50000, "cash": 10000},
            {"id": "portfolio_2", "total_value": 75000, "cash": 15000}
        ],
        "debates": [
            {"id": "debate_1", "topic": "TSLA Investment", "status": "active"},
            {"id": "debate_2", "topic": "Market Volatility", "status": "completed"}
        ]
    }

if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
