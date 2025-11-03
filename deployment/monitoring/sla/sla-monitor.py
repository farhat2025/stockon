#!/usr/bin/env python3
"""
SLA Monitoring and Reporting System for 17-agent ecosystem
Tracks service level agreements and generates compliance reports
"""

import asyncio
import json
import logging
import statistics
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
from dataclasses import dataclass, asdict
from enum import Enum
import aiohttp
import asyncpg
import redis.asyncio as redis

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class SLAStatus(Enum):
    MET = "met"
    WARNING = "warning"
    BREACHED = "breached"
    UNKNOWN = "unknown"

@dataclass
class SLARequirement:
    service_name: str
    metric: str
    target_value: float
    comparison: str  # >=, <=, =
    time_window: int  # minutes
    weight: float = 1.0
    critical: bool = False

@dataclass
class SLAResult:
    service_name: str
    metric: str
    actual_value: float
    target_value: float
    status: SLAStatus
    compliance_percentage: float
    time_period: str
    details: Dict[str, Any]

class SLAMonitor:
    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.sla_requirements = self._load_sla_requirements()
        self.db_pool = None
        self.redis_client = None
        self.prometheus_url = config.get('prometheus_url', 'http://localhost:9090')
        
    def _load_sla_requirements(self) -> List[SLARequirement]:
        """Load SLA requirements from configuration"""
        sla_configs = self.config.get('sla', {}).get('requirements', {})
        requirements = []
        
        for service_name, requirements_config in sla_configs.items():
            for metric, metric_config in requirements_config.items():
                requirement = SLARequirement(
                    service_name=service_name,
                    metric=metric,
                    target_value=metric_config['target'],
                    comparison=metric_config.get('comparison', '>='),
                    time_window=metric_config.get('time_window', 60),
                    weight=metric_config.get('weight', 1.0),
                    critical=metric_config.get('critical', False)
                )
                requirements.append(requirement)
                
        return requirements
        
    async def initialize(self):
        """Initialize database and Redis connections"""
        try:
            db_config = self.config.get('database', {})
            if db_config:
                self.db_pool = await asyncpg.create_pool(
                    host=db_config.get('host', 'localhost'),
                    port=db_config.get('port', 5432),
                    database=db_config.get('name', 'monitoring'),
                    user=db_config.get('user', 'postgres'),
                    password=db_config.get('password', ''),
                    min_size=5,
                    max_size=10
                )
                
            redis_config = self.config.get('redis', {})
            if redis_config.get('enabled', False):
                self.redis_client = redis.Redis(
                    host=redis_config.get('host', 'localhost'),
                    port=redis_config.get('port', 6379),
                    decode_responses=True
                )
                
        except Exception as e:
            logger.error(f"SLA Monitor initialization failed: {e}")
            
    async def check_service_sla(self, requirement: SLARequirement) -> SLAResult:
        """Check SLA compliance for a specific requirement"""
        try:
            if requirement.metric == 'uptime':
                result = await self._check_uptime_sla(requirement)
            elif requirement.metric == 'response_time':
                result = await self._check_response_time_sla(requirement)
            elif requirement.metric == 'error_rate':
                result = await self._check_error_rate_sla(requirement)
            elif requirement.metric == 'throughput':
                result = await self._check_throughput_sla(requirement)
            elif requirement.metric == 'availability':
                result = await self._check_availability_sla(requirement)
            else:
                # Default to Prometheus query
                result = await self._check_prometheus_sla(requirement)
                
            return result
            
        except Exception as e:
            logger.error(f"SLA check failed for {requirement.service_name}.{requirement.metric}: {e}")
            return SLAResult(
                service_name=requirement.service_name,
                metric=requirement.metric,
                actual_value=0.0,
                target_value=requirement.target_value,
                status=SLAStatus.UNKNOWN,
                compliance_percentage=0.0,
                time_period=f"{requirement.time_window}m",
                details={'error': str(e)}
            )
            
    async def _check_uptime_sla(self, requirement: SLARequirement) -> SLAResult:
        """Check uptime SLA using Prometheus data"""
        query = f"""
        avg_over_time(up{{job="{requirement.service_name}"}}[{requirement.time_window}m]) * 100
        """
        
        try:
            value = await self._query_prometheus(query)
            status = self._evaluate_sla_status(value, requirement.target_value, requirement.comparison)
            compliance = self._calculate_compliance_percentage(value, requirement.target_value, requirement.comparison)
            
            return SLAResult(
                service_name=requirement.service_name,
                metric='uptime',
                actual_value=value,
                target_value=requirement.target_value,
                status=status,
                compliance_percentage=compliance,
                time_period=f"{requirement.time_window}m",
                details={'query': query}
            )
            
        except Exception as e:
            raise Exception(f"Uptime check failed: {e}")
            
    async def _check_response_time_sla(self, requirement: SLARequirement) -> SLAResult:
        """Check response time SLA using Prometheus data"""
        query = f"""
        histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket{{service_name="{requirement.service_name}"}}[{requirement.time_window}m])) by (le)) * 1000
        """
        
        try:
            value = await self._query_prometheus(query)
            # For response time, lower is better, so comparison is inverted
            status = self._evaluate_sla_status(value, requirement.target_value, '<=' if requirement.comparison == '>=' else requirement.comparison)
            compliance = self._calculate_compliance_percentage(value, requirement.target_value, '<=' if requirement.comparison == '>=' else requirement.comparison)
            
            return SLAResult(
                service_name=requirement.service_name,
                metric='response_time',
                actual_value=value,
                target_value=requirement.target_value,
                status=status,
                compliance_percentage=compliance,
                time_period=f"{requirement.time_window}m",
                details={'query': query, 'unit': 'ms'}
            )
            
        except Exception as e:
            raise Exception(f"Response time check failed: {e}")
            
    async def _check_error_rate_sla(self, requirement: SLARequirement) -> SLAResult:
        """Check error rate SLA using Prometheus data"""
        query = f"""
        rate(http_requests_total{{service_name="{requirement.service_name}",status_code=~"5.."}}[{requirement.time_window}m]) / rate(http_requests_total{{service_name="{requirement.service_name}"}}[{requirement.time_window}m]) * 100
        """
        
        try:
            value = await self._query_prometheus(query)
            # For error rate, lower is better
            status = self._evaluate_sla_status(value, requirement.target_value, '<=' if requirement.comparison == '>=' else requirement.comparison)
            compliance = self._calculate_compliance_percentage(value, requirement.target_value, '<=' if requirement.comparison == '>=' else requirement.comparison)
            
            return SLAResult(
                service_name=requirement.service_name,
                metric='error_rate',
                actual_value=value,
                target_value=requirement.target_value,
                status=status,
                compliance_percentage=compliance,
                time_period=f"{requirement.time_window}m",
                details={'query': query, 'unit': '%'}
            )
            
        except Exception as e:
            raise Exception(f"Error rate check failed: {e}")
            
    async def _check_throughput_sla(self, requirement: SLARequirement) -> SLAResult:
        """Check throughput SLA using Prometheus data"""
        query = f"""
        rate(http_requests_total{{service_name="{requirement.service_name}"}}[{requirement.time_window}m])
        """
        
        try:
            value = await self._query_prometheus(query)
            status = self._evaluate_sla_status(value, requirement.target_value, requirement.comparison)
            compliance = self._calculate_compliance_percentage(value, requirement.target_value, requirement.comparison)
            
            return SLAResult(
                service_name=requirement.service_name,
                metric='throughput',
                actual_value=value,
                target_value=requirement.target_value,
                status=status,
                compliance_percentage=compliance,
                time_period=f"{requirement.time_window}m",
                details={'query': query, 'unit': 'req/s'}
            )
            
        except Exception as e:
            raise Exception(f"Throughput check failed: {e}")
            
    async def _check_availability_sla(self, requirement: SLARequirement) -> SLAResult:
        """Check availability SLA using Prometheus data"""
        # Availability is similar to uptime but more comprehensive
        query = f"""
        (1 - avg_over_time(up{{service_name="{requirement.service_name}"}} == 0)[{requirement.time_window}m]) * 100
        """
        
        try:
            value = await self._query_prometheus(query)
            status = self._evaluate_sla_status(value, requirement.target_value, requirement.comparison)
            compliance = self._calculate_compliance_percentage(value, requirement.target_value, requirement.comparison)
            
            return SLAResult(
                service_name=requirement.service_name,
                metric='availability',
                actual_value=value,
                target_value=requirement.target_value,
                status=status,
                compliance_percentage=compliance,
                time_period=f"{requirement.time_window}m",
                details={'query': query}
            )
            
        except Exception as e:
            raise Exception(f"Availability check failed: {e}")
            
    async def _check_prometheus_sla(self, requirement: SLARequirement) -> SLAResult:
        """Generic Prometheus SLA check"""
        # Construct a generic query based on service and metric
        query = f"avg_over_time({requirement.metric}{{service_name=\"{requirement.service_name}\"}}[{requirement.time_window}m])"
        
        try:
            value = await self._query_prometheus(query)
            status = self._evaluate_sla_status(value, requirement.target_value, requirement.comparison)
            compliance = self._calculate_compliance_percentage(value, requirement.target_value, requirement.comparison)
            
            return SLAResult(
                service_name=requirement.service_name,
                metric=requirement.metric,
                actual_value=value,
                target_value=requirement.target_value,
                status=status,
                compliance_percentage=compliance,
                time_period=f"{requirement.time_window}m",
                details={'query': query}
            )
            
        except Exception as e:
            raise Exception(f"Prometheus check failed: {e}")
            
    async def _query_prometheus(self, query: str) -> float:
        """Query Prometheus API"""
        async with aiohttp.ClientSession() as session:
            params = {'query': query}
            async with session.get(f"{self.prometheus_url}/api/v1/query", params=params) as response:
                if response.status != 200:
                    raise Exception(f"Prometheus query failed: {response.status}")
                    
                data = await response.json()
                if not data['data']['result']:
                    return 0.0
                    
                result = data['data']['result'][0]
                return float(result['value'][1])
                
    def _evaluate_sla_status(self, actual: float, target: float, comparison: str) -> SLAStatus:
        """Evaluate SLA status based on actual vs target values"""
        if comparison == '>=':
            if actual >= target:
                return SLAStatus.MET
            elif actual >= target * 0.9:  # 10% tolerance
                return SLAStatus.WARNING
            else:
                return SLAStatus.BREACHED
                
        elif comparison == '<=':
            if actual <= target:
                return SLAStatus.MET
            elif actual <= target * 1.1:  # 10% tolerance
                return SLAStatus.WARNING
            else:
                return SLAStatus.BREACHED
                
        elif comparison == '=':
            tolerance = target * 0.05  # 5% tolerance
            if abs(actual - target) <= tolerance:
                return SLAStatus.MET
            elif abs(actual - target) <= tolerance * 2:
                return SLAStatus.WARNING
            else:
                return SLAStatus.BREACHED
                
        return SLAStatus.UNKNOWN
        
    def _calculate_compliance_percentage(self, actual: float, target: float, comparison: str) -> float:
        """Calculate SLA compliance percentage"""
        if comparison == '>=':
            return min(100, (actual / target) * 100)
        elif comparison == '<=':
            return min(100, (target / actual) * 100) if actual > 0 else 0
        elif comparison == '=':
            deviation = abs(actual - target) / target
            return max(0, (1 - deviation) * 100)
        return 0
        
    async def check_all_slas(self) -> List[SLAResult]:
        """Check all configured SLA requirements"""
        tasks = []
        for requirement in self.sla_requirements:
            task = self.check_service_sla(requirement)
            tasks.append(task)
            
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        # Filter out exceptions
        sla_results = []
        for result in results:
            if isinstance(result, SLAResult):
                sla_results.append(result)
            else:
                logger.error(f"SLA check exception: {result}")
                
        return sla_results
        
    def generate_sla_report(self, results: List[SLAResult], period: str = "1h") -> Dict[str, Any]:
        """Generate comprehensive SLA report"""
        total_requirements = len(results)
        met_count = sum(1 for r in results if r.status == SLAStatus.MET)
        warning_count = sum(1 for r in results if r.status == SLAStatus.WARNING)
        breached_count = sum(1 for r in results if r.status == SLAStatus.BREACHED)
        unknown_count = sum(1 for r in results if r.status == SLAStatus.UNKNOWN)
        
        # Calculate weighted compliance
        weighted_scores = []
        for result in results:
            weight = next((r.weight for r in self.sla_requirements 
                          if r.service_name == result.service_name and r.metric == result.metric), 1.0)
            weighted_scores.append(result.compliance_percentage * weight)
            
        overall_compliance = statistics.mean(weighted_scores) if weighted_scores else 0
        
        # Service-level summary
        service_summary = {}
        for result in results:
            if result.service_name not in service_summary:
                service_summary[result.service_name] = {
                    'requirements': 0, 'met': 0, 'warning': 0, 'breached': 0, 'compliance': 0
                }
                
            service_summary[result.service_name]['requirements'] += 1
            service_summary[result.service_name][result.status.value] += 1
            
        # Calculate per-service compliance
        for service_name, summary in service_summary.items():
            total_req = summary['requirements']
            if total_req > 0:
                summary['compliance'] = round(
                    ((summary['met'] + summary['warning'] * 0.5) / total_req) * 100, 2
                )
                
        report = {
            'timestamp': datetime.utcnow().isoformat(),
            'period': period,
            'overall_status': self._determine_overall_sla_status(results),
            'compliance_percentage': round(overall_compliance, 2),
            'summary': {
                'total_requirements': total_requirements,
                'met': met_count,
                'warning': warning_count,
                'breached': breached_count,
                'unknown': unknown_count,
                'success_rate': round((met_count / total_requirements) * 100, 2) if total_requirements > 0 else 0
            },
            'service_summary': service_summary,
            'details': []
        }
        
        for result in results:
            report['details'].append(asdict(result))
            
        return report
        
    def _determine_overall_sla_status(self, results: List[SLAResult]) -> str:
        """Determine overall SLA status"""
        if not results:
            return 'unknown'
            
        critical_breaches = sum(1 for r in results if r.status == SLAStatus.BREACHED and 
                               any(req.service_name == r.service_name and req.metric == r.metric and req.critical 
                                   for req in self.sla_requirements))
        
        if critical_breaches > 0:
            return 'breached'
        elif any(r.status == SLAStatus.BREACHED for r in results):
            return 'warning'
        elif any(r.status == SLAStatus.WARNING for r in results):
            return 'warning'
        else:
            return 'met'
            
    async def save_sla_data(self, results: List[SLAResult]):
        """Save SLA data to database"""
        if not self.db_pool:
            logger.warning("Database not available, skipping SLA data save")
            return
            
        try:
            async with self.db_pool.acquire() as conn:
                await conn.execute("""
                    CREATE TABLE IF NOT EXISTS sla_results (
                        id SERIAL PRIMARY KEY,
                        service_name VARCHAR(100) NOT NULL,
                        metric VARCHAR(100) NOT NULL,
                        actual_value DECIMAL,
                        target_value DECIMAL,
                        status VARCHAR(20),
                        compliance_percentage DECIMAL,
                        time_period VARCHAR(20),
                        details JSONB,
                        created_at TIMESTAMP DEFAULT NOW()
                    )
                """)
                
                for result in results:
                    await conn.execute("""
                        INSERT INTO sla_results 
                        (service_name, metric, actual_value, target_value, status, 
                         compliance_percentage, time_period, details)
                        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                    """, result.service_name, result.metric, result.actual_value, 
                        result.target_value, result.status.value, result.compliance_percentage,
                        result.time_period, json.dumps(result.details))
                        
        except Exception as e:
            logger.error(f"Failed to save SLA data: {e}")
            
    async def get_historical_sla_data(self, service_name: str = None, days: int = 30) -> List[Dict[str, Any]]:
        """Get historical SLA data for reporting"""
        if not self.db_pool:
            return []
            
        try:
            async with self.db_pool.acquire() as conn:
                if service_name:
                    rows = await conn.fetch("""
                        SELECT * FROM sla_results 
                        WHERE service_name = $1 
                        AND created_at > NOW() - INTERVAL '%s days'
                        ORDER BY created_at DESC
                    """, service_name, days)
                else:
                    rows = await conn.fetch("""
                        SELECT * FROM sla_results 
                        WHERE created_at > NOW() - INTERVAL '%s days'
                        ORDER BY created_at DESC
                    """, days)
                    
                return [dict(row) for row in rows]
                
        except Exception as e:
            logger.error(f"Failed to get historical SLA data: {e}")
            return []

# Default SLA configuration
DEFAULT_SLA_CONFIG = {
    'sla': {
        'requirements': {
            'agent-core': {
                'uptime': {'target': 99.9, 'comparison': '>=', 'time_window': 60, 'critical': True},
                'response_time': {'target': 500, 'comparison': '<=', 'time_window': 15, 'critical': True},
                'error_rate': {'target': 0.1, 'comparison': '<=', 'time_window': 15, 'critical': True}
            },
            'api-gateway': {
                'uptime': {'target': 99.9, 'comparison': '>=', 'time_window': 60, 'critical': True},
                'response_time': {'target': 200, 'comparison': '<=', 'time_window': 15, 'critical': True},
                'throughput': {'target': 100, 'comparison': '>=', 'time_window': 15, 'critical': False}
            },
            'auth-service': {
                'uptime': {'target': 99.9, 'comparison': '>=', 'time_window': 60, 'critical': True},
                'response_time': {'target': 300, 'comparison': '<=', 'time_window': 15, 'critical': True},
                'error_rate': {'target': 0.05, 'comparison': '<=', 'time_window': 15, 'critical': True}
            },
            'database': {
                'availability': {'target': 99.95, 'comparison': '>=', 'time_window': 60, 'critical': True},
                'query_time': {'target': 100, 'comparison': '<=', 'time_window': 15, 'critical': True},
                'connection_count': {'target': 80, 'comparison': '<=', 'time_window': 15, 'critical': False}
            }
        }
    },
    'prometheus_url': 'http://localhost:9090',
    'database': {
        'host': 'localhost',
        'port': 5432,
        'name': 'monitoring',
        'user': 'postgres',
        'password': ''
    },
    'redis': {
        'enabled': False,
        'host': 'localhost',
        'port': 6379
    }
}

async def main():
    """Main SLA monitoring execution"""
    config = DEFAULT_SLA_CONFIG
    
    monitor = SLAMonitor(config)
    await monitor.initialize()
    
    # Check all SLAs
    results = await monitor.check_all_slas()
    
    # Generate report
    report = monitor.generate_sla_report(results)
    
    # Print results
    print(json.dumps(report, indent=2, default=str))
    
    # Save to database
    await monitor.save_sla_data(results)
    
    logger.info(f"SLA monitoring completed. Overall compliance: {report['compliance_percentage']}%")

if __name__ == '__main__':
    asyncio.run(main())
