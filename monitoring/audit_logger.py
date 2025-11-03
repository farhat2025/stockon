"""
Audit Logging System with Sentry Integration
Provides comprehensive audit logging for security and compliance monitoring.
"""

import json
import logging
import os
import sys
import time
import uuid
from datetime import datetime, timezone
from typing import Dict, Any, Optional, List, Union
from functools import wraps
from enum import Enum
import threading
import asyncio
from dataclasses import dataclass, asdict
import traceback
import hashlib
import hmac

# Optional Sentry integration
try:
    import sentry_sdk
    from sentry_sdk.integrations.logging import LoggingIntegration
    SENTRY_AVAILABLE = True
except ImportError:
    SENTRY_AVAILABLE = False
    print("Warning: Sentry SDK not available. Install with: pip install sentry-sdk")


class AuditEventType(Enum):
    """Types of audit events"""
    USER_LOGIN = "user_login"
    USER_LOGOUT = "user_logout"
    USER_CREATED = "user_created"
    USER_UPDATED = "user_updated"
    USER_DELETED = "user_deleted"
    USER_ACCESS_DENIED = "user_access_denied"
    RISK_ASSESSMENT = "risk_assessment"
    PORTFOLIO_CREATED = "portfolio_created"
    PORTFOLIO_UPDATED = "portfolio_updated"
    PORTFOLIO_DELETED = "portfolio_deleted"
    TRANSACTION_EXECUTED = "transaction_executed"
    API_ACCESS = "api_access"
    PERMISSION_CHANGE = "permission_change"
    SYSTEM_CONFIG_CHANGE = "system_config_change"
    DATA_EXPORT = "data_export"
    DATA_IMPORT = "data_import"
    SECURITY_VIOLATION = "security_violation"
    BACKUP_CREATED = "backup_created"
    BACKUP_RESTORED = "backup_restored"
    RATE_LIMIT_EXCEEDED = "rate_limit_exceeded"


class AuditSeverity(Enum):
    """Audit event severity levels"""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


@dataclass
class AuditEvent:
    """Structured audit event data"""
    event_id: str
    event_type: AuditEventType
    severity: AuditSeverity
    timestamp: str
    user_id: Optional[str]
    session_id: Optional[str]
    client_ip: Optional[str]
    user_agent: Optional[str]
    endpoint: Optional[str]
    method: Optional[str]
    status_code: Optional[int]
    resource_id: Optional[str]
    details: Dict[str, Any]
    outcome: str  # success, failure, error
    error_message: Optional[str] = None
    duration_ms: Optional[float] = None
    checksum: Optional[str] = None

    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization"""
        data = asdict(self)
        data['event_type'] = self.event_type.value
        data['severity'] = self.severity.value
        return data

    def to_json(self) -> str:
        """Convert to JSON string"""
        return json.dumps(self.to_dict(), default=str)

    def calculate_checksum(self, secret_key: str) -> str:
        """Calculate integrity checksum for the event"""
        content = f"{self.timestamp}{self.event_type.value}{self.user_id}{self.client_ip}"
        return hmac.new(secret_key.encode(), content.encode(), hashlib.sha256).hexdigest()


class AuditLogger:
    """Comprehensive audit logging system with Sentry integration"""
    
    def __init__(self, service_name: str = "stockon_security", 
                 sentry_dsn: Optional[str] = None,
                 secret_key: Optional[str] = None):
        self.service_name = service_name
        self.secret_key = secret_key or os.getenv('AUDIT_SECRET_KEY', 'default-secret')
        self._lock = threading.Lock()
        
        # Configure logging
        self.logger = logging.getLogger(f'{service_name}_audit')
        self.logger.setLevel(logging.INFO)
        
        # Console handler
        console_handler = logging.StreamHandler()
        console_formatter = logging.Formatter(
            '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
        )
        console_handler.setFormatter(console_formatter)
        self.logger.addHandler(console_handler)
        
        # File handler for audit trail
        audit_log_file = f"/var/log/{service_name}_audit.log"
        try:
            file_handler = logging.FileHandler(audit_log_file)
            file_formatter = logging.Formatter(
                '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
            )
            file_handler.setFormatter(file_formatter)
            self.logger.addHandler(file_handler)
        except Exception as e:
            self.logger.warning(f"Could not create audit file handler: {e}")
        
        # Initialize Sentry if available and configured
        self.sentry_initialized = False
        if SENTRY_AVAILABLE and sentry_dsn:
            try:
                sentry_logging = LoggingIntegration(
                    level=logging.INFO,
                    event_level=logging.WARNING
                )
                
                sentry_sdk.init(
                    dsn=sentry_dsn,
                    integrations=[sentry_logging],
                    traces_sample_rate=0.1,
                    profiles_sample_rate=0.1,
                    environment=os.getenv('ENVIRONMENT', 'production')
                )
                
                self.sentry_initialized = True
                self.logger.info("Sentry integration initialized")
                
            except Exception as e:
                self.logger.error(f"Failed to initialize Sentry: {e}")
        
        # In-memory event buffer for high-frequency events
        self.event_buffer: List[AuditEvent] = []
        self.max_buffer_size = 1000
        
        # Statistics
        self.stats = {
            'total_events': 0,
            'events_by_type': {},
            'events_by_severity': {},
            'buffered_events': 0
        }

    def log_event(self, event_type: AuditEventType, severity: AuditSeverity,
                  user_id: Optional[str] = None, session_id: Optional[str] = None,
                  client_ip: Optional[str] = None, user_agent: Optional[str] = None,
                  endpoint: Optional[str] = None, method: Optional[str] = None,
                  status_code: Optional[int] = None, resource_id: Optional[str] = None,
                  details: Optional[Dict[str, Any]] = None,
                  outcome: str = 'success', error_message: Optional[str] = None,
                  duration_ms: Optional[float] = None) -> str:
        """
        Log an audit event
        
        Returns:
            event_id: Unique identifier for the event
        """
        event_id = str(uuid.uuid4())
        timestamp = datetime.now(timezone.utc).isoformat()
        
        # Create audit event
        event = AuditEvent(
            event_id=event_id,
            event_type=event_type,
            severity=severity,
            timestamp=timestamp,
            user_id=user_id,
            session_id=session_id,
            client_ip=client_ip,
            user_agent=user_agent,
            endpoint=endpoint,
            method=method,
            status_code=status_code,
            resource_id=resource_id,
            details=details or {},
            outcome=outcome,
            error_message=error_message,
            duration_ms=duration_ms
        )
        
        # Calculate checksum for integrity
        try:
            event.checksum = event.calculate_checksum(self.secret_key)
        except Exception as e:
            self.logger.error(f"Failed to calculate checksum: {e}")
        
        # Store event
        with self._lock:
            try:
                # Add to buffer
                self.event_buffer.append(event)
                self.buffered_events = len(self.event_buffer)
                
                # Flush buffer if full
                if len(self.event_buffer) >= self.max_buffer_size:
                    self._flush_buffer()
                
                # Update statistics
                self.stats['total_events'] += 1
                event_type_key = event_type.value
                severity_key = severity.value
                
                self.stats['events_by_type'][event_type_key] = \
                    self.stats['events_by_type'].get(event_type_key, 0) + 1
                self.stats['events_by_severity'][severity_key] = \
                    self.stats['events_by_severity'].get(severity_key, 0) + 1
                
            except Exception as e:
                self.logger.error(f"Failed to store audit event: {e}")
        
        # Log to various outputs
        self._log_event_output(event)
        
        return event_id

    def _log_event_output(self, event: AuditEvent):
        """Log event to various outputs (console, file, Sentry)"""
        
        # Log to standard logger
        log_level = {
            AuditSeverity.LOW: logging.INFO,
            AuditSeverity.MEDIUM: logging.WARNING,
            AuditSeverity.HIGH: logging.ERROR,
            AuditSeverity.CRITICAL: logging.CRITICAL
        }.get(event.severity, logging.INFO)
        
        log_message = f"Audit Event: {event.to_json()}"
        
        try:
            self.logger.log(log_level, log_message)
        except Exception as e:
            print(f"Failed to log audit event: {e}")
        
        # Send to Sentry for critical events
        if self.sentry_initialized and event.severity in [AuditSeverity.HIGH, AuditSeverity.CRITICAL]:
            try:
                sentry_sdk.set_context("audit_event", event.to_dict())
                sentry_sdk.set_level(log_level)
                sentry_sdk.capture_message(
                    f"Audit Event: {event.event_type.value} - {event.severity.value}",
                    extra=event.to_dict()
                )
            except Exception as e:
                self.logger.error(f"Failed to send to Sentry: {e}")

    def _flush_buffer(self):
        """Flush event buffer to persistent storage"""
        if not self.event_buffer:
            return
            
        try:
            # In production, this would write to database, Elasticsearch, etc.
            # For now, we'll just log the buffered events
            buffered_count = len(self.event_buffer)
            
            # Group by type for batch logging
            events_by_type = {}
            for event in self.event_buffer:
                event_type = event.event_type.value
                if event_type not in events_by_type:
                    events_by_type[event_type] = []
                events_by_type[event_type].append(event)
            
            # Log batch summary
            summary = {
                'buffered_events': buffered_count,
                'event_types': {k: len(v) for k, v in events_by_type.items()},
                'flush_timestamp': datetime.now(timezone.utc).isoformat()
            }
            
            self.logger.info(f"Audit Buffer Flushed: {json.dumps(summary)}")
            
            # Clear buffer
            self.event_buffer.clear()
            self.buffered_events = 0
            
        except Exception as e:
            self.logger.error(f"Failed to flush audit buffer: {e}")

    def get_statistics(self) -> Dict[str, Any]:
        """Get audit logging statistics"""
        with self._lock:
            return self.stats.copy()

    def search_events(self, filters: Dict[str, Any], limit: int = 100) -> List[Dict[str, Any]]:
        """
        Search audit events (simplified implementation)
        In production, this would query a database or search engine
        """
        # This is a placeholder implementation
        # In production, implement proper search with database queries
        try:
            filtered_events = []
            
            for event in self.event_buffer:
                match = True
                
                for key, value in filters.items():
                    if hasattr(event, key):
                        event_value = getattr(event, key)
                        if isinstance(value, str) and value not in str(event_value):
                            match = False
                            break
                        elif event_value != value:
                            match = False
                            break
                    else:
                        # Check in details
                        if key not in event.details or event.details[key] != value:
                            match = False
                            break
                
                if match:
                    filtered_events.append(event.to_dict())
                    
                if len(filtered_events) >= limit:
                    break
            
            return filtered_events
            
        except Exception as e:
            self.logger.error(f"Failed to search events: {e}")
            return []

    def export_events(self, start_date: str, end_date: str, format: str = 'json') -> str:
        """
        Export audit events for compliance reporting
        """
        try:
            # This is a placeholder implementation
            # In production, implement proper date filtering and export
            
            events_data = {
                'export_info': {
                    'service_name': self.service_name,
                    'export_date': datetime.now(timezone.utc).isoformat(),
                    'date_range': {'start': start_date, 'end': end_date},
                    'format': format
                },
                'statistics': self.get_statistics(),
                'events': [event.to_dict() for event in self.event_buffer[:100]]  # Sample
            }
            
            if format == 'json':
                return json.dumps(events_data, indent=2, default=str)
            else:
                raise ValueError(f"Unsupported export format: {format}")
                
        except Exception as e:
            self.logger.error(f"Failed to export events: {e}")
            raise


# Global audit logger instance
audit_logger = AuditLogger(
    service_name="stockon_security",
    sentry_dsn=os.getenv('SENTRY_DSN'),
    secret_key=os.getenv('AUDIT_SECRET_KEY')
)


# Decorators for automatic audit logging
def audit_event(event_type: AuditEventType, severity: AuditSeverity = AuditSeverity.MEDIUM,
                include_request_data: bool = True):
    """
    Decorator to automatically log function execution as audit event
    """
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            start_time = time.time()
            
            # Extract context from function arguments
            user_id = kwargs.get('user_id') or 'system'
            session_id = kwargs.get('session_id')
            client_ip = kwargs.get('client_ip')
            endpoint = kwargs.get('endpoint') or func.__name__
            method = kwargs.get('method', 'POST')
            
            try:
                # Execute function
                result = func(*args, **kwargs)
                duration_ms = (time.time() - start_time) * 1000
                
                # Determine outcome and details
                outcome = 'success'
                details = {}
                
                if isinstance(result, dict):
                    details = {k: v for k, v in result.items() if k in ['resource_id', 'count', 'error']}
                
                # Log successful execution
                audit_logger.log_event(
                    event_type=event_type,
                    severity=severity,
                    user_id=user_id,
                    session_id=session_id,
                    client_ip=client_ip,
                    endpoint=endpoint,
                    method=method,
                    status_code=200,
                    resource_id=kwargs.get('resource_id'),
                    details=details,
                    outcome=outcome,
                    duration_ms=duration_ms
                )
                
                return result
                
            except Exception as e:
                duration_ms = (time.time() - start_time) * 1000
                
                # Log failed execution
                audit_logger.log_event(
                    event_type=event_type,
                    severity=AuditSeverity.HIGH,
                    user_id=user_id,
                    session_id=session_id,
                    client_ip=client_ip,
                    endpoint=endpoint,
                    method=method,
                    status_code=500,
                    resource_id=kwargs.get('resource_id'),
                    details={'function': func.__name__, 'args_count': len(args)},
                    outcome='error',
                    error_message=str(e),
                    duration_ms=duration_ms
                )
                
                raise
                
        return wrapper
    return decorator


def monitor_user_action(user_id: str, action: str, resource_id: Optional[str] = None,
                       details: Optional[Dict[str, Any]] = None):
    """Convenience function to monitor user actions"""
    return audit_logger.log_event(
        event_type=AuditEventType.API_ACCESS,
        severity=AuditSeverity.MEDIUM,
        user_id=user_id,
        endpoint=f"/api/{action}",
        method='POST',
        resource_id=resource_id,
        details=details or {}
    )


def monitor_security_violation(client_ip: str, violation_type: str, 
                             severity: AuditSeverity = AuditSeverity.HIGH,
                             details: Optional[Dict[str, Any]] = None):
    """Convenience function to monitor security violations"""
    return audit_logger.log_event(
        event_type=AuditEventType.SECURITY_VIOLATION,
        severity=severity,
        client_ip=client_ip,
        details=details or {'violation_type': violation_type}
    )


def monitor_data_access(user_id: str, data_type: str, operation: str,
                       resource_id: Optional[str] = None,
                       details: Optional[Dict[str, Any]] = None):
    """Convenience function to monitor data access"""
    return audit_logger.log_event(
        event_type=AuditEventType.API_ACCESS,
        severity=AuditSeverity.LOW,
        user_id=user_id,
        endpoint=f"/api/{data_type}/{operation}",
        method='GET' if operation == 'read' else 'POST',
        resource_id=resource_id,
        details=details or {}
    )


if __name__ == "__main__":
    # Example usage and testing
    print("Audit Logger System - Test Mode")
    
    # Test basic logging
    event_id = audit_logger.log_event(
        event_type=AuditEventType.USER_LOGIN,
        severity=AuditSeverity.MEDIUM,
        user_id='user123',
        client_ip='192.168.1.1',
        details={'login_method': 'password'}
    )
    print(f"Logged event: {event_id}")
    
    # Test with decorator
    @audit_event(AuditEventType.RISK_ASSESSMENT, AuditSeverity.MEDIUM)
    def test_assessment(user_id: str, portfolio_id: str):
        return {'assessment_id': 'assess123', 'risk_level': 'medium'}
    
    result = test_assessment(user_id='user123', portfolio_id='port123')
    print(f"Assessment result: {result}")
    
    # Test monitoring functions
    monitor_security_violation('10.0.0.1', 'rate_limit_exceeded')
    monitor_data_access('user123', 'portfolio', 'read', 'port123')
    
    # Get statistics
    stats = audit_logger.get_statistics()
    print(f"Statistics: {json.dumps(stats, indent=2)}")
    
    # Test search
    events = audit_logger.search_events({'event_type': AuditEventType.USER_LOGIN.value}, 10)
    print(f"Found {len(events)} login events")
    
    # Test export
    export_data = audit_logger.export_events('2025-01-01', '2025-12-31')
    print(f"Export data size: {len(export_data)} characters")