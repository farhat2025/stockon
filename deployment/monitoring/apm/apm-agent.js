const express = require('express');
const { register, collectDefaultMetrics } = require('prom-client');
const { initTracer } = require('jaeger-client');
const { ElasticsearchTransport } = require('winston-elasticsearch');
const winston = require('winston');

// Initialize Jaeger tracer
const tracer = initTracer({
  serviceName: 'apm-agent',
  reporter: {
    logSpans: true,
    agentHost: process.env.JAEGER_ENDPOINT || 'localhost',
    agentPort: 14268,
  },
  sampler: {
    type: 'const',
    param: 1,
  },
});

// Configure Winston logger
const logger = winston.createLogger({
  level: 'info',
  transports: [
    new winston.transports.Console(),
    new ElasticsearchTransport({
      level: 'info',
      clientOpts: { node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200' }
    })
  ]
});

// Express app for APM metrics
const app = express();
const PORT = 3001;

// Collect default metrics
collectDefaultMetrics({ timeout: 10000 });

// Custom application metrics
const httpRequestDuration = new register.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10]
});

const businessOperations = new register.Counter({
  name: 'business_operations_total',
  help: 'Total number of business operations',
  labelNames: ['operation_type', 'status']
});

const activeConnections = new register.Gauge({
  name: 'active_connections',
  help: 'Number of active connections'
});

const agentHealthStatus = new register.Gauge({
  name: 'agent_health_status',
  help: 'Health status of agent services (1=healthy, 0=unhealthy)',
  labelNames: ['service_name']
});

// Service endpoints to monitor (17-agent ecosystem)
const services = [
  { name: 'agent-core', port: 8000, url: 'http://agent-core:8000' },
  { name: 'api-gateway', port: 8080, url: 'http://api-gateway:8080' },
  { name: 'auth-service', port: 8001, url: 'http://auth-service:8001' },
  { name: 'agent-marketplace', port: 8002, url: 'http://agent-marketplace:8002' },
  { name: 'portfolio-manager', port: 8003, url: 'http://portfolio-manager:8003' },
  { name: 'risk-analyzer', port: 8004, url: 'http://risk-analyzer:8004' },
  { name: 'trade-executor', port: 8005, url: 'http://trade-executor:8005' },
  { name: 'blockchain-service', port: 8006, url: 'http://blockchain-service:8006' },
  { name: 'database', port: 5432, url: 'http://database:5432' },
  { name: 'cache-layer', port: 6379, url: 'http://cache-layer:6379' },
  { name: 'search-service', port: 9200, url: 'http://search-service:9200' },
  { name: 'notification-service', port: 8007, url: 'http://notification-service:8007' },
  { name: 'file-storage', port: 8008, url: 'http://file-storage:8008' },
  { name: 'email-service', port: 8009, url: 'http://email-service:8009' },
  { name: 'analytics-service', port: 8010, url: 'http://analytics-service:8010' },
  { name: 'websocket-service', port: 8011, url: 'http://websocket-service:8011' },
  { name: 'cdn', port: 80, url: 'http://cdn:80' }
];

// Monitor service health
async function monitorServices() {
  const span = tracer.startSpan('monitorServices');
  
  try {
    for (const service of services) {
      const serviceSpan = tracer.startSpan(`check${service.name}`, { childOf: span });
      
      try {
        const startTime = Date.now();
        const response = await fetch(`${service.url}/health`, {
          timeout: 5000,
          signal: AbortSignal.timeout(5000)
        });
        const duration = Date.now() - startTime;
        
        httpRequestDuration
          .labels('GET', `/health/${service.name}`, response.status.toString())
          .observe(duration / 1000);
        
        // Update health status
        if (response.ok) {
          agentHealthStatus.labels(service.name).set(1);
          businessOperations.labels('health_check', 'success').inc();
        } else {
          agentHealthStatus.labels(service.name).set(0);
          businessOperations.labels('health_check', 'failure').inc();
          
          logger.warn(`Service ${service.name} health check failed`, {
            service: service.name,
            status: response.status,
            duration
          });
        }
        
        serviceSpan.setTag('http.status_code', response.status);
        serviceSpan.setTag('http.duration', duration);
        
      } catch (error) {
        agentHealthStatus.labels(service.name).set(0);
        businessOperations.labels('health_check', 'timeout').inc();
        
        logger.error(`Service ${service.name} monitoring error`, {
          service: service.name,
          error: error.message
        });
        
        serviceSpan.setTag('error', true);
        serviceSpan.log({ error: error.message });
      } finally {
        serviceSpan.finish();
      }
    }
  } catch (error) {
    span.setTag('error', true);
    span.log({ error: error.message });
    logger.error('Service monitoring error', { error: error.message });
  } finally {
    span.finish();
  }
}

// APM API endpoints
app.get('/metrics', (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(register.metrics());
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

app.get('/services', (req, res) => {
  const serviceStatus = services.map(service => ({
    name: service.name,
    port: service.port,
    status: 'monitored'
  }));
  
  res.json({ services: serviceStatus });
});

app.get('/apm/dashboard', (req, res) => {
  res.json({
    metrics: {
      totalRequests: register.getSingleMetric('http_request_duration_seconds')?.get().toString(),
      businessOperations: register.getSingleMetric('business_operations_total')?.get().toString(),
      activeConnections: register.getSingleMetric('active_connections')?.get().toString()
    },
    services: services.map(s => ({
      name: s.name,
      health: register.getSingleMetric('agent_health_status')?.get().toString()
    })),
    timestamp: new Date().toISOString()
  });
});

// Start monitoring loop
setInterval(monitorServices, 30000); // Every 30 seconds

// Start server
app.listen(PORT, () => {
  logger.info(`APM Agent started on port ${PORT}`);
  console.log(`APM Agent running on http://localhost:${PORT}`);
  console.log(`Metrics available at http://localhost:${PORT}/metrics`);
  console.log(`Dashboard at http://localhost:${PORT}/apm/dashboard`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('APM Agent shutting down gracefully');
  tracer.close(() => {
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('APM Agent shutting down gracefully');
  tracer.close(() => {
    process.exit(0);
  });
});
