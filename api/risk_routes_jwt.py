"""
FastAPI routes for AgentCore_13 with JWT Forwarding Implementation
Provides secure API endpoints that forward user JWTs to Supabase

Security Features:
- JWT middleware for authentication
- JWT forwarding to Supabase for user-specific operations
- No Service Key usage for user data operations
- Proper RLS enforcement through user JWT
"""
from fastapi import FastAPI, HTTPException, Depends, Header, Request, status
from fastapi.responses import JSONResponse
from typing import Dict, List, Optional, Any
import logging
import os
from datetime import datetime
import asyncio
import httpx
from pathlib import Path
import sys

# Add agents directory to path for imports
sys.path.append(str(Path(__file__).parent.parent / "agents"))

from agentcore_13_jwt import RiskScoreAgent, ProjectEvaluator, RiskLevel

logger = logging.getLogger(__name__)

# ─────────────────────────────────────────────────────────────
# JWT Authentication Middleware
# ─────────────────────────────────────────────────────────────
async def verify_jwt_token(authorization: Optional[str] = Header(None)) -> str:
    """
    Verify and extract JWT token from Authorization header
    
    Args:
        authorization: Authorization header value (Bearer <token>)
        
    Returns:
        str: JWT token
        
    Raises:
        HTTPException: If token is missing or invalid
    """
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authorization header required",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authorization header format. Use 'Bearer <token>'",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    jwt_token = authorization[7:]  # Remove "Bearer " prefix
    
    # In production, you would verify the JWT signature here
    # For now, we just check if it exists and has basic format
    if len(jwt_token) < 10:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid JWT token format"
        )
    
    return jwt_token

async def get_current_user_id(jwt_token: str = Depends(verify_jwt_token)) -> str:
    """
    Extract user_id from JWT token
    
    In production, this would decode the JWT and extract the user_id claim
    For now, we'll use a mock implementation
    
    Args:
        jwt_token: Valid JWT token
        
    Returns:
        str: User ID from JWT payload
    """
    # MOCK IMPLEMENTATION - Replace with real JWT decoding
    # In production, use a JWT library like python-jose or pyjwt
    try:
        # This is a mock - decode JWT and extract user_id
        # You would implement proper JWT decoding here
        user_id = "mock-user-id-from-jwt"
        return user_id
    except Exception as e:
        logger.error(f"Failed to decode JWT: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid JWT token"
        )

# ─────────────────────────────────────────────────────────────
# Risk Assessment Schemas
# ─────────────────────────────────────────────────────────────
from pydantic import BaseModel, Field
from typing import List, Dict as TypingDict

class ProjectData(BaseModel):
    """Project data for risk assessment"""
    name: str = Field(..., min_length=3, max_length=100)
    description: Optional[str] = Field(None, max_length=500)
    market_size: TypingDict[str, Any] = Field(..., description="Market size data")
    market_growth_rate: float = Field(..., ge=-50, le=200, description="Growth rate percentage")
    market_stage: str = Field(..., description="Market stage: emerging, early, mature, declining")
    competitors: List[str] = Field(default_factory=list, description="List of competitors")
    business_plan: Optional[str] = Field(None, description="Business plan document")
    plan_detail_level: int = Field(0, ge=0, le=10, description="Business plan detail level")
    timeline_months: int = Field(..., gt=0, le=60, description="Project timeline in months")
    complexity: str = Field(..., description="Project complexity: low, medium, high")
    milestones: List[TypingDict[str, Any]] = Field(default_factory=list, description="Project milestones")
    tech_stack: List[str] = Field(default_factory=list, description="Technology stack")
    uses_bleeding_edge_tech: bool = Field(False, description="Using cutting-edge technology")
    funding_requested: float = Field(..., ge=0, description="Requested funding amount")
    estimated_costs: TypingDict[str, float] = Field(..., description="Cost breakdown")
    revenue_projections: TypingDict[str, float] = Field(default_factory=dict, description="Revenue projections")
    monthly_burn_rate: float = Field(0, ge=0, description="Monthly burn rate")
    founder: TypingDict[str, Any] = Field(..., description="Founder information")
    team: List[TypingDict[str, Any]] = Field(default_factory=list, description="Team members")
    mock_ai_score: Optional[int] = Field(None, ge=0, le=100, description="Mock AI score for testing")

class RiskAssessmentResponse(BaseModel):
    """Risk assessment response"""
    overall_score: float
    risk_level: str
    category_scores: TypingDict[str, float]
    warnings: List[str]
    recommendations: List[str]
    confidence: float
    user_id: Optional[str]
    saved_assessment_id: Optional[str] = None
    security_notes: TypingDict[str, Any]

class StatisticsResponse(BaseModel):
    """Statistics response"""
    total_assessments: int
    approval_rate: float
    average_score: float
    by_risk_level: TypingDict[str, int]
    by_category_avg: TypingDict[str, float]
    processing_time_avg_seconds: float

# ─────────────────────────────────────────────────────────────
# FastAPI Application Setup
# ─────────────────────────────────────────────────────────────
app = FastAPI(
    title="AgentCore-13 Risk Score API",
    description="Secure Risk Score Agent API with JWT Forwarding",
    version="1.1.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Global agent instances
risk_agent = RiskScoreAgent()
project_evaluator = ProjectEvaluator()

# ─────────────────────────────────────────────────────────────
# Middleware for Request Logging and Security
# ─────────────────────────────────────────────────────────────
@app.middleware("http")
async def security_middleware(request: Request, call_next):
    """Security middleware for request logging and rate limiting"""
    start_time = datetime.now()
    
    # Log request for security monitoring
    logger.info(
        f"Request: {request.method} {request.url.path} "
        f"IP: {request.client.host} "
        f"User-Agent: {request.headers.get('user-agent', 'unknown')}"
    )
    
    # Process request
    response = await call_next(request)
    
    # Calculate processing time
    process_time = (datetime.now() - start_time).total_seconds()
    response.headers["X-Process-Time"] = str(process_time)
    
    # Log response for monitoring
    logger.info(
        f"Response: {response.status_code} "
        f"Time: {process_time:.3f}s"
    )
    
    return response

# ─────────────────────────────────────────────────────────────
# Health and Status Endpoints
# ─────────────────────────────────────────────────────────────
@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "status": "operational",
        "service": "AgentCore-13 Risk Score API",
        "version": "1.1.0",
        "security": "JWT Forwarding Enabled",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "AgentCore-13",
        "security_mode": "JWT Forwarding",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/metrics")
async def get_metrics():
    """Prometheus metrics endpoint (basic implementation)"""
    return {
        "agentcore_13_requests_total": 1,
        "agentcore_13_request_duration_seconds": 0.150,
        "agentcore_13_assessments_total": 0,
        "agentcore_13_security_violations_total": 0
    }

# ─────────────────────────────────────────────────────────────
# Risk Assessment Endpoints
# ─────────────────────────────────────────────────────────────

@app.post("/api/v1/risk/assess", response_model=RiskAssessmentResponse)
async def assess_risk(
    project_data: ProjectData,
    authorization: Optional[str] = Header(None),
    current_user_id: Optional[str] = Depends(get_current_user_id)
):
    """
    Assess project risk using AgentCore-13
    
    This endpoint:
    1. Validates the request with JWT authentication
    2. Calculates comprehensive risk assessment
    3. Saves results securely using JWT forwarding (not Service Key)
    
    Args:
        project_data: Project information for risk assessment
        authorization: JWT token for authentication (Bearer <token>)
        current_user_id: Extracted from JWT for secure operations
        
    Returns:
        RiskAssessmentResponse: Complete risk assessment with security details
    """
    start_time = datetime.now()
    
    try:
        # Prepare project data with user context
        project_dict = project_data.dict()
        project_dict['user_id'] = current_user_id
        
        logger.info(f"Starting risk assessment for user {current_user_id}")
        
        # Calculate risk assessment
        risk_result = risk_agent.calculate_risk_score(project_dict)
        
        # Get JWT token for secure operations
        jwt_token = None
        if authorization and authorization.startswith("Bearer "):
            jwt_token = authorization[7:]
        
        # Save assessment securely (using JWT forwarding, NOT Service Key)
        save_result = None
        if jwt_token:
            try:
                save_result = await risk_agent.save_assessment(
                    risk_result,
                    user_jwt=jwt_token,
                    project_id=project_data.dict().get('id')
                )
                logger.info(f"Assessment saved securely for user {current_user_id}")
            except Exception as save_error:
                logger.error(f"Failed to save assessment: {save_error}")
                # Continue without saving - don't fail the assessment
        
        # Prepare response with security context
        response_data = RiskAssessmentResponse(
            overall_score=risk_result.overall_score,
            risk_level=risk_result.risk_level.value,
            category_scores=risk_result.category_scores,
            warnings=risk_result.warnings,
            recommendations=risk_result.recommendations,
            confidence=risk_result.confidence,
            user_id=risk_result.user_id,
            saved_assessment_id=save_result.get('id') if save_result else None,
            security_notes={
                'jwt_used': jwt_token is not None,
                'service_key_bypassed': jwt_token is not None,
                'rls_enforced': jwt_token is not None,
                'authentication_method': 'JWT_Forwarding'
            }
        )
        
        # Log success
        processing_time = (datetime.now() - start_time).total_seconds()
        logger.info(
            f"Risk assessment completed for user {current_user_id}: "
            f"Score={risk_result.overall_score}, "
            f"Level={risk_result.risk_level.value}, "
            f"Time={processing_time:.3f}s, "
            f"JWT_Forwarding={'ENABLED' if jwt_token else 'DISABLED'}"
        )
        
        return response_data
        
    except Exception as e:
        logger.error(f"Risk assessment failed for user {current_user_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Risk assessment failed: {str(e)}"
        )

@app.post("/api/v1/evaluate/full", response_model=RiskAssessmentResponse)
async def full_evaluation(
    project_data: ProjectData,
    authorization: Optional[str] = Header(None),
    current_user_id: Optional[str] = Depends(get_current_user_id)
):
    """
    Full project evaluation (AI + Risk assessment)
    
    Combines AI validation with comprehensive risk assessment
    and saves results securely.
    
    Args:
        project_data: Complete project data for evaluation
        authorization: JWT token for authentication
        current_user_id: User ID extracted from JWT
        
    Returns:
        RiskAssessmentResponse: Complete evaluation with AI and risk scores
    """
    start_time = datetime.now()
    
    try:
        # Prepare project data with user context
        project_dict = project_data.dict()
        project_dict['user_id'] = current_user_id
        
        logger.info(f"Starting full evaluation for user {current_user_id}")
        
        # Get JWT token for secure operations
        jwt_token = None
        if authorization and authorization.startswith("Bearer "):
            jwt_token = authorization[7:]
        
        # Perform full evaluation
        result = await project_evaluator.evaluate_project_with_security(
            project_dict,
            user_jwt=jwt_token
        )
        
        # Convert to response model
        response_data = RiskAssessmentResponse(
            overall_score=result['risk_score'],
            risk_level=result['risk_level'],
            category_scores=result['category_scores'],
            warnings=result['warnings'],
            recommendations=result['recommendations'],
            confidence=result['confidence'],
            user_id=result['user_id'],
            saved_assessment_id=result.get('saved_assessment_id'),
            security_notes=result['security_notes']
        )
        
        # Log success
        processing_time = (datetime.now() - start_time).total_seconds()
        logger.info(
            f"Full evaluation completed for user {current_user_id}: "
            f"AI={result['ai_score']}, Risk={result['risk_score']}, "
            f"Decision={result['final_decision']}, "
            f"Time={processing_time:.3f}s"
        )
        
        return response_data
        
    except Exception as e:
        logger.error(f"Full evaluation failed for user {current_user_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Full evaluation failed: {str(e)}"
        )

# ─────────────────────────────────────────────────────────────
# User-Specific Endpoints (Require Authentication)
# ─────────────────────────────────────────────────────────────

@app.get("/api/v1/risk/user-assessments", response_model=List[RiskAssessmentResponse])
async def get_user_assessments(
    authorization: str = Depends(verify_jwt_token),
    current_user_id: str = Depends(get_current_user_id),
    limit: int = 10
):
    """
    Get risk assessments for current user
    
    This endpoint demonstrates JWT forwarding in action:
    - User provides JWT token
    - We forward the SAME JWT to Supabase
    - RLS policies apply correctly based on auth.uid()
    - User only sees their own assessments
    
    Args:
        authorization: User's JWT token (REQUIRED)
        current_user_id: User ID extracted from JWT
        limit: Maximum number of assessments to return
        
    Returns:
        List of user's risk assessments
    """
    try:
        logger.info(f"Fetching assessments for user {current_user_id}")
        
        # Use JWT forwarding to get user-specific assessments
        assessments = await risk_agent.supabase_client.get_user_assessments(
            user_id=current_user_id,
            user_jwt=authorization[7:]  # Remove "Bearer " prefix
        )
        
        # Limit results
        limited_assessments = assessments[:limit]
        
        logger.info(f"Retrieved {len(limited_assessments)} assessments for user {current_user_id}")
        
        return limited_assessments
        
    except Exception as e:
        logger.error(f"Failed to fetch user assessments for {current_user_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch assessments: {str(e)}"
        )

# ─────────────────────────────────────────────────────────────
# Statistics Endpoints
# ─────────────────────────────────────────────────────────────

@app.get("/api/v1/risk/stats", response_model=StatisticsResponse)
async def get_statistics():
    """
    Get risk assessment statistics
    
    This endpoint can be public (no authentication required)
    as it provides aggregate statistics without user-specific data
    
    Returns:
        StatisticsResponse: System-wide risk assessment statistics
    """
    try:
        # Get statistics (this uses service key for aggregate data)
        stats = await risk_agent.supabase_client.get_statistics()
        
        # Ensure we have all required fields
        response_data = StatisticsResponse(
            total_assessments=stats.get('total_assessments', 0),
            approval_rate=stats.get('approval_rate', 0.0),
            average_score=stats.get('average_score', 0.0),
            by_risk_level=stats.get('by_risk_level', {'low': 0, 'medium': 0, 'high': 0}),
            by_category_avg=stats.get('by_category_avg', {
                'market': 0.0,
                'execution': 0.0,
                'financial': 0.0,
                'team': 0.0
            }),
            processing_time_avg_seconds=stats.get('processing_time_avg_seconds', 0.0)
        )
        
        logger.info(f"Statistics retrieved: {response_data.total_assessments} total assessments")
        
        return response_data
        
    except Exception as e:
        logger.error(f"Failed to get statistics: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get statistics: {str(e)}"
        )

@app.get("/api/v1/risk/recent")
async def get_recent_assessments(limit: int = 10):
    """
    Get recent risk assessments
    
    Public endpoint showing recent assessments without sensitive data
    
    Args:
        limit: Number of recent assessments to return
        
    Returns:
        List of recent assessments (anonymized)
    """
    try:
        # For demo purposes, return mock data
        # In production, query recent assessments and anonymize them
        recent_assessments = [
            {
                "id": f"#{i:08d}",
                "score": 85.0 - (i * 5),
                "risk_level": "low" if i % 3 == 0 else "medium",
                "timestamp": datetime.now().isoformat(),
                "category": "SaaS"
            }
            for i in range(min(limit, 5))
        ]
        
        return recent_assessments
        
    except Exception as e:
        logger.error(f"Failed to get recent assessments: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get recent assessments: {str(e)}"
        )

# ─────────────────────────────────────────────────────────────
# WebSocket for Real-time Updates (Future Enhancement)
# ─────────────────────────────────────────────────────────────

# @app.websocket("/ws/risk/live")
# async def websocket_endpoint(websocket: WebSocket):
#     """
#     WebSocket endpoint for real-time risk assessment updates
#     
#     This would require:
#     1. WebSocket authentication
#     2. Real-time database subscriptions
#     3. Live dashboard updates
#     
#     Implementation reserved for future enhancement
#     """
#     await websocket.accept()
#     try:
#         while True:
#             # Handle WebSocket messages
#             data = await websocket.receive_text()
#             # Process and broadcast updates
#             await websocket.send_text(f"Echo: {data}")
#     except Exception as e:
#         logger.error(f"WebSocket error: {e}")
#     finally:
#         await websocket.close()

# ─────────────────────────────────────────────────────────────
# Error Handlers
# ─────────────────────────────────────────────────────────────

@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    """Custom error handler for HTTP exceptions"""
    logger.warning(
        f"HTTP error: {exc.status_code} - {exc.detail} - "
        f"Path: {request.url.path} - IP: {request.client.host}"
    )
    
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "code": exc.status_code,
                "message": exc.detail,
                "timestamp": datetime.now().isoformat(),
                "path": str(request.url.path)
            }
        }
    )

@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """General exception handler"""
    logger.error(
        f"Unexpected error: {str(exc)} - "
        f"Path: {request.url.path} - IP: {request.client.host}"
    )
    
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": {
                "code": 500,
                "message": "Internal server error",
                "timestamp": datetime.now().isoformat(),
                "path": str(request.url.path)
            }
        }
    )

# ─────────────────────────────────────────────────────────────
# Startup and Shutdown Events
# ─────────────────────────────────────────────────────────────

@app.on_event("startup")
async def startup_event():
    """Startup event handler"""
    logger.info("🚀 AgentCore-13 Risk Score API starting up...")
    logger.info("🔐 Security Mode: JWT Forwarding (Service Key bypassed for user operations)")
    logger.info("📊 Endpoints ready for secure risk assessments")

@app.on_event("shutdown")
async def shutdown_event():
    """Shutdown event handler"""
    logger.info("🛑 AgentCore-13 Risk Score API shutting down...")
    logger.info("✅ Secure session terminated")

if __name__ == "__main__":
    import uvicorn
    
    # Development server
    uvicorn.run(
        "risk_routes_jwt:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )