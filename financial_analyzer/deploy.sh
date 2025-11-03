#!/bin/bash
# Deploy financial analyzer function

FUNCTION_SLUG="agent-72-financial-analyzer"
FUNCTION_PATH="supabase/functions/financial-analyzer-72/index.ts"
PROJECT_ID="uarsjurrcchaxxrvqgcm"
ACCESS_TOKEN="sbp_oauth_8b2dda174f78b786b897b1fcea961afd7e668918"

echo "Preparing function for deployment..."

# Create temporary directory
TEMP_DIR=$(mktemp -d)
cp "$FUNCTION_PATH" "$TEMP_DIR/index.ts"

# Create tarball
cd "$TEMP_DIR"
tar -czf function.tar.gz index.ts

echo "Deploying function: $FUNCTION_SLUG"

# Deploy (update existing function)
curl -X POST "https://api.supabase.com/v1/projects/${PROJECT_ID}/functions/${FUNCTION_SLUG}/deploy" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  -H "Content-Type: application/x-tar" \
  --data-binary @function.tar.gz

# Cleanup
cd - > /dev/null
rm -rf "$TEMP_DIR"

echo ""
echo "Deployment complete!"
