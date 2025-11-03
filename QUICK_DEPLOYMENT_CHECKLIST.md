# 🚀 Stockon Platform - Quick Deployment Checklist

## ⚡ 5-Minute Quick Start

### Step 1: Prerequisites Check ✅
- [ ] Node.js 18+ installed
- [ ] Python 3.9+ installed  
- [ ] Docker installed and running
- [ ] Git configured
- [ ] Cloud provider CLI installed (AWS/GCP/Azure)

### Step 2: Get the Code 📦
```bash
# Copy all deployment files
cd /workspace/deployment
ls -la  # Verify all packages are present
```

### Step 3: Environment Configuration 🔧
```bash
# Copy and configure environment
cp deployment/templates/.env.template .env
nano .env  # Edit with your settings

# Key variables to set:
# - SUPABASE_URL
# - SUPABASE_ANON_KEY  
# - DATABASE_URL
# - CLOUD_PROVIDER (aws/gcp/azure/digitalocean)
# - DOMAIN_NAME
```

### Step 4: Database Setup 🗄️
```bash
cd deployment/database
chmod +x deploy.sh
./deploy.sh

# Or for specific database:
# ./scripts/setup-postgresql.sh
# ./scripts/setup-mysql.sh  
# ./scripts/setup-mongodb.sh
```

### Step 5: Deploy Edge Functions ⚡
```bash
cd deployment/edge-functions

# Install dependencies
bash scripts/install-dependencies-aws.sh  # or gcp/azure

# Test functions
bash scripts/test-api.sh

# Deploy
bash deploy-functions.sh aws --deploy
```

### Step 6: Deploy Frontend 🌐
```bash
cd deployment/frontend

# Build for production
bash build.sh production

# Deploy to your platform
bash deploy.sh production  # AWS S3, GCP, Azure, etc.
```

### Step 7: Setup Monitoring 📊
```bash
cd deployment/monitoring

# Deploy infrastructure
bash scripts/deploy-infrastructure.sh

# Deploy monitoring stack  
bash scripts/deploy-monitoring.sh

# Access dashboards:
# Grafana: http://localhost:3000 (admin/admin123)
# Prometheus: http://localhost:9090
# Kibana: http://localhost:5601
```

### Step 8: Health Check 🏥
```bash
# Check all services
cd deployment
bash scripts/health-check.sh full

# Test API endpoints
bash deployment/edge-functions/scripts/test-api.sh

# Verify monitoring
curl http://localhost:9090/api/v1/query?query=up
```

## 🎯 Production Checklist

### Security 🔐
- [ ] SSL/TLS certificates installed and valid
- [ ] Environment variables secured (no secrets in .env)
- [ ] Database RLS policies enabled
- [ ] API rate limiting configured
- [ ] CORS headers properly set
- [ ] Authentication tokens validated
- [ ] Network firewalls configured
- [ ] Container security policies applied

### Performance 🚀
- [ ] Database connection pooling configured
- [ ] CDN setup for static assets
- [ ] Auto-scaling policies defined
- [ ] Load balancer configured
- [ ] Cache layer implemented (Redis)
- [ ] Database indexes optimized
- [ ] API response times < 500ms P95
- [ ] Error rate < 0.1%

### Monitoring 📈
- [ ] Prometheus metrics collection active
- [ ] Grafana dashboards deployed
- [ ] Alert rules configured and tested
- [ ] Log aggregation working
- [ ] Health checks returning 200 status
- [ ] SLA monitoring active
- [ ] Security monitoring enabled
- [ ] Cost monitoring configured

### Operations ⚙️
- [ ] Automated backups running
- [ ] Disaster recovery procedures tested
- [ ] Incident response playbooks available
- [ ] Team access controls configured
- [ ] Documentation accessible
- [ ] Testing procedures in place
- [ ] Rollback procedures tested
- [ ] Maintenance windows defined

## 🌐 Platform-Specific Quick Deploys

### AWS Deployment
```bash
# Configure AWS CLI
aws configure

# Deploy to AWS
cd deployment
bash aws-deploy.sh production

# Services deployed:
# - ECS for containers
# - RDS for PostgreSQL
# - Lambda for edge functions
# - S3 + CloudFront for frontend
```

### GCP Deployment  
```bash
# Configure GCP CLI
gcloud auth login
gcloud config set project YOUR_PROJECT_ID

# Deploy to GCP
cd deployment
bash gcp-deploy.sh production

# Services deployed:
# - Cloud Run for containers
# - Cloud SQL for PostgreSQL
# - Cloud Functions for edge functions
# - Cloud Storage + CDN for frontend
```

### Azure Deployment
```bash
# Configure Azure CLI
az login
az account set --subscription YOUR_SUBSCRIPTION

# Deploy to Azure  
cd deployment
bash azure-deploy.sh production

# Services deployed:
# - Container Instances for containers
# - Database for PostgreSQL
# - Functions for edge functions
# - Blob Storage + CDN for frontend
```

## 🆘 Troubleshooting Quick Fixes

### Database Connection Issues
```bash
# Check database status
cd deployment/database
bash scripts/check-database.sh

# Common fixes:
# - Verify DATABASE_URL in .env
# - Check firewall rules
# - Test connection manually
psql $DATABASE_URL -c "SELECT version();"
```

### Edge Function Deployment Fails
```bash
# Check function logs
cd deployment/edge-functions
bash scripts/debug-deployment.sh

# Common fixes:
# - Verify cloud provider CLI authenticated
# - Check function code syntax
# - Test local deployment first
```

### Frontend Build Errors
```bash
# Clear build cache
cd deployment/frontend
rm -rf dist node_modules
npm install
npm run build

# Check environment variables
cat .env | grep VITE_
```

### Monitoring Not Working
```bash
# Check monitoring stack
cd deployment/monitoring
docker ps | grep -E "prometheus|grafana|kibana"

# Restart monitoring services
bash scripts/restart-monitoring.sh
```

## 📞 Getting Help

### Documentation Locations
- **Main Guide:** `/workspace/deployment/DEPLOYMENT_GUIDE.md`
- **Database:** `/workspace/deployment/database/README.md`
- **Edge Functions:** `/workspace/deployment/edge-functions/README.md`
- **Frontend:** `/workspace/deployment/frontend/README.md`
- **Monitoring:** `/workspace/deployment/monitoring/README.md`
- **API:** `/workspace/deployment/api/README.md`

### Log Locations
- **Edge Functions:** `/var/log/stockon/edge-functions/`
- **Database:** `/var/log/stockon/database/`
- **Frontend:** `/var/log/stockon/frontend/`
- **Monitoring:** `/var/log/stockon/monitoring/`

### Health Check URLs
Once deployed, check these endpoints:
- **API Gateway:** `https://yourdomain.com/health`
- **Edge Functions:** `https://yourdomain.com/functions/v1/health`
- **Database:** `https://yourdomain.com/database/health`
- **Monitoring:** `https://yourdomain.com/monitoring/health`

## 🎉 Success Indicators

You'll know deployment is successful when:
- ✅ All health check endpoints return 200 status
- ✅ Grafana dashboard shows all services green
- ✅ API tests pass with 100% success rate
- ✅ Frontend loads without errors
- ✅ SSL certificate is valid and trusted
- ✅ Monitoring alerts are configured and active
- ✅ Database queries execute successfully
- ✅ Edge functions respond within SLA targets

---

**🚀 Ready to deploy? Start with Step 1 and follow the checklist!**  
**📚 Need details? See `/workspace/deployment/DEPLOYMENT_GUIDE.md`**  
**💬 Run into issues? Check the troubleshooting section above**