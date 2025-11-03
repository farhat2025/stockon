# API Integration Examples
# Comprehensive integration examples for the Stockon AI Agent Platform

## Integration Overview

This guide provides practical examples for integrating with the Stockon AI Agent Platform API across different programming languages and frameworks.

## Authentication Setup

### JWT Token Management
```typescript
// Authentication service for all integrations
class StockonAuthService {
  private baseURL: string;
  private apiKey: string;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private tokenExpiry: Date | null = null;
  
  constructor(baseURL: string, apiKey: string) {
    this.baseURL = baseURL;
    this.apiKey = apiKey;
  }
  
  async login(email: string, password: string): Promise<AuthResult> {
    const response = await fetch(`${this.baseURL}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': this.apiKey
      },
      body: JSON.stringify({ email, password })
    });
    
    if (!response.ok) {
      throw new Error(`Authentication failed: ${response.status}`);
    }
    
    const data = await response.json();
    
    this.accessToken = data.access_token;
    this.refreshToken = data.refresh_token;
    this.tokenExpiry = new Date(Date.now() + (data.expires_in * 1000));
    
    return {
      accessToken: this.accessToken,
      refreshToken: this.refreshToken,
      user: data.user,
      expiresIn: data.expires_in
    };
  }
  
  async refreshToken(): Promise<string> {
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }
    
    const response = await fetch(`${this.baseURL}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': this.apiKey
      },
      body: JSON.stringify({ refresh_token: this.refreshToken })
    });
    
    if (!response.ok) {
      throw new Error(`Token refresh failed: ${response.status}`);
    }
    
    const data = await response.json();
    
    this.accessToken = data.access_token;
    this.tokenExpiry = new Date(Date.now() + (data.expires_in * 1000));
    
    return this.accessToken;
  }
  
  async ensureValidToken(): Promise<string> {
    if (!this.accessToken || !this.tokenExpiry) {
      throw new Error('Not authenticated');
    }
    
    // Refresh token if it expires within 5 minutes
    if (this.tokenExpiry.getTime() - Date.now() < 300000) {
      await this.refreshToken();
    }
    
    return this.accessToken;
  }
  
  getAuthHeaders(): Record<string, string> {
    return {
      'Authorization': `Bearer ${this.accessToken}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
  }
}

interface AuthResult {
  accessToken: string;
  refreshToken: string;
  user: any;
  expiresIn: number;
}
```

## JavaScript/TypeScript Integration

### Complete Client Library
```typescript
// Stockon API Client
class StockonClient {
  private auth: StockonAuthService;
  
  constructor(config: StockonConfig) {
    this.auth = new StockonAuthService(config.baseURL, config.apiKey);
  }
  
  // Risk Assessment
  async assessRisk(data: RiskAssessmentRequest): Promise<RiskAssessmentResult> {
    const token = await this.auth.ensureValidToken();
    
    const response = await fetch(`${this.auth.baseURL}/functions/v1/agent-13-risk-score`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      throw new APIError(response.status, await response.json());
    }
    
    return response.json();
  }
  
  // Project Validation
  async validateProject(data: ProjectValidationRequest): Promise<ProjectValidationResult> {
    const token = await this.auth.ensureValidToken();
    
    const response = await fetch(`${this.auth.baseURL}/functions/v1/agent-1-project-validator`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      throw new APIError(response.status, await response.json());
    }
    
    return response.json();
  }
  
  // Financial Analysis
  async analyzeFinancials(data: FinancialAnalysisRequest): Promise<FinancialAnalysisResult> {
    const token = await this.auth.ensureValidToken();
    
    const response = await fetch(`${this.auth.baseURL}/functions/v1/agent-72-financial-analyzer`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      throw new APIError(response.status, await response.json());
    }
    
    return response.json();
  }
  
  // Investment Advisory
  async getInvestmentAdvice(data: InvestmentAdviceRequest): Promise<InvestmentAdviceResult> {
    const token = await this.auth.ensureValidToken();
    
    const response = await fetch(`${this.auth.baseURL}/functions/v1/agent-16-investment-advisor`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      throw new APIError(response.status, await response.json());
    }
    
    return response.json();
  }
  
  // Marketplace
  async browseMarketplace(data: MarketplaceRequest): Promise<MarketplaceResult> {
    const token = await this.auth.ensureValidToken();
    
    const response = await fetch(`${this.auth.baseURL}/functions/v1/agent-14-marketplace`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      throw new APIError(response.status, await response.json());
    }
    
    return response.json();
  }
}

// TypeScript interfaces
interface StockonConfig {
  baseURL: string;
  apiKey: string;
}

interface RiskAssessmentRequest {
  idea_text: string;
  target_industry: 'HEALTHTECH' | 'FINTECH' | 'EDTECH' | 'ECOMMERCE' | 'GAMING' | 'OTHER';
  project_name?: string;
}

interface RiskAssessmentResult {
  data: {
    risk_score: number;
    risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    risk_categories: {
      market_risk: number;
      execution_risk: number;
      financial_risk: number;
      team_risk: number;
    };
    benchmarks: {
      industry_avg: number;
      similar_projects: number;
    };
    recommendations: string[];
  };
}

// Error handling
class APIError extends Error {
  constructor(public status: number, public response: any) {
    super(`API Error: ${status}`);
    this.name = 'APIError';
  }
}

// Usage examples
async function examples() {
  const client = new StockonClient({
    baseURL: 'https://api.stockon.io',
    apiKey: 'your-api-key'
  });
  
  // Login
  await client.auth.login('user@example.com', 'password');
  
  // Risk Assessment Example
  const riskResult = await client.assessRisk({
    idea_text: 'AI-powered personal fitness companion that provides personalized workout plans and nutrition guidance',
    target_industry: 'HEALTHTECH',
    project_name: 'FitAI'
  });
  
  console.log('Risk Score:', riskResult.data.risk_score);
  console.log('Risk Level:', riskResult.data.risk_level);
  console.log('Recommendations:', riskResult.data.recommendations);
  
  // Project Validation Example
  const validationResult = await client.validateProject({
    project_name: 'Crypto Trading Bot',
    problem_statement: 'Manual cryptocurrency trading requires constant monitoring and quick decision making',
    target_industry: 'FINTECH',
    solution_description: 'Automated trading bot with AI-driven market analysis and risk management'
  });
  
  console.log('Viability Score:', validationResult.data.viability_score);
  console.log('Risk Assessment:', validationResult.data.risk_assessment);
  
  // Financial Analysis Example
  const financialResult = await client.analyzeFinancials({
    agent_id: 'agent-72-financial-analyzer',
    action: 'analyze',
    financial_data: {
      initial_investment: 100000,
      current_value: 125000,
      monthly_returns: 2500,
      volatility: 0.15,
      sharpe_ratio: 1.2
    }
  });
  
  console.log('ROI:', financialResult.data.roi_percentage);
  console.log('Performance Score:', financialResult.data.performance_score);
  console.log('Recommendation:', financialResult.data.recommendation);
}
```

### React Integration
```tsx
import React, { useState, useEffect } from 'react';
import { StockonClient } from './stockon-client';

interface RiskAssessmentFormProps {
  client: StockonClient;
}

export const RiskAssessmentForm: React.FC<RiskAssessmentFormProps> = ({ client }) => {
  const [formData, setFormData] = useState({
    idea_text: '',
    target_industry: 'FINTECH' as const,
    project_name: ''
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const assessment = await client.assessRisk(formData);
      setResult(assessment.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="risk-assessment-form">
      <h2>Risk Assessment</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Project Name:</label>
          <input
            type="text"
            value={formData.project_name}
            onChange={(e) => setFormData({...formData, project_name: e.target.value})}
            required
          />
        </div>
        
        <div>
          <label>Idea Description:</label>
          <textarea
            value={formData.idea_text}
            onChange={(e) => setFormData({...formData, idea_text: e.target.value})}
            required
            rows={4}
          />
        </div>
        
        <div>
          <label>Target Industry:</label>
          <select
            value={formData.target_industry}
            onChange={(e) => setFormData({...formData, target_industry: e.target.value as any})}
          >
            <option value="HEALTHTECH">Healthtech</option>
            <option value="FINTECH">Fintech</option>
            <option value="EDTECH">Edtech</option>
            <option value="ECOMMERCE">E-commerce</option>
            <option value="GAMING">Gaming</option>
            <option value="OTHER">Other</option>
          </select>
        </div>
        
        <button type="submit" disabled={loading}>
          {loading ? 'Assessing...' : 'Assess Risk'}
        </button>
      </form>
      
      {error && <div className="error">Error: {error}</div>}
      
      {result && (
        <div className="results">
          <h3>Risk Assessment Results</h3>
          <div className="risk-score">
            <strong>Score:</strong> {result.risk_score}/100
          </div>
          <div className="risk-level">
            <strong>Level:</strong> {result.risk_level}
          </div>
          <div className="recommendations">
            <strong>Recommendations:</strong>
            <ul>
              {result.recommendations.map((rec, index) => (
                <li key={index}>{rec}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

// React Hook for API integration
export const useStockonAPI = () => {
  const [client, setClient] = useState<StockonClient | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  
  useEffect(() => {
    // Initialize client
    const stockonClient = new StockonClient({
      baseURL: process.env.REACT_APP_STOCKON_API_URL || 'http://localhost:54321',
      apiKey: process.env.REACT_APP_STOCKON_API_KEY || ''
    });
    
    setClient(stockonClient);
  }, []);
  
  const login = async (email: string, password: string) => {
    if (!client) throw new Error('Client not initialized');
    
    await client.auth.login(email, password);
    setAuthenticated(true);
  };
  
  const logout = () => {
    if (client) {
      client.auth.accessToken = null;
      client.auth.refreshToken = null;
    }
    setAuthenticated(false);
  };
  
  return {
    client,
    authenticated,
    login,
    logout
  };
};
```

## Python Integration

### FastAPI Integration
```python
from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
import httpx
import asyncio
from pydantic import BaseModel

app = FastAPI(title="Stockon API Integration Example")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Stockon API client
class StockonClient:
    def __init__(self, base_url: str, api_key: str):
        self.base_url = base_url
        self.api_key = api_key
        self.access_token: Optional[str] = None
        self.refresh_token: Optional[str] = None
        
    async def authenticate(self, email: str, password: str):
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/auth/v1/token?grant_type=password",
                json={"email": email, "password": password},
                headers={"apikey": self.api_key}
            )
            response.raise_for_status()
            
            data = response.json()
            self.access_token = data["access_token"]
            self.refresh_token = data["refresh_token"]
            
    async def assess_risk(self, request_data: dict):
        if not self.access_token:
            raise HTTPException(status_code=401, detail="Not authenticated")
            
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/functions/v1/agent-13-risk-score",
                json=request_data,
                headers={
                    "Authorization": f"Bearer {self.access_token}",
                    "Content-Type": "application/json"
                }
            )
            response.raise_for_status()
            return response.json()
            
    async def validate_project(self, request_data: dict):
        if not self.access_token:
            raise HTTPException(status_code=401, detail="Not authenticated")
            
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/functions/v1/agent-1-project-validator",
                json=request_data,
                headers={
                    "Authorization": f"Bearer {self.access_token}",
                    "Content-Type": "application/json"
                }
            )
            response.raise_for_status()
            return response.json()

# Dependency to get Stockon client
async def get_stockon_client() -> StockonClient:
    client = StockonClient(
        base_url="http://localhost:54321",
        api_key="your-api-key"
    )
    return client

# Request/Response models
class RiskAssessmentRequest(BaseModel):
    idea_text: str
    target_industry: str
    project_name: Optional[str] = None

class RiskAssessmentResponse(BaseModel):
    risk_score: int
    risk_level: str
    recommendations: List[str]

class ProjectValidationRequest(BaseModel):
    project_name: str
    problem_statement: str
    target_industry: str
    solution_description: Optional[str] = None

# API endpoints
@app.post("/api/risk/assess", response_model=RiskAssessmentResponse)
async def assess_risk(
    request: RiskAssessmentRequest,
    client: StockonClient = Depends(get_stockon_client)
):
    """Assess risk for a business idea"""
    try:
        # Ensure client is authenticated
        if not client.access_token:
            # In a real app, you'd handle authentication properly
            pass
            
        result = await client.assess_risk(request.dict())
        return RiskAssessmentResponse(
            risk_score=result["data"]["risk_score"],
            risk_level=result["data"]["risk_level"],
            recommendations=result["data"]["recommendations"]
        )
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail=str(e))

@app.post("/api/project/validate")
async def validate_project(
    request: ProjectValidationRequest,
    background_tasks: BackgroundTasks,
    client: StockonClient = Depends(get_stockon_client)
):
    """Validate a project idea"""
    try:
        result = await client.validate_project(request.dict())
        
        # Add background task for analytics
        background_tasks.add_task(
            log_project_validation,
            request.project_name,
            result["data"]["viability_score"]
        )
        
        return result
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail=str(e))

async def log_project_validation(project_name: str, score: float):
    """Background task to log project validation"""
    # This could send data to analytics, logging service, etc.
    print(f"Project '{project_name}' validated with score: {score}")

# Bulk processing endpoint
@app.post("/api/projects/bulk-assess")
async def bulk_assess_risk(
    requests: List[RiskAssessmentRequest],
    background_tasks: BackgroundTasks,
    client: StockonClient = Depends(get_stockon_client)
):
    """Assess risk for multiple projects"""
    results = []
    
    for request in requests:
        try:
            result = await client.assess_risk(request.dict())
            results.append({
                "project": request.project_name or "Unnamed",
                "success": True,
                "data": result["data"]
            })
        except Exception as e:
            results.append({
                "project": request.project_name or "Unnamed",
                "success": False,
                "error": str(e)
            })
            
        # Add small delay to avoid overwhelming the API
        await asyncio.sleep(0.1)
    
    # Schedule report generation
    background_tasks.add_task(generate_bulk_report, results)
    
    return {
        "total_projects": len(requests),
        "successful": len([r for r in results if r["success"]]),
        "failed": len([r for r in results if not r["success"]]),
        "results": results
    }

async def generate_bulk_report(results: List[dict]):
    """Generate report from bulk assessment results"""
    # This could generate a PDF report, send email, etc.
    successful_results = [r for r in results if r["success"]]
    if successful_results:
        avg_score = sum(r["data"]["risk_score"] for r in successful_results) / len(successful_results)
        print(f"Bulk assessment completed. Average risk score: {avg_score}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

### Django Integration
```python
# Django integration example
import asyncio
import httpx
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.conf import settings
from django.utils.decorators import method_decorator
from django.views import View
import json

class StockonAPIClient:
    def __init__(self):
        self.base_url = getattr(settings, 'STOCKON_API_URL', 'http://localhost:54321')
        self.api_key = getattr(settings, 'STOCKON_API_KEY', '')
        self.access_token = None
        
    async def authenticate(self, email: str, password: str):
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/auth/v1/token?grant_type=password",
                json={"email": email, "password": password},
                headers={"apikey": self.api_key}
            )
            response.raise_for_status()
            
            data = response.json()
            self.access_token = data["access_token"]
            return data
            
    async def assess_risk(self, request_data: dict):
        if not self.access_token:
            raise ValueError("Not authenticated")
            
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/functions/v1/agent-13-risk-score",
                json=request_data,
                headers={
                    "Authorization": f"Bearer {self.access_token}",
                    "Content-Type": "application/json"
                }
            )
            response.raise_for_status()
            return response.json()

@method_decorator(csrf_exempt, name='dispatch')
class RiskAssessmentView(View):
    async def post(self, request):
        try:
            data = json.loads(request.body)
            
            client = StockonAPIClient()
            # In a real app, you'd handle authentication properly
            # For demo purposes, we'll assume authentication is handled elsewhere
            
            result = await client.assess_risk(data)
            
            return JsonResponse({
                'success': True,
                'data': result['data']
            })
            
        except Exception as e:
            return JsonResponse({
                'success': False,
                'error': str(e)
            }, status=500)

@require_http_methods(["POST"])
def bulk_risk_assessment(request):
    """Bulk risk assessment endpoint"""
    try:
        data = json.loads(request.body)
        projects = data.get('projects', [])
        
        async def assess_project(project_data):
            client = StockonAPIClient()
            try:
                result = await client.assess_risk(project_data)
                return {
                    'project': project_data.get('project_name', 'Unnamed'),
                    'success': True,
                    'risk_score': result['data']['risk_score'],
                    'risk_level': result['data']['risk_level']
                }
            except Exception as e:
                return {
                    'project': project_data.get('project_name', 'Unnamed'),
                    'success': False,
                    'error': str(e)
                }
        
        # Run assessments concurrently
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        
        try:
            tasks = [assess_project(project) for project in projects]
            results = loop.run_until_complete(asyncio.gather(*tasks))
            
            return JsonResponse({
                'total': len(projects),
                'results': results
            })
        finally:
            loop.close()
            
    except Exception as e:
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=500)

# URLs configuration
from django.urls import path
from . import views

urlpatterns = [
    path('risk/assess/', views.RiskAssessmentView.as_view(), name='risk_assess'),
    path('risk/bulk/', views.bulk_risk_assessment, name='bulk_risk_assess'),
]
```

## Go Integration

### Go Client Library
```go
package stockon

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"time"
)

// StockonClient represents the API client
type StockonClient struct {
	baseURL     string
	apiKey      string
	accessToken string
	refreshToken string
	httpClient  *http.Client
}

// NewStockonClient creates a new API client
func NewStockonClient(baseURL, apiKey string) *StockonClient {
	return &StockonClient{
		baseURL: baseURL,
		apiKey:  apiKey,
		httpClient: &http.Client{
			Timeout: 30 * time.Second,
		},
	}
}

// AuthResponse represents authentication response
type AuthResponse struct {
	AccessToken  string    `json:"access_token"`
	RefreshToken string    `json:"refresh_token"`
	ExpiresIn    int       `json:"expires_in"`
	TokenType    string    `json:"token_type"`
	User         User      `json:"user"`
}

// User represents user information
type User struct {
	ID        string    `json:"id"`
	Email     string    `json:"email"`
	CreatedAt time.Time `json:"created_at"`
}

// Login authenticates with the API
func (c *StockonClient) Login(email, password string) error {
	payload := map[string]string{
		"email":    email,
		"password": password,
	}
	
	jsonData, err := json.Marshal(payload)
	if err != nil {
		return fmt.Errorf("failed to marshal login data: %w", err)
	}
	
	req, err := http.NewRequest("POST", 
		fmt.Sprintf("%s/auth/v1/token?grant_type=password", c.baseURL), 
		bytes.NewBuffer(jsonData))
	if err != nil {
		return fmt.Errorf("failed to create request: %w", err)
	}
	
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("apikey", c.apiKey)
	
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("login request failed: %w", err)
	}
	defer resp.Body.Close()
	
	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("login failed with status: %d", resp.StatusCode)
	}
	
	var authResp AuthResponse
	if err := json.NewDecoder(resp.Body).Decode(&authResp); err != nil {
		return fmt.Errorf("failed to decode auth response: %w", err)
	}
	
	c.accessToken = authResp.AccessToken
	c.refreshToken = authResp.RefreshToken
	
	return nil
}

// RiskAssessmentRequest represents risk assessment request
type RiskAssessmentRequest struct {
	IdeaText      string `json:"idea_text"`
	TargetIndustry string `json:"target_industry"`
	ProjectName   string `json:"project_name,omitempty"`
}

// RiskAssessmentResult represents risk assessment result
type RiskAssessmentResult struct {
	RiskScore      int                    `json:"risk_score"`
	RiskLevel      string                 `json:"risk_level"`
	RiskCategories map[string]float64     `json:"risk_categories"`
	Benchmarks     map[string]float64     `json:"benchmarks"`
	Recommendations []string              `json:"recommendations"`
}

// AssessRisk performs risk assessment
func (c *StockonClient) AssessRisk(req *RiskAssessmentRequest) (*RiskAssessmentResult, error) {
	if c.accessToken == "" {
		return nil, fmt.Errorf("not authenticated")
	}
	
	jsonData, err := json.Marshal(req)
	if err != nil {
		return nil, fmt.Errorf("failed to marshal request: %w", err)
	}
	
	httpReq, err := http.NewRequest("POST",
		fmt.Sprintf("%s/functions/v1/agent-13-risk-score", c.baseURL),
		bytes.NewBuffer(jsonData))
	if err != nil {
		return nil, fmt.Errorf("failed to create request: %w", err)
	}
	
	httpReq.Header.Set("Content-Type", "application/json")
	httpReq.Header.Set("Authorization", fmt.Sprintf("Bearer %s", c.accessToken))
	
	resp, err := c.httpClient.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("request failed: %w", err)
	}
	defer resp.Body.Close()
	
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("request failed with status: %d", resp.StatusCode)
	}
	
	var response struct {
		Data RiskAssessmentResult `json:"data"`
	}
	
	if err := json.NewDecoder(resp.Body).Decode(&response); err != nil {
		return nil, fmt.Errorf("failed to decode response: %w", err)
	}
	
	return &response.Data, nil
}

// ProjectValidationRequest represents project validation request
type ProjectValidationRequest struct {
	ProjectName       string `json:"project_name"`
	ProblemStatement  string `json:"problem_statement"`
	TargetIndustry    string `json:"target_industry"`
	SolutionDescription string `json:"solution_description,omitempty"`
}

// ProjectValidationResult represents project validation result
type ProjectValidationResult struct {
	ValidationID   string                 `json:"validation_id"`
	ViabilityScore float64                `json:"viability_score"`
	RiskAssessment map[string]interface{} `json:"risk_assessment"`
	Recommendations []string              `json:"recommendations"`
	MarketAnalysis map[string]interface{} `json:"market_analysis"`
}

// ValidateProject validates a project
func (c *StockonClient) ValidateProject(req *ProjectValidationRequest) (*ProjectValidationResult, error) {
	if c.accessToken == "" {
		return nil, fmt.Errorf("not authenticated")
	}
	
	jsonData, err := json.Marshal(req)
	if err != nil {
		return nil, fmt.Errorf("failed to marshal request: %w", err)
	}
	
	httpReq, err := http.NewRequest("POST",
		fmt.Sprintf("%s/functions/v1/agent-1-project-validator", c.baseURL),
		bytes.NewBuffer(jsonData))
	if err != nil {
		return nil, fmt.Errorf("failed to create request: %w", err)
	}
	
	httpReq.Header.Set("Content-Type", "application/json")
	httpReq.Header.Set("Authorization", fmt.Sprintf("Bearer %s", c.accessToken))
	
	resp, err := c.httpClient.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("request failed: %w", err)
	}
	defer resp.Body.Close()
	
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("request failed with status: %d", resp.StatusCode)
	}
	
	var response struct {
		Data ProjectValidationResult `json:"data"`
	}
	
	if err := json.NewDecoder(resp.Body).Decode(&response); err != nil {
		return nil, fmt.Errorf("failed to decode response: %w", err)
	}
	
	return &response.Data, nil
}

// Usage example
func main() {
	client := NewStockonClient("http://localhost:54321", "your-api-key")
	
	// Login
	if err := client.Login("user@example.com", "password"); err != nil {
		log.Fatal("Login failed:", err)
	}
	
	// Risk Assessment
	riskReq := &RiskAssessmentRequest{
		IdeaText:       "AI-powered personal fitness companion that provides personalized workout plans",
		TargetIndustry: "HEALTHTECH",
		ProjectName:    "FitAI",
	}
	
	riskResult, err := client.AssessRisk(riskReq)
	if err != nil {
		log.Fatal("Risk assessment failed:", err)
	}
	
	fmt.Printf("Risk Score: %d\n", riskResult.RiskScore)
	fmt.Printf("Risk Level: %s\n", riskResult.RiskLevel)
	fmt.Printf("Recommendations: %v\n", riskResult.Recommendations)
	
	// Project Validation
	validationReq := &ProjectValidationRequest{
		ProjectName:       "Crypto Trading Bot",
		ProblemStatement:  "Manual cryptocurrency trading requires constant monitoring",
		TargetIndustry:    "FINTECH",
		SolutionDescription: "Automated trading bot with AI-driven market analysis",
	}
	
	validationResult, err := client.ValidateProject(validationReq)
	if err != nil {
		log.Fatal("Project validation failed:", err)
	}
	
	fmt.Printf("Viability Score: %.2f\n", validationResult.ViabilityScore)
}
```

## C#/.NET Integration

### C# Client Library
```csharp
using System;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

namespace StockonAPI
{
    public class StockonClient
    {
        private readonly HttpClient _httpClient;
        private readonly string _baseUrl;
        private readonly string _apiKey;
        private string _accessToken;
        private string _refreshToken;

        public StockonClient(string baseUrl, string apiKey)
        {
            _baseUrl = baseUrl;
            _apiKey = apiKey;
            _httpClient = new HttpClient
            {
                Timeout = TimeSpan.FromSeconds(30)
            };
        }

        public async Task LoginAsync(string email, string password)
        {
            var payload = new
            {
                email = email,
                password = password
            };

            var json = JsonSerializer.Serialize(payload);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await _httpClient.PostAsync($"{_baseUrl}/auth/v1/token?grant_type=password", content);
            
            if (!response.IsSuccessStatusCode)
            {
                throw new Exception($"Login failed: {response.StatusCode}");
            }

            var responseJson = await response.Content.ReadAsStringAsync();
            var authResponse = JsonSerializer.Deserialize<AuthResponse>(responseJson);

            _accessToken = authResponse.AccessToken;
            _refreshToken = authResponse.RefreshToken;
        }

        public async Task<RiskAssessmentResult> AssessRiskAsync(RiskAssessmentRequest request)
        {
            if (string.IsNullOrEmpty(_accessToken))
            {
                throw new Exception("Not authenticated");
            }

            var json = JsonSerializer.Serialize(request);
            var content = new StringContent(json, Encoding.UTF8, "application/json");
            
            _httpClient.DefaultRequestHeaders.Authorization = 
                new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", _accessToken);

            var response = await _httpClient.PostAsync($"{_baseUrl}/functions/v1/agent-13-risk-score", content);
            
            if (!response.IsSuccessStatusCode)
            {
                throw new Exception($"Request failed: {response.StatusCode}");
            }

            var responseJson = await response.Content.ReadAsStringAsync();
            var apiResponse = JsonSerializer.Deserialize<ApiResponse<RiskAssessmentResult>>(responseJson);
            
            return apiResponse.Data;
        }

        public async Task<ProjectValidationResult> ValidateProjectAsync(ProjectValidationRequest request)
        {
            if (string.IsNullOrEmpty(_accessToken))
            {
                throw new Exception("Not authenticated");
            }

            var json = JsonSerializer.Serialize(request);
            var content = new StringContent(json, Encoding.UTF8, "application/json");
            
            _httpClient.DefaultRequestHeaders.Authorization = 
                new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", _accessToken);

            var response = await _httpClient.PostAsync($"{_baseUrl}/functions/v1/agent-1-project-validator", content);
            
            if (!response.IsSuccessStatusCode)
            {
                throw new Exception($"Request failed: {response.StatusCode}");
            }

            var responseJson = await response.Content.ReadAsStringAsync();
            var apiResponse = JsonSerializer.Deserialize<ApiResponse<ProjectValidationResult>>(responseJson);
            
            return apiResponse.Data;
        }
    }

    // Request/Response models
    public class AuthResponse
    {
        public string AccessToken { get; set; }
        public string RefreshToken { get; set; }
        public int ExpiresIn { get; set; }
        public string TokenType { get; set; }
        public User User { get; set; }
    }

    public class User
    {
        public string Id { get; set; }
        public string Email { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class RiskAssessmentRequest
    {
        public string IdeaText { get; set; }
        public string TargetIndustry { get; set; }
        public string ProjectName { get; set; }
    }

    public class RiskAssessmentResult
    {
        public int RiskScore { get; set; }
        public string RiskLevel { get; set; }
        public Dictionary<string, double> RiskCategories { get; set; }
        public Dictionary<string, double> Benchmarks { get; set; }
        public List<string> Recommendations { get; set; }
    }

    public class ProjectValidationRequest
    {
        public string ProjectName { get; set; }
        public string ProblemStatement { get; set; }
        public string TargetIndustry { get; set; }
        public string SolutionDescription { get; set; }
    }

    public class ProjectValidationResult
    {
        public string ValidationId { get; set; }
        public double ViabilityScore { get; set; }
        public Dictionary<string, object> RiskAssessment { get; set; }
        public List<string> Recommendations { get; set; }
        public Dictionary<string, object> MarketAnalysis { get; set; }
    }

    public class ApiResponse<T>
    {
        public T Data { get; set; }
        public Error Error { get; set; }
    }

    public class Error
    {
        public string Code { get; set; }
        public string Message { get; set; }
    }

    // Usage example
    public class Program
    {
        public static async Task Main(string[] args)
        {
            var client = new StockonClient("http://localhost:54321", "your-api-key");

            try
            {
                // Login
                await client.LoginAsync("user@example.com", "password");

                // Risk Assessment
                var riskRequest = new RiskAssessmentRequest
                {
                    IdeaText = "AI-powered personal fitness companion that provides personalized workout plans",
                    TargetIndustry = "HEALTHTECH",
                    ProjectName = "FitAI"
                };

                var riskResult = await client.AssessRiskAsync(riskRequest);
                
                Console.WriteLine($"Risk Score: {riskResult.RiskScore}");
                Console.WriteLine($"Risk Level: {riskResult.RiskLevel}");
                Console.WriteLine($"Recommendations: {string.Join(", ", riskResult.Recommendations)}");

                // Project Validation
                var validationRequest = new ProjectValidationRequest
                {
                    ProjectName = "Crypto Trading Bot",
                    ProblemStatement = "Manual cryptocurrency trading requires constant monitoring",
                    TargetIndustry = "FINTECH",
                    SolutionDescription = "Automated trading bot with AI-driven market analysis"
                };

                var validationResult = await client.ValidateProjectAsync(validationRequest);
                
                Console.WriteLine($"Viability Score: {validationResult.ViabilityScore}");
                Console.WriteLine($"Recommendations: {string.Join(", ", validationResult.Recommendations)}");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error: {ex.Message}");
            }
        }
    }
}
```

## Mobile App Integration

### React Native Integration
```typescript
// React Native integration example
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface RiskAssessmentFormProps {
  navigation: any;
}

export const RiskAssessmentScreen: React.FC<RiskAssessmentFormProps> = ({ navigation }) => {
  const [formData, setFormData] = useState({
    idea_text: '',
    target_industry: 'FINTECH',
    project_name: ''
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [client, setClient] = useState<StockonClient | null>(null);

  useEffect(() => {
    initializeClient();
  }, []);

  const initializeClient = async () => {
    const storedToken = await AsyncStorage.getItem('stockon_token');
    const clientInstance = new StockonClient({
      baseURL: 'https://api.stockon.io',
      apiKey: 'your-api-key'
    });
    
    if (storedToken) {
      clientInstance.auth.accessToken = storedToken;
    }
    
    setClient(clientInstance);
  };

  const handleSubmit = async () => {
    if (!client) {
      Alert.alert('Error', 'Client not initialized');
      return;
    }

    setLoading(true);
    
    try {
      const assessment = await client.assessRisk(formData);
      setResult(assessment.data);
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Risk Assessment</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Project Name</Text>
        <TextInput
          style={styles.input}
          value={formData.project_name}
          onChangeText={(text) => setFormData({...formData, project_name: text})}
          placeholder="Enter project name"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Idea Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={formData.idea_text}
          onChangeText={(text) => setFormData({...formData, idea_text: text})}
          placeholder="Describe your business idea"
          multiline
          numberOfLines={4}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Target Industry</Text>
        {/* Industry selector would go here */}
      </View>

      <TouchableOpacity 
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Assessing...' : 'Assess Risk'}
        </Text>
      </TouchableOpacity>

      {result && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultTitle}>Risk Assessment Results</Text>
          
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreLabel}>Risk Score:</Text>
            <Text style={styles.scoreValue}>{result.risk_score}/100</Text>
          </View>
          
          <View style={styles.levelContainer}>
            <Text style={styles.levelLabel}>Risk Level:</Text>
            <Text style={styles.levelValue}>{result.risk_level}</Text>
          </View>
          
          <View style={styles.recommendationsContainer}>
            <Text style={styles.recommendationsTitle}>Recommendations:</Text>
            {result.recommendations.map((rec, index) => (
              <Text key={index} style={styles.recommendation}>
                • {rec}
              </Text>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
};

const styles = {
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  resultContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 8,
    marginTop: 20,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  scoreLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  scoreValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  levelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  levelLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  levelValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF9500',
  },
  recommendationsContainer: {
    marginTop: 15,
  },
  recommendationsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  recommendation: {
    fontSize: 14,
    marginBottom: 5,
    lineHeight: 20,
  },
};
```

This comprehensive set of integration examples covers multiple programming languages and frameworks, providing developers with practical code samples for integrating with the Stockon AI Agent Platform API.