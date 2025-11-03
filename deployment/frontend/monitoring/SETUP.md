# Frontend Performance Monitoring Setup

This guide covers comprehensive performance monitoring solutions for your frontend applications.

## Table of Contents

1. [Core Web Vitals Monitoring](#core-web-vitals-monitoring)
2. [Real User Monitoring (RUM)](#real-user-monitoring-rum)
3. [Synthetic Monitoring](#synthetic-monitoring)
4. [Performance Budget Setup](#performance-budget-setup)
5. [Error Tracking](#error-tracking)
6. [Bundle Analysis](#bundle-analysis)
7. [Monitoring Tools Integration](#monitoring-tools-integration)
8. [Dashboard Setup](#dashboard-setup)

## Core Web Vitals Monitoring

### 1. Google Web Vitals Library

Install and configure web-vitals library:

```bash
npm install web-vitals
```

### 2. Core Web Vitals Tracking

Create performance monitoring module:

```javascript
// src/utils/performance.ts
import { getCLS, getFID, getFCP, getLCP, getTTFB, getINP } from 'web-vitals';

interface PerformanceMetric {
  name: string;
  value: number;
  id: string;
  url: string;
  timestamp: number;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];

  constructor() {
    this.init();
  }

  private init() {
    // Track Core Web Vitals
    getCLS(this.onMetric.bind(this));
    getFID(this.onMetric.bind(this));
    getFCP(this.onMetric.bind(this));
    getLCP(this.onMetric.bind(this));
    getTTFB(this.onMetric.bind(this));
    getINP(this.onMetric.bind(this));

    // Track custom metrics
    this.trackNavigation();
    this.trackResourceTiming();
    this.trackUserTiming();
  }

  private onMetric(metric: any) {
    const performanceMetric: PerformanceMetric = {
      name: metric.name,
      value: metric.value,
      id: metric.id,
      url: window.location.href,
      timestamp: Date.now()
    };

    this.metrics.push(performanceMetric);
    
    // Send to analytics
    this.sendToAnalytics(performanceMetric);
    
    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log('Performance metric:', metric);
    }
  }

  private trackNavigation() {
    if ('PerformanceNavigationTiming' in window) {
      window.addEventListener('load', () => {
        setTimeout(() => {
          const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
          
          this.metrics.push({
            name: 'navigation',
            value: navigation.loadEventEnd - navigation.fetchStart,
            id: 'nav-' + Date.now(),
            url: window.location.href,
            timestamp: Date.now()
          });
        }, 0);
      });
    }
  }

  private trackResourceTiming() {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        
        entries.forEach((entry) => {
          this.metrics.push({
            name: `resource_${entry.initiatorType}`,
            value: entry.duration,
            id: entry.name,
            url: window.location.href,
            timestamp: Date.now()
          });
        });
      });
      
      observer.observe({ entryTypes: ['resource'] });
    }
  }

  private trackUserTiming() {
    // Mark measurement points
    const mark = (name: string) => {
      performance.mark(name);
      this.sendCustomMetric('user_timing', name, 0);
    };

    // Measure custom operations
    const measure = (name: string, startMark: string, endMark?: string) => {
      try {
        performance.measure(name, startMark, endMark);
        const measure = performance.getEntriesByName(name, 'measure')[0];
        this.sendCustomMetric('user_measure', name, measure.duration);
      } catch (error) {
        console.warn('Failed to measure:', name, error);
      }
    };

    return { mark, measure };
  }

  private sendCustomMetric(type: string, name: string, value: number) {
    const metric: PerformanceMetric = {
      name: `${type}_${name}`,
      value,
      id: `${type}-${name}-${Date.now()}`,
      url: window.location.href,
      timestamp: Date.now()
    };

    this.metrics.push(metric);
    this.sendToAnalytics(metric);
  }

  private sendToAnalytics(metric: PerformanceMetric) {
    // Send to Google Analytics
    if (typeof gtag !== 'undefined') {
      gtag('event', 'web_vitals', {
        event_category: 'Performance',
        event_label: metric.name,
        value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
        non_interaction: true,
      });
    }

    // Send to custom endpoint
    if (process.env.VITE_PERFORMANCE_ENDPOINT) {
      fetch(process.env.VITE_PERFORMANCE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(metric)
      }).catch(console.error);
    }
  }

  public getMetrics(): PerformanceMetric[] {
    return this.metrics;
  }

  public clearMetrics() {
    this.metrics = [];
  }
}

export const performanceMonitor = new PerformanceMonitor();
export const { mark, measure } = performanceMonitor.trackUserTiming();
```

### 3. React Performance Hook

```javascript
// src/hooks/usePerformance.ts
import { useEffect, useRef } from 'react';
import { performanceMonitor } from '@/utils/performance';

export function usePerformance(componentName: string) {
  const startTime = useRef<number>();
  const mountTime = useRef<number>();

  useEffect(() => {
    startTime.current = performance.now();
    
    return () => {
      const endTime = performance.now();
      const renderTime = endTime - (startTime.current || 0);
      
      performanceMonitor.trackUserTiming().measure(
        `${componentName}_render`,
        `${componentName}_start`,
        `${componentName}_end`
      );
    };
  }, [componentName]);

  useEffect(() => {
    if (!mountTime.current) {
      mountTime.current = performance.now();
      performance.mark(`${componentName}_start`);
    }

    return () => {
      performance.mark(`${componentName}_end`);
    };
  }, [componentName]);

  const startMeasure = (name: string) => {
    performance.mark(`${name}_start`);
  };

  const endMeasure = (name: string) => {
    performance.mark(`${name}_end`);
    performance.measure(name, `${name}_start`, `${name}_end`);
  };

  return { startMeasure, endMeasure };
}
```

## Real User Monitoring (RUM)

### 1. JavaScript RUM Implementation

```javascript
// src/utils/rum.ts
class RUMTracker {
  private sessionId: string;
  private userId?: string;
  private events: any[] = [];

  constructor() {
    this.sessionId = this.generateSessionId();
    this.init();
  }

  private init() {
    this.trackPageViews();
    this.trackUserInteractions();
    this.trackErrors();
    this.trackPerformance();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private trackPageViews() {
    const sendPageView = () => {
      const event = {
        type: 'pageview',
        sessionId: this.sessionId,
        userId: this.userId,
        url: window.location.href,
        referrer: document.referrer,
        timestamp: Date.now(),
        userAgent: navigator.userAgent,
        screenSize: {
          width: screen.width,
          height: screen.height
        },
        viewportSize: {
          width: window.innerWidth,
          height: window.innerHeight
        }
      };

      this.sendEvent(event);
    };

    // Track initial page view
    sendPageView();

    // Track route changes (for SPAs)
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = function(...args) {
      originalPushState.apply(this, args);
      setTimeout(sendPageView, 0);
    };

    history.replaceState = function(...args) {
      originalReplaceState.apply(this, args);
      setTimeout(sendPageView, 0);
    };

    window.addEventListener('popstate', sendPageView);
  }

  private trackUserInteractions() {
    // Track clicks
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      
      this.sendEvent({
        type: 'click',
        sessionId: this.sessionId,
        userId: this.userId,
        element: {
          tagName: target.tagName,
          id: target.id,
          className: target.className,
          text: target.textContent?.substring(0, 100)
        },
        position: {
          x: event.clientX,
          y: event.clientY
        },
        timestamp: Date.now()
      });
    });

    // Track form submissions
    document.addEventListener('submit', (event) => {
      const form = event.target as HTMLFormElement;
      
      this.sendEvent({
        type: 'form_submit',
        sessionId: this.sessionId,
        userId: this.userId,
        form: {
          id: form.id,
          action: form.action,
          method: form.method
        },
        timestamp: Date.now()
      });
    });

    // Track input focus
    document.addEventListener('focusin', (event) => {
      const target = event.target as HTMLElement;
      
      this.sendEvent({
        type: 'input_focus',
        sessionId: this.sessionId,
        userId: this.userId,
        element: {
          tagName: target.tagName,
          id: target.id,
          type: (target as HTMLInputElement).type
        },
        timestamp: Date.now()
      });
    });
  }

  private trackErrors() {
    // JavaScript errors
    window.addEventListener('error', (event) => {
      this.sendEvent({
        type: 'javascript_error',
        sessionId: this.sessionId,
        userId: this.userId,
        error: {
          message: event.message,
          filename: event.filename,
          line: event.lineno,
          column: event.colno,
          stack: event.error?.stack
        },
        timestamp: Date.now()
      });
    });

    // Unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.sendEvent({
        type: 'promise_rejection',
        sessionId: this.sessionId,
        userId: this.userId,
        error: {
          reason: event.reason
        },
        timestamp: Date.now()
      });
    });

    // Resource loading errors
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        
        entries.forEach((entry) => {
          if (entry.entryType === 'resource' && entry.duration === 0) {
            this.sendEvent({
              type: 'resource_error',
              sessionId: this.sessionId,
              userId: this.userId,
              resource: {
                name: entry.name,
                type: entry.initiatorType
              },
              timestamp: Date.now()
            });
          }
        });
      });
      
      observer.observe({ entryTypes: ['resource'] });
    }
  }

  private trackPerformance() {
    // Connection information
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      this.sendEvent({
        type: 'connection_info',
        sessionId: this.sessionId,
        userId: this.userId,
        connection: {
          effectiveType: connection.effectiveType,
          downlink: connection.downlink,
          rtt: connection.rtt,
          saveData: connection.saveData
        },
        timestamp: Date.now()
      });
    }

    // Memory usage (if available)
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      this.sendEvent({
        type: 'memory_info',
        sessionId: this.sessionId,
        userId: this.userId,
        memory: {
          used: memory.usedJSHeapSize,
          total: memory.totalJSHeapSize,
          limit: memory.jsHeapSizeLimit
        },
        timestamp: Date.now()
      });
    }
  }

  private sendEvent(event: any) {
    this.events.push(event);
    
    // Send immediately for critical events
    if (['javascript_error', 'promise_rejection'].includes(event.type)) {
      this.flushEvents();
    }
    
    // Batch send for other events
    setTimeout(() => this.flushEvents(), 5000);
  }

  private flushEvents() {
    if (this.events.length === 0) return;

    const events = [...this.events];
    this.events = [];

    if (process.env.VITE_RUM_ENDPOINT) {
      fetch(process.env.VITE_RUM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          events,
          sessionId: this.sessionId,
          userId: this.userId
        })
      }).catch(console.error);
    }
  }

  public setUserId(userId: string) {
    this.userId = userId;
  }

  public trackCustomEvent(name: string, data: any = {}) {
    this.sendEvent({
      type: 'custom_event',
      sessionId: this.sessionId,
      userId: this.userId,
      eventName: name,
      data,
      timestamp: Date.now()
    });
  }
}

export const rumTracker = new RUMTracker();
```

## Synthetic Monitoring

### 1. Lighthouse CI Configuration

```javascript
// lighthouserc.json
{
  "ci": {
    "collect": {
      "url": [
        "http://localhost:3000",
        "http://localhost:3000/dashboard",
        "http://localhost:3000/login"
      ],
      "numberOfRuns": 3,
      "settings": {
        "staticDistDir": "./dist"
      }
    },
    "assert": {
      "assertions": {
        "categories:performance": ["warn", {"minScore": 0.8}],
        "categories:accessibility": ["error", {"minScore": 0.9}],
        "categories:best-practices": ["warn", {"minScore": 0.9}],
        "categories:seo": ["warn", {"minScore": 0.8}],
        "first-contentful-paint": ["warn", {"maxNumericValue": 2000}],
        "largest-contentful-paint": ["warn", {"maxNumericValue": 4000}],
        "cumulative-layout-shift": ["warn", {"maxNumericValue": 0.1}]
      }
    },
    "upload": {
      "target": "temporary-public-storage"
    }
  }
}
```

### 2. Performance Testing Script

```javascript
// scripts/performance-test.js
const puppeteer = require('puppeteer');
const { URL } = require('url');

async function runPerformanceTest(url) {
  console.log(`Testing performance for: ${url}`);
  
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  // Enable performance tracking
  await page.setCacheEnabled(false);
  
  // Navigate and wait for load
  await page.goto(url, { 
    waitUntil: 'networkidle0',
    timeout: 30000 
  });
  
  // Collect metrics
  const metrics = await page.metrics();
  const timing = await page.evaluate(() => {
    const navigation = performance.getEntriesByType('navigation')[0];
    return {
      dns: navigation.domainLookupEnd - navigation.domainLookupStart,
      connect: navigation.connectEnd - navigation.connectStart,
      request: navigation.responseStart - navigation.requestStart,
      response: navigation.responseEnd - navigation.responseStart,
      dom: navigation.domContentLoadedEventEnd - navigation.responseEnd,
      load: navigation.loadEventEnd - navigation.loadEventStart
    };
  });
  
  console.log('Performance Metrics:', metrics);
  console.log('Timing Breakdown:', timing);
  
  await browser.close();
  
  return { metrics, timing };
}

// Test multiple pages
const pages = [
  'http://localhost:3000',
  'http://localhost:3000/dashboard',
  'http://localhost:3000/profile'
];

(async () => {
  for (const page of pages) {
    await runPerformanceTest(page);
  }
})();
```

## Performance Budget Setup

### 1. Webpack Bundle Analyzer

```javascript
// webpack.config.js (if using webpack)
const BundleAnalyzerPlugin = require('webpack-bundle-analyzer').BundleAnalyzerPlugin;

module.exports = {
  plugins: [
    new BundleAnalyzerPlugin({
      analyzerMode: 'static',
      openAnalyzer: false,
      reportFilename: 'bundle-report.html'
    })
  ]
};
```

### 2. Vite Bundle Analysis

```javascript
// vite.config.ts
import { defineConfig } from 'vite';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    visualizer({
      filename: 'dist/stats.html',
      open: true,
      gzipSize: true,
      brotliSize: true,
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react')) return 'react-vendor';
            if (id.includes('lodash')) return 'lodash-vendor';
            if (id.includes('@radix-ui')) return 'radix-vendor';
            return 'vendor';
          }
        },
      },
    },
  },
});
```

### 3. Performance Budget Configuration

```json
// .lighthouserc.json
{
  "ci": {
    "assert": {
      "assertions": {
        "resource-summary:script:size": ["error", {"maxNumericValue": 170000}],
        "resource-summary:image:size": ["error", {"maxNumericValue": 920000}],
        "resource-summary:font:size": ["error", {"maxNumericValue": 100000}],
        "first-contentful-paint": ["error", {"maxNumericValue": 1800}],
        "largest-contentful-paint": ["error", {"maxNumericValue": 2500}],
        "cumulative-layout-shift": ["error", {"maxNumericValue": 0.1}],
        "total-blocking-time": ["error", {"maxNumericValue": 200}]
      }
    }
  }
}
```

## Error Tracking

### 1. Sentry Integration

```javascript
// src/utils/sentry.ts
import * as Sentry from '@sentry/react';
import { BrowserTracing } from '@sentry/tracing';

export function initSentry() {
  if (!process.env.VITE_SENTRY_DSN) return;

  Sentry.init({
    dsn: process.env.VITE_SENTRY_DSN,
    integrations: [
      new BrowserTracing({
        tracingOrigins: ['localhost', process.env.VITE_API_URL, /^\//],
        routingInstrumentation: Sentry.reactRouterV6Instrumentation(
          React.useEffect,
          useLocation,
          useNavigationType,
          createRoutesFromChildren,
          matchRoutes
        ),
      }),
    ],
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
    environment: process.env.NODE_ENV,
    beforeSend(event) {
      // Filter out non-critical errors in production
      if (process.env.NODE_ENV === 'production') {
        if (event.exception) {
          const error = event.exception.values?.[0];
          if (error?.type === 'ChunkLoadError') {
            return null; // Don't send chunk load errors
          }
        }
      }
      return event;
    },
  });
}

export function captureException(error: Error, context?: any) {
  Sentry.withScope((scope) => {
    if (context) {
      scope.setContext('additional_info', context);
    }
    Sentry.captureException(error);
  });
}

export function setUser(user: { id: string; email?: string; username?: string }) {
  Sentry.setUser(user);
}
```

## Monitoring Tools Integration

### 1. Google Analytics 4

```javascript
// src/utils/ga.ts
export const GA_TRACKING_ID = process.env.VITE_GA_TRACKING_ID;

export const pageview = (url: string) => {
  if (typeof gtag !== 'undefined') {
    gtag('config', GA_TRACKING_ID, {
      page_path: url,
    });
  }
};

export const event = (
  action: string,
  category: string,
  label?: string,
  value?: number
) => {
  if (typeof gtag !== 'undefined') {
    gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
    });
  }
};
```

### 2. Datadog RUM

```javascript
// src/utils/datadog.ts
import { datadogRum } from '@datadog/browser-rum';

export function initDatadog() {
  if (!process.env.VITE_DATADOG_APPLICATION_ID) return;

  datadogRum.init({
    applicationId: process.env.VITE_DATADOG_APPLICATION_ID,
    clientToken: process.env.VITE_DATADOG_CLIENT_TOKEN,
    site: process.env.VITE_DATADOG_SITE,
    service: 'frontend',
    env: process.env.NODE_ENV,
    version: process.env.npm_package_version,
    sampleRate: 100,
    trackInteractions: true,
    defaultPrivacyLevel: 'mask-user-input',
  });

  datadogRum.startSessionReplayRecording();
}
```

## Dashboard Setup

### 1. Grafana Dashboard Configuration

```json
{
  "dashboard": {
    "title": "Frontend Performance Dashboard",
    "panels": [
      {
        "title": "Core Web Vitals Trends",
        "type": "graph",
        "targets": [
          {
            "expr": "avg(webvitals_lcp)",
            "legendFormat": "LCP"
          },
          {
            "expr": "avg(webvitals_fid)",
            "legendFormat": "FID"
          },
          {
            "expr": "avg(webvitals_cls * 1000)",
            "legendFormat": "CLS"
          }
        ]
      },
      {
        "title": "Page Load Times",
        "type": "singlestat",
        "targets": [
          {
            "expr": "avg(page_load_time)",
            "legendFormat": "Avg Load Time"
          }
        ]
      },
      {
        "title": "Error Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(errors_total[5m]) * 100",
            "legendFormat": "Error Rate %"
          }
        ]
      }
    ]
  }
}
```

This comprehensive performance monitoring setup ensures you have visibility into your frontend application's performance across all key metrics and can proactively identify and resolve performance issues.