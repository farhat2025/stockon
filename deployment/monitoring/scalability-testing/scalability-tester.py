#!/usr/bin/env python3
"""
Scalability Testing Framework
Tests system scalability and performance under various load conditions
"""

import asyncio
import aiohttp
import json
import time
import statistics
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
from dataclasses import dataclass, asdict
from enum import Enum
import numpy as np
import matplotlib.pyplot as plt
import pandas as pd

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class LoadPattern(Enum):
    CONSTANT = "constant"
    RAMP_UP = "ramp_up"
    RAMP_DOWN = "ramp_down"
    STEP = "step"
    SPIKE = "spike"
    BURST = "burst"

class TestType(Enum):
    LOAD_TEST = "load_test"
    STRESS_TEST = "stress_test"
    SPKE_TEST = "spike_test"
    VOLUME_TEST = "volume_test"
    ENDURANCE_TEST = "endurance_test"

@dataclass
class TestConfiguration:
    test_name: str
    test_type: TestType
    target_services: List[str]
    load_pattern: LoadPattern
    duration_minutes: int
    ramp_up_minutes: int
    ramp_down_minutes: int
    max_users: int
    requests_per_second: int
    concurrency: int
    think_time_seconds: float
    endpoints: List[Dict[str, Any]]

@dataclass
class PerformanceMetrics:
    timestamp: datetime
    service_name: str
    endpoint: str
    response_time_ms: float
    status_code: int
    request_size_bytes: int
    response_size_bytes: int
    user_id: Optional[str] = None
    error_message: Optional[str] = None

@dataclass
class TestResults:
    test_config: TestConfiguration
    start_time: datetime
    end_time: Optional[datetime]
    total_requests: int
    successful_requests: int
    failed_requests: int
    average_response_time: float
    median_response_time: float
    p95_response_time: float
    p99_response_time: float
    min_response_time: float
    max_response_time: float
    requests_per_second: float
    error_rate: float
    availability: float
    throughput_mb_per_second: float
    metrics: List[PerformanceMetrics]
    errors: List[Dict[str, Any]]

class ScalabilityTester:
    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.target_endpoints = config.get('endpoints', {})
        self.authentication = config.get('authentication', {})
        self.test_results = []
        
    def create_test_config(self, test_name: str, test_type: TestType, 
                          load_pattern: LoadPattern, **kwargs) -> TestConfiguration:
        """Create test configuration"""
        return TestConfiguration(
            test_name=test_name,
            test_type=test_type,
            target_services=kwargs.get('target_services', ['api-gateway']),
            load_pattern=load_pattern,
            duration_minutes=kwargs.get('duration_minutes', 30),
            ramp_up_minutes=kwargs.get('ramp_up_minutes', 5),
            ramp_down_minutes=kwargs.get('ramp_down_minutes', 5),
            max_users=kwargs.get('max_users', 100),
            requests_per_second=kwargs.get('requests_per_second', 50),
            concurrency=kwargs.get('concurrency', 20),
            think_time_seconds=kwargs.get('think_time_seconds', 1.0),
            endpoints=kwargs.get('endpoints', [
                {'path': '/health', 'method': 'GET', 'weight': 10},
                {'path': '/api/agents', 'method': 'GET', 'weight': 20},
                {'path': '/api/portfolio', 'method': 'GET', 'weight': 15}
            ])
        )
        
    async def execute_load_test(self, config: TestConfiguration) -> TestResults:
        """Execute load test"""
        logger.info(f"Starting load test: {config.test_name}")
        
        start_time = datetime.utcnow()
        metrics = []
        errors = []
        semaphore = asyncio.Semaphore(config.concurrency)
        
        async with aiohttp.ClientSession(
            timeout=aiohttp.ClientTimeout(total=30),
            connector=aiohttp.TCPConnector(limit=config.concurrency * 2)
        ) as session:
            
            # Generate load based on pattern
            load_generator = self._generate_load_pattern(config)
            end_time = start_time + timedelta(minutes=config.duration_minutes)
            
            task_id = 0
            while datetime.utcnow() < end_time:
                current_time = datetime.utcnow()
                elapsed_minutes = (current_time - start_time).total_seconds() / 60
                
                # Determine target load
                target_load = next(load_generator, config.max_users)
                current_rps = target_load / config.think_time_seconds
                
                # Create concurrent requests
                tasks = []
                for i in range(min(target_load, config.concurrency)):
                    task = asyncio.create_task(
                        self._execute_request(session, config, semaphore, task_id)
                    )
                    tasks.append(task)
                    task_id += 1
                    
                # Wait for batch completion
                batch_results = await asyncio.gather(*tasks, return_exceptions=True)
                
                # Process results
                for result in batch_results:
                    if isinstance(result, PerformanceMetrics):
                        metrics.append(result)
                    elif isinstance(result, Exception):
                        errors.append({
                            'timestamp': datetime.utcnow(),
                            'error': str(result),
                            'type': type(result).__name__
                        })
                        
                # Rate limiting
                await asyncio.sleep(1.0)
                
                # Progress logging
                if len(metrics) % 100 == 0:
                    logger.info(f"Processed {len(metrics)} requests")
                    
        end_time = datetime.utcnow()
        
        # Calculate results
        results = self._calculate_results(config, start_time, end_time, metrics, errors)
        self.test_results.append(results)
        
        logger.info(f"Load test completed: {results.successful_requests}/{results.total_requests} successful")
        
        return results
        
    async def _execute_request(self, session: aiohttp.ClientSession, config: TestConfiguration,
                             semaphore: asyncio.Semaphore, request_id: int) -> PerformanceMetrics:
        """Execute a single request"""
        async with semaphore:
            try:
                # Select endpoint based on weights
                endpoint = self._select_endpoint(config.endpoints)
                
                # Prepare request
                url = self._build_url(endpoint['path'])
                headers = {'User-Agent': f'LoadTester/{request_id}'}
                
                # Add authentication if configured
                if self.authentication.get('enabled', False):
                    token = await self._get_auth_token()
                    headers['Authorization'] = f'Bearer {token}'
                    
                # Prepare request data
                data = self._prepare_request_data(endpoint)
                request_size = len(json.dumps(data)) if data else 0
                
                # Make request
                start_time = time.time()
                method = endpoint['method'].upper()
                
                if method == 'GET':
                    async with session.get(url, headers=headers) as response:
                        response_text = await response.text()
                        status_code = response.status
                        response_size = len(response_text)
                elif method == 'POST':
                    async with session.post(url, json=data, headers=headers) as response:
                        response_text = await response.text()
                        status_code = response.status
                        response_size = len(response_text)
                elif method == 'PUT':
                    async with session.put(url, json=data, headers=headers) as response:
                        response_text = await response.text()
                        status_code = response.status
                        response_size = len(response_text)
                else:
                    raise ValueError(f"Unsupported method: {method}")
                    
                end_time = time.time()
                response_time = (end_time - start_time) * 1000  # Convert to ms
                
                return PerformanceMetrics(
                    timestamp=datetime.utcnow(),
                    service_name='api-gateway',
                    endpoint=endpoint['path'],
                    response_time_ms=response_time,
                    status_code=status_code,
                    request_size_bytes=request_size,
                    response_size_bytes=response_size
                )
                
            except Exception as e:
                logger.error(f"Request failed: {e}")
                return PerformanceMetrics(
                    timestamp=datetime.utcnow(),
                    service_name='api-gateway',
                    endpoint=endpoint['path'] if 'endpoint' in locals() else 'unknown',
                    response_time_ms=0,
                    status_code=0,
                    request_size_bytes=0,
                    response_size_bytes=0,
                    error_message=str(e)
                )
                
    def _generate_load_pattern(self, config: TestConfiguration):
        """Generate load pattern based on configuration"""
        elapsed = 0
        duration = config.duration_minutes
        max_load = config.max_users
        
        if config.load_pattern == LoadPattern.CONSTANT:
            while elapsed < duration:
                yield max_load
                elapsed += 1
                
        elif config.load_pattern == LoadPattern.RAMP_UP:
            ramp_steps = config.ramp_up_minutes
            step_increment = max_load // ramp_steps if ramp_steps > 0 else max_load
            
            for i in range(ramp_steps):
                yield (i + 1) * step_increment
                elapsed += 1
                
            # Maintain peak load
            remaining = duration - ramp_steps
            for _ in range(remaining):
                yield max_load
                elapsed += 1
                
        elif config.load_pattern == LoadPattern.RAMP_DOWN:
            ramp_steps = config.ramp_down_minutes
            step_decrement = max_load // ramp_steps if ramp_steps > 0 else max_load
            
            # Start with peak load
            peak_duration = duration - ramp_steps
            for _ in range(peak_duration):
                yield max_load
                elapsed += 1
                
            # Ramp down
            for i in range(ramp_steps):
                yield max_load - ((i + 1) * step_decrement)
                elapsed += 1
                
        elif config.load_pattern == LoadPattern.SPIKE:
            normal_load = max_load // 4
            spike_load = max_load
            
            # Alternate between normal and spike load
            for i in range(duration):
                if i % 2 == 0:
                    yield normal_load
                else:
                    yield spike_load
                elapsed += 1
                
        else:
            # Default to constant
            yield max_load
            
    def _select_endpoint(self, endpoints: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Select endpoint based on weights"""
        if not endpoints:
            return {'path': '/health', 'method': 'GET', 'weight': 1}
            
        # Calculate total weight
        total_weight = sum(endpoint['weight'] for endpoint in endpoints)
        
        # Generate random number
        import random
        random_value = random.uniform(0, total_weight)
        
        # Find selected endpoint
        cumulative_weight = 0
        for endpoint in endpoints:
            cumulative_weight += endpoint['weight']
            if random_value <= cumulative_weight:
                return endpoint
                
        return endpoints[-1]  # Fallback
        
    def _build_url(self, path: str) -> str:
        """Build full URL from path"""
        base_url = self.config.get('base_url', 'http://localhost:8080')
        return f"{base_url}{path}"
        
    async def _get_auth_token(self) -> str:
        """Get authentication token"""
        # Simplified authentication - in production, implement proper OAuth2/JWT
        if not self.authentication.get('token'):
            # Generate mock token
            import base64
            import json
            token_data = {
                'user_id': 'test_user',
                'exp': time.time() + 3600,
                'iss': 'load_tester'
            }
            token_data_bytes = json.dumps(token_data).encode()
            return base64.b64encode(token_data_bytes).decode()
        return self.authentication['token']
        
    def _prepare_request_data(self, endpoint: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Prepare request data based on endpoint"""
        method = endpoint['method'].upper()
        
        if method == 'GET':
            return None
        elif method == 'POST':
            return {
                'timestamp': datetime.utcnow().isoformat(),
                'data': f'test_data_{int(time.time())}'
            }
        elif method == 'PUT':
            return {
                'id': 1,
                'name': 'test_update',
                'updated_at': datetime.utcnow().isoformat()
            }
        else:
            return None
            
    def _calculate_results(self, config: TestConfiguration, start_time: datetime,
                          end_time: datetime, metrics: List[PerformanceMetrics],
                          errors: List[Dict[str, Any]]) -> TestResults:
        """Calculate test results"""
        duration_seconds = (end_time - start_time).total_seconds()
        
        # Filter successful requests
        successful_metrics = [m for m in metrics if m.status_code >= 200 and m.status_code < 400]
        failed_metrics = [m for m in metrics if m.status_code >= 400 or m.error_message]
        
        # Calculate response times
        response_times = [m.response_time_ms for m in successful_metrics if m.response_time_ms > 0]
        
        if response_times:
            avg_response_time = statistics.mean(response_times)
            median_response_time = statistics.median(response_times)
            p95_response_time = np.percentile(response_times, 95)
            p99_response_time = np.percentile(response_times, 99)
            min_response_time = min(response_times)
            max_response_time = max(response_times)
        else:
            avg_response_time = median_response_time = p95_response_time = p99_response_time = 0
            min_response_time = max_response_time = 0
            
        # Calculate rates
        total_requests = len(metrics)
        successful_requests = len(successful_metrics)
        failed_requests = len(failed_metrics)
        rps = total_requests / duration_seconds if duration_seconds > 0 else 0
        error_rate = (failed_requests / total_requests) * 100 if total_requests > 0 else 0
        availability = (successful_requests / total_requests) * 100 if total_requests > 0 else 0
        
        # Calculate throughput
        total_bytes = sum(m.request_size_bytes + m.response_size_bytes for m in metrics)
        throughput_mbps = (total_bytes / 1024 / 1024) / duration_seconds if duration_seconds > 0 else 0
        
        return TestResults(
            test_config=config,
            start_time=start_time,
            end_time=end_time,
            total_requests=total_requests,
            successful_requests=successful_requests,
            failed_requests=failed_requests,
            average_response_time=avg_response_time,
            median_response_time=median_response_time,
            p95_response_time=p95_response_time,
            p99_response_time=p99_response_time,
            min_response_time=min_response_time,
            max_response_time=max_response_time,
            requests_per_second=rps,
            error_rate=error_rate,
            availability=availability,
            throughput_mb_per_second=throughput_mbps,
            metrics=metrics,
            errors=errors
        )
        
    def generate_report(self, results: List[TestResults]) -> Dict[str, Any]:
        """Generate comprehensive test report"""
        if not results:
            return {'error': 'No test results available'}
            
        # Aggregate results
        total_requests = sum(r.total_requests for r in results)
        total_successful = sum(r.successful_requests for r in results)
        total_failed = sum(r.failed_requests for r in results)
        
        avg_response_times = [r.average_response_time for r in results if r.average_response_time > 0]
        avg_rps = [r.requests_per_second for r in results if r.requests_per_second > 0]
        avg_availability = [r.availability for r in results if r.availability > 0]
        
        report = {
            'test_summary': {
                'total_tests': len(results),
                'total_requests': total_requests,
                'total_successful': total_successful,
                'total_failed': total_failed,
                'overall_success_rate': (total_successful / total_requests) * 100 if total_requests > 0 else 0,
                'test_duration_minutes': sum((r.end_time - r.start_time).total_seconds() / 60 for r in results)
            },
            'performance_summary': {
                'average_response_time': statistics.mean(avg_response_times) if avg_response_times else 0,
                'median_response_time': statistics.median(avg_response_times) if avg_response_times else 0,
                'p95_response_time': max(avg_response_times) if avg_response_times else 0,
                'average_rps': statistics.mean(avg_rps) if avg_rps else 0,
                'peak_rps': max(avg_rps) if avg_rps else 0,
                'average_availability': statistics.mean(avg_availability) if avg_availability else 0
            },
            'test_details': [],
            'recommendations': self._generate_recommendations(results)
        }
        
        for result in results:
            report['test_details'].append({
                'test_name': result.test_config.test_name,
                'test_type': result.test_config.test_type.value,
                'load_pattern': result.test_config.load_pattern.value,
                'duration_minutes': (result.end_time - result.start_time).total_seconds() / 60,
                'total_requests': result.total_requests,
                'success_rate': (result.successful_requests / result.total_requests) * 100 if result.total_requests > 0 else 0,
                'average_response_time': result.average_response_time,
                'peak_response_time': result.max_response_time,
                'requests_per_second': result.requests_per_second,
                'error_rate': result.error_rate,
                'availability': result.availability
            })
            
        return report
        
    def _generate_recommendations(self, results: List[TestResults]) -> List[str]:
        """Generate recommendations based on test results"""
        recommendations = []
        
        # Check response times
        slow_tests = [r for r in results if r.average_response_time > 1000]  # > 1s
        if slow_tests:
            recommendations.append(f"Response time performance issues detected in {len(slow_tests)} tests. Consider optimization.")
            
        # Check error rates
        error_prone_tests = [r for r in results if r.error_rate > 1]  # > 1%
        if error_prone_tests:
            recommendations.append(f"High error rates detected in {len(error_prone_tests)} tests. Review error handling and resource limits.")
            
        # Check availability
        low_availability_tests = [r for r in results if r.availability < 99]  # < 99%
        if low_availability_tests:
            recommendations.append(f"Availability issues detected in {len(low_availability_tests)} tests. Review system reliability.")
            
        # Check scalability
        rps_results = [(r.test_config.max_users, r.requests_per_second) for r in results if r.requests_per_second > 0]
        if rps_results:
            max_users, max_rps = max(rps_results, key=lambda x: x[1])
            scaling_efficiency = max_rps / max_users if max_users > 0 else 0
            if scaling_efficiency < 0.5:
                recommendations.append("Scaling efficiency is low. Consider optimizing concurrent processing.")
                
        if not recommendations:
            recommendations.append("System performance is within acceptable parameters. Continue monitoring.")
            
        return recommendations
        
    async def run_scalability_suite(self) -> Dict[str, Any]:
        """Run comprehensive scalability test suite"""
        logger.info("Starting scalability test suite")
        
        # Test configurations
        test_configs = [
            self.create_test_config("light_load", TestType.LOAD_TEST, LoadPattern.CONSTANT,
                                  max_users=50, duration_minutes=10),
            self.create_test_config("moderate_load", TestType.LOAD_TEST, LoadPattern.RAMP_UP,
                                  max_users=200, duration_minutes=30),
            self.create_test_config("heavy_load", TestType.STRESS_TEST, LoadPattern.SPIKE,
                                  max_users=500, duration_minutes=30),
            self.create_test_config("spike_test", TestType.SPIKE_TEST, LoadPattern.SPIKE,
                                  max_users=1000, duration_minutes=20),
            self.create_test_config("endurance_test", TestType.ENDURANCE_TEST, LoadPattern.CONSTANT,
                                  max_users=100, duration_minutes=120)
        ]
        
        all_results = []
        
        for config in test_configs:
            try:
                logger.info(f"Running test: {config.test_name}")
                result = await self.execute_load_test(config)
                all_results.append(result)
                
                # Cool down between tests
                await asyncio.sleep(60)
                
            except Exception as e:
                logger.error(f"Test {config.test_name} failed: {e}")
                
        # Generate report
        report = self.generate_report(all_results)
        
        # Save report
        with open(f'/tmp/scalability_report_{datetime.utcnow().strftime("%Y%m%d_%H%M%S")}.json', 'w') as f:
            json.dump(report, f, indent=2, default=str)
            
        logger.info("Scalability test suite completed")
        
        return report

# Default scalability test configuration
DEFAULT_SCALABILITY_CONFIG = {
    'base_url': 'http://localhost:8080',
    'authentication': {
        'enabled': False,
        'token': None
    },
    'endpoints': [
        {'path': '/health', 'method': 'GET', 'weight': 10},
        {'path': '/api/agents', 'method': 'GET', 'weight': 20},
        {'path': '/api/portfolio', 'method': 'GET', 'weight': 15},
        {'path': '/api/trades', 'method': 'POST', 'weight': 10},
        {'path': '/api/auth/login', 'method': 'POST', 'weight': 5}
    ],
    'target_services': ['api-gateway', 'agent-core', 'portfolio-manager'],
    'resource_limits': {
        'max_memory_mb': 2048,
        'max_cpu_percent': 80
    }
}

async def main():
    """Main scalability testing execution"""
    config = DEFAULT_SCALABILITY_CONFIG
    
    tester = ScalabilityTester(config)
    
    # Run quick test
    test_config = tester.create_test_config(
        "quick_test", TestType.LOAD_TEST, LoadPattern.CONSTANT,
        max_users=10, duration_minutes=2
    )
    
    results = await tester.execute_load_test(test_config)
    report = tester.generate_report([results])
    
    print(json.dumps(report, indent=2, default=str))
    
    # Run full suite
    # full_report = await tester.run_scalability_suite()

if __name__ == '__main__':
    asyncio.run(main())
