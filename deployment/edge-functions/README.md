# Edge Functions Deployment Package

A comprehensive deployment package for edge functions supporting AWS Lambda, Google Cloud Functions, and Azure Functions.

## 📦 Package Contents

```
deployment/edge-functions/
├── functions/                          # Original edge functions
│   ├── agent-1-project-validator/
│   ├── agent-2-smart-contract/
│   ├── agent-5-notification-system/
│   └── ... (23 total functions)
├── functions/aws-lambda/               # AWS Lambda converted functions
├── functions/gcp-cloud-functions/      # GCP Cloud Functions converted
├── functions/azure-functions/          # Azure Functions converted
├── configs/                            # Platform-specific configurations
│   ├── aws-lambda.env
│   ├── gcp-cloud-functions.env
│   └── azure-functions.env
├── templates/                          # Environment templates
│   └── .env.template
├── scripts/                            # Deployment and utility scripts
│   ├── deploy-functions.sh
│   ├── install-dependencies-aws.sh
│   ├── install-dependencies-gcp.sh
│   ├── install-dependencies-azure.sh
│   ├── test-api.sh
│   ├── benchmark.sh
│   └── health-check.sh
├── tests/                              # Test results and responses
├── benchmarks/                         # Performance benchmark results
├── logs/                               # Deployment and monitoring logs
└── README.md                           # This file
```

## 🚀 Quick Start

### 1. Prepare Environment

```bash
# Copy and configure environment variables
cp templates/.env.template .env
# Edit .env with your actual values

# Make scripts executable
chmod +x scripts/*.sh
```

### 2. Install Dependencies

```bash
# For AWS Lambda
./scripts/install-dependencies-aws.sh

# For GCP Cloud Functions
./scripts/install-dependencies-gcp.sh

# For Azure Functions
./scripts/install-dependencies-azure.sh
```

### 3. Deploy Functions

```bash
# Deploy to all platforms
./deploy-functions.sh all --deploy

# Deploy to specific platform
./deploy-functions.sh aws --deploy
./deploy-functions.sh gcp --deploy
./deploy-functions.sh azure --deploy

# Just prepare deployment packages (no actual deploy)
./deploy-functions.sh all
```

## 📋 Prerequisites

### Required Software
- **Node.js 18+** - Runtime for functions
- **npm** - Package manager
- **bash** - Shell scripting

### Platform-Specific CLI Tools

#### AWS Lambda
```bash
# Install AWS CLI
# Download from: https://aws.amazon.com/cli/

# Configure credentials
aws configure
```

#### GCP Cloud Functions
```bash
# Install gcloud CLI
# Download from: https://cloud.google.com/sdk/docs/install

# Authenticate
gcloud auth login
gcloud config set project YOUR_PROJECT_ID
```

#### Azure Functions
```bash
# Install Azure CLI
# Download from: https://docs.microsoft.com/en-us/cli/azure/install-azure-cli

# Install Azure Functions Core Tools
npm install -g azure-functions-core-tools@4

# Login
az login
```

## 🔧 Configuration

### Environment Variables

Copy `templates/.env.template` to `.env` and configure:

#### Required Variables
```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

#### Optional AI/LLM APIs
```bash
OPENAI_API_KEY=your-openai-api-key
ANTHROPIC_API_KEY=your-anthropic-api-key
```

#### Platform-Specific Configuration
- **AWS**: `configs/aws-lambda.env`
- **GCP**: `configs/gcp-cloud-functions.env`
- **Azure**: `configs/azure-functions.env`

### Function Configuration

Each platform has specific configuration files:

#### AWS Lambda
- Memory: 512MB (configurable)
- Timeout: 30 seconds (configurable)
- Runtime: Node.js 18.x
- Region: us-east-1 (configurable)

#### GCP Cloud Functions
- Memory: 512MB (configurable)
- Timeout: 60 seconds (configurable)
- Runtime: Node.js 18
- Region: us-central1 (configurable)

#### Azure Functions
- Runtime: Node.js 18
- Plan: Dynamic (configurable)
- OS: Linux
- Region: eastus (configurable)

## 🧪 Testing

### API Testing

Test all functions with sample data:

```bash
# Test with default local URL
./scripts/test-api.sh

# Test with custom URL
BASE_URL=https://api.example.com ./scripts/test-api.sh

# Export Supabase service role key for authentication
export SUPABASE_SERVICE_ROLE_KEY=your-key
./scripts/test-api.sh
```

### Health Monitoring

```bash
# Single health check
./scripts/health-check.sh check

# Continuous monitoring (every 30 seconds)
./scripts/health-check.sh monitor

# Performance monitoring
./scripts/health-check.sh performance

# Custom check interval
./scripts/health-check.sh monitor --interval 60
```

## 📊 Performance Benchmarking

Benchmark function performance under load:

```bash
# Default benchmark (10 concurrent users, 10 requests each)
./scripts/benchmark.sh

# Custom parameters
CONCURRENT_USERS=20 ./scripts/benchmark.sh --duration 120

# Custom URL
BASE_URL=https://api.example.com ./scripts/benchmark.sh --users 50 --requests 20
```

### Benchmark Results

Results are saved to:
- `benchmarks/summary-report.json` - Overall summary
- `benchmarks/function-name-benchmark.json` - Individual function results
- `logs/benchmark-TIMESTAMP.log` - Detailed log

### Performance Metrics

- **Response Time**: Min, Max, Average, P95, P99
- **Throughput**: Requests per second (RPS)
- **Success Rate**: Percentage of successful requests
- **Performance Grade**: A-F rating based on RPS and response time

## 🔍 Monitoring & Logging

### Logs

- **Deployment logs**: `logs/deploy-TIMESTAMP.log`
- **Test logs**: `logs/test-TIMESTAMP.log`
- **Benchmark logs**: `logs/benchmark-TIMESTAMP.log`
- **Health check logs**: `health-check-report-TIMESTAMP.txt`

### Test Results

- **API test responses**: `tests/function-name-response.json`
- **Error responses**: `tests/function-name-error.json`

### Continuous Monitoring

Set up continuous monitoring with:

```bash
# Monitor all functions
./scripts/health-check.sh monitor --interval 60

# Monitor with custom timeout
./scripts/health-check.sh monitor --timeout 15

# Performance monitoring
./scripts/health-check.sh performance
```

## 🔒 Security Considerations

### CORS Configuration

All functions include CORS headers:
```javascript
const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
    'Access-Control-Max-Age': '86400',
    'Access-Control-Allow-Credentials': 'false'
};
```

### Authentication

Functions support Supabase authentication:
- Include `Authorization: Bearer <token>` header
- Service role key for admin operations

### Environment Variables

- Store sensitive data in environment variables
- Use platform-specific secret management:
  - **AWS**: AWS Secrets Manager
  - **GCP**: Secret Manager
  - **Azure**: Azure Key Vault

## 📝 Function Reference

### Agent Functions

1. **Agent 1 - Project Validator** (`agent-1-project-validator`)
   - Validates project ideas
   - Returns validation score and recommendations

2. **Agent 2 - Smart Contract** (`agent-2-smart-contract`)
   - Generates smart contract code
   - Supports ERC20, ERC721, custom contracts

3. **Agent 5 - Notification System** (`agent-5-notification-system`)
   - Handles notifications (email, in-app, SMS)
   - Batch processing support

4. **Agent 6 - KYC/AML** (`agent-6-kyc-aml`)
   - Identity verification
   - AML compliance checks

5. **Agent 7 - Analytics** (`agent-7-analytics`)
   - Event tracking and analytics
   - Data aggregation

6. **Agent 8 - Legal Compliance** (`agent-8-legal-compliance`)
   - Legal document analysis
   - Compliance checking

7. **Agent 9 - Token Economics** (`agent-9-token-economics`)
   - Token analysis and pricing
   - Economic modeling

8. **Agent 10 - Project Onboarding** (`agent-10-project-onboarding`)
   - User onboarding workflows
   - Step-by-step guidance

9. **Agent 11 - Community Manager** (`agent-11-community-manager`)
   - Community management
   - Content moderation

10. **Agent 12 - Smart Contract Deployer** (`agent-12-smart-contract-deployer`)
    - Deploys contracts to blockchain
    - Multi-network support

11. **Agent 13 - Risk Score** (`agent-13-risk-score`)
    - Risk assessment and scoring
    - Investment risk analysis

12. **Agent 14 - Marketplace** (`agent-14-marketplace`)
    - Marketplace management
    - Product listings

13. **Agent 15 - Marketing Growth** (`agent-15-marketing-growth`)
    - Marketing strategy
    - Growth optimization

14. **Agent 16 - Investment Advisor** (`agent-16-investment-advisor`)
    - Investment recommendations
    - Portfolio analysis

15. **Agent 17 - Oracle** (`agent-17-oracle`)
    - Data oracle service
    - External data fetching

16. **Agent 18 - Security Monitoring** (`agent-18-security-monitoring`)
    - Security alerts
    - Threat detection

17. **Agent 19 - Education** (`agent-19-education`)
    - Educational content
    - Learning paths

18. **Agent 20 - AI Assistant** (`agent-20-ai-assistant`)
    - AI-powered assistance
    - Natural language processing

19. **Agent 72 - Financial Analyzer** (`agent-72-financial-analyzer`)
    - Financial analysis
    - Report generation

20. **Create Admin User** (`create-admin-user`)
    - Creates admin users
    - User management

21. **Notification System** (`notification-system`)
    - General notification system
    - Multi-channel support

## 🔄 Deployment Workflows

### Development Workflow

```bash
# 1. Setup environment
cp templates/.env.template .env
# Edit .env with dev values

# 2. Install dependencies
./scripts/install-dependencies-aws.sh

# 3. Test functions locally
./scripts/test-api.sh

# 4. Deploy to dev environment
./deploy-functions.sh aws

# 5. Monitor
./scripts/health-check.sh monitor
```

### Production Deployment

```bash
# 1. Setup production environment
cp templates/.env.template .env.production
# Edit with production values

# 2. Install production dependencies
./scripts/install-dependencies-aws.sh

# 3. Run comprehensive tests
./scripts/test-api.sh
./scripts/benchmark.sh

# 4. Deploy to production
./deploy-functions.sh all --deploy

# 5. Monitor and verify
./scripts/health-check.sh check
```

### Multi-Platform Deployment

```bash
# Deploy to all platforms
./deploy-functions.sh all --deploy

# Or deploy platform-specific
./deploy-functions.sh aws --deploy      # AWS Lambda
./deploy-functions.sh gcp --deploy      # GCP Cloud Functions
./deploy-functions.sh azure --deploy    # Azure Functions
```

## 🐛 Troubleshooting

### Common Issues

#### Function Not Found (404)
- Check if function is deployed
- Verify BASE_URL is correct
- Check function naming convention

#### Authentication Errors (401/403)
- Verify SUPABASE_SERVICE_ROLE_KEY is set
- Check authorization header format
- Ensure API key has correct permissions

#### Timeout Errors
- Increase timeout in platform config
- Check external API dependencies
- Optimize function logic

#### CORS Errors
- Verify CORS headers are set
- Check preflight OPTIONS requests
- Ensure correct origin is allowed

### Debug Mode

Enable debug logging:

```bash
# Set debug environment variable
export DEBUG_MODE=true

# Run tests with verbose output
./scripts/test-api.sh

# Check logs
tail -f logs/*.log
```

### Performance Issues

If functions are slow:

1. Check benchmark results:
   ```bash
   ./scripts/benchmark.sh
   ```

2. Analyze response times in:
   ```bash
   cat benchmarks/*-benchmark.json | jq '.results.response_time_ms'
   ```

3. Optimize:
   - Reduce external API calls
   - Implement caching (Redis)
   - Optimize database queries
   - Consider increasing memory allocation

## 📞 Support

### Getting Help

1. Check logs in `logs/` directory
2. Run health checks: `./scripts/health-check.sh check`
3. Review test results in `tests/` directory
4. Check benchmark results in `benchmarks/` directory

### Reporting Issues

When reporting issues, include:
- Platform (AWS/GCP/Azure)
- Function name
- Error message/logs
- Steps to reproduce
- Environment configuration (sanitized)

## 📄 License

This deployment package is provided as-is for use with Supabase edge functions.

## 🔄 Version History

- **v1.0.0** - Initial release
  - Support for AWS Lambda, GCP Cloud Functions, Azure Functions
  - Comprehensive testing and monitoring tools
  - Performance benchmarking suite
  - Production-ready configuration templates

---

For more information, refer to the individual script files which include detailed comments and examples.
