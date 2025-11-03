#!/usr/bin/env python3
"""
Cost Monitoring and Optimization System
Tracks infrastructure costs and provides optimization recommendations
"""

import asyncio
import json
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
from dataclasses import dataclass, asdict
from enum import Enum
import aiohttp
import asyncpg

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class ResourceType(Enum):
    COMPUTE = "compute"
    STORAGE = "storage"
    NETWORK = "network"
    DATABASE = "database"
    CACHE = "cache"
    MESSAGE_QUEUE = "message_queue"
    CDN = "cdn"

class CostAlertLevel(Enum):
    INFO = "info"
    WARNING = "warning"
    CRITICAL = "critical"

@dataclass
class ResourceUsage:
    service_name: str
    resource_type: ResourceType
    current_usage: float
    allocated_capacity: float
    cost_per_hour: float
    utilization_percentage: float
    last_updated: datetime

@dataclass
class CostAlert:
    service_name: str
    resource_type: ResourceType
    level: CostAlertLevel
    message: str
    current_cost: float
    threshold: float
    timestamp: datetime

@dataclass
class OptimizationRecommendation:
    service_name: str
    resource_type: ResourceType
    recommendation_type: str  # "scale_down", "right_size", "schedule_off"
    current_cost: float
    potential_savings: float
    priority: str  # "high", "medium", "low"
    description: str
    implementation_effort: str  # "low", "medium", "high"

class CostMonitor:
    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.cost_thresholds = config.get('cost_thresholds', {})
        self.resource_pricing = self._load_resource_pricing()
        self.usage_history = {}
        self.alerts = []
        self.db_pool = None
        
    def _load_resource_pricing(self) -> Dict[str, float]:
        """Load resource pricing information"""
        return {
            # AWS-style pricing (example rates)
            'compute': {
                'small': 0.05,    # per vCPU hour
                'medium': 0.10,
                'large': 0.20
            },
            'storage': {
                'ssd': 0.10,      # per GB month
                'hdd': 0.05,
                'backup': 0.03
            },
            'network': {
                'ingress': 0.01,  # per GB
                'egress': 0.09,
                'load_balancer': 0.025  # per hour
            },
            'database': {
                'mysql': 0.15,
                'postgres': 0.12,
                'redis': 0.08
            },
            'cache': {
                'redis': 0.05,    # per GB hour
                'memcached': 0.04
            },
            'cdn': {
                'bandwidth': 0.08,  # per GB
                'requests': 0.000001  # per request
            }
        }
        
    async def initialize(self):
        """Initialize database connection"""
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
                
        except Exception as e:
            logger.error(f"Cost monitor initialization failed: {e}")
            
    async def collect_resource_usage(self) -> List[ResourceUsage]:
        """Collect resource usage data from all services"""
        usage_data = []
        
        # Service configurations with resource estimates
        services_config = {
            'agent-core': {
                ResourceType.COMPUTE: {'instances': 2, 'size': 'medium'},
                ResourceType.STORAGE: {'size_gb': 10, 'type': 'ssd'},
                ResourceType.NETWORK: {'ingress_gb': 5, 'egress_gb': 10}
            },
            'api-gateway': {
                ResourceType.COMPUTE: {'instances': 3, 'size': 'small'},
                ResourceType.STORAGE: {'size_gb': 5, 'type': 'ssd'},
                ResourceType.NETWORK: {'ingress_gb': 20, 'egress_gb': 30}
            },
            'auth-service': {
                ResourceType.COMPUTE: {'instances': 2, 'size': 'small'},
                ResourceType.STORAGE: {'size_gb': 5, 'type': 'ssd'}
            },
            'agent-marketplace': {
                ResourceType.COMPUTE: {'instances': 2, 'size': 'medium'},
                ResourceType.STORAGE: {'size_gb': 20, 'type': 'ssd'},
                ResourceType.NETWORK: {'ingress_gb': 10, 'egress_gb': 15}
            },
            'portfolio-manager': {
                ResourceType.COMPUTE: {'instances': 2, 'size': 'large'},
                ResourceType.STORAGE: {'size_gb': 50, 'type': 'ssd'},
                ResourceType.NETWORK: {'ingress_gb': 5, 'egress_gb': 8}
            },
            'risk-analyzer': {
                ResourceType.COMPUTE: {'instances': 3, 'size': 'large'},
                ResourceType.STORAGE: {'size_gb': 30, 'type': 'ssd'},
                ResourceType.NETWORK: {'ingress_gb': 3, 'egress_gb': 5}
            },
            'trade-executor': {
                ResourceType.COMPUTE: {'instances': 2, 'size': 'large'},
                ResourceType.STORAGE: {'size_gb': 15, 'type': 'ssd'},
                ResourceType.NETWORK: {'ingress_gb': 2, 'egress_gb': 3}
            },
            'blockchain-service': {
                ResourceType.COMPUTE: {'instances': 2, 'size': 'large'},
                ResourceType.STORAGE: {'size_gb': 100, 'type': 'hdd'},
                ResourceType.NETWORK: {'ingress_gb': 5, 'egress_gb': 8}
            },
            'database': {
                ResourceType.DATABASE: {'instances': 1, 'size': 'large'},
                ResourceType.STORAGE: {'size_gb': 500, 'type': 'ssd'},
                ResourceType.NETWORK: {'ingress_gb': 20, 'egress_gb': 25}
            },
            'cache-layer': {
                ResourceType.CACHE: {'instances': 1, 'size_gb': 8, 'type': 'redis'},
                ResourceType.NETWORK: {'ingress_gb': 10, 'egress_gb': 12}
            },
            'search-service': {
                ResourceType.COMPUTE: {'instances': 2, 'size': 'medium'},
                ResourceType.STORAGE: {'size_gb': 100, 'type': 'ssd'},
                ResourceType.NETWORK: {'ingress_gb': 5, 'egress_gb': 7}
            },
            'notification-service': {
                ResourceType.COMPUTE: {'instances': 1, 'size': 'small'},
                ResourceType.STORAGE: {'size_gb': 10, 'type': 'ssd'},
                ResourceType.NETWORK: {'ingress_gb': 8, 'egress_gb': 10}
            },
            'file-storage': {
                ResourceType.COMPUTE: {'instances': 1, 'size': 'medium'},
                ResourceType.STORAGE: {'size_gb': 1000, 'type': 'hdd'},
                ResourceType.NETWORK: {'ingress_gb': 50, 'egress_gb': 100}
            },
            'email-service': {
                ResourceType.COMPUTE: {'instances': 1, 'size': 'small'},
                ResourceType.STORAGE: {'size_gb': 5, 'type': 'ssd'},
                ResourceType.NETWORK: {'ingress_gb': 2, 'egress_gb': 15}
            },
            'analytics-service': {
                ResourceType.COMPUTE: {'instances': 2, 'size': 'large'},
                ResourceType.STORAGE: {'size_gb': 200, 'type': 'ssd'},
                ResourceType.NETWORK: {'ingress_gb': 10, 'egress_gb': 15}
            },
            'websocket-service': {
                ResourceType.COMPUTE: {'instances': 2, 'size': 'medium'},
                ResourceType.STORAGE: {'size_gb': 5, 'type': 'ssd'},
                ResourceType.NETWORK: {'ingress_gb': 25, 'egress_gb': 30}
            },
            'cdn': {
                ResourceType.CDN: {'bandwidth_gb': 200, 'requests': 1000000}
            }
        }
        
        for service_name, resources in services_config.items():
            for resource_type, config in resources.items():
                usage = await self._calculate_resource_usage(service_name, resource_type, config)
                if usage:
                    usage_data.append(usage)
                    
        return usage_data
        
    async def _calculate_resource_usage(self, service_name: str, resource_type: ResourceType, 
                                      config: Dict[str, Any]) -> Optional[ResourceUsage]:
        """Calculate resource usage for a specific service and resource type"""
        try:
            current_usage = 0.0
            allocated_capacity = 0.0
            cost_per_hour = 0.0
            
            if resource_type == ResourceType.COMPUTE:
                instances = config.get('instances', 1)
                size = config.get('size', 'medium')
                allocated_capacity = instances
                
                # Simulate current usage (in production, get from monitoring system)
                current_usage = allocated_capacity * 0.7  # 70% utilization
                cost_per_hour = instances * self.resource_pricing['compute'][size]
                
            elif resource_type == ResourceType.STORAGE:
                size_gb = config.get('size_gb', 0)
                storage_type = config.get('type', 'ssd')
                allocated_capacity = size_gb
                current_usage = size_gb * 0.8  # 80% utilization
                cost_per_hour = size_gb * self.resource_pricing['storage'][storage_type] / 30 / 24
                
            elif resource_type == ResourceType.NETWORK:
                ingress_gb = config.get('ingress_gb', 0)
                egress_gb = config.get('egress_gb', 0)
                allocated_capacity = max(ingress_gb, egress_gb)
                current_usage = (ingress_gb + egress_gb) * 0.8  # 80% of daily estimate
                cost_per_hour = ingress_gb * self.resource_pricing['network']['ingress'] + \
                               egress_gb * self.resource_pricing['network']['egress']
                cost_per_hour = cost_per_hour / 24  # Per hour
                
            elif resource_type == ResourceType.DATABASE:
                instances = config.get('instances', 1)
                size = config.get('size', 'large')
                allocated_capacity = instances
                current_usage = instances * 0.6  # 60% utilization
                cost_per_hour = instances * self.resource_pricing['database'][size]
                
            elif resource_type == ResourceType.CACHE:
                size_gb = config.get('size_gb', 0)
                cache_type = config.get('type', 'redis')
                allocated_capacity = size_gb
                current_usage = size_gb * 0.5  # 50% utilization
                cost_per_hour = size_gb * self.resource_pricing['cache'][cache_type]
                
            elif resource_type == ResourceType.CDN:
                bandwidth_gb = config.get('bandwidth_gb', 0)
                requests = config.get('requests', 0)
                allocated_capacity = bandwidth_gb
                current_usage = bandwidth_gb * 0.7  # 70% utilization
                cost_per_hour = bandwidth_gb * self.resource_pricing['cdn']['bandwidth'] + \
                               requests * self.resource_pricing['cdn']['requests']
                cost_per_hour = cost_per_hour / 24  # Per hour
                
            utilization_percentage = (current_usage / allocated_capacity * 100) if allocated_capacity > 0 else 0
            
            return ResourceUsage(
                service_name=service_name,
                resource_type=resource_type,
                current_usage=current_usage,
                allocated_capacity=allocated_capacity,
                cost_per_hour=cost_per_hour,
                utilization_percentage=utilization_percentage,
                last_updated=datetime.utcnow()
            )
            
        except Exception as e:
            logger.error(f"Failed to calculate resource usage for {service_name}: {e}")
            return None
            
    async def analyze_cost_alerts(self, usage_data: List[ResourceUsage]) -> List[CostAlert]:
        """Analyze usage data and generate cost alerts"""
        alerts = []
        
        for usage in usage_data:
            # Check for underutilized resources (potential cost savings)
            if usage.utilization_percentage < 30:  # Less than 30% utilization
                alert_level = CostAlertLevel.CRITICAL if usage.utilization_percentage < 10 else CostAlertLevel.WARNING
                message = f"Resource severely underutilized: {usage.utilization_percentage:.1f}% usage"
                alerts.append(CostAlert(
                    service_name=usage.service_name,
                    resource_type=usage.resource_type,
                    level=alert_level,
                    message=message,
                    current_cost=usage.cost_per_hour * 24 * 30,  # Monthly cost
                    threshold=100.0,  # $100 threshold for alerts
                    timestamp=datetime.utcnow()
                ))
                
            # Check for high-cost resources
            daily_cost = usage.cost_per_hour * 24
            if daily_cost > self.cost_thresholds.get('daily_cost_warning', 50):
                alert_level = CostAlertLevel.CRITICAL if daily_cost > 100 else CostAlertLevel.WARNING
                message = f"High-cost resource: ${daily_cost:.2f}/day"
                alerts.append(CostAlert(
                    service_name=usage.service_name,
                    resource_type=usage.resource_type,
                    level=alert_level,
                    message=message,
                    current_cost=daily_cost,
                    threshold=50.0,
                    timestamp=datetime.utcnow()
                ))
                
            # Check for storage waste
            if usage.resource_type == ResourceType.STORAGE and usage.utilization_percentage < 50:
                message = f"Storage waste detected: {usage.utilization_percentage:.1f}% utilization"
                alerts.append(CostAlert(
                    service_name=usage.service_name,
                    resource_type=usage.resource_type,
                    level=CostAlertLevel.WARNING,
                    message=message,
                    current_cost=usage.cost_per_hour * 24 * 30,
                    threshold=50.0,
                    timestamp=datetime.utcnow()
                ))
                
        self.alerts.extend(alerts)
        return alerts
        
    async def generate_optimization_recommendations(self, usage_data: List[ResourceUsage]) -> List[OptimizationRecommendation]:
        """Generate cost optimization recommendations"""
        recommendations = []
        
        for usage in usage_data:
            # Right-sizing recommendations
            if usage.utilization_percentage < 30:
                potential_savings = usage.cost_per_hour * 24 * 30 * 0.5  # 50% savings
                recommendations.append(OptimizationRecommendation(
                    service_name=usage.service_name,
                    resource_type=usage.resource_type,
                    recommendation_type="scale_down",
                    current_cost=usage.cost_per_hour * 24 * 30,
                    potential_savings=potential_savings,
                    priority="high" if usage.utilization_percentage < 10 else "medium",
                    description=f"Scale down {usage.resource_type.value} resource - currently at {usage.utilization_percentage:.1f}% utilization",
                    implementation_effort="low"
                ))
                
            # Storage optimization
            if usage.resource_type == ResourceType.STORAGE and usage.utilization_percentage < 60:
                potential_savings = usage.cost_per_hour * 24 * 30 * 0.4  # 40% savings
                recommendations.append(OptimizationRecommendation(
                    service_name=usage.service_name,
                    resource_type=usage.resource_type,
                    recommendation_type="optimize_storage",
                    current_cost=usage.cost_per_hour * 24 * 30,
                    potential_savings=potential_savings,
                    priority="medium",
                    description=f"Optimize storage - currently at {usage.utilization_percentage:.1f}% utilization",
                    implementation_effort="medium"
                ))
                
            # Compute scheduling recommendations
            if usage.resource_type == ResourceType.COMPUTE and usage.utilization_percentage < 40:
                potential_savings = usage.cost_per_hour * 24 * 30 * 0.6  # 60% savings
                recommendations.append(OptimizationRecommendation(
                    service_name=usage.service_name,
                    resource_type=usage.resource_type,
                    recommendation_type="schedule_off",
                    current_cost=usage.cost_per_hour * 24 * 30,
                    potential_savings=potential_savings,
                    priority="high",
                    description="Consider scheduled scaling or spot instances for development/test environments",
                    implementation_effort="high"
                ))
                
            # Database optimization
            if usage.resource_type == ResourceType.DATABASE and usage.utilization_percentage < 50:
                potential_savings = usage.cost_per_hour * 24 * 30 * 0.3  # 30% savings
                recommendations.append(OptimizationRecommendation(
                    service_name=usage.service_name,
                    resource_type=usage.resource_type,
                    recommendation_type="database_optimization",
                    current_cost=usage.cost_per_hour * 24 * 30,
                    potential_savings=potential_savings,
                    priority="medium",
                    description="Consider read replicas or database connection pooling optimization",
                    implementation_effort="medium"
                ))
                
        # Remove duplicates and sort by potential savings
        unique_recommendations = []
        seen = set()
        for rec in recommendations:
            key = f"{rec.service_name}_{rec.resource_type}_{rec.recommendation_type}"
            if key not in seen:
                seen.add(key)
                unique_recommendations.append(rec)
                
        return sorted(unique_recommendations, key=lambda x: x.potential_savings, reverse=True)
        
    def generate_cost_report(self, usage_data: List[ResourceUsage], 
                           recommendations: List[OptimizationRecommendation]) -> Dict[str, Any]:
        """Generate comprehensive cost report"""
        total_monthly_cost = sum(usage.cost_per_hour * 24 * 30 for usage in usage_data)
        total_potential_savings = sum(rec.potential_savings for rec in recommendations)
        
        # Group by service
        service_costs = {}
        for usage in usage_data:
            if usage.service_name not in service_costs:
                service_costs[usage.service_name] = {
                    'total_cost': 0,
                    'resources': [],
                    'utilization': []
                }
            service_costs[usage.service_name]['total_cost'] += usage.cost_per_hour * 24 * 30
            service_costs[usage.service_name]['resources'].append({
                'type': usage.resource_type.value,
                'cost': usage.cost_per_hour * 24 * 30,
                'utilization': usage.utilization_percentage
            })
            service_costs[usage.service_name]['utilization'].append(usage.utilization_percentage)
            
        # Calculate average utilization per service
        for service, data in service_costs.items():
            data['avg_utilization'] = sum(data['utilization']) / len(data['utilization'])
            del data['utilization']  # Remove detailed list
            
        # Group by resource type
        resource_type_costs = {}
        for usage in usage_data:
            resource_type = usage.resource_type.value
            if resource_type not in resource_type_costs:
                resource_type_costs[resource_type] = {
                    'total_cost': 0,
                    'services': [],
                    'avg_utilization': []
                }
            resource_type_costs[resource_type]['total_cost'] += usage.cost_per_hour * 24 * 30
            resource_type_costs[resource_type]['services'].append(usage.service_name)
            resource_type_costs[resource_type]['avg_utilization'].append(usage.utilization_percentage)
            
        # Calculate average utilization per resource type
        for resource_type, data in resource_type_costs.items():
            data['avg_utilization'] = sum(data['avg_utilization']) / len(data['avg_utilization'])
            data['services'] = list(set(data['services']))  # Remove duplicates
            
        # Generate summary statistics
        high_cost_services = [(service, data['total_cost']) for service, data in service_costs.items()]
        high_cost_services.sort(key=lambda x: x[1], reverse=True)
        
        underutilized_resources = [
            f"{usage.service_name} ({usage.resource_type.value}) - {usage.utilization_percentage:.1f}%"
            for usage in usage_data if usage.utilization_percentage < 30
        ]
        
        report = {
            'timestamp': datetime.utcnow().isoformat(),
            'summary': {
                'total_monthly_cost': round(total_monthly_cost, 2),
                'total_potential_savings': round(total_potential_savings, 2),
                'savings_percentage': round((total_potential_savings / total_monthly_cost) * 100, 2) if total_monthly_cost > 0 else 0,
                'services_count': len(service_costs),
                'resources_count': len(usage_data)
            },
            'service_breakdown': service_costs,
            'resource_type_breakdown': resource_type_costs,
            'alerts': [asdict(alert) for alert in self.alerts],
            'recommendations': [asdict(rec) for rec in recommendations],
            'cost_optimization_opportunities': {
                'high_cost_services': high_cost_services[:5],
                'underutilized_resources': underutilized_resources
            }
        }
        
        return report
        
    async def save_cost_data(self, usage_data: List[ResourceUsage]):
        """Save cost data to database"""
        if not self.db_pool:
            logger.warning("Database not available, skipping cost data save")
            return
            
        try:
            async with self.db_pool.acquire() as conn:
                await conn.execute("""
                    CREATE TABLE IF NOT EXISTS resource_usage (
                        id SERIAL PRIMARY KEY,
                        service_name VARCHAR(100) NOT NULL,
                        resource_type VARCHAR(50) NOT NULL,
                        current_usage DECIMAL,
                        allocated_capacity DECIMAL,
                        cost_per_hour DECIMAL,
                        utilization_percentage DECIMAL,
                        recorded_at TIMESTAMP DEFAULT NOW()
                    )
                """)
                
                for usage in usage_data:
                    await conn.execute("""
                        INSERT INTO resource_usage 
                        (service_name, resource_type, current_usage, allocated_capacity, 
                         cost_per_hour, utilization_percentage)
                        VALUES ($1, $2, $3, $4, $5, $6)
                    """, usage.service_name, usage.resource_type.value, usage.current_usage,
                        usage.allocated_capacity, usage.cost_per_hour, usage.utilization_percentage)
                        
        except Exception as e:
            logger.error(f"Failed to save cost data: {e}")

# Default cost monitoring configuration
DEFAULT_COST_CONFIG = {
    'cost_thresholds': {
        'daily_cost_warning': 50,
        'daily_cost_critical': 100,
        'utilization_low': 30,
        'utilization_medium': 50
    },
    'database': {
        'host': 'localhost',
        'port': 5432,
        'name': 'monitoring',
        'user': 'postgres',
        'password': ''
    }
}

async def main():
    """Main cost monitoring execution"""
    config = DEFAULT_COST_CONFIG
    
    monitor = CostMonitor(config)
    await monitor.initialize()
    
    # Collect resource usage
    usage_data = await monitor.collect_resource_usage()
    
    # Generate cost alerts
    alerts = await monitor.analyze_cost_alerts(usage_data)
    
    # Generate optimization recommendations
    recommendations = await monitor.generate_optimization_recommendations(usage_data)
    
    # Generate report
    report = monitor.generate_cost_report(usage_data, recommendations)
    
    # Print results
    print(json.dumps(report, indent=2, default=str))
    
    # Save to database
    await monitor.save_cost_data(usage_data)
    
    logger.info(f"Cost monitoring completed. Total monthly cost: ${report['summary']['total_monthly_cost']}")

if __name__ == '__main__':
    asyncio.run(main())
