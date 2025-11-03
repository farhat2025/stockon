#!/bin/bash

# Azure Blob Storage Deployment Configuration
# Source this file to load Azure configuration

# Azure Configuration
AZURE_LOCATION=${AZURE_LOCATION:-"East US"}

# Storage Account Configuration
case $ENVIRONMENT in
    staging)
        AZURE_ACCOUNT_NAME=${AZURE_ACCOUNT_NAME:-"yourappstgfrontend"}
        AZURE_CONTAINER=${AZURE_CONTAINER:-"frontend"}
        AZURE_CDN_ENDPOINT=${AZURE_CDN_ENDPOINT:-"yourappstgfrontend.azureedge.net"}
        ;;
    production)
        AZURE_ACCOUNT_NAME=${AZURE_ACCOUNT_NAME:-"yourappprodfrontend"}
        AZURE_CONTAINER=${AZURE_CONTAINER:-"frontend"}
        AZURE_CDN_ENDPOINT=${AZURE_CDN_ENDPOINT:-"yourappprodfrontend.azureedge.net"}
        ;;
esac

# Check if Azure CLI is authenticated
if ! az account show >/dev/null 2>&1; then
    echo "❌ Azure CLI not authenticated. Please run 'az login' first."
    exit 1
fi

# Validate configuration
if [ -z "$AZURE_ACCOUNT_NAME" ]; then
    echo "❌ AZURE_ACCOUNT_NAME not set"
    exit 1
fi

if [ -z "$AZURE_ACCOUNT_KEY" ]; then
    echo "❌ AZURE_ACCOUNT_KEY not set"
    echo "You can get the key with:"
    echo "az storage account keys list --account-name $AZURE_ACCOUNT_NAME --query '[0].value' -o tsv"
    exit 1
fi

if [ -z "$AZURE_CONTAINER" ]; then
    echo "❌ AZURE_CONTAINER not set"
    exit 1
fi

# Check if storage account exists
if ! az storage account show --name "$AZURE_ACCOUNT_NAME" >/dev/null 2>&1; then
    echo "❌ Storage account '$AZURE_ACCOUNT_NAME' does not exist or you don't have access"
    exit 1
fi

# Check if container exists, create if not
if ! az storage container exists --name "$AZURE_CONTAINER" --account-name "$AZURE_ACCOUNT_NAME" --account-key "$AZURE_ACCOUNT_KEY" | grep -q "true"; then
    echo "Creating container '$AZURE_CONTAINER'..."
    az storage container create --name "$AZURE_CONTAINER" --account-name "$AZURE_ACCOUNT_NAME" --account-key "$AZURE_ACCOUNT_KEY" --public-access blob
fi

echo "✅ Azure configuration validated"
echo "Storage Account: $AZURE_ACCOUNT_NAME"
echo "Container: $AZURE_CONTAINER"
echo "Location: $AZURE_LOCATION"
if [ -n "$AZURE_CDN_ENDPOINT" ]; then
    echo "CDN Endpoint: https://$AZURE_CDN_ENDPOINT"
fi