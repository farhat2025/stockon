#!/usr/bin/env python3
"""
Stockon WebSocket Event Service
Demo WebSocket events for real-time communication
"""

import asyncio
import json
import random
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
import websockets
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class WebSocketEventService:
    """Service for handling WebSocket events and real-time updates"""
    
    def __init__(self):
        self.active_connections: set = set()
        self.event_history: List[Dict] = []
        
    async def register_connection(self, websocket):
        """Register a new WebSocket connection"""
        self.active_connections.add(websocket)
        logger.info(f"New connection registered. Total: {len(self.active_connections)}")
        
    async def unregister_connection(self, websocket):
        """Unregister a WebSocket connection"""
        self.active_connections.discard(websocket)
        logger.info(f"Connection removed. Total: {len(self.active_connections)}")
        
    async def broadcast_event(self, event: Dict[str, Any]):
        """Broadcast an event to all connected clients"""
        if not self.active_connections:
            return
            
        message = json.dumps(event)
        disconnected = set()
        
        for connection in self.active_connections:
            try:
                await connection.send(message)
            except websockets.exceptions.ConnectionClosed:
                disconnected.add(connection)
                
        # Remove disconnected connections
        self.active_connections -= disconnected
        
    async def generate_portfolio_update(self):
        """Generate a portfolio performance update"""
        return {
            "type": "portfolio_update",
            "timestamp": datetime.utcnow().isoformat(),
            "data": {
                "total_mrr": random.uniform(5000, 15000),
                "active_agents": random.randint(15, 25),
                "growth_rate": random.uniform(-0.05, 0.15),
                "top_performers": [
                    {
                        "agent_id": f"agent_{i}",
                        "name": f"Agent {i}",
                        "mrr": random.uniform(200, 1000),
                        "growth": random.uniform(-0.1, 0.3)
                    }
                    for i in range(1, 4)
                ]
            }
        }
        
    async def generate_ml_prediction(self):
        """Generate ML prediction update"""
        return {
            "type": "ml_prediction",
            "timestamp": datetime.utcnow().isoformat(),
            "data": {
                "new_idea": {
                    "name": f"AI Agent {random.randint(1000, 9999)}",
                    "category": random.choice(["SaaS", "E-commerce", "Content", "Analytics"]),
                    "success_probability": random.uniform(0.3, 0.9),
                    "predicted_mrr": random.uniform(100, 500)
                },
                "model_version": "v2.1",
                "confidence": random.uniform(0.8, 0.95)
            }
        }
        
    async def generate_ab_test_result(self):
        """Generate A/B test result update"""
        variants = ["Control", "Variant A", "Variant B"]
        return {
            "type": "ab_test_result",
            "timestamp": datetime.utcnow().isoformat(),
            "data": {
                "test_id": f"test_{random.randint(1000, 9999)}",
                "agent_id": f"agent_{random.randint(1, 100)}",
                "winner": random.choice(variants),
                "conversion_improvement": random.uniform(0.05, 0.25),
                "confidence": random.uniform(0.9, 0.99),
                "results": {
                    variant: {
                        "visitors": random.randint(100, 500),
                        "conversions": random.randint(5, 50),
                        "conversion_rate": random.uniform(0.02, 0.15)
                    }
                    for variant in variants
                }
            }
        }
        
    async def generate_pivot_alert(self):
        """Generate pivot opportunity alert"""
        pivot_types = ["pricing", "target_audience", "feature_set", "marketing_channel"]
        return {
            "type": "pivot_alert",
            "timestamp": datetime.utcnow().isoformat(),
            "data": {
                "agent_id": f"agent_{random.randint(1, 100)}",
                "agent_name": f"Agent {random.randint(1, 100)}",
                "pivot_type": random.choice(pivot_types),
                "reason": "Performance below threshold",
                "potential_impact": random.choice(["High", "Medium", "Low"]),
                "estimated_roi_improvement": random.uniform(0.2, 0.8),
                "recommended_action": "Immediate pivot implementation"
            }
        }
        
    async def generate_white_label_opportunity(self):
        """Generate white-label opportunity"""
        return {
            "type": "white_label_opportunity",
            "timestamp": datetime.utcnow().isoformat(),
            "data": {
                "agent_id": f"agent_{random.randint(1, 100)}",
                "agent_name": f"Agent {random.randint(1, 100)}",
                "current_mrr": random.uniform(800, 2000),
                "niche_recommendations": [
                    f"Niche {random.randint(1, 50)}",
                    f"Niche {random.randint(1, 50)}",
                    f"Niche {random.randint(1, 50)}"
                ],
                "potential_multiplier": random.uniform(2, 5),
                "investment_required": random.uniform(500, 2000),
                "expected_roi": random.uniform(2, 6)
            }
        }
        
    async def generate_system_alert(self):
        """Generate system health alert"""
        alert_types = ["warning", "info", "success", "error"]
        return {
            "type": "system_alert",
            "timestamp": datetime.utcnow().isoformat(),
            "data": {
                "alert_type": random.choice(alert_types),
                "message": random.choice([
                    "All systems operational",
                    "A/B test completion detected",
                    "Daily backup completed successfully",
                    "New agent deployed",
                    "Portfolio rebalancing recommended",
                    "ML model retraining scheduled"
                ]),
                "severity": random.choice(["low", "medium", "high"]),
                "affected_service": random.choice([
                    "ML Engine", "Portfolio Optimizer", "A/B Testing", 
                    "Marketing Automation", "White Label Service"
                ])
            }
        }
        
    async def event_stream(self):
        """Main event generation loop"""
        event_generators = [
            self.generate_portfolio_update,
            self.generate_ml_prediction,
            self.generate_ab_test_result,
            self.generate_pivot_alert,
            self.generate_white_label_opportunity,
            self.generate_system_alert
        ]
        
        while True:
            try:
                # Generate random event
                generator = random.choice(event_generators)
                event = await generator()
                
                # Store in history
                self.event_history.append(event)
                if len(self.event_history) > 1000:  # Keep last 1000 events
                    self.event_history = self.event_history[-1000:]
                
                # Broadcast to all connections
                await self.broadcast_event(event)
                
                # Wait before next event (1-5 seconds)
                await asyncio.sleep(random.uniform(1, 5))
                
            except Exception as e:
                logger.error(f"Error generating event: {e}")
                await asyncio.sleep(5)
                
    async def handle_websocket(self, websocket, path):
        """Handle WebSocket connections"""
        await self.register_connection(websocket)
        try:
            # Send welcome message
            await websocket.send(json.dumps({
                "type": "welcome",
                "timestamp": datetime.utcnow().isoformat(),
                "message": "Connected to Stockon WebSocket service"
            }))
            
            # Send recent events history
            if self.event_history:
                recent_events = self.event_history[-10:]
                await websocket.send(json.dumps({
                    "type": "event_history",
                    "timestamp": datetime.utcnow().isoformat(),
                    "data": recent_events
                }))
            
            # Keep connection alive
            async for message in websocket:
                try:
                    data = json.loads(message)
                    
                    if data.get("type") == "ping":
                        await websocket.send(json.dumps({
                            "type": "pong",
                            "timestamp": datetime.utcnow().isoformat()
                        }))
                    elif data.get("type") == "subscribe":
                        # Handle subscription requests
                        subscription_type = data.get("subscription_type")
                        await websocket.send(json.dumps({
                            "type": "subscription_confirmed",
                            "subscription_type": subscription_type,
                            "timestamp": datetime.utcnow().isoformat()
                        }))
                        
                except json.JSONDecodeError:
                    logger.warning(f"Invalid JSON received: {message}")
                    
        except websockets.exceptions.ConnectionClosed:
            pass
        finally:
            await self.unregister_connection(websocket)

# Global instance
ws_service = WebSocketEventService()

async def start_websocket_server():
    """Start the WebSocket server"""
    logger.info("Starting WebSocket server on port 8765")
    
    async with websockets.serve(ws_service.handle_websocket, "0.0.0.0", 8765):
        logger.info("WebSocket server started successfully")
        
        # Start event generation
        event_task = asyncio.create_task(ws_service.event_stream())
        
        # Wait for events to complete
        await event_task

if __name__ == "__main__":
    asyncio.run(start_websocket_server())