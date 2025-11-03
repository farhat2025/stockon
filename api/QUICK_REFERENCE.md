# AgentCore-13 Clean API - Quick Reference Guide

## 🚀 Quick Start

### 1. Start the API Server
```bash
cd /workspace/api
python risk_routes_clean.py
```

### 2. Access Documentation
- **Interactive API Docs**: http://localhost:8000/docs
- **ReDoc Documentation**: http://localhost:8000/redoc
- **OpenAPI Schema**: http://localhost:8000/openapi.json

### 3. Health Check
```bash
curl http://localhost:8000/health
```

## 📚 Endpoint Quick Reference

### Authentication Required Endpoints

#### 1. Simple Risk Assessment
```http
POST /api/v1/risk/assess/simple
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
    "name": "Your Project Name",
    "project_type": "WEB_APP",
    "target_industry": "TECHNOLOGY",
    "budget_range": "10K_50K",
    "timeline": "6_12MONTHS"
}
```

#### 2. Detailed Risk Assessment
```http
POST /api/v1/risk/assess/detailed
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
    "name": "Your Project Name",
    "market_size": {"value": 10000000},
    "market_growth_rate": 15.0,
    "funding_requested": 50000,
    "estimated_costs": {"development": 30000},
    "founder": {"years_experience": 5},
    "team": []
}
```

#### 3. User Assessments List
```http
GET /api/v1/risk/user-assessments
Authorization: Bearer <jwt_token>
```

Query Parameters:
- `limit` (default: 10, max: 100)
- `offset` (default: 0)

### Public Endpoints (No Authentication)

#### 4. System Statistics
```http
GET /api/v1/risk/stats
```

#### 5. Recent Assessments
```http
GET /api/v1/risk/recent
```

Query Parameters:
- `limit` (default: 10, max: 50)
- `include_anonymous` (default: false)

## 💡 Data Models Quick Reference

### SimpleProjectData Fields
```python
{
    "name": str,                    # 3-100 chars
    "description": str,             # Optional, max 500 chars
    "project_type": str,            # Required
    "target_industry": str,         # Required
    "problem_statement": str,       # Optional
    "solution_description": str,    # Optional
    "budget_range": str,            # Required enum
    "timeline": str                 # Required enum
}
```

### RiskAssessmentResult Response
```python
{
    "overall_score": float,         # 0-100
    "risk_level": str,              # "low" | "medium" | "high" | "critical"
    "confidence": float,            # 0-1
    "category_scores": {            # Category breakdown
        "market": float,
        "execution": float,
        "financial": float,
        "team": float
    },
    "risk_breakdown": {             # Detailed risks by category
        "market_risks": [...],
        "execution_risks": [...],
        "financial_risks": [...],
        "team_risks": [...]
    },
    "warnings": [str],              # List of warnings
    "recommendations": [str],       # List of recommendations
    "top_3_risks": [str],           # Critical risks
    "assessment_id": str,           # Unique ID
    "processing_time_ms": int,      # Processing time
    "approval_recommendation": str  # "APPROVED" | "CONDITIONAL" | "NOT_RECOMMENDED"
}
```

## 🔐 Authentication

### Get JWT Token
```bash
# Obtain JWT token from your authentication provider
# Example: Your authentication service returns:
{
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "token_type": "bearer"
}
```

### Use JWT Token
```bash
# In Authorization header
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Example request
curl -X POST http://localhost:8000/api/v1/risk/assess/simple \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","project_type":"WEB_APP","target_industry":"TECH","budget_range":"10K_50K","timeline":"6_12MONTHS"}'
```

## 📊 Enums Reference

### Risk Levels
```python
LOW = "low"          # Score: 61-100
MEDIUM = "medium"    # Score: 31-60
HIGH = "high"        # Score: 0-30
CRITICAL = "critical"  # Score: 0-30 (highest priority)
```

### Budget Ranges
```python
UNDER_10K = "UNDER_10K"        # < $10,000
K_10_50K = "10K_50K"          # $10,000 - $50,000
K_50_100K = "50K_100K"        # $50,000 - $100,000
K_100_PLUS = "100K_PLUS"      # > $100,000
```

### Timelines
```python
UNDER_3MONTHS = "UNDER_3MONTHS"    # < 3 months
M_3_6MONTHS = "3_6MONTHS"          # 3-6 months
M_6_12MONTHS = "6_12MONTHS"        # 6-12 months
OVER_12MONTHS = "OVER_12MONTHS"    # > 12 months
```

## 🎯 Common Use Cases

### 1. Quick Project Screening
```python
# Use simple assessment for initial screening
POST /api/v1/risk/assess/simple

{
    "name": "SaaS Dashboard",
    "project_type": "WEB_APP",
    "target_industry": "PRODUCTIVITY",
    "budget_range": "10K_50K",
    "timeline": "3_6MONTHS"
}
```

### 2. Detailed Investment Analysis
```python
# Use detailed assessment for due diligence
POST /api/v1/risk/assess/detailed

{
    "name": "AI-Powered Trading Platform",
    "market_size": {"value": 500000000},
    "market_growth_rate": 25.5,
    "market_stage": "emerging",
    "competitors": ["Bloomberg", "Reuters"],
    "funding_requested": 500000,
    "estimated_costs": {
        "development": 300000,
        "marketing": 100000,
        "operations": 100000
    },
    "revenue_projections": {"year1": 100000, "year2": 500000},
    "monthly_burn_rate": 25000,
    "founder": {
        "years_experience": 10,
        "previous_exits": 2,
        "industry_experience": True
    },
    "team": [
        {"role": "cto", "commitment": "full_time"},
        {"role": "cfo", "commitment": "full_time"}
    ]
}
```

### 3. Track User's Assessment History
```python
# Get user's past assessments
GET /api/v1/risk/user-assessments?limit=20&offset=0
```

### 4. View System Statistics
```python
# Public endpoint - no auth required
GET /api/v1/risk/stats
```

## 🔍 Error Handling

### Standard Error Response
```json
{
    "error": {
        "code": 422,
        "message": "Validation error",
        "detail": "market_size must contain a 'value' key",
        "timestamp": "2025-11-03T05:38:59",
        "path": "/api/v1/risk/assess/detailed",
        "request_id": "uuid-string"
    }
}
```

### Common Error Codes
- `400` - Bad Request (invalid input)
- `401` - Unauthorized (missing/invalid JWT)
- `422` - Unprocessable Entity (validation error)
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

## ⚡ Rate Limits

### Rate Limits by Endpoint Type
- **Authenticated requests**: 1000 per hour
- **User assessments**: 50 per hour
- **Public statistics**: 10 per hour
- **Recent assessments**: 20 per hour

### Rate Limit Headers
```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1609459200
```

## 📈 Response Time Expectations

- **Simple assessment**: < 200ms
- **Detailed assessment**: < 500ms
- **Comprehensive evaluation**: < 1000ms
- **Statistics**: < 100ms

## 🛠️ Development Commands

### Run in Development Mode
```bash
python risk_routes_clean.py
```

### Run with Hot Reload
```bash
uvicorn risk_routes_clean:app --reload --host 0.0.0.0 --port 8000
```

### Run Tests
```bash
# Simple tests
python test_simple.py

# Full tests (requires environment setup)
python test_clean_routes.py
```

## 📝 Notes

### Environment Variables
```bash
# Required
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key

# Optional
SUPABASE_SERVICE_KEY=your-service-key
ALLOWED_ORIGINS=http://localhost:3000,https://yourapp.com
ALLOWED_HOSTS=localhost,0.0.0.0,127.0.0.1
ENVIRONMENT=development
LOG_LEVEL=info
```

### Security Features
- ✅ JWT Authentication
- ✅ Rate Limiting
- ✅ CORS Protection
- ✅ Request Validation
- ✅ Error Handling
- ✅ Logging & Monitoring
- ✅ Row Level Security (RLS)

### Best Practices
- Always use HTTPS in production
- Rotate JWT tokens regularly
- Monitor rate limit usage
- Log security events
- Validate all inputs
- Use parameterized queries (handled by ORM)
- Keep dependencies updated

---

For detailed documentation, visit: http://localhost:8000/docs
