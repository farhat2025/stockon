#!/usr/bin/env python3
"""
Comprehensive health check system for 17-agent ecosystem
Provides centralized health monitoring and alerting
"""

import asyncio
import json
import logging
import time
import aiohttp
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any
from dataclasses import dataclass, asdict
from enum import Enum
import redis
import psycopg2
import docker
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class ServiceStatus(Enum):
    HEALTHY = "healthy"
    UNHEALTHY = "unhealthy"
    WARNING = "warning"
    UNKNOWN = "unknown"
    DEGRADED = "degraded"

@dataclass
class HealthCheckResult:
    service_name: str
    status: ServiceStatus
    response_time: float
    details: Dict[str, Any]
    timestamp: datetime
    critical: bool = False

class ServiceHealthChecker:
    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.services = config.get('services', {})
        self.alert_thresholds = config.get('thresholds', {})
        self.redis_client = None
        self.docker_client = None
        self.db_connections = {}
        
    async def initialize(self):
        """Initialize connections and clients"""
        try:
            # Redis connection for caching
            redis_config = self.config.get('redis', {})
            if redis_config.get('enabled', False):
                self.redis_client = redis.Redis(
                    host=redis_config.get('host', 'localhost'),
                    port=redis_config.get('port', 6379),
                    decode_responses=True
                )
                
            # Docker client for container health
            try:
                self.docker_client = docker.from_env()
            except Exception as e:
                logger.warning(f"Docker client initialization failed: {e}")
                
        except Exception as e:
            logger.error(f"Health checker initialization failed: {e}")
            
    async def check_service_health(self, service_name: str, service_config: Dict[str, Any]) -> HealthCheckResult:
        """Check health of a specific service"""
        start_time = time.time()
        status = ServiceStatus.UNKNOWN
        details = {}
        
        try:
            port = service_config.get('port')
            health_endpoint = service_config.get('health_endpoint', '/health')
            critical = service_config.get('critical', False)
            
            # Basic HTTP health check
            if port:
                url = f"http://localhost:{port}{health_endpoint}"
                try:
                    async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=10)) as session:
                        async with session.get(url) as response:
                            response_time = time.time() - start_time
                            
                            if response.status == 200:
                                try:
                                    response_data = await response.json()
                                    details.update(response_data)
                                except:
                                    pass
                                    
                                # Determine health based on response time
                                if response_time < 1.0:
                                    status = ServiceStatus.HEALTHY
                                elif response_time < 3.0:
                                    status = ServiceStatus.DEGRADED
                                else:
                                    status = ServiceStatus.WARNING
                                    
                                details['http_status'] = response.status
                                details['response_time_ms'] = round(response_time * 1000, 2)
                                
                            else:
                                status = ServiceStatus.UNHEALTHY
                                details['http_status'] = response.status
                                details['error'] = f"HTTP {response.status}"
                                
                except asyncio.TimeoutError:
                    status = ServiceStatus.UNHEALTHY
                    details['error'] = 'Timeout'
                except Exception as e:
                    status = ServiceStatus.UNKNOWN
                    details['error'] = str(e)
                    
            # Service-specific checks
            details.update(await self._check_service_specific(service_name, service_config))
            
        except Exception as e:
            logger.error(f"Health check failed for {service_name}: {e}")
            status = ServiceStatus.UNKNOWN
            details['error'] = str(e)
            
        finally:
            response_time = time.time() - start_time
            
        return HealthCheckResult(
            service_name=service_name,
            status=status,
            response_time=response_time,
            details=details,
            timestamp=datetime.utcnow(),
            critical=critical
        )
        
    async def _check_service_specific(self, service_name: str, config: Dict[str, Any]) -> Dict[str, Any]:
        """Service-specific health checks"""
        results = {}
        
        # Database checks
        if service_name == 'database':
            results.update(await self._check_database_health())
            
        # Cache checks
        elif service_name == 'cache-layer':
            results.update(await self._check_cache_health())
            
        # Search service checks
        elif service_name == 'search-service':
            results.update(await self._check_search_health())
            
        # Docker container checks
        if self.docker_client:
            try:
                container = self.docker_client.containers.get(service_name)
                results['container_status'] = container.status
                results['container_health'] = container.attrs.get('State', {}).get('Health', {})
            except:
                pass
                
        return results
        
    async def _check_database_health(self) -> Dict[str, Any]:
        """Check database health"""
        results = {'database_checks': {}}
        
        try:
            # PostgreSQL specific checks
            conn = psycopg2.connect(
                host=self.config.get('database', {}).get('host', 'localhost'),
                port=self.config.get('database', {}).get('port', 5432),
                database=self.config.get('database', {}).get('name', 'postgres'),
                user=self.config.get('database', {}).get('user', 'postgres'),
                password=self.config.get('database', {}).get('password', '')
            )
            
            cursor = conn.cursor()
            
            # Check connection
            cursor.execute("SELECT 1")
            results['database_checks']['connection'] = 'ok'
            
            # Check active connections
            cursor.execute("SELECT count(*) FROM pg_stat_activity")
            active_connections = cursor.fetchone()[0]
            results['database_checks']['active_connections'] = active_connections
            
            # Check database size
            cursor.execute("SELECT pg_database_size(current_database())")
            db_size = cursor.fetchone()[0]
            results['database_checks']['database_size_mb'] = round(db_size / 1024 / 1024, 2)
            
            # Check slow queries
            cursor.execute("SELECT count(*) FROM pg_stat_activity WHERE state = 'active' AND query_start < now() - interval '10 seconds'")
            slow_queries = cursor.fetchone()[0]
            results['database_checks']['slow_queries'] = slow_queries
            
            conn.close()
            results['database_status'] = 'healthy' if slow_queries < 5 else 'warning'
            
        except Exception as e:
            results['database_status'] = 'error'
            results['database_error'] = str(e)
            
        return results
        
    async def _check_cache_health(self) -> Dict[str, Any]:
        """Check cache health"""
        results = {'cache_checks': {}}
        
        if self.redis_client:
            try:
                # Check connection
                self.redis_client.ping()
                results['cache_checks']['connection'] = 'ok'
                
                # Check memory usage
                info = self.redis_client.info('memory')
                used_memory = info.get('used_memory', 0)
                max_memory = info.get('maxmemory', 0)
                
                results['cache_checks']['memory_usage_mb'] = round(used_memory / 1024 / 1024, 2)
                if max_memory > 0:
                    memory_percent = (used_memory / max_memory) * 100
                    results['cache_checks']['memory_usage_percent'] = round(memory_percent, 2)
                    
                # Check connected clients
                results['cache_checks']['connected_clients'] = info.get('connected_clients', 0)
                
                results['cache_status'] = 'healthy'
                
            except Exception as e:
                results['cache_status'] = 'error'
                results['cache_error'] = str(e)
                
        return results
        
    async def _check_search_health(self) -> Dict[str, Any]:
        """Check search service health"""
        results = {'search_checks': {}}
        
        try:
            url = f"http://localhost:9200/_cluster/health"
            async with aiohttp.ClientSession() as session:
                async with session.get(url) as response:
                    if response.status == 200:
                        health_data = await response.json()
                        results['search_checks']['cluster_status'] = health_data.get('status')
                        results['search_checks']['number_of_nodes'] = health_data.get('number_of_nodes')
                        results['search_checks']['active_shards'] = health_data.get('active_shards')
                        results['search_status'] = 'healthy' if health_data.get('status') == 'green' else 'warning'
                    else:
                        results['search_status'] = 'error'
                        
        except Exception as e:
            results['search_status'] = 'error'
            results['search_error'] = str(e)
            
        return results
        
    async def check_all_services(self) -> List[HealthCheckResult]:
        """Check health of all configured services"""
        tasks = []
        for service_name, service_config in self.services.items():
            task = self.check_service_health(service_name, service_config)
            tasks.append(task)
            
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        # Filter out exceptions and convert to HealthCheckResult
        health_results = []
        for result in results:
            if isinstance(result, HealthCheckResult):
                health_results.append(result)
            else:
                logger.error(f"Health check exception: {result}")
                
        return health_results
        
    def generate_health_report(self, results: List[HealthCheckResult]) -> Dict[str, Any]:
        """Generate comprehensive health report"""
        total_services = len(results)
        healthy_count = sum(1 for r in results if r.status == ServiceStatus.HEALTHY)
        warning_count = sum(1 for r in results if r.status == ServiceStatus.WARNING)
        unhealthy_count = sum(1 for r in results if r.status == ServiceStatus.UNHEALTHY)
        degraded_count = sum(1 for r in results if r.status == ServiceStatus.DEGRADED)
        critical_issues = sum(1 for r in results if r.critical and r.status in [ServiceStatus.UNHEALTHY, ServiceStatus.WARNING])
        
        report = {
            'timestamp': datetime.utcnow().isoformat(),
            'overall_status': self._determine_overall_status(results),
            'summary': {
                'total_services': total_services,
                'healthy': healthy_count,
                'warning': warning_count,
                'unhealthy': unhealthy_count,
                'degraded': degraded_count,
                'critical_issues': critical_issues,
                'availability_percent': round((healthy_count / total_services) * 100, 2) if total_services > 0 else 0
            },
            'services': {}
        }
        
        for result in results:
            report['services'][result.service_name] = {
                'status': result.status.value,
                'response_time_ms': round(result.response_time * 1000, 2),
                'critical': result.critical,
                'details': result.details
            }
            
        return report
        
    def _determine_overall_status(self, results: List[HealthCheckResult]) -> str:
        """Determine overall system health"""
        if not results:
            return 'unknown'
            
        critical_unhealthy = any(r.critical and r.status == ServiceStatus.UNHEALTHY for r in results)
        critical_warning = any(r.critical and r.status == ServiceStatus.WARNING for r in results)
        
        if critical_unhealthy:
            return 'critical'
        elif critical_warning:
            return 'warning'
        elif any(r.status == ServiceStatus.UNHEALTHY for r in results):
            return 'degraded'
        else:
            return 'healthy'
            
    async def send_alerts(self, results: List[HealthCheckResult]):
        """Send alerts for unhealthy services"""
        for result in results:
            if result.status in [ServiceStatus.UNHEALTHY, ServiceStatus.WARNING] and result.critical:
                await self._send_service_alert(result)
                
    async def _send_service_alert(self, result: HealthCheckResult):
        """Send alert for specific service"""
        try:
            alert_config = self.config.get('alerts', {})
            
            # Send email alert
            if alert_config.get('email', {}).get('enabled', False):
                await self._send_email_alert(result)
                
            # Send Slack alert
            if alert_config.get('slack', {}).get('enabled', False):
                await self._send_slack_alert(result)
                
        except Exception as e:
            logger.error(f"Failed to send alert for {result.service_name}: {e}")
            
    async def _send_email_alert(self, result: HealthCheckResult):
        """Send email alert"""
        config = self.config.get('alerts', {}).get('email', {})
        
        msg = MIMEMultipart()
        msg['From'] = config.get('from_address', 'alerts@example.com')
        msg['To'] = ', '.join(config.get('recipients', []))
        msg['Subject'] = f"Service Alert: {result.service_name} is {result.status.value}"
        
        body = f"""
        Service Alert for 17-Agent Ecosystem
        
        Service: {result.service_name}
        Status: {result.status.value}
        Response Time: {result.response_time:.2f}s
        Critical: {result.critical}
        Timestamp: {result.timestamp.isoformat()}
        
        Details:
        {json.dumps(result.details, indent=2)}
        
        This is an automated alert from the monitoring system.
        """
        
        msg.attach(MIMEText(body, 'plain'))
        
        server = smtplib.SMTP(config.get('smtp_host'), config.get('smtp_port', 587))
        server.starttls()
        server.login(config.get('username'), config.get('password'))
        text = msg.as_string()
        server.sendmail(config.get('from_address'), config.get('recipients', []), text)
        server.quit()
        
    async def _send_slack_alert(self, result: HealthCheckResult):
        """Send Slack alert"""
        config = self.config.get('alerts', {}).get('slack', {})
        
        payload = {
            "channel": config.get('channel', '#alerts'),
            "username": "Health Check Alert",
            "text": f":warning: Service Alert: {result.service_name} is {result.status.value}",
            "attachments": [
                {
                    "color": "danger" if result.status == ServiceStatus.UNHEALTHY else "warning",
                    "fields": [
                        {"title": "Service", "value": result.service_name, "short": True},
                        {"title": "Status", "value": result.status.value, "short": True},
                        {"title": "Response Time", "value": f"{result.response_time:.2f}s", "short": True},
                        {"title": "Critical", "value": str(result.critical), "short": True}
                    ]
                }
            ]
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.post(config.get('webhook_url'), json=payload) as response:
                if response.status != 200:
                    logger.error(f"Failed to send Slack alert: {response.status}")

async def main():
    """Main health check execution"""
    config = {
        'services': {
            'agent-core': {'port': 8000, 'critical': True},
            'api-gateway': {'port': 8080, 'critical': True},
            'auth-service': {'port': 8001, 'critical': True},
            'agent-marketplace': {'port': 8002, 'critical': True},
            'portfolio-manager': {'port': 8003, 'critical': True},
            'risk-analyzer': {'port': 8004, 'critical': True},
            'trade-executor': {'port': 8005, 'critical': True},
            'blockchain-service': {'port': 8006, 'critical': True},
            'database': {'port': 5432, 'critical': True},
            'cache-layer': {'port': 6379, 'critical': False},
            'search-service': {'port': 9200, 'critical': False},
            'notification-service': {'port': 8007, 'critical': False},
            'file-storage': {'port': 8008, 'critical': False},
            'email-service': {'port': 8009, 'critical': False},
            'analytics-service': {'port': 8010, 'critical': False},
            'websocket-service': {'port': 8011, 'critical': False},
            'cdn': {'port': 80, 'critical': False}
        },
        'thresholds': {
            'response_time_warning': 1.0,
            'response_time_critical': 3.0
        },
        'database': {
            'host': 'localhost',
            'port': 5432,
            'name': 'postgres',
            'user': 'postgres',
            'password': ''
        },
        'redis': {
            'enabled': False,
            'host': 'localhost',
            'port': 6379
        },
        'alerts': {
            'email': {
                'enabled': False,
                'smtp_host': 'smtp.example.com',
                'smtp_port': 587,
                'from_address': 'alerts@example.com',
                'recipients': ['admin@example.com']
            },
            'slack': {
                'enabled': False,
                'webhook_url': 'https://hooks.slack.com/services/...',
                'channel': '#alerts'
            }
        }
    }
    
    checker = ServiceHealthChecker(config)
    await checker.initialize()
    
    # Check all services
    results = await checker.check_all_services()
    
    # Generate report
    report = checker.generate_health_report(results)
    
    # Print results
    print(json.dumps(report, indent=2, default=str))
    
    # Send alerts if needed
    await checker.send_alerts(results)
    
    # Save to file
    with open('/tmp/health-report.json', 'w') as f:
        json.dump(report, f, indent=2, default=str)
    
    logger.info(f"Health check completed. Overall status: {report['overall_status']}")

if __name__ == '__main__':
    asyncio.run(main())
