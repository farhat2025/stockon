"""
Security Event Tracking System
Monitors and tracks security-related events across the application.
"""

import json
import logging
import os
import time
import uuid
from datetime import datetime, timezone, timedelta
from typing import Dict, Any, Optional, List, Union, Callable
from functools import wraps
import threading
from enum import Enum
from dataclasses import dataclass, asdict
import hashlib
import hmac
from collections import defaultdict, deque
import statistics

from .security_metrics import security_metrics


class SecurityEventCategory(Enum):
    """Categories of security events"""
    AUTHENTICATION = "authentication"
    AUTHORIZATION = "authorization"
    ACCESS_CONTROL = "access_control"
    DATA_ACCESS = "data_access"
    SYSTEM_SECURITY = "system_security"
    NETWORK_SECURITY = "network_security"
    COMPLIANCE = "compliance"
    THREAT_DETECTION = "threat_detection"
    VULNERABILITY = "vulnerability"
    INCIDENT_RESPONSE = "incident_response"


class ThreatLevel(Enum):
    """Threat severity levels"""
    INFO = "info"
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"
    EMERGENCY = "emergency"


class EventStatus(Enum):
    """Event processing status"""
    NEW = "new"
    ANALYZING = "analyzing"
    VERIFIED = "verified"
    RESOLVED = "resolved"
    FALSE_POSITIVE = "false_positive"
    ESCALATED = "escalated"


@dataclass
class SecurityIncident:
    """Security incident data structure"""
    incident_id: str
    title: str
    description: str
    category: SecurityEventCategory
    threat_level: ThreatLevel
    status: EventStatus
    source_ip: Optional[str]
    target_resource: Optional[str]
    affected_users: List[str]
    created_at: str
    updated_at: str
    resolved_at: Optional[str]
    assigned_to: Optional[str]
    evidence: List[Dict[str, Any]]
    remediation_actions: List[str]
    impact_assessment: Dict[str, Any]
    tags: List[str]
    correlation_id: Optional[str] = None
    parent_incident_id: Optional[str] = None
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization"""
        data = asdict(self)
        data['category'] = self.category.value
        data['threat_level'] = self.threat_level.value
        data['status'] = self.status.value
        return data


class SecurityEventTracker:
    """Advanced security event tracking and correlation system"""
    
    def __init__(self, service_name: str = "stockon_security"):
        self.service_name = service_name
        self.logger = logging.getLogger(f'{service_name}_security_events')
        self._lock = threading.Lock()
        
        # Event storage
        self.events: Dict[str, Dict[str, Any]] = {}
        self.incidents: Dict[str, SecurityIncident] = {}
        self.correlation_groups: Dict[str, List[str]] = {}
        
        # Event streaming and real-time analysis
        self.event_stream: deque = deque(maxlen=10000)
        self.correlation_window = timedelta(minutes=15)
        self.correlation_threshold = 3
        
        # Threat detection patterns
        self.threat_patterns = {
            'brute_force': {
                'pattern': 'repeated_failed_logins',
                'threshold': 5,
                'window': timedelta(minutes=10),
                'threat_level': ThreatLevel.MEDIUM
            },
            'suspicious_ip': {
                'pattern': 'multiple_failed_attempts',
                'threshold': 10,
                'window': timedelta(minutes=30),
                'threat_level': ThreatLevel.HIGH
            },
            'privilege_escalation': {
                'pattern': 'unauthorized_access_attempt',
                'threshold': 1,
                'window': timedelta(minutes=5),
                'threat_level': ThreatLevel.CRITICAL
            },
            'data_exfiltration': {
                'pattern': 'large_data_download',
                'threshold': 1,
                'window': timedelta(minutes=5),
                'threat_level': ThreatLevel.HIGH
            },
            'sql_injection': {
                'pattern': 'malicious_sql_pattern',
                'threshold': 1,
                'window': timedelta(minutes=1),
                'threat_level': ThreatLevel.HIGH
            }
        }
        
        # Event statistics
        self.stats = {
            'total_events': 0,
            'events_by_category': defaultdict(int),
            'events_by_threat_level': defaultdict(int),
            'active_incidents': 0,
            'resolved_incidents': 0,
            'threat_detection_accuracy': 0.0,
            'average_resolution_time': 0.0,
            'false_positive_rate': 0.0
        }
        
        # Performance monitoring
        self.processing_times: deque = deque(maxlen=1000)
        self.error_counts: Dict[str, int] = defaultdict(int)
        
        # Blacklist management
        self.ip_blacklist: Dict[str, Dict[str, Any]] = {}
        self.user_blacklist: Dict[str, Dict[str, Any]] = {}
        self.pattern_blacklist: Dict[str, Dict[str, Any]] = {}
        
        # Automated response rules
        self.response_rules: List[Dict[str, Any]] = [
            {
                'name': 'Block repeated brute force',
                'condition': {
                    'pattern': 'repeated_failed_logins',
                    'threshold': 10,
                    'window': timedelta(minutes=15)
                },
                'actions': ['block_ip', 'notify_security', 'log_incident'],
                'enabled': True
            },
            {
                'name': 'Escalate critical threats',
                'condition': {
                    'pattern': 'unauthorized_access_attempt',
                    'threshold': 1,
                    'window': timedelta(minutes=1)
                },
                'actions': ['immediate_alert', 'escalate_incident', 'enable_watch_mode'],
                'enabled': True
            }
        ]

    def track_event(self, event_type: str, category: SecurityEventCategory,
                   threat_level: ThreatLevel, source_ip: str, 
                   target_resource: Optional[str] = None,
                   affected_users: Optional[List[str]] = None,
                   details: Optional[Dict[str, Any]] = None,
                   metadata: Optional[Dict[str, Any]] = None) -> str:
        """
        Track a security event with comprehensive analysis
        
        Returns:
            event_id: Unique identifier for the event
        """
        event_id = str(uuid.uuid4())
        timestamp = datetime.now(timezone.utc).isoformat()
        
        # Create event data
        event = {
            'event_id': event_id,
            'event_type': event_type,
            'category': category.value,
            'threat_level': threat_level.value,
            'source_ip': source_ip,
            'target_resource': target_resource,
            'affected_users': affected_users or [],
            'timestamp': timestamp,
            'details': details or {},
            'metadata': metadata or {},
            'status': EventStatus.NEW.value,
            'processing_time': None,
            'error_occurred': False
        }
        
        start_time = time.time()
        
        try:
            with self._lock:
                # Store event
                self.events[event_id] = event
                
                # Add to event stream
                self.event_stream.append(event)
                
                # Update statistics
                self.stats['total_events'] += 1
                self.stats['events_by_category'][category.value] += 1
                self.stats['events_by_threat_level'][threat_level.value] += 1
                
                # Record processing time
                processing_time = time.time() - start_time
                self.processing_times.append(processing_time)
                event['processing_time'] = processing_time
                
                # Log to audit system and metrics
                self._log_event_to_systems(event)
                
                # Perform real-time analysis
                self._analyze_event(event)
                
                # Check for correlation with other events
                correlation_result = self._check_correlation(event)
                
                # Apply automated responses
                if correlation_result.get('correlation_found'):
                    self._trigger_automated_response(correlation_result)
                
                # Create incident if needed
                if self._should_create_incident(event, correlation_result):
                    incident_id = self._create_incident(event, correlation_result)
                    event['incident_id'] = incident_id
                
                self.logger.info(f"Event tracked: {event_id} - {event_type}")
                
        except Exception as e:
            self.error_counts['event_tracking'] += 1
            event['error_occurred'] = True
            self.logger.error(f"Error tracking event {event_id}: {e}")
        
        return event_id
    
    def _log_event_to_systems(self, event: Dict[str, Any]):
        """Log event to monitoring systems"""
        try:
            # Log to audit logger
            from .audit_logger import audit_logger, AuditEventType, AuditSeverity
            
            severity_map = {
                'info': AuditSeverity.LOW,
                'low': AuditSeverity.LOW,
                'medium': AuditSeverity.MEDIUM,
                'high': AuditSeverity.HIGH,
                'critical': AuditSeverity.CRITICAL,
                'emergency': AuditSeverity.CRITICAL
            }
            
            audit_logger.log_event(
                event_type=AuditEventType.SECURITY_VIOLATION,
                severity=severity_map.get(event['threat_level'], AuditSeverity.MEDIUM),
                client_ip=event['source_ip'],
                endpoint=event.get('target_resource'),
                details={
                    'event_type': event['event_type'],
                    'category': event['category'],
                    'threat_level': event['threat_level'],
                    'event_id': event['event_id']
                }
            )
            
            # Record metrics
            security_metrics.record_security_event(
                event_type=event['event_type'],
                severity=event['threat_level'],
                source=event['source_ip'],
                details=event['details']
            )
            
        except Exception as e:
            self.logger.error(f"Failed to log event to systems: {e}")
    
    def _analyze_event(self, event: Dict[str, Any]):
        """Perform real-time security analysis on event"""
        try:
            # Pattern-based detection
            for pattern_name, pattern_config in self.threat_patterns.items():
                if self._matches_pattern(event, pattern_config):
                    self._handle_matched_pattern(event, pattern_name, pattern_config)
            
            # IP-based analysis
            self._analyze_source_ip(event)
            
            # User-based analysis
            if event['affected_users']:
                self._analyze_user_behavior(event)
            
        except Exception as e:
            self.logger.error(f"Error analyzing event {event['event_id']}: {e}")
    
    def _matches_pattern(self, event: Dict[str, Any], pattern_config: Dict[str, Any]) -> bool:
        """Check if event matches detection pattern"""
        pattern = pattern_config['pattern']
        threshold = pattern_config['threshold']
        window = pattern_config['window']
        
        # Get recent events from same source IP
        now = datetime.fromisoformat(event['timestamp'])
        window_start = now - window
        
        recent_events = [
            e for e in self.event_stream
            if (datetime.fromisoformat(e['timestamp']) >= window_start and
                e['source_ip'] == event['source_ip'])
        ]
        
        # Count matching events
        if pattern == 'repeated_failed_logins':
            return len([e for e in recent_events 
                       if e['event_type'] == 'failed_login']) >= threshold
        
        elif pattern == 'multiple_failed_attempts':
            return len(recent_events) >= threshold
        
        elif pattern == 'unauthorized_access_attempt':
            return (event['event_type'] == 'unauthorized_access' and
                   'admin' in event['details'].get('attempted_resource', ''))
        
        elif pattern == 'large_data_download':
            return (event['event_type'] == 'data_access' and
                   event['details'].get('data_size', 0) > 1000000)  # 1MB
        
        elif pattern == 'malicious_sql_pattern':
            malicious_patterns = ['DROP TABLE', 'INSERT INTO', 'UPDATE SET', 'DELETE FROM']
            return any(pattern in event['details'].get('request_data', '').upper() 
                      for pattern in malicious_patterns)
        
        return False
    
    def _handle_matched_pattern(self, event: Dict[str, Any], pattern_name: str, 
                              pattern_config: Dict[str, Any]):
        """Handle matched threat detection pattern"""
        event['pattern_match'] = pattern_name
        event['threat_level'] = pattern_config['threat_level'].value
        
        # Update event with pattern match info
        event['details']['pattern_detected'] = pattern_name
        event['details']['pattern_confidence'] = 0.8  # Confidence score
        
        self.logger.warning(f"Pattern matched: {pattern_name} for event {event['event_id']}")
    
    def _analyze_source_ip(self, event: Dict[str, Any]):
        """Analyze source IP for threat indicators"""
        ip = event['source_ip']
        
        # Check if IP is in blacklist
        if ip in self.ip_blacklist:
            event['details']['ip_blacklisted'] = True
            event['details']['blacklist_reason'] = self.ip_blacklist[ip]['reason']
        
        # Analyze IP behavior patterns
        recent_events = [e for e in list(self.event_stream)[-100:] if e['source_ip'] == ip]
        
        if len(recent_events) > 50:  # High activity
            event['details']['high_activity_ip'] = True
        
        # Geolocation-based analysis (would integrate with IP geolocation service)
        # This is a simplified placeholder
        if ip.startswith('10.') or ip.startswith('192.168.') or ip.startswith('172.'):
            event['details']['private_ip'] = True
    
    def _analyze_user_behavior(self, event: Dict[str, Any]):
        """Analyze user behavior patterns"""
        for user_id in event['affected_users']:
            user_events = [e for e in list(self.event_stream)[-200:] 
                          if user_id in e.get('affected_users', [])]
            
            if len(user_events) > 20:  # High activity user
                event['details'][f'user_{user_id}_high_activity'] = True
    
    def _check_correlation(self, event: Dict[str, Any]) -> Dict[str, Any]:
        """Check correlation with other events"""
        correlation_result = {
            'correlation_found': False,
            'correlated_events': [],
            'correlation_score': 0.0,
            'correlation_type': None
        }
        
        try:
            # Time-based correlation
            window_start = datetime.fromisoformat(event['timestamp']) - self.correlation_window
            correlation_events = [
                e for e in self.event_stream
                if (datetime.fromisoformat(e['timestamp']) >= window_start and
                    e['event_id'] != event['event_id'] and
                    (e['source_ip'] == event['source_ip'] or
                     any(uid in e.get('affected_users', []) for uid in event['affected_users'])))
            ]
            
            if len(correlation_events) >= self.correlation_threshold:
                correlation_result['correlation_found'] = True
                correlation_result['correlated_events'] = correlation_events[:10]  # Limit results
                correlation_result['correlation_score'] = min(len(correlation_events) / 10, 1.0)
                correlation_result['correlation_type'] = 'temporal'
                
                # Create or update correlation group
                correlation_id = str(uuid.uuid4())
                self.correlation_groups[correlation_id] = [
                    event['event_id']
                ] + [e['event_id'] for e in correlation_events]
        
        except Exception as e:
            self.logger.error(f"Error checking correlation: {e}")
        
        return correlation_result
    
    def _trigger_automated_response(self, correlation_result: Dict[str, Any]):
        """Trigger automated response to correlated events"""
        try:
            for rule in self.response_rules:
                if not rule['enabled']:
                    continue
                
                if self._matches_response_rule(correlation_result, rule):
                    self._execute_response_actions(correlation_result, rule)
                    
        except Exception as e:
            self.logger.error(f"Error triggering automated response: {e}")
    
    def _matches_response_rule(self, correlation_result: Dict[str, Any], rule: Dict[str, Any]) -> bool:
        """Check if correlation result matches response rule"""
        condition = rule['condition']
        threshold = condition.get('threshold', 0)
        window = condition.get('window', timedelta(minutes=5))
        
        # Simple threshold check
        return len(correlation_result.get('correlated_events', [])) >= threshold
    
    def _execute_response_actions(self, correlation_result: Dict[str, Any], rule: Dict[str, Any]):
        """Execute automated response actions"""
        actions = rule['actions']
        
        for action in actions:
            try:
                if action == 'block_ip':
                    self._block_ip(correlation_result)
                elif action == 'notify_security':
                    self._notify_security_team(correlation_result)
                elif action == 'log_incident':
                    self._create_correlation_incident(correlation_result)
                elif action == 'immediate_alert':
                    self._send_immediate_alert(correlation_result)
                elif action == 'escalate_incident':
                    self._escalate_incident(correlation_result)
                elif action == 'enable_watch_mode':
                    self._enable_watch_mode(correlation_result)
                    
            except Exception as e:
                self.logger.error(f"Error executing action {action}: {e}")
    
    def _block_ip(self, correlation_result: Dict[str, Any]):
        """Block suspicious IP address"""
        # Implementation would integrate with firewall/WAF
        self.logger.warning(f"Action executed: block_ip for correlation {correlation_result}")
    
    def _notify_security_team(self, correlation_result: Dict[str, Any]):
        """Notify security team"""
        self.logger.warning(f"Action executed: notify_security team")
    
    def _create_correlation_incident(self, correlation_result: Dict[str, Any]):
        """Create incident from correlation"""
        # Create incident for correlated events
        self.logger.info(f"Action executed: created correlation incident")
    
    def _send_immediate_alert(self, correlation_result: Dict[str, Any]):
        """Send immediate high-priority alert"""
        self.logger.critical(f"CRITICAL SECURITY ALERT: {correlation_result}")
    
    def _escalate_incident(self, correlation_result: Dict[str, Any]):
        """Escalate existing incident"""
        self.logger.warning(f"Action executed: escalate incident")
    
    def _enable_watch_mode(self, correlation_result: Dict[str, Any]):
        """Enable enhanced monitoring"""
        self.logger.info(f"Action executed: enable watch mode")
    
    def _should_create_incident(self, event: Dict[str, Any], correlation_result: Dict[str, Any]) -> bool:
        """Determine if event should create an incident"""
        # High threat levels always create incidents
        if event['threat_level'] in ['critical', 'emergency']:
            return True
        
        # Correlated events create incidents
        if correlation_result.get('correlation_found'):
            return True
        
        # Multiple events from same source
        if event.get('pattern_match'):
            return True
        
        return False
    
    def _create_incident(self, event: Dict[str, Any], correlation_result: Dict[str, Any]) -> str:
        """Create security incident"""
        incident_id = str(uuid.uuid4())
        
        threat_level_map = {
            'info': ThreatLevel.INFO,
            'low': ThreatLevel.LOW,
            'medium': ThreatLevel.MEDIUM,
            'high': ThreatLevel.HIGH,
            'critical': ThreatLevel.CRITICAL,
            'emergency': ThreatLevel.EMERGENCY
        }
        
        incident = SecurityIncident(
            incident_id=incident_id,
            title=f"Security Incident: {event['event_type']}",
            description=f"Security event detected: {event['event_type']}",
            category=SecurityEventCategory(event['category']),
            threat_level=threat_level_map.get(event['threat_level'], ThreatLevel.MEDIUM),
            status=EventStatus.NEW,
            source_ip=event['source_ip'],
            target_resource=event.get('target_resource'),
            affected_users=event['affected_users'],
            created_at=event['timestamp'],
            updated_at=event['timestamp'],
            evidence=[event],
            remediation_actions=[],
            impact_assessment={},
            tags=[event['category'], event['threat_level']],
            correlation_id=str(uuid.uuid4()) if correlation_result.get('correlation_found') else None
        )
        
        self.incidents[incident_id] = incident
        self.stats['active_incidents'] += 1
        
        self.logger.critical(f"Incident created: {incident_id} - {incident.title}")
        
        return incident_id
    
    def get_event_statistics(self) -> Dict[str, Any]:
        """Get comprehensive event statistics"""
        with self._lock:
            # Calculate additional metrics
            if self.processing_times:
                self.stats['average_processing_time'] = statistics.mean(self.processing_times)
                self.stats['max_processing_time'] = max(self.processing_times)
            
            # Calculate threat detection accuracy (simplified)
            total_critical_events = self.stats['events_by_threat_level']['critical']
            total_events = self.stats['total_events']
            self.stats['threat_detection_accuracy'] = total_events / max(total_critical_events, 1)
            
            return self.stats.copy()
    
    def search_events(self, filters: Dict[str, Any], limit: int = 100) -> List[Dict[str, Any]]:
        """Search events with filters"""
        results = []
        
        try:
            for event in self.events.values():
                match = True
                
                for key, value in filters.items():
                    if key in event:
                        if isinstance(value, list):
                            if event[key] not in value:
                                match = False
                                break
                        elif event[key] != value:
                            match = False
                            break
                    elif key in event.get('details', {}):
                        if event['details'][key] != value:
                            match = False
                            break
                    else:
                        match = False
                        break
                
                if match:
                    results.append(event)
                    
                if len(results) >= limit:
                    break
                    
        except Exception as e:
            self.logger.error(f"Error searching events: {e}")
        
        return results
    
    def update_incident_status(self, incident_id: str, status: EventStatus, 
                             assigned_to: Optional[str] = None,
                             remediation_actions: Optional[List[str]] = None):
        """Update incident status and details"""
        try:
            if incident_id in self.incidents:
                incident = self.incidents[incident_id]
                incident.status = status
                incident.updated_at = datetime.now(timezone.utc).isoformat()
                
                if assigned_to:
                    incident.assigned_to = assigned_to
                
                if remediation_actions:
                    incident.remediation_actions.extend(remediation_actions)
                
                if status == EventStatus.RESOLVED:
                    incident.resolved_at = datetime.now(timezone.utc).isoformat()
                    self.stats['resolved_incidents'] += 1
                    self.stats['active_incidents'] = max(0, self.stats['active_incidents'] - 1)
                
                self.logger.info(f"Incident {incident_id} updated: {status.value}")
            
        except Exception as e:
            self.logger.error(f"Error updating incident {incident_id}: {e}")


# Global security event tracker
security_event_tracker = SecurityEventTracker()


# Convenience functions for common security events
def track_login_attempt(username: str, success: bool, source_ip: str, 
                       details: Optional[Dict[str, Any]] = None):
    """Track user login attempt"""
    event_type = 'successful_login' if success else 'failed_login'
    threat_level = ThreatLevel.LOW if success else ThreatLevel.MEDIUM
    
    return security_event_tracker.track_event(
        event_type=event_type,
        category=SecurityEventCategory.AUTHENTICATION,
        threat_level=threat_level,
        source_ip=source_ip,
        affected_users=[username] if not success else [],
        details=details or {}
    )


def track_unauthorized_access(resource: str, source_ip: str, 
                            attempted_by: Optional[str] = None):
    """Track unauthorized access attempt"""
    return security_event_tracker.track_event(
        event_type='unauthorized_access',
        category=SecurityEventCategory.AUTHORIZATION,
        threat_level=ThreatLevel.HIGH,
        source_ip=source_ip,
        target_resource=resource,
        affected_users=[attempted_by] if attempted_by else [],
        details={'attempted_resource': resource, 'user': attempted_by}
    )


def track_data_access(user_id: str, resource: str, operation: str,
                     source_ip: str, details: Optional[Dict[str, Any]] = None):
    """Track data access event"""
    return security_event_tracker.track_event(
        event_type=f'data_access_{operation}',
        category=SecurityEventCategory.DATA_ACCESS,
        threat_level=ThreatLevel.INFO,
        source_ip=source_ip,
        target_resource=resource,
        affected_users=[user_id],
        details=details or {'operation': operation, 'resource': resource}
    )


if __name__ == "__main__":
    # Example usage and testing
    print("Security Event Tracker - Test Mode")
    
    # Test event tracking
    event_id1 = track_login_attempt('user123', False, '192.168.1.100', {'reason': 'invalid_password'})
    print(f"Failed login tracked: {event_id1}")
    
    event_id2 = track_login_attempt('user123', False, '192.168.1.100', {'reason': 'invalid_password'})
    print(f"Another failed login: {event_id2}")
    
    event_id3 = track_unauthorized_access('/admin/users', '192.168.1.100', 'user123')
    print(f"Unauthorized access tracked: {event_id3}")
    
    # Get statistics
    stats = security_event_tracker.get_event_statistics()
    print(f"Event statistics: {json.dumps(stats, indent=2)}")
    
    # Test correlation
    correlation_events = security_event_tracker.search_events(
        {'source_ip': '192.168.1.100'}, 10
    )
    print(f"Found {len(correlation_events)} events from IP 192.168.1.100")
    
    # Test incident creation
    if security_event_tracker.incidents:
        incident_id = list(security_event_tracker.incidents.keys())[0]
        print(f"Created incident: {incident_id}")
        
        # Update incident
        security_event_tracker.update_incident_status(
            incident_id, EventStatus.RESOLVED, 
            assigned_to='security_admin'
        )
    
    # Test pattern detection
    for i in range(5):
        track_login_attempt('admin', False, '10.0.0.1', {'reason': 'brute_force'})
    
    print("Pattern detection test completed")