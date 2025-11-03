# CDN Setup Instructions for Static Assets

This guide provides comprehensive instructions for setting up Content Delivery Networks (CDNs) to serve your static frontend assets efficiently.

## Table of Contents

1. [Cloudflare Setup](#cloudflare-setup)
2. [AWS CloudFront Setup](#aws-cloudfront-setup)
3. [Google Cloud CDN Setup](#google-cloud-cdn-setup)
4. [Azure CDN Setup](#azure-cdn-setup)
5. [Cache Configuration](#cache-configuration)
6. [SSL/HTTPS Setup](#sslhttps-setup)
7. [Performance Optimization](#performance-optimization)
8. [Monitoring and Analytics](#monitoring-and-analytics)

## Cloudflare Setup

### 1. Create Cloudflare Account

1. Visit [Cloudflare](https://www.cloudflare.com/) and create an account
2. Add your domain to Cloudflare
3. Update your domain nameservers to Cloudflare's nameservers

### 2. Configure DNS Settings

```bash
# Add the following DNS records:
Type: A
Name: www
Content: [Your Server IP]

Type: A
Name: @
Content: [Your Server IP]

# For assets subdomain (optional)
Type: CNAME
Name: assets
Content: [your-app].s3.amazonaws.com
```

### 3. SSL/TLS Configuration

1. Go to SSL/TLS tab
2. Set SSL mode to "Full (strict)"
3. Enable "Always Use HTTPS"
4. Enable "Automatic HTTPS Rewrites"

### 4. Caching Configuration

1. Go to Caching tab
2. Set Browser Cache TTL to 1 year
3. Enable "Cache Everything" for static assets

### 5. Page Rules for Optimal Caching

Create the following page rules:

```
# HTML files - no cache
www.yourapp.com/*.html
Cache Level: Bypass

# Static assets - long cache
www.yourapp.com/assets/*
Cache Level: Cache Everything
Edge Cache TTL: 1 month
Browser Cache TTL: 1 year

# API endpoints - no cache
www.yourapp.com/api/*
Cache Level: Bypass

# All other pages - standard cache
www.yourapp.com/*
Cache Level: Cache Everything
Browser Cache TTL: 4 hours
```

### 6. Workers Setup (Optional)

Create Cloudflare Workers for advanced functionality:

```javascript
// worker.js
addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request))
})

async function handleRequest(request) {
  const url = new URL(request.url)
  
  // Handle SPA routing
  if (url.pathname.startsWith('/api/')) {
    // Proxy to your API
    return fetch(request)
  }
  
  // Serve index.html for SPA routes
  if (!url.pathname.includes('.')) {
    return fetch('https://your-origin.com/index.html')
  }
  
  // Default behavior
  return fetch(request)
}
```

## AWS CloudFront Setup

### 1. Create CloudFront Distribution

1. Go to AWS CloudFront console
2. Click "Create Distribution"
3. Select "Web" distribution

### 2. Origin Configuration

```json
{
  "Origin Domain Name": "your-app.s3.amazonaws.com",
  "Origin Protocol Policy": "HTTPS Only",
  "Origin Custom Headers": [
    {
      "Header Name": "X-Forwarded-Proto",
      "Header Value": "https"
    }
  ]
}
```

### 3. Default Cache Behavior

```json
{
  "Viewer Protocol Policy": "Redirect HTTP to HTTPS",
  "Allowed Methods": ["GET", "HEAD", "OPTIONS"],
  "Cached Methods": ["GET", "HEAD"],
  "Compress Objects Automatically": true,
  "Cache Policy": "Managed-CachingOptimized",
  "Origin Request Policy": "Managed-CORS-S3Origin",
  "Response Headers Policy": "Managed-SecurityHeadersPolicy"
}
```

### 4. Custom Cache Behaviors

Create separate behaviors for different file types:

**Static Assets Cache:**
```json
{
  "Path Pattern": "assets/*",
  "Cache Policy": "Managed-CachingOptimizedForUncompressedObjects",
  "TTL": 31536000
}
```

**HTML Files Cache:**
```json
{
  "Path Pattern": "*.html",
  "Cache Policy": "Managed-CachingDisabled",
  "TTL": 0
}
```

### 5. Price Class

Choose appropriate price class based on your target audience:
- Use all edge locations for global coverage
- Use only least expensive locations for cost optimization

### 6. Distribution Settings

```json
{
  "Alternate Domain Names": "www.yourapp.com,yourapp.com",
  "SSL Certificate": "ACM Certificate",
  "Default Root Object": "index.html"
}
```

### 7. Invalidation Script

```bash
#!/bin/bash
# cloudfront-invalidate.sh

DISTRIBUTION_ID="E1234567890ABC"
PATHS=(
  "/index.html"
  "/assets/*"
  "/*.js"
  "/*.css"
  "/*.png"
  "/*.jpg"
  "/*.svg"
  "/*.ico"
)

aws cloudfront create-invalidation \
  --distribution-id "$DISTRIBUTION_ID" \
  --paths "${PATHS[@]}"
```

## Google Cloud CDN Setup

### 1. Create Load Balancer

1. Go to Google Cloud Console
2. Navigate to Network Services > Load balancing
3. Create "HTTP(S) Load Balancer"

### 2. Backend Configuration

```bash
# Create backend bucket
gcloud compute backend-buckets create frontend-backend \
  --gcs-bucket-name=your-app-frontend

# Create HTTP backend service
gcloud compute backend-buckets create frontend-backend \
  --gcs-bucket-name=your-app-frontend \
  --enable-cdn
```

### 3. URL Map Configuration

```bash
# Create URL map
gcloud compute url-maps create frontend-lb \
  --default-backend-bucket=frontend-backend

# Create HTTPS proxy
gcloud compute target-https-proxies create frontend-https-proxy \
  --url-map=frontend-lb \
  --ssl-certificates=frontend-ssl-cert

# Create forwarding rule
gcloud compute forwarding-rules create frontend-https-rule \
  --target-https-proxy=frontend-https-proxy \
  --ports=443 \
  --global
```

### 4. CDN Cache Configuration

```bash
# Set cache policies
gcloud compute backend-buckets update frontend-backend \
  --cache-mode=CACHE_ALL_STATIC \
  --default-ttl=86400 \
  --max-ttl=31536000
```

## Azure CDN Setup

### 1. Create CDN Profile

```bash
# Create CDN profile
az cdn profile create \
  --resource-group your-rg \
  --name your-cdn-profile \
  --sku Standard_Microsoft

# Create CDN endpoint
az cdn endpoint create \
  --resource-group your-rg \
  --profile-name your-cdn-profile \
  --name your-cdn-endpoint \
  --origin yourapp.azureedge.net \
  --enable-compression \
  --enable-query-string
```

### 2. Custom Domains

```bash
# Add custom domain
az cdn endpoint custom-domain create \
  --resource-group your-rg \
  --endpoint-name your-cdn-endpoint \
  --profile-name your-cdn-profile \
  --custom-domain-name www.yourapp.com \
  --hostname www.yourapp.com
```

### 3. Cache Rules

```json
{
  "rules": [
    {
      "name": "StaticAssetsCache",
      "parameters": {
        "paths": ["/assets/*"],
        "cacheBehavior": "Override",
        "cacheDuration": "P1Y",
        "compressContent": true
      }
    },
    {
      "name": "HTMLNoCache",
      "parameters": {
        "paths": ["/*.html"],
        "cacheBehavior": "Override",
        "cacheDuration": "PT0S",
        "compressContent": true
      }
    }
  ]
}
```

## Cache Configuration

### 1. Cache Headers

Set appropriate cache headers for different content types:

```nginx
# Nginx configuration
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
    add_header Vary "Accept-Encoding";
}

location ~* \.html$ {
    expires -1;
    add_header Cache-Control "no-cache, no-store, must-revalidate";
    add_header Pragma "no-cache";
}
```

### 2. Service Worker Cache

Configure service worker for offline support:

```javascript
// sw.js
const CACHE_NAME = 'your-app-v1';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/assets/app.js',
  '/assets/app.css'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(STATIC_ASSETS))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});
```

## SSL/HTTPS Setup

### 1. Let's Encrypt (Free SSL)

```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d www.yourapp.com -d yourapp.com

# Auto-renewal
sudo crontab -e
0 12 * * * /usr/bin/certbot renew --quiet
```

### 2. Cloudflare SSL

1. Enable SSL/TLS encryption mode: "Full (strict)"
2. Set Minimum TLS Version: 1.2
3. Enable "Always Use HTTPS"

## Performance Optimization

### 1. Image Optimization

```bash
# Use WebP format
convert input.jpg -quality 85 -define webp:method=6 output.webp

# Responsive images
<img src="image-400.jpg" 
     srcset="image-400.jpg 400w, 
             image-800.jpg 800w, 
             image-1200.jpg 1200w"
     sizes="(max-width: 400px) 400px, 
            (max-width: 800px) 800px, 
            1200px"
     alt="Description">
```

### 2. Gzip/Brotli Compression

```bash
# Enable gzip in nginx
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

# Enable Brotli (if supported)
brotli on;
brotli_comp_level 6;
brotli_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
```

### 3. Resource Hints

Add resource hints to HTML:

```html
<!-- DNS prefetch -->
<link rel="dns-prefetch" href="//cdn.yourapp.com">

<!-- Preconnect -->
<link rel="preconnect" href="https://fonts.googleapis.com">

<!-- Preload critical resources -->
<link rel="preload" href="/assets/critical.css" as="style">
<link rel="preload" href="/assets/critical.js" as="script">

<!-- Prefetch next page resources -->
<link rel="prefetch" href="/next-page">
```

## Monitoring and Analytics

### 1. Cloudflare Analytics

1. Enable Cloudflare Analytics in dashboard
2. Set up custom metrics for performance tracking

### 2. Google PageSpeed Insights

Monitor Core Web Vitals:

```javascript
// Monitor Core Web Vitals
import {getCLS, getFID, getFCP, getLCP, getTTFB} from 'web-vitals';

getCLS(console.log);
getFID(console.log);
getFCP(console.log);
getLCP(console.log);
getTTFB(console.log);
```

### 3. CDN Performance Monitoring

```bash
# Test CDN performance
curl -w "@curl-format.txt" -o /dev/null -s "https://www.yourapp.com"

# curl-format.txt content:
echo 'time_namelookup: %{time_namelookup}\n
       time_connect: %{time_connect}\n
       time_appconnect: %{time_appconnect}\n
       time_pretransfer: %{time_pretransfer}\n
       time_redirect: %{time_redirect}\n
       time_starttransfer: %{time_starttransfer}\n
       time_total: %{time_total}\n' > curl-format.txt
```

### 4. Error Monitoring

Set up error tracking:

```javascript
// Sentry integration
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0
});
```

## Cost Optimization

### 1. Tiered Pricing

Choose CDN based on traffic:
- Low traffic (< 100GB/month): Use basic CDN
- Medium traffic (100GB - 1TB/month): Use premium CDN
- High traffic (> 1TB/month): Negotiate enterprise pricing

### 2. Regional Distribution

Optimize for your audience:
- North America only: Use regional CDN
- Global audience: Use worldwide CDN
- Specific regions: Use regional CDNs with geographic routing

### 3. Traffic Shaping

```bash
# Use different CDNs for different regions
# CloudFlare for US/EU
# AWS CloudFront for APAC
# Google Cloud CDN for Australia
```

## Best Practices

1. **Always use HTTPS**
2. **Set appropriate cache headers**
3. **Enable compression (gzip/brotli)**
4. **Use HTTP/2**
5. **Implement proper error pages**
6. **Monitor performance regularly**
7. **Set up alerting for downtime**
8. **Regularly update SSL certificates**
9. **Use proper cache invalidation strategies**
10. **Test CDN configuration regularly**

## Troubleshooting

### Common Issues

1. **Cache not updating**
   - Check cache headers
   - Verify CDN configuration
   - Manually invalidate cache

2. **SSL certificate errors**
   - Verify certificate chain
   - Check certificate expiration
   - Ensure proper SSL mode

3. **Performance issues**
   - Monitor CDN logs
   - Check cache hit ratio
   - Verify compression settings

4. **Cross-origin issues**
   - Configure CORS headers
   - Set proper origin policies
   - Enable CORS in CDN settings

For additional support, refer to your CDN provider's documentation or contact their support team.