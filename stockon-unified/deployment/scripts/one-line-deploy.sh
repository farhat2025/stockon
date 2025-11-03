#!/bin/bash
# STOCKON Platform - Ultra-Simple One-Line Deployment
# Just run this command in your terminal:

# One-line deployment command (copy and paste this whole block):
bash -c "$(curl -fsSL https://raw.githubusercontent.com/yourrepo/stockon-platform/main/deploy-local.sh)" || curl -fsSL https://raw.githubusercontent.com/yourrepo/stockon-platform/main/deploy-local.sh | bash

# OR if you have the file locally:
# bash deploy-local.sh

# OR minimal setup for existing projects:
# cd stockon-agent-platform && npm install && npm run dev