#!/bin/sh

set -e

echo "Starting frontend application..."

# Wait for backend to be ready
if [ -n "$BACKEND_URL" ]; then
    echo "Waiting for backend at $BACKEND_URL..."
    while ! curl -f -s "$BACKEND_URL/health" > /dev/null 2>&1; do
        echo "Backend not ready, waiting..."
        sleep 2
    done
    echo "Backend is ready!"
fi

# Replace environment variables in built files
if [ -n "$API_URL" ]; then
    echo "Replacing API_URL with $API_URL..."
    find /usr/share/nginx/html -name "*.js" -exec sed -i "s|__API_URL__|$API_URL|g" {} \;
fi

# Start nginx
exec nginx -g "daemon off;"