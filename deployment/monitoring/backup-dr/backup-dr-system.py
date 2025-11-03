#!/usr/bin/env python3
"""
Backup and Disaster Recovery System
Provides comprehensive backup and recovery procedures for 17-agent ecosystem
"""

import asyncio
import json
import logging
import subprocess
import tarfile
import gzip
import shutil
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
from dataclasses import dataclass, asdict
from enum import Enum
import aiohttp
import asyncpg

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class BackupType(Enum):
    FULL = "full"
    INCREMENTAL = "incremental"
    DIFFERENTIAL = "differential"
    SNAPSHOT = "snapshot"

class BackupStatus(Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"

class RecoveryType(Enum):
    POINT_IN_TIME = "point_in_time"
    FULL_RESTORE = "full_restore"
    SELECTIVE = "selective"

@dataclass
class BackupJob:
    job_id: str
    service_name: str
    backup_type: BackupType
    status: BackupStatus
    start_time: datetime
    end_time: Optional[datetime]
    file_path: Optional[str]
    file_size_mb: Optional[float]
    checksum: Optional[str]
    retention_days: int
    metadata: Dict[str, Any]

@dataclass
class RecoveryPlan:
    plan_id: str
    service_name: str
    recovery_type: RecoveryType
    target_time: datetime
    backup_job_id: Optional[str]
    estimated_duration: int  # minutes
    dependencies: List[str]
    validation_steps: List[str]
    rollback_plan: str
    status: str  # created, validated, executing, completed, failed

class BackupDRSystem:
    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.backup_locations = config.get('backup_locations', {})
        self.retention_policies = config.get('retention_policies', {})
        self.recovery_procedures = config.get('recovery_procedures', {})
        self.db_pool = None
        
    async def initialize(self):
        """Initialize database connection"""
        try:
            db_config = self.config.get('database', {})
            if db_config:
                self.db_pool = await asyncpg.create_pool(
                    host=db_config.get('host', 'localhost'),
                    port=db_config.get('port', 5432),
                    database=db_config.get('name', 'backup_recovery'),
                    user=db_config.get('user', 'postgres'),
                    password=db_config.get('password', ''),
                    min_size=5,
                    max_size=10
                )
                
        except Exception as e:
            logger.error(f"Backup/DR system initialization failed: {e}")
            
    async def create_backup_schedule(self, service_configs: Dict[str, Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Create backup schedule for all services"""
        backup_schedule = []
        
        for service_name, config in service_configs.items():
            service_schedule = {
                'service_name': service_name,
                'backup_type': config.get('backup_type', 'incremental'),
                'frequency': config.get('frequency', 'daily'),
                'time': config.get('time', '02:00'),
                'retention_days': config.get('retention_days', 30),
                'backup_location': config.get('backup_location', 'primary'),
                'compression': config.get('compression', True),
                'encryption': config.get('encryption', True)
            }
            backup_schedule.append(service_schedule)
            
        return backup_schedule
        
    async def execute_backup_job(self, service_name: str, backup_type: BackupType, 
                               backup_location: str) -> BackupJob:
        """Execute a backup job for a specific service"""
        job_id = f"backup_{service_name}_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}"
        start_time = datetime.utcnow()
        
        job = BackupJob(
            job_id=job_id,
            service_name=service_name,
            backup_type=backup_type,
            status=BackupStatus.RUNNING,
            start_time=start_time,
            end_time=None,
            file_path=None,
            file_size_mb=None,
            checksum=None,
            retention_days=30,
            metadata={}
        )
        
        try:
            logger.info(f"Starting backup job {job_id} for {service_name}")
            
            # Determine backup method based on service type
            if service_name == 'database':
                await self._backup_database(job, backup_location)
            elif service_name == 'file-storage':
                await self._backup_file_storage(job, backup_location)
            elif service_name == 'cache-layer':
                await self._backup_cache_layer(job, backup_location)
            elif service_name in ['agent-core', 'api-gateway', 'auth-service', 'agent-marketplace']:
                await self._backup_application_data(job, backup_location)
            else:
                await self._backup_generic_service(job, backup_location)
                
            job.status = BackupStatus.COMPLETED
            job.end_time = datetime.utcnow()
            
            logger.info(f"Backup job {job_id} completed successfully")
            
        except Exception as e:
            logger.error(f"Backup job {job_id} failed: {e}")
            job.status = BackupStatus.FAILED
            job.end_time = datetime.utcnow()
            job.metadata['error'] = str(e)
            
        # Save job to database
        await self._save_backup_job(job)
        
        return job
        
    async def _backup_database(self, job: BackupJob, backup_location: str):
        """Backup database using pg_dump"""
        try:
            # PostgreSQL backup
            backup_file = f"{job.job_id}_database.sql.gz"
            backup_path = f"{backup_location}/{backup_file}"
            
            cmd = [
                'pg_dump',
                '-h', self.config.get('database', {}).get('host', 'localhost'),
                '-p', str(self.config.get('database', {}).get('port', 5432)),
                '-U', self.config.get('database', {}).get('user', 'postgres'),
                '-d', self.config.get('database', {}).get('name', 'postgres'),
                '--verbose',
                '--clean',
                '--if-exists',
                '--no-owner'
            ]
            
            with gzip.open(backup_path, 'wt') as f:
                process = subprocess.Popen(cmd, stdout=f, stderr=subprocess.PIPE)
                stdout, stderr = process.communicate()
                
                if process.returncode != 0:
                    raise Exception(f"pg_dump failed: {stderr.decode()}")
                    
            # Get file size
            job.file_path = backup_path
            job.file_size_mb = await self._get_file_size_mb(backup_path)
            job.checksum = await self._calculate_checksum(backup_path)
            job.metadata['type'] = 'postgres_dump'
            
        except Exception as e:
            raise Exception(f"Database backup failed: {e}")
            
    async def _backup_file_storage(self, job: BackupJob, backup_location: str):
        """Backup file storage using tar"""
        try:
            source_dir = self.config.get('file_storage_path', '/var/lib/file-storage')
            backup_file = f"{job.job_id}_files.tar.gz"
            backup_path = f"{backup_location}/{backup_file}"
            
            with tarfile.open(backup_path, "w:gz") as tar:
                tar.add(source_dir, arcname="files")
                
            job.file_path = backup_path
            job.file_size_mb = await self._get_file_size_mb(backup_path)
            job.checksum = await self._calculate_checksum(backup_path)
            job.metadata['type'] = 'file_storage'
            
        except Exception as e:
            raise Exception(f"File storage backup failed: {e}")
            
    async def _backup_cache_layer(self, job: BackupJob, backup_location: str):
        """Backup cache layer data"""
        try:
            # Redis backup using RDB
            backup_file = f"{job.job_id}_redis.rdb.gz"
            backup_path = f"{backup_location}/{backup_file}"
            
            # Connect to Redis and create RDB dump
            # This is a simplified implementation - in production, use proper Redis client
            redis_config = self.config.get('redis', {})
            redis_host = redis_config.get('host', 'localhost')
            redis_port = redis_config.get('port', 6379)
            
            cmd = ['redis-cli', '-h', redis_host, '-p', str(redis_port), 'BGSAVE']
            process = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            stdout, stderr = process.communicate()
            
            if process.returncode != 0:
                raise Exception(f"Redis BGSAVE failed: {stderr.decode()}")
                
            # Copy RDB file
            rdb_source = self.config.get('redis_rdb_path', '/var/lib/redis/dump.rdb')
            rdb_dest = f"{backup_path}.tmp"
            
            shutil.copy2(rdb_source, rdb_dest)
            
            with open(rdb_dest, 'rb') as f_in:
                with gzip.open(backup_path, 'wb') as f_out:
                    shutil.copyfileobj(f_in, f_out)
                    
            os.remove(rdb_dest)
            
            job.file_path = backup_path
            job.file_size_mb = await self._get_file_size_mb(backup_path)
            job.checksum = await self._calculate_checksum(backup_path)
            job.metadata['type'] = 'redis_rdb'
            
        except Exception as e:
            raise Exception(f"Cache backup failed: {e}")
            
    async def _backup_application_data(self, job: BackupJob, backup_location: str):
        """Backup application data and configurations"""
        try:
            service_name = job.service_name
            source_dir = f"/var/lib/{service_name}"
            backup_file = f"{job.job_id}_{service_name}.tar.gz"
            backup_path = f"{backup_location}/{backup_file}"
            
            with tarfile.open(backup_path, "w:gz") as tar:
                if os.path.exists(source_dir):
                    tar.add(source_dir, arcname=service_name)
                    
                # Add configuration files
                config_paths = [
                    f"/etc/{service_name}",
                    f"/etc/nginx/conf.d/{service_name}.conf"
                ]
                
                for config_path in config_paths:
                    if os.path.exists(config_path):
                        tar.add(config_path, arcname=f"config/{service_name}")
                        
            job.file_path = backup_path
            job.file_size_mb = await self._get_file_size_mb(backup_path)
            job.checksum = await self._calculate_checksum(backup_path)
            job.metadata['type'] = 'application_data'
            
        except Exception as e:
            raise Exception(f"Application data backup failed: {e}")
            
    async def _backup_generic_service(self, job: BackupJob, backup_location: str):
        """Backup generic service data"""
        try:
            service_name = job.service_name
            backup_file = f"{job.job_id}_{service_name}.json"
            backup_path = f"{backup_location}/{backup_file}"
            
            # Create metadata backup
            backup_data = {
                'service_name': service_name,
                'backup_timestamp': datetime.utcnow().isoformat(),
                'backup_type': job.backup_type.value,
                'service_config': self.config.get('services', {}).get(service_name, {}),
                'environment_variables': await self._get_service_env_vars(service_name)
            }
            
            with open(backup_path, 'w') as f:
                json.dump(backup_data, f, indent=2, default=str)
                
            job.file_path = backup_path
            job.file_size_mb = await self._get_file_size_mb(backup_path)
            job.checksum = await self._calculate_checksum(backup_path)
            job.metadata['type'] = 'service_metadata'
            
        except Exception as e:
            raise Exception(f"Generic service backup failed: {e}")
            
    async def _get_file_size_mb(self, file_path: str) -> float:
        """Get file size in MB"""
        if os.path.exists(file_path):
            size_bytes = os.path.getsize(file_path)
            return size_bytes / (1024 * 1024)
        return 0.0
        
    async def _calculate_checksum(self, file_path: str) -> str:
        """Calculate SHA256 checksum of file"""
        import hashlib
        
        hash_sha256 = hashlib.sha256()
        with open(file_path, "rb") as f:
            for chunk in iter(lambda: f.read(4096), b""):
                hash_sha256.update(chunk)
                
        return hash_sha256.hexdigest()
        
    async def _get_service_env_vars(self, service_name: str) -> Dict[str, str]:
        """Get environment variables for service"""
        # This would typically read from systemd or container environment
        # Simplified implementation
        return {
            'SERVICE_NAME': service_name,
            'DEPLOYMENT_TIME': datetime.utcnow().isoformat()
        }
        
    async def _save_backup_job(self, job: BackupJob):
        """Save backup job to database"""
        if not self.db_pool:
            logger.warning("Database not available, skipping backup job save")
            return
            
        try:
            async with self.db_pool.acquire() as conn:
                await conn.execute("""
                    CREATE TABLE IF NOT EXISTS backup_jobs (
                        job_id VARCHAR(100) PRIMARY KEY,
                        service_name VARCHAR(100) NOT NULL,
                        backup_type VARCHAR(20) NOT NULL,
                        status VARCHAR(20) NOT NULL,
                        start_time TIMESTAMP NOT NULL,
                        end_time TIMESTAMP,
                        file_path VARCHAR(500),
                        file_size_mb DECIMAL,
                        checksum VARCHAR(128),
                        retention_days INTEGER,
                        metadata JSONB,
                        created_at TIMESTAMP DEFAULT NOW()
                    )
                """)
                
                await conn.execute("""
                    INSERT INTO backup_jobs 
                    (job_id, service_name, backup_type, status, start_time, end_time, 
                     file_path, file_size_mb, checksum, retention_days, metadata)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
                """, job.job_id, job.service_name, job.backup_type.value, job.status.value,
                    job.start_time, job.end_time, job.file_path, job.file_size_mb,
                    job.checksum, job.retention_days, json.dumps(job.metadata))
                    
        except Exception as e:
            logger.error(f"Failed to save backup job: {e}")
            
    async def create_recovery_plan(self, service_name: str, recovery_type: RecoveryType,
                                 target_time: datetime, backup_job_id: Optional[str] = None) -> RecoveryPlan:
        """Create a recovery plan for a service"""
        plan_id = f"recovery_{service_name}_{target_time.strftime('%Y%m%d_%H%M%S')}"
        
        # Determine recovery steps based on service type
        recovery_steps = await self._get_recovery_steps(service_name, recovery_type)
        dependencies = await self._get_service_dependencies(service_name)
        validation_steps = await self._get_validation_steps(service_name)
        
        plan = RecoveryPlan(
            plan_id=plan_id,
            service_name=service_name,
            recovery_type=recovery_type,
            target_time=target_time,
            backup_job_id=backup_job_id,
            estimated_duration=len(recovery_steps) * 10,  # Estimate 10 minutes per step
            dependencies=dependencies,
            validation_steps=validation_steps,
            rollback_plan="Implement rollback to previous known good state",
            status="created"
        )
        
        # Save plan to database
        await self._save_recovery_plan(plan)
        
        return plan
        
    async def _get_recovery_steps(self, service_name: str, recovery_type: RecoveryType) -> List[str]:
        """Get recovery steps for service"""
        steps = []
        
        if recovery_type == RecoveryType.FULL_RESTORE:
            steps = [
                "Stop service",
                "Backup current state",
                "Restore from backup",
                "Update configurations",
                "Start service",
                "Run health checks"
            ]
        elif recovery_type == RecoveryType.POINT_IN_TIME:
            steps = [
                "Stop service",
                "Identify backup closest to target time",
                "Restore data to target time",
                "Apply incremental changes",
                "Verify data consistency",
                "Start service",
                "Validate functionality"
            ]
        else:  # SELECTIVE
            steps = [
                "Identify affected components",
                "Restore selective components",
                "Update references and dependencies",
                "Validate component integration",
                "Run targeted tests"
            ]
            
        return steps
        
    async def _get_service_dependencies(self, service_name: str) -> List[str]:
        """Get dependencies for service recovery"""
        dependency_map = {
            'database': [],
            'agent-core': ['database'],
            'api-gateway': ['agent-core', 'auth-service'],
            'auth-service': ['database'],
            'portfolio-manager': ['database', 'risk-analyzer'],
            'trade-executor': ['database', 'portfolio-manager'],
            'notification-service': ['database']
        }
        
        return dependency_map.get(service_name, [])
        
    async def _get_validation_steps(self, service_name: str) -> List[str]:
        """Get validation steps for service recovery"""
        validation_steps = [
            "Verify service health endpoint",
            "Check resource utilization",
            "Test critical functionality",
            "Verify integration with dependent services",
            "Check log for errors"
        ]
        
        service_specific_steps = {
            'database': [
                "Verify database connections",
                "Check data integrity",
                "Test query performance"
            ],
            'auth-service': [
                "Test user authentication",
                "Verify token generation",
                "Check session management"
            ],
            'trade-executor': [
                "Test trade execution",
                "Verify order processing",
                "Check compliance rules"
            ]
        }
        
        if service_name in service_specific_steps:
            validation_steps.extend(service_specific_steps[service_name])
            
        return validation_steps
        
    async def _save_recovery_plan(self, plan: RecoveryPlan):
        """Save recovery plan to database"""
        if not self.db_pool:
            logger.warning("Database not available, skipping recovery plan save")
            return
            
        try:
            async with self.db_pool.acquire() as conn:
                await conn.execute("""
                    CREATE TABLE IF NOT EXISTS recovery_plans (
                        plan_id VARCHAR(100) PRIMARY KEY,
                        service_name VARCHAR(100) NOT NULL,
                        recovery_type VARCHAR(20) NOT NULL,
                        target_time TIMESTAMP NOT NULL,
                        backup_job_id VARCHAR(100),
                        estimated_duration INTEGER,
                        dependencies JSONB,
                        validation_steps JSONB,
                        rollback_plan TEXT,
                        status VARCHAR(20),
                        created_at TIMESTAMP DEFAULT NOW()
                    )
                """)
                
                await conn.execute("""
                    INSERT INTO recovery_plans 
                    (plan_id, service_name, recovery_type, target_time, backup_job_id,
                     estimated_duration, dependencies, validation_steps, rollback_plan, status)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
                """, plan.plan_id, plan.service_name, plan.recovery_type.value,
                    plan.target_time, plan.backup_job_id, plan.estimated_duration,
                    json.dumps(plan.dependencies), json.dumps(plan.validation_steps),
                    plan.rollback_plan, plan.status)
                    
        except Exception as e:
            logger.error(f"Failed to save recovery plan: {e}")
            
    async def execute_recovery_plan(self, plan: RecoveryPlan) -> bool:
        """Execute a recovery plan"""
        logger.info(f"Starting recovery plan {plan.plan_id} for {plan.service_name}")
        
        try:
            plan.status = "validating"
            await self._update_recovery_plan_status(plan)
            
            # Validate prerequisites
            if not await self._validate_recovery_prerequisites(plan):
                plan.status = "failed"
                plan.rollback_plan = "Prerequisites not met"
                await self._update_recovery_plan_status(plan)
                return False
                
            plan.status = "executing"
            await self._update_recovery_plan_status(plan)
            
            # Execute recovery steps
            if not await self._execute_recovery_steps(plan):
                plan.status = "failed"
                await self._update_recovery_plan_status(plan)
                return False
                
            # Validate recovery
            if not await self._validate_recovery(plan):
                plan.status = "failed"
                await self._update_recovery_plan_status(plan)
                return False
                
            plan.status = "completed"
            await self._update_recovery_plan_status(plan)
            
            logger.info(f"Recovery plan {plan.plan_id} completed successfully")
            return True
            
        except Exception as e:
            logger.error(f"Recovery plan {plan.plan_id} failed: {e}")
            plan.status = "failed"
            await self._update_recovery_plan_status(plan)
            return False
            
    async def _validate_recovery_prerequisites(self, plan: RecoveryPlan) -> bool:
        """Validate recovery prerequisites"""
        try:
            # Check if backup exists
            if plan.backup_job_id:
                backup_exists = await self._check_backup_exists(plan.backup_job_id)
                if not backup_exists:
                    logger.error(f"Backup {plan.backup_job_id} not found")
                    return False
                    
            # Check dependencies
            for dependency in plan.dependencies:
                if not await self._is_service_available(dependency):
                    logger.error(f"Dependency {dependency} not available")
                    return False
                    
            return True
            
        except Exception as e:
            logger.error(f"Prerequisites validation failed: {e}")
            return False
            
    async def _check_backup_exists(self, backup_job_id: str) -> bool:
        """Check if backup exists"""
        if not self.db_pool:
            return False
            
        try:
            async with self.db_pool.acquire() as conn:
                row = await conn.fetchrow("""
                    SELECT COUNT(*) as count FROM backup_jobs 
                    WHERE job_id = $1 AND status = 'completed'
                """, backup_job_id)
                return row['count'] > 0
                
        except Exception as e:
            logger.error(f"Failed to check backup existence: {e}")
            return False
            
    async def _is_service_available(self, service_name: str) -> bool:
        """Check if service is available"""
        try:
            # Simple health check
            import aiohttp
            
            service_port_map = {
                'database': 5432,
                'agent-core': 8000,
                'api-gateway': 8080,
                'auth-service': 8001
            }
            
            port = service_port_map.get(service_name)
            if not port:
                return True  # Assume available if no port mapping
                
            url = f"http://localhost:{port}/health"
            async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=5)) as session:
                async with session.get(url) as response:
                    return response.status == 200
                    
        except Exception as e:
            logger.error(f"Service availability check failed for {service_name}: {e}")
            return False
            
    async def _execute_recovery_steps(self, plan: RecoveryPlan) -> bool:
        """Execute recovery steps"""
        try:
            for i, step in enumerate(await self._get_recovery_steps(plan.service_name, plan.recovery_type)):
                logger.info(f"Executing step {i+1}: {step}")
                
                # Simulate step execution
                await asyncio.sleep(1)  # Replace with actual step implementation
                
            return True
            
        except Exception as e:
            logger.error(f"Recovery steps execution failed: {e}")
            return False
            
    async def _validate_recovery(self, plan: RecoveryPlan) -> bool:
        """Validate recovery success"""
        try:
            for validation_step in plan.validation_steps:
                logger.info(f"Validating: {validation_step}")
                
                # Simulate validation
                await asyncio.sleep(0.5)  # Replace with actual validation
                
            return True
            
        except Exception as e:
            logger.error(f"Recovery validation failed: {e}")
            return False
            
    async def _update_recovery_plan_status(self, plan: RecoveryPlan):
        """Update recovery plan status"""
        if not self.db_pool:
            return
            
        try:
            async with self.db_pool.acquire() as conn:
                await conn.execute("""
                    UPDATE recovery_plans 
                    SET status = $1 
                    WHERE plan_id = $2
                """, plan.status, plan.plan_id)
                
        except Exception as e:
            logger.error(f"Failed to update recovery plan status: {e}")
            
    async def cleanup_old_backups(self, retention_days: int = 30):
        """Clean up old backups based on retention policy"""
        try:
            cutoff_date = datetime.utcnow() - timedelta(days=retention_days)
            
            if not self.db_pool:
                logger.warning("Database not available, skipping backup cleanup")
                return
                
            async with self.db_pool.acquire() as conn:
                # Get old backup jobs
                old_backups = await conn.fetch("""
                    SELECT job_id, file_path FROM backup_jobs 
                    WHERE created_at < $1 AND status = 'completed'
                """, cutoff_date)
                
                for backup in old_backups:
                    # Delete backup file
                    if backup['file_path'] and os.path.exists(backup['file_path']):
                        os.remove(backup['file_path'])
                        logger.info(f"Deleted backup file: {backup['file_path']}")
                        
                # Delete backup records
                deleted_count = await conn.execute("""
                    DELETE FROM backup_jobs 
                    WHERE created_at < $1
                """, cutoff_date)
                
                logger.info(f"Cleaned up {deleted_count} old backup records")
                
        except Exception as e:
            logger.error(f"Backup cleanup failed: {e}")

# Default backup/DR configuration
DEFAULT_BACKUP_CONFIG = {
    'backup_locations': {
        'primary': '/backup/primary',
        'secondary': '/backup/secondary',
        'offsite': '/backup/offsite'
    },
    'retention_policies': {
        'daily': 7,
        'weekly': 4,
        'monthly': 12,
        'yearly': 7
    },
    'database': {
        'host': 'localhost',
        'port': 5432,
        'name': 'postgres',
        'user': 'postgres',
        'password': ''
    },
    'redis': {
        'host': 'localhost',
        'port': 6379,
        'rdb_path': '/var/lib/redis/dump.rdb'
    },
    'file_storage_path': '/var/lib/file-storage',
    'services': {
        'agent-core': {'backup_type': 'incremental', 'retention_days': 30},
        'database': {'backup_type': 'full', 'retention_days': 90}
    }
}

async def main():
    """Main backup/DR execution"""
    import os
    config = DEFAULT_BACKUP_CONFIG
    
    # Create backup directories
    for location in config['backup_locations'].values():
        os.makedirs(location, exist_ok=True)
        
    backup_system = BackupDRSystem(config)
    await backup_system.initialize()
    
    # Test backup
    backup_job = await backup_system.execute_backup_job('database', BackupType.FULL, 'primary')
    print(f"Backup job: {backup_job.job_id} - {backup_job.status.value}")
    
    # Test recovery plan
    recovery_plan = await backup_system.create_recovery_plan(
        'database', RecoveryType.FULL_RESTORE, datetime.utcnow(), backup_job.job_id
    )
    print(f"Recovery plan: {recovery_plan.plan_id} - {recovery_plan.status}")
    
    logger.info("Backup/DR system test completed")

if __name__ == '__main__':
    asyncio.run(main())
