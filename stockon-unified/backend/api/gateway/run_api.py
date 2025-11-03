#!/usr/bin/env python3
"""
Stockon Unified API Gateway
Main entry point for the API gateway service
"""

import uvicorn
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from typing import List, Dict, Any
import asyncio
from datetime import datetime

# Import service modules
from backend.automation.pivot_engine import PivotEngine
from backend.factory.white_label_automator import WhiteLabelAutomator
from backend.marketing.auto_acquisition import AutoAcquisitionEngine
from backend.ml.success_predictor import AgentSuccessPredictor
from backend.monetization.bundling_engine import BundlingEngine
from backend.optimization.ab_testing import ABTestingEngine
from backend.portfolio.optimizer import PortfolioOptimizer

app = FastAPI(
    title="Stockon Unified API Gateway",
    description="Unified API gateway for Stockon platform services",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Trusted host middleware
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["*"]
)

# Initialize services
pivot_engine = PivotEngine()
white_labeler = WhiteLabelAutomator()
marketer = AutoAcquisitionEngine()
ml_predictor = AgentSuccessPredictor()
bundler = BundlingEngine()
ab_tester = ABTestingEngine()
optimizer = PortfolioOptimizer()

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "service": "Stockon Unified API Gateway",
        "version": "1.0.0",
        "status": "operational",
        "timestamp": datetime.utcnow().isoformat()
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "services": {
            "pivot_engine": "operational",
            "white_labeler": "operational", 
            "marketer": "operational",
            "ml_predictor": "operational",
            "bundler": "operational",
            "ab_tester": "operational",
            "optimizer": "operational"
        }
    }

@app.post("/api/v1/predict-success")
async def predict_success(idea: Dict[str, Any]):
    """Predict agent success probability"""
    try:
        result = ml_predictor.predict_success(idea)
        return {
            "success": True,
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/v1/validate-idea")
async def validate_idea(idea_data: Dict[str, Any]):
    """Validate a business idea"""
    try:
        from backend.validation.idea_validator import IdeaValidator
        validator = IdeaValidator()
        result = validator.validate_idea(idea_data)
        return {
            "success": True,
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/v1/pivot-evaluation")
async def evaluate_pivot(agent_id: str):
    """Evaluate pivot opportunities for an agent"""
    try:
        pivots = pivot_engine.evaluate_pivot_opportunities(agent_id)
        return {
            "success": True,
            "data": pivots
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/v1/white-label")
async def auto_white_label(agent_id: str):
    """Automatically white-label an agent"""
    try:
        result = white_labeler.auto_white_label(agent_id)
        return {
            "success": True,
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/v1/setup-marketing")
async def setup_marketing(agent_id: str, budget: float = 100):
    """Setup automated marketing for an agent"""
    try:
        result = marketer.setup_self_marketing(agent_id, budget)
        return {
            "success": True,
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/v1/create-ab-test")
async def create_ab_test(agent_id: str, base_price: float):
    """Create A/B test for pricing"""
    try:
        result = ab_tester.create_price_test(agent_id, base_price)
        return {
            "success": True,
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/v1/optimize-portfolio")
async def optimize_portfolio():
    """Optimize the entire portfolio"""
    try:
        result = optimizer.optimize_portfolio()
        return {
            "success": True,
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/v1/identify-bundles")
async def identify_bundles():
    """Identify bundle opportunities"""
    try:
        result = bundler.identify_bundle_opportunities()
        return {
            "success": True,
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/v1/services")
async def list_services():
    """List all available services"""
    return {
        "services": [
            {
                "name": "ML Prediction",
                "endpoint": "/api/v1/predict-success",
                "description": "Predict agent success probability using ML"
            },
            {
                "name": "Idea Validation", 
                "endpoint": "/api/v1/validate-idea",
                "description": "Validate business ideas"
            },
            {
                "name": "Pivot Engine",
                "endpoint": "/api/v1/pivot-evaluation", 
                "description": "Evaluate pivot opportunities"
            },
            {
                "name": "White Labeling",
                "endpoint": "/api/v1/white-label",
                "description": "Automatically white-label successful agents"
            },
            {
                "name": "Marketing Automation",
                "endpoint": "/api/v1/setup-marketing",
                "description": "Setup automated marketing campaigns"
            },
            {
                "name": "A/B Testing",
                "endpoint": "/api/v1/create-ab-test",
                "description": "Create and manage A/B tests"
            },
            {
                "name": "Portfolio Optimization",
                "endpoint": "/api/v1/optimize-portfolio",
                "description": "Optimize portfolio allocation"
            },
            {
                "name": "Bundle Identification",
                "endpoint": "/api/v1/identify-bundles",
                "description": "Identify bundling opportunities"
            }
        ]
    }

if __name__ == "__main__":
    uvicorn.run(
        "run_api:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", 8000)),
        reload=True
    )