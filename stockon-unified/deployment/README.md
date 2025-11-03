# Deployment Configuration

This directory contains all deployment-related scripts and configurations for the StockOn platform.

## Directory Structure

### Scripts (`/scripts/`)
Deployment and operational scripts:

#### Deployment Scripts
- `deploy_all.sh` - Complete deployment script
- `deploy_all_v2.sh` - Version 2 of complete deployment
- `deploy_v3_complete.sh` - Complete V3 deployment
- `deploy-local.sh` - Local development deployment
- `deploy-mac-desktop.sh` - macOS desktop deployment
- `deploy-user-folders.sh` - User folder deployment
- `one-line-deploy.sh` - Quick one-line deployment
- `quick-deploy.sh` - Quick deployment script
- `quick-deploy-user.sh` - Quick user deployment

#### Testing Scripts
- `test-deployment.sh` - Deployment testing script
- `test-edge-functions.sh` - Edge function testing
- `quick-test.sh` - Quick test script
- `check_status.sh` - System status check
- `diagnostic-tool.sh` - Diagnostic utility

#### Utility Scripts
- `start.sh` - Application startup script
- `mac-deployment-guide.sh` - macOS deployment guide
- `deploy_user-folders.sh` - User folder management

### Configuration Files

#### Cloud (`/cloud/`)
Cloud platform specific configurations:
- `render.yaml` - Render.com deployment configuration

#### Requirements (`/`)
- `requirements.txt` - Python dependencies

#### Testing (`/testing/`)
Testing configuration files:
- `pytest.ini` - Pytest configuration (when available)
- `requirements-test.txt` - Testing dependencies (when available)

## Usage

### Running Deployment Scripts

#### Quick Deployment
```bash
# Quick local deployment
./deployment/scripts/quick-deploy.sh

# One-line deployment
./deployment/scripts/one-line-deploy.sh
```

#### Full Deployment
```bash
# Complete deployment
./deployment/scripts/deploy_all.sh

# V3 complete deployment
./deployment/scripts/deploy_v3_complete.sh
```

#### Testing
```bash
# Quick test
./deployment/scripts/quick-test.sh

# Deployment verification
./deployment/scripts/test-deployment.sh
```

### Prerequisites

Ensure all dependencies are installed:
```bash
pip install -r deployment/requirements.txt
```

### Notes

- All scripts should be executed from the project root directory
- Some scripts may require specific environment variables
- Check individual script headers for specific requirements
- Use `check_status.sh` to verify system health after deployment
