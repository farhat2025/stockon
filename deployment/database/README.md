# Database Deployment Package

Comprehensive database deployment scripts for multi-agent system with PostgreSQL (Supabase), MySQL, and MongoDB support.

## 📁 Directory Structure

```
/deployment/database/
├── migrations/          # SQL migration scripts for all 13 agent tables
├── configs/            # Database configuration templates
├── scripts/            # Setup and deployment scripts
├── backup/             # Backup and recovery procedures
├── monitoring/         # Database monitoring setup
├── security/           # Database security configuration
├── replication/        # Replication and clustering setup guides
├── seeding/            # Data seeding scripts for development
├── connection-pool/    # Connection pool setup scripts
└── templates/          # Configuration templates
```

## 🚀 Quick Start

### PostgreSQL (Supabase) - Recommended
```bash
./scripts/setup-postgresql.sh
```

### MySQL
```bash
./scripts/setup-mysql.sh
```

### MongoDB
```bash
./scripts/setup-mongodb.sh
```

## 📊 Agent Tables Coverage

This package includes deployment scripts for all 13 agent tables:

1. **Agent 2**: Smart Contract Deployer
2. **Agent 4**: DAO Governance Engine
3. **Agent 5**: Market Maker & Notification System
4. **Agent 6**: KYC/AML Verification
5. **Agent 7**: Analytics Engine
6. **Agent 8**: Legal Compliance
7. **Agent 9**: Token Economics
8. **Agent 11**: Community Manager
9. **Agent 12**: Smart Contract Deployer
10. **Agent 13**: Risk Score Analysis
11. **Agent 14**: Marketplace
12. **Agent 15**: Marketing Growth
13. **Agent 16**: Investment Advisor

## 🔧 Features

- ✅ Multi-database support (PostgreSQL, MySQL, MongoDB)
- ✅ Automated migration scripts
- ✅ RLS (Row Level Security) policies
- ✅ Connection pooling configuration
- ✅ Backup and recovery procedures
- ✅ Performance tuning guidelines
- ✅ Security hardening
- ✅ Monitoring setup
- ✅ Replication configuration
- ✅ Data seeding for development

## 📝 Prerequisites

- PostgreSQL 14+ or MySQL 8+ or MongoDB 5+
- Node.js 16+ (for TypeScript support)
- Docker & Docker Compose (optional)
- Supabase CLI (for PostgreSQL)

## 🔗 Documentation

- [Migration Scripts](migrations/README.md)
- [Security Configuration](security/README.md)
- [Backup Procedures](backup/README.md)
- [Monitoring Setup](monitoring/README.md)
- [Performance Tuning](configs/performance-tuning.md)

## 🆘 Support

For issues or questions:
1. Check the logs in `logs/` directory
2. Review the troubleshooting guide in `docs/troubleshooting.md`
3. Contact the database team

## 📄 License

This is part of the StockOn Multi-Agent Platform. All rights reserved.