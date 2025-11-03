# Edge Functions Deployment Package - Quick Reference Card

## 🚀 Quick Start Commands

```bash
# Setup
cd /workspace/deployment/edge-functions
cp templates/.env.template .env
# Edit .env with your values

# Install dependencies
bash scripts/install-dependencies-aws.sh
bash scripts/install-dependencies-gcp.sh  
bash scripts/install-dependencies-azure.sh

# Test functions
bash scripts/test-api.sh

# Deploy
bash deploy-functions.sh all --deploy

# Monitor
bash scripts/health-check.sh check
```

## 📋 Common Tasks

| Task | Command |
|------|---------|
| **Test all functions** | `bash scripts/test-api.sh` |
| **Benchmark performance** | `bash scripts/benchmark.sh` |
| **Check health** | `bash scripts/health-check.sh check` |
| **Continuous monitoring** | `bash scripts/health-check.sh monitor` |
| **Deploy to AWS** | `bash deploy-functions.sh aws --deploy` |
| **Deploy to GCP** | `bash deploy-functions.sh gcp --deploy` |
| **Deploy to Azure** | `bash deploy-functions.sh azure --deploy` |
| **Check deployment status** | `bash scripts/deployment-status.sh` |
| **Validate functions** | `bash scripts/validate-functions.sh` |
| **Rollback function** | `bash scripts/rollback.sh rollback aws VERSION` |

## ⚙️ Environment Variables

```bash
# Required
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Optional (AI/LLM APIs)
OPENAI_API_KEY=your-openai-api-key
ANTHROPIC_API_KEY=your-anthropic-api-key

# Platform-specific
AWS_REGION=us-east-1
GCP_PROJECT_ID=your-gcp-project-id
AZURE_RESOURCE_GROUP=your-rg
AZURE_FUNCTION_APP=your-function-app
```

## 🔍 Testing & Monitoring

### API Testing
```bash
# Basic test
bash scripts/test-api.sh

# With custom URL
BASE_URL=https://api.example.com bash scripts/test-api.sh

# With authentication
export SUPABASE_SERVICE_ROLE_KEY=your-key
bash scripts/test-api.sh
```

### Performance Benchmarking
```bash
# Default (10 users, 10 requests each)
bash scripts/benchmark.sh

# Custom load (20 users, 50 requests each, 120s duration)
CONCURRENT_USERS=20 REQUESTS_PER_USER=50 bash scripts/benchmark.sh --duration 120

# Custom URL
BASE_URL=https://api.example.com bash scripts/benchmark.sh --users 50
```

### Health Monitoring
```bash
# Single check
bash scripts/health-check.sh check

# Continuous monitoring (60s interval)
bash scripts/health-check.sh monitor --interval 60

# Performance monitoring
bash scripts/health-check.sh performance

# Check specific function
bash scripts/health-check.sh check --timeout 15
```

## 📊 Performance Benchmarks

The benchmark tool measures:
- **Response Time**: Min, Max, Average, P95, P99 (milliseconds)
- **Throughput**: Requests per second (RPS)
- **Success Rate**: % of successful requests
- **Performance Grade**: A-F (A = >50 RPS & <500ms avg, B = >30 RPS & <1000ms avg, etc.)

Results saved to:
- `benchmarks/summary-report.json` - Overall summary
- `benchmarks/function-name-benchmark.json` - Individual results

## 📁 Output Files

### Test Results
- `tests/function-name-response.json` - Successful responses
- `tests/function-name-error.json` - Error responses

### Benchmarks
- `benchmarks/summary-report.json` - Overall benchmark summary
- `benchmarks/*-benchmark.json` - Individual function results

### Logs
- `logs/deploy-TIMESTAMP.log` - Deployment logs
- `logs/test-TIMESTAMP.log` - Test execution logs
- `logs/benchmark-TIMESTAMP.log` - Benchmark logs
- `health-check-report-TIMESTAMP.txt` - Health check reports

## 🔐 Security Checklist

- ✅ CORS headers configured
- ✅ Environment variables for secrets
- ✅ Authentication token validation
- ✅ Input validation
- ✅ Error handling with try-catch
- ✅ No hardcoded credentials
- ✅ HTTPS enforcement
- ✅ Rate limiting ready

## 🐛 Troubleshooting

### Function Not Found (404)
```bash
# Check if function is deployed
bash scripts/deployment-status.sh

# Test connectivity
BASE_URL=https://api.example.com bash scripts/health-check.sh check
```

### Authentication Errors (401/403)
```bash
# Verify environment variables
cat .env | grep SUPABASE

# Test with correct key
export SUPABASE_SERVICE_ROLE_KEY=your-key
bash scripts/test-api.sh
```

### Performance Issues
```bash
# Run benchmark
bash scripts/benchmark.sh

# Check response times
cat benchmarks/*-benchmark.json | jq '.results.response_time_ms.avg'

# Monitor in real-time
bash scripts/health-check.sh monitor
```

## 🔄 Rollback Procedures

### Rollback Single Function (AWS)
```bash
# List available versions
bash scripts/rollback.sh list aws function-name

# Rollback to specific version
bash scripts/rollback.sh rollback aws VERSION
```

### Rollback All Functions
```bash
# AWS Lambda
bash scripts/rollback.sh rollback aws VERSION

# GCP Cloud Functions
bash scripts/rollback.sh rollback gcp REVISION

# All platforms
bash scripts/rollback.sh rollback all VERSION
```

## 📞 Function Reference (Quick)

| Function | Purpose |
|----------|---------|
| **agent-1-project-validator** | Validates project ideas with AI analysis |
| **agent-2-smart-contract** | Generates smart contract code |
| **agent-5-notification-system** | Multi-channel notifications |
| **agent-6-kyc-aml** | Identity verification & compliance |
| **agent-7-analytics** | Event tracking & analytics |
| **agent-13-risk-score** | Risk assessment & scoring |
| **agent-20-ai-assistant** | AI-powered assistance |
| **create-admin-user** | Admin user management |
| **notification-system** | General notifications |

## 📝 Configuration Files

- **Platform Configs**:
  - `configs/aws-lambda.env` - AWS Lambda settings
  - `configs/gcp-cloud-functions.env` - GCP settings
  - `configs/azure-functions.env` - Azure settings

- **Templates**:
  - `templates/.env.template` - Environment variables template

## 🎯 Production Checklist

- [ ] Configure `.env` with production values
- [ ] Install production dependencies
- [ ] Run comprehensive tests
- [ ] Execute performance benchmarks
- [ ] Deploy with `--deploy` flag
- [ ] Monitor with health checks
- [ ] Verify all functions are healthy
- [ ] Set up continuous monitoring
- [ ] Document any custom configurations
- [ ] Review and test rollback procedures

## 💡 Pro Tips

1. **Use test mode first**: Run without `--deploy` to prepare packages
2. **Monitor continuously**: Use `health-check.sh monitor` in production
3. **Benchmark regularly**: Track performance over time
4. **Validate before deploy**: Run `validate-functions.sh` first
5. **Keep logs**: Archive logs for debugging
6. **Test rollback**: Always test rollback procedures
7. **Set up alerts**: Use health check for monitoring

## 📚 More Information

- **Full Documentation**: `README.md`
- **Detailed Summary**: `DEPLOYMENT-SUMMARY.md`
- **Script Help**: Run any script with `--help`
- **Logs Directory**: `logs/` for troubleshooting
- **Test Results**: `tests/` for debugging

---

**Need Help?** Check the logs in `logs/` directory and run health checks with `bash scripts/health-check.sh check`
