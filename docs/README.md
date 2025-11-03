# STOCKON AI Agent Platform - Documentation

This directory contains all project documentation organized by category. The STOCKON platform features 21 AI agents organized into 3 core DAO loops (Development, Communication, Legal) providing comprehensive automation for project validation, risk assessment, investment advisory, and more.

## Directory Structure

```
docs/
├── api/                 # API documentation for all agents
│   └── new-agents-api.md     # Complete API reference for 21 agents
│
├── integration/         # Agent integration guides
│   └── agent-dependencies.md # Inter-agent communication patterns
│
├── database/           # Database schema documentation
│   └── new-agents-schema.md  # Complete schema for agent operations
│
├── frontend/           # Frontend component documentation
│   └── new-agents-components.md # React components and hooks
│
├── testing/            # Testing procedures and strategies
│   └── agent-integration-tests.md # Comprehensive test suite
│
├── deployment/         # Deployment guides and instructions
│   ├── new-agents-deployment.md   # Complete deployment procedures
│   ├── DEPLOYMENT_GUIDE.md
│   ├── DEPLOYMENT_QUICKSTART.md
│   ├── DEPLOYMENT_OPTIONS.md
│   └── README-DEPLOYMENT.md
│
├── improvements/       # Feature improvements and testing docs
│   ├── IMPROVEMENT_15_* (Agent Marketplace)
│   ├── IMPROVEMENT_16_* (Portfolio Rebalancing)
│   ├── IMPROVEMENT_17_* (Market Intelligence)
│   ├── IMPROVEMENT_18_* (Agent Builder Studio)
│   ├── IMPROVEMENT_19_* (Investment Pods)
│   ├── IMPROVEMENT_20_* (Premium Intelligence)
│   └── IMPROVEMENT_21_* (Data Monetization)
│
├── blockchain/         # Blockchain and smart contract docs
│   ├── deployment-guide.md
│   ├── frontend-integration.md
│   └── README.md
│
├── summaries/          # Project summaries and completion reports
│   ├── FINAL_SUMMARY.md
│   ├── MISSION_ACCOMPLISHED.md
│   └── STOCKON_V3_COMPLETE_DOCUMENTATION.md
│
└── guides/             # User guides and tutorials
    └── (future guides here)
```

## Quick Links

### For Agent Development
- **Agent API Reference**: `api/new-agents-api.md` - Complete API documentation for all 21 agents
- **Database Schema**: `database/new-agents-schema.md` - Database tables and relationships
- **Frontend Components**: `frontend/new-agents-components.md` - React components and hooks
- **Integration Patterns**: `integration/agent-dependencies.md` - Inter-agent communication

### For Testing & Quality Assurance
- **Testing Procedures**: `testing/agent-integration-tests.md` - Comprehensive test suite
- **Unit Tests**: Agent-specific unit testing procedures
- **Integration Tests**: Cross-agent workflow testing
- **Performance Tests**: Load and stress testing protocols

### For Deployment
- **Agent Deployment**: `deployment/new-agents-deployment.md` - Complete deployment procedures
- **Quick Start**: `deployment/DEPLOYMENT_QUICKSTART.md`
- **Full Guide**: `deployment/DEPLOYMENT_GUIDE.md`
- **Deployment Options**: `deployment/DEPLOYMENT_OPTIONS.md`

### For Features & Improvements
- **Agent Marketplace**: Improvement_15_* files
- **Portfolio Rebalancing**: Improvement_16_* files
- **Market Intelligence**: Improvement_17_* files
- **Agent Builder Studio**: Improvement_18_* files
- **Investment Pods**: Improvement_19_* files
- **Premium Intelligence**: Improvement_20_* files
- **Data Monetization**: Improvement_21_* files

### For Project Overview
- **Complete Overview**: `summaries/STOCKON_V3_COMPLETE_DOCUMENTATION.md`
- **Mission Status**: `summaries/MISSION_ACCOMPLISHED.md`
- **Agent Ecosystem**: `agent-marketplace-ux-specification.md`

### For Blockchain Integration
- **Smart Contracts**: `blockchain/deployment-guide.md`
- **Frontend Integration**: `blockchain/frontend-integration.md`
- **Blockchain Overview**: `blockchain/README.md`

## Agent Ecosystem Overview

The STOCKON platform features 21 specialized AI agents organized into 3 core DAO loops:

### 🔧 Development Loop (9 agents)
- **Agent-1**: Project Validator - Validates project ideas against market criteria
- **Agent-2**: Smart Contract - Handles smart contract development and deployment
- **Agent-4**: DAO Governance Engine - Manages DAO governance and voting
- **Agent-10**: Project Onboarding - Manages project initialization processes
- **Agent-12**: Smart Contract Deployer - Specializes in contract deployment
- **Agent-14**: Marketplace - Manages agent marketplace and trading
- **Agent-15**: Marketing Growth - Handles marketing automation and growth
- **Agent-18**: Security Monitoring - Monitors platform security and threats
- **Agent-20**: AI Assistant - Provides AI-powered assistance

### 📧 Communication Loop (6 agents)
- **Agent-5**: Market Maker - Provides liquidity and market-making services
- **Agent-5**: Notification System - Manages notifications and communication
- **Agent-7**: Analytics - Provides comprehensive analytics and reporting
- **Agent-11**: Community Manager - Manages community engagement
- **Agent-13**: Risk Score - Calculates risk scores for projects
- **Agent-17**: Oracle - Provides external data feeds

### ⚖️ Legal Loop (6 agents)
- **Agent-6**: KYC/AML - Handles identity verification and compliance
- **Agent-8**: Legal Compliance - Monitors legal compliance
- **Agent-9**: Token Economics - Manages token economics and distribution
- **Agent-16**: Investment Advisor - Provides investment advice
- **Agent-19**: Education - Provides educational content
- **Agent-72**: Financial Analyzer - Analyzes financial performance

### Key Features
- **21 Specialized Agents**: Each agent handles specific domain expertise
- **Inter-Agent Communication**: Agents work together through well-defined APIs
- **Real-Time Processing**: All agents support real-time data processing
- **Scalable Architecture**: Built on Supabase Edge Functions for global scale
- **Security First**: All agents implement comprehensive security measures
- **Full Test Coverage**: Complete testing suite for reliability

## Documentation Standards

All documentation should be:
- Written in clear, concise English
- Use Markdown formatting with proper syntax highlighting
- Include code examples and TypeScript interfaces where applicable
- Keep updated with code changes and new features
- Follow consistent naming conventions and patterns
- Include troubleshooting guides and common issues
