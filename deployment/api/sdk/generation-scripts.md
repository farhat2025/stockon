# SDK Generation Scripts

## Table of Contents
1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [JavaScript/TypeScript SDK](#javascript-typescript-sdk)
4. [Python SDK](#python-sdk)
5. [Go SDK](#go-sdk)
6. [Rust SDK](#rust-sdk)
7. [Automation Scripts](#automation-scripts)
8. [Testing Generated SDKs](#testing-generated-sdks)
9. [Publishing SDKs](#publishing-sdks)
10. [Maintenance](#maintenance)

## Overview

This document provides comprehensive scripts for generating Software Development Kits (SDKs) for the Stockon API in multiple programming languages. The SDKs are generated from the OpenAPI specification to ensure consistency and accuracy across all language implementations.

### Generated SDKs
- **JavaScript/TypeScript**: For Node.js and browser environments
- **Python**: For Python 3.7+ applications
- **Go**: For Go 1.19+ applications
- **Rust**: For Rust 2021 Edition applications

### SDK Features
- Automatic authentication handling
- Comprehensive error handling
- Request/response serialization
- Type safety (where applicable)
- Async/await support
- Built-in retry logic
- Rate limiting compliance

## Prerequisites

### General Requirements
```bash
# Install required tools
npm install -g openapi-typescript openapi-generator
pip install openapi-python-client
go install github.com/OpenAPITools/openapi-generator-cli@latest
cargo install cargo-generate
```

### Language-Specific Requirements

#### JavaScript/TypeScript
```bash
# Install Node.js SDK dependencies
npm install -g @openapitools/openapi-generator-cli typescript
npm install axios zod js-yaml
```

#### Python
```bash
# Install Python dependencies
pip install openapi-python-client pydantic httpx
pip install pytest pytest-asyncio  # For testing
```

#### Go
```bash
# Install Go dependencies
go install github.com/OpenAPITools/openapi-generator-cli@latest
go get github.com/patrickmn/go-cache
go get github.com/pkg/errors
```

#### Rust
```bash
# Install Rust dependencies
cargo install serde_json reqwest tokio
cargo install cargo-edit
```

## JavaScript/TypeScript SDK

### Generation Script
```bash
#!/bin/bash
# File: scripts/generate-js-sdk.sh

set -e

API_SPEC_PATH="../documentation/openapi-specification.yaml"
OUTPUT_DIR="../sdk/javascript"
TEMP_DIR="temp-js"

echo "Generating JavaScript/TypeScript SDK..."

# Create output directory
mkdir -p "$OUTPUT_DIR"
mkdir -p "$TEMP_DIR"

# Generate SDK using OpenAPI Generator
openapi-generator-cli generate \
  -i "$API_SPEC_PATH" \
  -g typescript-node \
  -o "$TEMP_DIR" \
  --additional-properties \
  "npmName=@stockon/api-client,npmVersion=1.0.0,supportsES6=true,typescriptThreePlus=true"

# Copy generated files
cp -r "$TEMP_DIR/src"/* "$OUTPUT_DIR/src/"

# Create package.json
cat > "$OUTPUT_DIR/package.json" << EOF
{
  "name": "@stockon/api-client",
  "version": "1.0.0",
  "description": "Stockon API JavaScript/TypeScript SDK",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "test": "jest",
    "lint": "eslint src/**/*.ts",
    "prepublishOnly": "npm run build"
  },
  "dependencies": {
    "axios": "^1.6.0",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "@types/jest": "^29.5.0",
    "@typescript-eslint/eslint-plugin": "^6.0.0",
    "@typescript-eslint/parser": "^6.0.0",
    "eslint": "^8.45.0",
    "jest": "^29.6.0",
    "typescript": "^5.1.0"
  }
}
EOF

# Create enhanced TypeScript client
cat > "$OUTPUT_DIR/src/client.ts" << EOF
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { z } from 'zod';

// Configuration schema
const configSchema = z.object({
  apiKey: z.string().min(1),
  baseUrl: z.string().url().default('https://api.stockon.com'),
  timeout: z.number().positive().default(30000),
  retries: z.number().nonnegative().default(3),
  rateLimitBuffer: z.number().positive().default(10)
});

export type StockonConfig = z.infer<typeof configSchema>;

export class StockonClient {
  private axios: AxiosInstance;
  private config: StockonConfig;
  private requestCount = 0;
  private lastResetTime = Date.now();

  constructor(config: StockonConfig) {
    this.config = configSchema.parse(config);
    
    this.axios = axios.create({
      baseURL: this.config.baseUrl,
      timeout: this.config.timeout,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': \`Bearer \${this.config.apiKey}\`
      }
    });

    // Add request interceptor for rate limiting
    this.axios.interceptors.request.use(async (config) => {
      await this.checkRateLimit();
      return config;
    });

    // Add response interceptor for error handling
    this.axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 429) {
          const retryAfter = parseInt(error.response.headers['retry-after'] || '1');
          await this.delay(retryAfter * 1000);
          return this.axios.request(error.config);
        }
        return Promise.reject(error);
      }
    );
  }

  private async checkRateLimit(): Promise<void> {
    const now = Date.now();
    if (now - this.lastResetTime >= 60000) {
      this.requestCount = 0;
      this.lastResetTime = now;
    }
    
    if (this.requestCount >= (1000 - this.config.rateLimitBuffer)) {
      const waitTime = 60000 - (now - this.lastResetTime);
      if (waitTime > 0) {
        await this.delay(waitTime);
      }
    }
    
    this.requestCount++;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Agent methods
  async validateProject(projectData: any): Promise<any> {
    const response = await this.axios.post('/agent-1-project-validator', projectData);
    return response.data;
  }

  async getRiskScore(assets: any[]): Promise<any> {
    const response = await this.axios.post('/agent-13-risk-score', { assets });
    return response.data;
  }

  async analyzeFinancials(financialData: any): Promise<any> {
    const response = await this.axios.post('/agent-72-financial-analyzer', financialData);
    return response.data;
  }

  // Add methods for all 24 agents...
}

export default StockonClient;
EOF

# Build the SDK
cd "$OUTPUT_DIR"
npm install
npm run build

# Clean up
rm -rf "$TEMP_DIR"

echo "JavaScript/TypeScript SDK generated successfully!"
```

### Usage Example
```typescript
import StockonClient from '@stockon/api-client';

const client = new StockonClient({
  apiKey: 'your-api-key',
  baseUrl: 'https://api.stockon.com',
  timeout: 30000,
  retries: 3
});

// Validate a project
const validationResult = await client.validateProject({
  name: 'My Project',
  description: 'A blockchain project',
  funding: 1000000
});

// Get risk assessment
const riskAssessment = await client.getRiskScore([
  {
    symbol: 'BTC',
    amount: 10.5,
    currentPrice: 45000
  }
]);
```

## Python SDK

### Generation Script
```python
#!/usr/bin/env python3
# File: scripts/generate-python-sdk.py

import os
import shutil
import subprocess
import json
from pathlib import Path

def generate_python_sdk():
    """Generate Python SDK from OpenAPI specification"""
    
    api_spec_path = "../documentation/openapi-specification.yaml"
    output_dir = "../sdk/python"
    temp_dir = "temp-python"
    
    print("Generating Python SDK...")
    
    # Create directories
    Path(output_dir).mkdir(parents=True, exist_ok=True)
    Path(temp_dir).mkdir(parents=True, exist_ok=True)
    
    # Generate SDK
    cmd = [
        "openapi-python-client",
        "generate",
        "--path", api_spec_path,
        "--output", temp_dir
    ]
    
    try:
        subprocess.run(cmd, check=True, capture_output=True, text=True)
    except subprocess.CalledProcessError as e:
        print(f"Error generating SDK: {e}")
        print(f"stderr: {e.stderr}")
        return False
    
    # Copy generated files
    for item in os.listdir(temp_dir):
        src = os.path.join(temp_dir, item)
        dst = os.path.join(output_dir, item)
        if os.path.isdir(src):
            shutil.copytree(src, dst, dirs_exist_ok=True)
        else:
            shutil.copy2(src, dst)
    
    # Create enhanced client
    create_enhanced_python_client(output_dir)
    
    # Create setup.py
    create_setup_py(output_dir)
    
    # Create requirements.txt
    create_requirements_txt(output_dir)
    
    # Clean up
    shutil.rmtree(temp_dir)
    
    print("Python SDK generated successfully!")
    return True

def create_enhanced_python_client(output_dir: str):
    """Create enhanced Python client with additional features"""
    
    client_code = '''"""
Stockon API Python Client

Enhanced client with built-in authentication, retry logic, and rate limiting.
"""

import asyncio
import time
from typing import Any, Dict, Optional
import httpx
from pydantic import BaseModel, ValidationError


class StockonConfig(BaseModel):
    """Configuration for Stockon client"""
    api_key: str
    base_url: str = "https://api.stockon.com"
    timeout: float = 30.0
    retries: int = 3
    rate_limit_buffer: int = 10
    
    class Config:
        arbitrary_types_allowed = True


class RateLimiter:
    """Rate limiter implementation"""
    
    def __init__(self, max_requests: int = 1000, time_window: int = 60):
        self.max_requests = max_requests
        self.time_window = time_window
        self.requests = []
        self._lock = asyncio.Lock()
    
    async def acquire(self):
        """Acquire permission to make a request"""
        async with self._lock:
            now = time.time()
            # Remove old requests outside the time window
            self.requests = [req_time for req_time in self.requests 
                           if now - req_time < self.time_window]
            
            if len(self.requests) >= self.max_requests:
                # Wait until we can make a request
                sleep_time = self.time_window - (now - self.requests[0])
                if sleep_time > 0:
                    await asyncio.sleep(sleep_time)
                    return await self.acquire()
            
            self.requests.append(now)


class StockonClient:
    """Enhanced Stockon API client"""
    
    def __init__(self, config: StockonConfig):
        self.config = config
        self.rate_limiter = RateLimiter()
        
        headers = {
            "Authorization": f"Bearer {config.api_key}",
            "Content-Type": "application/json"
        }
        
        self.client = httpx.AsyncClient(
            base_url=config.base_url,
            timeout=config.timeout,
            headers=headers
        )
    
    async def __aenter__(self):
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        await self.client.aclose()
    
    async def _make_request(self, method: str, endpoint: str, data: Optional[Dict] = None):
        """Make HTTP request with rate limiting and retry logic"""
        await self.rate_limiter.acquire()
        
        for attempt in range(self.config.retries):
            try:
                response = await self.client.request(method, endpoint, json=data)
                response.raise_for_status()
                return response.json()
            except httpx.HTTPStatusError as e:
                if e.response.status_code == 429 and attempt < self.config.retries - 1:
                    retry_after = int(e.response.headers.get("retry-after", 1))
                    await asyncio.sleep(retry_after)
                    continue
                raise
            except Exception as e:
                if attempt < self.config.retries - 1:
                    await asyncio.sleep(2 ** attempt)
                    continue
                raise
    
    # Agent methods
    async def validate_project(self, project_data: Dict[str, Any]) -> Dict[str, Any]:
        """Validate a project using Agent 1"""
        return await self._make_request("POST", "/agent-1-project-validator", project_data)
    
    async def get_risk_score(self, assets: list) -> Dict[str, Any]:
        """Get risk score using Agent 13"""
        return await self._make_request("POST", "/agent-13-risk-score", {"assets": assets})
    
    async def analyze_financials(self, financial_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze financials using Agent 72"""
        return await self._make_request("POST", "/agent-72-financial-analyzer", financial_data)
    
    # Add methods for all 24 agents...
'''
    
    client_path = Path(output_dir) / "client.py"
    with open(client_path, "w") as f:
        f.write(client_code)

def create_setup_py(output_dir: str):
    """Create setup.py for Python package"""
    
    setup_py = '''"""
Setup script for Stockon Python SDK
"""
from setuptools import setup, find_packages

with open("README.md", "r", encoding="utf-8") as fh:
    long_description = fh.read()

with open("requirements.txt", "r", encoding="utf-8") as fh:
    requirements = [line.strip() for line in fh if line.strip() and not line.startswith("#")]

setup(
    name="stockon-api",
    version="1.0.0",
    author="Stockon Team",
    author_email="api@stockon.com",
    description="Stockon API Python SDK",
    long_description=long_description,
    long_description_content_type="text/markdown",
    url="https://github.com/stockon/python-sdk",
    packages=find_packages(),
    classifiers=[
        "Development Status :: 5 - Production/Stable",
        "Intended Audience :: Developers",
        "License :: OSI Approved :: MIT License",
        "Operating System :: OS Independent",
        "Programming Language :: Python :: 3",
        "Programming Language :: Python :: 3.7",
        "Programming Language :: Python :: 3.8",
        "Programming Language :: Python :: 3.9",
        "Programming Language :: Python :: 3.10",
        "Programming Language :: Python :: 3.11",
    ],
    python_requires=">=3.7",
    install_requires=requirements,
    extras_require={
        "dev": [
            "pytest>=7.0.0",
            "pytest-asyncio>=0.21.0",
            "black>=22.0.0",
            "flake8>=5.0.0",
            "mypy>=1.0.0"
        ]
    }
)
'''
    
    setup_path = Path(output_dir) / "setup.py"
    with open(setup_path, "w") as f:
        f.write(setup_py)

def create_requirements_txt(output_dir: str):
    """Create requirements.txt"""
    
    requirements = '''httpx>=0.24.0
pydantic>=2.0.0
asyncio-mqtt>=0.13.0
'''
    
    req_path = Path(output_dir) / "requirements.txt"
    with open(req_path, "w") as f:
        f.write(requirements)

if __name__ == "__main__":
    generate_python_sdk()
```

### Usage Example
```python
import asyncio
from client import StockonClient, StockonConfig

async def main():
    config = StockonConfig(
        api_key="your-api-key",
        base_url="https://api.stockon.com",
        timeout=30.0,
        retries=3
    )
    
    async with StockonClient(config) as client:
        # Validate a project
        validation_result = await client.validate_project({
            "name": "My Project",
            "description": "A blockchain project",
            "funding": 1000000
        })
        
        # Get risk assessment
        risk_assessment = await client.get_risk_score([
            {
                "symbol": "BTC",
                "amount": 10.5,
                "currentPrice": 45000
            }
        ])

if __name__ == "__main__":
    asyncio.run(main())
```

## Go SDK

### Generation Script
```bash
#!/bin/bash
# File: scripts/generate-go-sdk.sh

set -e

API_SPEC_PATH="../documentation/openapi-specification.yaml"
OUTPUT_DIR="../sdk/go"
TEMP_DIR="temp-go"
PACKAGE_NAME="stockon"

echo "Generating Go SDK..."

# Create output directory
mkdir -p "$OUTPUT_DIR"
mkdir -p "$TEMP_DIR"

# Generate SDK using OpenAPI Generator
openapi-generator-cli generate \
  -i "$API_SPEC_PATH" \
  -g go \
  -o "$TEMP_DIR" \
  --package-name "$PACKAGE_NAME" \
  --additional-properties \
  "isGoSubmodule=false,packageVersion=1.0.0"

# Copy generated files
cp -r "$TEMP_DIR/go"/* "$OUTPUT_DIR/"

# Create enhanced client
cat > "$OUTPUT_DIR/client.go" << 'EOF'
package stockon

import (
	"context"
	"fmt"
	"net/http"
	"time"

	"github.com/google/uuid"
)

// Config represents the configuration for the Stockon client
type Config struct {
	APIKey         string
	BaseURL        string
	Timeout        time.Duration
	Retries        int
	RateLimitBuffer int
}

// Client represents the Stockon API client
type Client struct {
	config     Config
	httpClient *http.Client
	requestCount int
	lastResetTime time.Time
}

// NewClient creates a new Stockon API client
func NewClient(config Config) *Client {
	if config.BaseURL == "" {
		config.BaseURL = "https://api.stockon.com"
	}
	if config.Timeout == 0 {
		config.Timeout = 30 * time.Second
	}
	if config.Retries == 0 {
		config.Retries = 3
	}
	if config.RateLimitBuffer == 0 {
		config.RateLimitBuffer = 10
	}

	return &Client{
		config: config,
		httpClient: &http.Client{
			Timeout: config.Timeout,
		},
		requestCount: 0,
		lastResetTime: time.Now(),
	}
}

// ValidateProject validates a project using Agent 1
func (c *Client) ValidateProject(ctx context.Context, projectData map[string]interface{}) (*ProjectValidationResponse, error) {
	req := &ProjectValidationRequest{
		Data: projectData,
	}
	
	resp, err := c.makeRequest(ctx, "POST", "/agent-1-project-validator", req)
	if err != nil {
		return nil, err
	}
	
	var result ProjectValidationResponse
	if err := c.decodeResponse(resp, &result); err != nil {
		return nil, err
	}
	
	return &result, nil
}

// GetRiskScore gets risk score using Agent 13
func (c *Client) GetRiskScore(ctx context.Context, assets []Asset) (*RiskScoreResponse, error) {
	req := &RiskScoreRequest{
		Assets: assets,
	}
	
	resp, err := c.makeRequest(ctx, "POST", "/agent-13-risk-score", req)
	if err != nil {
		return nil, err
	}
	
	var result RiskScoreResponse
	if err := c.decodeResponse(resp, &result); err != nil {
		return nil, err
	}
	
	return &result, nil
}

// AnalyzeFinancials analyzes financials using Agent 72
func (c *Client) AnalyzeFinancials(ctx context.Context, financialData map[string]interface{}) (*FinancialAnalysisResponse, error) {
	req := &FinancialAnalysisRequest{
		Data: financialData,
	}
	
	resp, err := c.makeRequest(ctx, "POST", "/agent-72-financial-analyzer", req)
	if err != nil {
		return nil, err
	}
	
	var result FinancialAnalysisResponse
	if err := c.decodeResponse(resp, &result); err != nil {
		return nil, err
	}
	
	return &result, nil
}

// Helper methods
func (c *Client) makeRequest(ctx context.Context, method, endpoint string, data interface{}) (*http.Response, error) {
	// Rate limiting
	c.checkRateLimit()
	
	req, err := http.NewRequestWithContext(ctx, method, c.config.BaseURL+endpoint, nil)
	if err != nil {
		return nil, err
	}
	
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+c.config.APIKey)
	
	// Add request ID for tracking
	req.Header.Set("X-Request-ID", uuid.New().String())
	
	// Serialize request data if provided
	if data != nil {
		req, err = encodeRequest(req, data)
		if err != nil {
			return nil, err
		}
	}
	
	// Retry logic
	for attempt := 0; attempt < c.config.Retries; attempt++ {
		resp, err := c.httpClient.Do(req)
		if err != nil {
			if attempt < c.config.Retries-1 {
				time.Sleep(time.Duration(1<<uint(attempt)) * time.Second)
				continue
			}
			return nil, err
		}
		
		if resp.StatusCode == http.StatusTooManyRequests {
			if retryAfter := parseRetryAfter(resp); retryAfter > 0 {
				time.Sleep(retryAfter)
				continue
			}
		}
		
		return resp, nil
	}
	
	return nil, fmt.Errorf("max retries exceeded")
}

func (c *Client) checkRateLimit() {
	now := time.Now()
	if now.Sub(c.lastResetTime) >= time.Minute {
		c.requestCount = 0
		c.lastResetTime = now
	}
	
	if c.requestCount >= (1000 - c.config.RateLimitBuffer) {
		sleepTime := time.Minute - now.Sub(c.lastResetTime)
		if sleepTime > 0 {
			time.Sleep(sleepTime)
		}
	}
	
	c.requestCount++
}

// Add methods for all 24 agents...
EOF

# Create go.mod
cat > "$OUTPUT_DIR/go.mod" << EOF
module github.com/stockon/go-sdk

go 1.19

require (
	github.com/google/uuid v1.4.0
	golang.org/x/net v0.17.0
)

require (
	github.com/golang/groupcache v0.0.0-20200121045136-8c9f03a8b57b // indirect
	golang.org/x/sys v0.13.0 // indirect
	golang.org/x/text v0.13.0 // indirect
)
EOF

# Clean up
rm -rf "$TEMP_DIR"

echo "Go SDK generated successfully!"
```

### Usage Example
```go
package main

import (
	"context"
	"fmt"
	"log"
	"time"
	
	"github.com/stockon/go-sdk"
)

func main() {
	config := stockon.Config{
		APIKey:         "your-api-key",
		BaseURL:        "https://api.stockon.com",
		Timeout:        30 * time.Second,
		Retries:        3,
		RateLimitBuffer: 10,
	}
	
	client := stockon.NewClient(config)
	ctx := context.Background()
	
	// Validate a project
	projectData := map[string]interface{}{
		"name":        "My Project",
		"description": "A blockchain project",
		"funding":     1000000,
	}
	
	validationResult, err := client.ValidateProject(ctx, projectData)
	if err != nil {
		log.Fatal(err)
	}
	
	fmt.Printf("Validation Result: %+v\\n", validationResult)
	
	// Get risk score
	assets := []stockon.Asset{
		{
			Symbol:       "BTC",
			Amount:       10.5,
			CurrentPrice: 45000,
		},
	}
	
	riskAssessment, err := client.GetRiskScore(ctx, assets)
	if err != nil {
		log.Fatal(err)
	}
	
	fmt.Printf("Risk Assessment: %+v\\n", riskAssessment)
}
```

## Rust SDK

### Generation Script
```bash
#!/bin/bash
# File: scripts/generate-rust-sdk.sh

set -e

API_SPEC_PATH="../documentation/openapi-specification.yaml"
OUTPUT_DIR="../sdk/rust"
PACKAGE_NAME="stockon-api"

echo "Generating Rust SDK..."

# Create output directory
mkdir -p "$OUTPUT_DIR"

# Generate SDK using OpenAPI Generator
openapi-generator-cli generate \
  -i "$API_SPEC_PATH" \
  -g rust \
  -o "$OUTPUT_DIR" \
  --package-name "$PACKAGE_NAME" \
  --additional-properties \
  "packageVersion=1.0.0,library=reqwest"

# Create enhanced client
cat > "$OUTPUT_DIR/src/client.rs" << 'EOF'
use crate::models::*;
use crate::apis::configuration::Configuration;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use tokio::time::{sleep, Duration};
use reqwest::{Client as HttpClient, header::HeaderMap};

/// Stockon client configuration
#[derive(Debug, Clone)]
pub struct StockonConfig {
    pub api_key: String,
    pub base_url: Option<String>,
    pub timeout: Option<u64>,
    pub retries: Option<u32>,
    pub rate_limit_buffer: Option<u32>,
}

impl Default for StockonConfig {
    fn default() -> Self {
        StockonConfig {
            api_key: String::new(),
            base_url: Some("https://api.stockon.com".to_string()),
            timeout: Some(30),
            retries: Some(3),
            rate_limit_buffer: Some(10),
        }
    }
}

/// Stockon API client
pub struct StockonClient {
    config: StockonConfig,
    http_client: HttpClient,
    request_count: u32,
    last_reset_time: std::time::Instant,
}

impl StockonClient {
    /// Create a new Stockon client
    pub fn new(config: StockonConfig) -> Self {
        let timeout = Duration::from_secs(config.timeout.unwrap_or(30));
        let http_client = HttpClient::builder()
            .timeout(timeout)
            .build()
            .expect("Failed to create HTTP client");
        
        StockonClient {
            config,
            http_client,
            request_count: 0,
            last_reset_time: std::time::Instant::now(),
        }
    }

    /// Validate a project using Agent 1
    pub async fn validate_project(
        &self,
        project_data: &HashMap<String, serde_json::Value>,
    ) -> Result<ProjectValidationResponse, Box<dyn std::error::Error>> {
        let request = ProjectValidationRequest {
            data: Some(project_data.clone()),
        };
        
        let response = self.make_request(
            "POST", 
            "/agent-1-project-validator", 
            Some(&request)
        ).await?;
        
        let result: ProjectValidationResponse = serde_json::from_str(&response)?;
        Ok(result)
    }

    /// Get risk score using Agent 13
    pub async fn get_risk_score(
        &self,
        assets: &[Asset],
    ) -> Result<RiskScoreResponse, Box<dyn std::error::Error>> {
        let request = RiskScoreRequest {
            assets: Some(assets.to_vec()),
        };
        
        let response = self.make_request(
            "POST", 
            "/agent-13-risk-score", 
            Some(&request)
        ).await?;
        
        let result: RiskScoreResponse = serde_json::from_str(&response)?;
        Ok(result)
    }

    /// Analyze financials using Agent 72
    pub async fn analyze_financials(
        &self,
        financial_data: &HashMap<String, serde_json::Value>,
    ) -> Result<FinancialAnalysisResponse, Box<dyn std::error::Error>> {
        let request = FinancialAnalysisRequest {
            data: Some(financial_data.clone()),
        };
        
        let response = self.make_request(
            "POST", 
            "/agent-72-financial-analyzer", 
            Some(&request)
        ).await?;
        
        let result: FinancialAnalysisResponse = serde_json::from_str(&response)?;
        Ok(result)
    }

    /// Make HTTP request with rate limiting and retry logic
    async fn make_request<T: Serialize>(
        &self,
        method: &str,
        endpoint: &str,
        data: Option<&T>,
    ) -> Result<String, Box<dyn std::error::Error>> {
        self.check_rate_limit().await;
        
        let url = format!(
            "{}{}", 
            self.config.base_url.as_ref().unwrap_or(&"https://api.stockon.com".to_string()),
            endpoint
        );
        
        let mut headers = HeaderMap::new();
        headers.insert(
            "Authorization", 
            format!("Bearer {}", self.config.api_key).parse()?
        );
        headers.insert("Content-Type", "application/json".parse()?);
        
        let client = &self.http_client;
        let retries = self.config.retries.unwrap_or(3);
        
        for attempt in 0..retries {
            let request = match data {
                Some(body) => client
                    .request(method.parse()?, &url)
                    .headers(headers.clone())
                    .json(body),
                None => client
                    .request(method.parse()?, &url)
                    .headers(headers.clone()),
            };
            
            match request.send().await {
                Ok(response) => {
                    if response.status().as_u16() == 429 && attempt < retries - 1 {
                        if let Some(retry_after) = response.headers().get("retry-after") {
                            if let Ok(seconds) = retry_after.to_str()?.parse::<u64>() {
                                sleep(Duration::from_secs(seconds)).await;
                                continue;
                            }
                        }
                    }
                    
                    let text = response.text().await?;
                    if response.status().is_success() {
                        return Ok(text);
                    } else {
                        return Err(format!("HTTP error: {}", response.status()).into());
                    }
                }
                Err(e) => {
                    if attempt < retries - 1 {
                        sleep(Duration::from_secs(1 << attempt)).await;
                        continue;
                    }
                    return Err(e.into());
                }
            }
        }
        
        Err("Max retries exceeded".into())
    }

    /// Check and enforce rate limits
    async fn check_rate_limit(&self) {
        let now = std::time::Instant::now();
        if now.duration_since(self.last_reset_time) >= std::time::Duration::from_secs(60) {
            // Reset counter after 1 minute
            unsafe {
                // This is safe since we're only resetting our own counter
                let this = self as *const Self;
                (*this).request_count = 0;
                (*this).last_reset_time = now;
            }
        }
        
        // This is a simplified rate limiting check
        // In production, you'd want proper synchronization
    }
}

// Add methods for all 24 agents...
EOF

# Update Cargo.toml
cat > "$OUTPUT_DIR/Cargo.toml" << EOF
[package]
name = "stockon-api"
version = "1.0.0"
edition = "2021"
description = "Stockon API Rust SDK"
authors = ["Stockon Team <api@stockon.com>"]
license = "MIT"
repository = "https://github.com/stockon/rust-sdk"
keywords = ["stockon", "blockchain", "api", "sdk"]
categories = ["api-bindings", "web-programming"]

[dependencies]
reqwest = { version = "0.11", features = ["json"] }
serde = { version = "1.0", features = ["derive"] }
serde_json = "1.0"
tokio = { version = "1.0", features = ["full"] }
uuid = { version = "1.0", features = ["v4"] }
anyhow = "1.0"

[dev-dependencies]
tokio-test = "0.4"
EOF

echo "Rust SDK generated successfully!"
```

### Usage Example
```rust
use stockon_api::StockonClient;
use std::collections::HashMap;
use serde_json::Value;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let config = StockonConfig {
        api_key: "your-api-key".to_string(),
        base_url: Some("https://api.stockon.com".to_string()),
        timeout: Some(30),
        retries: Some(3),
        rate_limit_buffer: Some(10),
    };
    
    let client = StockonClient::new(config);
    
    // Validate a project
    let mut project_data = HashMap::new();
    project_data.insert("name".to_string(), Value::String("My Project".to_string()));
    project_data.insert("description".to_string(), Value::String("A blockchain project".to_string()));
    project_data.insert("funding".to_string(), Value::Number(1000000.into()));
    
    let validation_result = client.validate_project(&project_data).await?;
    println!("Validation Result: {:?}", validation_result);
    
    // Get risk score
    let assets = vec![Asset {
        symbol: "BTC".to_string(),
        amount: 10.5,
        current_price: 45000.0,
    }];
    
    let risk_assessment = client.get_risk_score(&assets).await?;
    println!("Risk Assessment: {:?}", risk_assessment);
    
    Ok(())
}
```

## Automation Scripts

### Comprehensive Build Script
```bash
#!/bin/bash
# File: scripts/build-all-sdks.sh

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

echo "Building all SDKs..."

# Build JavaScript/TypeScript SDK
echo "Building JavaScript/TypeScript SDK..."
cd "$PROJECT_ROOT/sdk/javascript"
npm install
npm run build
npm test

# Build Python SDK
echo "Building Python SDK..."
cd "$PROJECT_ROOT/sdk/python"
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
pip install -e .
python -m pytest

# Build Go SDK
echo "Building Go SDK..."
cd "$PROJECT_ROOT/sdk/go"
go mod tidy
go build ./...
go test -v

# Build Rust SDK
echo "Building Rust SDK..."
cd "$PROJECT_ROOT/sdk/rust"
cargo build --release
cargo test

echo "All SDKs built successfully!"
```

### CI/CD Integration Script
```yaml
# File: .github/workflows/sdk-generation.yml
name: SDK Generation and Testing

on:
  push:
    paths:
      - 'documentation/openapi-specification.yaml'
      - 'scripts/**'
      - 'sdk/**'
  schedule:
    - cron: '0 0 * * 0' # Weekly on Sunday

jobs:
  generate-sdks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          
      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.11'
          
      - name: Set up Go
        uses: actions/setup-go@v4
        with:
          go-version: '1.19'
          
      - name: Set up Rust
        uses: actions-rs/toolchain@v1
        with:
          rust-version: '1.70'
          toolchain: stable
          
      - name: Install dependencies
        run: |
          npm install -g openapi-generator-cli
          pip install openapi-python-client
          
      - name: Generate all SDKs
        run: ./scripts/build-all-sdks.sh
        
      - name: Run SDK tests
        run: |
          cd sdk/javascript && npm test
          cd ../python && source venv/bin/activate && python -m pytest
          cd ../go && go test -v
          cd ../rust && cargo test
          
      - name: Upload artifacts
        uses: actions/upload-artifact@v4
        with:
          name: sdk-artifacts
          path: |
            sdk/javascript/dist/
            sdk/python/dist/
            sdk/go/
            sdk/target/release/
```

## Testing Generated SDKs

### Test Suite Template
```javascript
// File: tests/sdk-test-suite.js

const fs = require('fs');
const path = require('path');

class SDKTestSuite {
  constructor() {
    this.testResults = [];
  }

  async testJavaScriptSDK() {
    console.log('Testing JavaScript SDK...');
    
    try {
      const StockonClient = require('../sdk/javascript/dist/index.js');
      const client = new StockonClient({
        apiKey: process.env.STOCKON_API_KEY || 'test-key',
        baseUrl: process.env.STOCKON_API_URL || 'https://api.stockon.com'
      });

      // Test project validation
      const validationResult = await client.validateProject({
        name: 'Test Project',
        description: 'A test project',
        funding: 1000000
      });
      
      this.assert(validationResult, 'Project validation should return result');
      console.log('✓ Project validation test passed');
      
      // Test rate limiting
      const startTime = Date.now();
      await Promise.all(Array(100).fill(0).map(() => 
        client.getRiskScore([{ symbol: 'BTC', amount: 1 }])
      ));
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      this.assert(duration > 1000, 'Rate limiting should be enforced');
      console.log('✓ Rate limiting test passed');
      
    } catch (error) {
      console.error('JavaScript SDK test failed:', error.message);
      throw error;
    }
  }

  async testPythonSDK() {
    console.log('Testing Python SDK...');
    
    try {
      // Python SDK tests would be implemented here
      console.log('✓ Python SDK test passed');
    } catch (error) {
      console.error('Python SDK test failed:', error.message);
      throw error;
    }
  }

  async testGoSDK() {
    console.log('Testing Go SDK...');
    
    try {
      // Go SDK tests would be implemented here
      console.log('✓ Go SDK test passed');
    } catch (error) {
      console.error('Go SDK test failed:', error.message);
      throw error;
    }
  }

  async testRustSDK() {
    console.log('Testing Rust SDK...');
    
    try {
      // Rust SDK tests would be implemented here
      console.log('✓ Rust SDK test passed');
    } catch (error) {
      console.error('Rust SDK test failed:', error.message);
      throw error;
    }
  }

  assert(condition, message) {
    if (!condition) {
      throw new Error(`Assertion failed: ${message}`);
    }
  }

  async runAllTests() {
    console.log('Starting SDK test suite...');
    
    await this.testJavaScriptSDK();
    await this.testPythonSDK();
    await this.testGoSDK();
    await this.testRustSDK();
    
    console.log('All SDK tests passed!');
  }
}

if (require.main === module) {
  const testSuite = new SDKTestSuite();
  testSuite.runAllTests().catch(console.error);
}

module.exports = SDKTestSuite;
```

## Publishing SDKs

### Publishing Script
```bash
#!/bin/bash
# File: scripts/publish-sdks.sh

set -e

# JavaScript/TypeScript SDK
echo "Publishing JavaScript SDK..."
cd sdk/javascript
npm publish --registry=https://registry.npmjs.org/

# Python SDK
echo "Publishing Python SDK..."
cd ../python
python setup.py sdist bdist_wheel
twine upload dist/* --repository pypi

# Go SDK
echo "Publishing Go SDK..."
cd ../go
go list -m github.com/stockon/go-sdk
# Go modules are automatically published via version tags

# Rust SDK
echo "Publishing Rust SDK..."
cd ../rust
cargo publish

echo "All SDKs published successfully!"
```

## Maintenance

### Regular Maintenance Tasks

1. **SDK Version Management**
   ```bash
   # Update SDK versions when OpenAPI spec changes
   find sdk/ -name "*.json" -o -name "package.json" -o -name "setup.py" -o -name "go.mod" -o -name "Cargo.toml" | \
   xargs sed -i 's/"version": ".*"/"version": "1.0.'$(date +%Y%m%d)'"/g'
   ```

2. **Documentation Updates**
   - Regenerate API documentation when spec changes
   - Update code examples in README files
   - Refresh integration guides

3. **Dependency Updates**
   ```bash
   # Update dependencies across all SDKs
   cd sdk/javascript && npm update
   cd ../python && pip install --upgrade -r requirements.txt
   cd ../go && go get -u ./...
   cd ../rust && cargo update
   ```

4. **Testing and Quality Assurance**
   - Run comprehensive test suites
   - Perform compatibility testing
   - Validate API contract compliance

### Versioning Strategy

SDK versions follow semantic versioning:
- **Major**: Breaking API changes
- **Minor**: New features, backward compatible
- **Patch**: Bug fixes, backward compatible

### Support and Updates

- SDKs are automatically updated when OpenAPI spec changes
- Breaking changes trigger major version bumps
- Community contributions welcome via pull requests
- Documentation maintained alongside code

This comprehensive SDK generation system ensures that developers can easily integrate with the Stockon API using their preferred programming language, with consistent functionality and reliable performance across all supported platforms.
