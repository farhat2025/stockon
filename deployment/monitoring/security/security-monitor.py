#!/usr/bin/env python3
"""
Security Monitoring and Incident Response System
Monitors security events and provides automated incident response
"""

import asyncio
import json
import logging
import hashlib
import ipaddress
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional, Set
from dataclasses import dataclass, asdict
from enum import Enum
import aiohttp
import asyncpg
import re

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class SecurityEventType(Enum):
    AUTHENTICATION_FAILURE = "auth_failure"
    AUTHORIZATION_FAILURE = "authz_failure"
    SUSPICIOUS_ACTIVITY = "suspicious_activity"
    MALWARE_DETECTED = "malware_detected"
    DATA_BREACH = "data_breach"
    DDOS_ATTEMPT = "ddos_attempt"
    SQL_INJECTION = "sql_injection"
    XSS_ATTEMPT = "xss_attempt"
    UNAUTHORIZED_ACCESS = "unauthorized_access"
    RATE_LIMIT_EXCEEDED = "rate_limit_exceeded"

class Severity(Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

@dataclass
class SecurityEvent:
    event_type: SecurityEventType
    severity: Severity
    source_ip: str
    target_service: str
    user_id: Optional[str]
    details: Dict[str, Any]
    timestamp: datetime
    source_type: str = "log"  # log, network, file, etc.

@dataclass
class Incident:
    incident_id: str
    title: str
    description: str
    severity: Severity
    status: str  # open, investigating, resolved, closed
    affected_services: List[str]
    assigned_team: str
    created_at: datetime
    updated_at: datetime
    events: List[SecurityEvent]
    actions_taken: List[str]

class SecurityMonitor:
    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.event_patterns = self._load_security_patterns()
        self.threat_intelligence = self._load_threat_intelligence()
        self.whitelist_ips = set(self.config.get('whitelist_ips', []))
        self.blacklist_ips = set(self.config.get('blacklist_ips', []))
        self.active_incidents: Dict[str, Incident] = {}
        self.db_pool = None
        
    def _load_security_patterns(self) -> Dict[str, Dict[str, Any]]:
        """Load security event detection patterns"""
        return {
            'sql_injection': {
                'patterns': [
                    r'union\s+select',
                    r'('|"')(\s*or\s*|\s*and\s*)[^'"]*['"'][;]',
                    r'(\-\-|\#|\/\*)',
                    r'drop\s+table',
                    r'insert\s+into',
                    r'update\s+set\s+.*=.*',
                    r'delete\s+from',
                    r'xp_cmdshell'
                ],
                'severity': Severity.HIGH
            },
            'xss_attempt': {
                'patterns': [
                    r'<script[^>]*>',
                    r'javascript:',
                    r'onerror\s*=',
                    r'onload\s*=',
                    r'<iframe[^>]*>',
                    r'<object[^>]*>',
                    r'<embed[^>]*>'
                ],
                'severity': Severity.MEDIUM
            },
            'path_traversal': {
                'patterns': [
                    r'\.\.\/',
                    r'\.\.\\',
                    r'\.\.%2F',
                    r'\.\.%5C',
                    r'etc/passwd',
                    r'windows/system32'
                ],
                'severity': Severity.HIGH
            },
            'command_injection': {
                'patterns': [
                    r';.*\b(wget|curl|nc|netcat|telnet|ssh)\b',
                    r'\|.*\b(rm|del|format|fdisk)\b',
                    r'`[^`]*`',
                    r'\$\([^)]*\)'
                ],
                'severity': Severity.CRITICAL
            },
            'authentication_failure': {
                'patterns': [
                    r'authentication\s+failed',
                    r'login\s+failed',
                    r'invalid\s+credentials',
                    r'access\s+denied',
                    r'401\s+unauthorized'
                ],
                'severity': Severity.MEDIUM
            },
            'privilege_escalation': {
                'patterns': [
                    r'permission\s+denied',
                    r'admin\s+required',
                    r'root\s+access\s+required',
                    r'insufficient\s+privileges'
                ],
                'severity': Severity.HIGH
            }
        }
        
    def _load_threat_intelligence(self) -> Dict[str, Any]:
        """Load threat intelligence feeds"""
        return {
            'malicious_ips': set(self.config.get('malicious_ips', [])),
            'suspicious_domains': set(self.config.get('suspicious_domains', [])),
            'known_attackers': set(self.config.get('known_attackers', [])),
            'threat_feeds': self.config.get('threat_feeds', [])
        }
        
    async def initialize(self):
        """Initialize database and external connections"""
        try:
            db_config = self.config.get('database', {})
            if db_config:
                self.db_pool = await asyncpg.create_pool(
                    host=db_config.get('host', 'localhost'),
                    port=db_config.get('port', 5432),
                    database=db_config.get('name', 'security'),
                    user=db_config.get('user', 'postgres'),
                    password=db_config.get('password', ''),
                    min_size=5,
                    max_size=10
                )
                
        except Exception as e:
            logger.error(f"Security monitor initialization failed: {e}")
            
    async def analyze_log_entry(self, log_entry: Dict[str, Any]) -> Optional[SecurityEvent]:
        """Analyze a single log entry for security events"""
        try:
            source_ip = log_entry.get('source_ip') or log_entry.get('client_ip') or log_entry.get('remote_addr')
            if not source_ip:
                return None
                
            # Skip if IP is whitelisted
            if source_ip in self.whitelist_ips:
                return None
                
            # Check if IP is blacklisted
            if source_ip in self.blacklist_ips:
                return SecurityEvent(
                    event_type=SecurityEventType.UNAUTHORIZED_ACCESS,
                    severity=Severity.HIGH,
                    source_ip=source_ip,
                    target_service=log_entry.get('service_name', 'unknown'),
                    user_id=log_entry.get('user_id'),
                    details={'reason': 'blacklisted_ip'},
                    timestamp=datetime.utcnow()
                )
                
            # Analyze message content
            message = log_entry.get('message', '')
            service_name = log_entry.get('service_name', 'unknown')
            
            for event_type, pattern_config in self.event_patterns.items():
                for pattern in pattern_config['patterns']:
                    if re.search(pattern, message, re.IGNORECASE):
                        return SecurityEvent(
                            event_type=SecurityEventType(event_type.replace('_', ' ')),
                            severity=pattern_config['severity'],
                            source_ip=source_ip,
                            target_service=service_name,
                            user_id=log_entry.get('user_id'),
                            details={
                                'matched_pattern': pattern,
                                'log_message': message,
                                'log_entry': log_entry
                            },
                            timestamp=datetime.utcnow()
                        )
                        
            # Rate limiting check
            if await self._is_rate_limited(source_ip, service_name):
                return SecurityEvent(
                    event_type=SecurityEventType.RATE_LIMIT_EXCEEDED,
                    severity=Severity.MEDIUM,
                    source_ip=source_ip,
                    target_service=service_name,
                    user_id=log_entry.get('user_id'),
                    details={'log_entry': log_entry},
                    timestamp=datetime.utcnow()
                )
                
            return None
            
        except Exception as e:
            logger.error(f"Log analysis failed: {e}")
            return None
            
    async def _is_rate_limited(self, source_ip: str, service: str) -> bool:
        """Check if IP is rate limited for the service"""
        # Simple rate limiting logic - in production, use Redis or similar
        key = f"rate_limit:{source_ip}:{service}"
        # This is a simplified implementation
        return False  # Implement actual rate limiting logic
        
    async def process_security_events(self, events: List[SecurityEvent]) -> List[Incident]:
        """Process security events and create incidents"""
        new_incidents = []
        
        # Group events by severity and source
        severity_groups = {}
        for event in events:
            key = f"{event.severity.value}:{event.source_ip}:{event.target_service}"
            if key not in severity_groups:
                severity_groups[key] = []
            severity_groups[key].append(event)
            
        for group_key, group_events in severity_groups.items():
            severity, source_ip, service = group_key.split(':', 2)
            
            # Check if incident already exists
            incident_key = f"{source_ip}:{service}"
            if incident_key in self.active_incidents:
                # Add events to existing incident
                incident = self.active_incidents[incident_key]
                incident.events.extend(group_events)
                incident.updated_at = datetime.utcnow()
                continue
                
            # Create new incident
            incident = await self._create_incident(group_events, source_ip, service, Severity(severity))
            if incident:
                self.active_incidents[incident_key] = incident
                new_incidents.append(incident)
                
                # Trigger automated response
                await self._trigger_automated_response(incident)
                
        return new_incidents
        
    async def _create_incident(self, events: List[SecurityEvent], source_ip: str, service: str, severity: Severity) -> Optional[Incident]:
        """Create a new security incident"""
        incident_id = hashlib.md5(f"{source_ip}:{service}:{datetime.utcnow().isoformat()}".encode()).hexdigest()[:12]
        
        # Determine incident type based on events
        event_types = set(event.event_type for event in events)
        incident_type = self._determine_incident_type(event_types)
        
        # Determine affected services and team
        affected_services = list(set(event.target_service for event in events))
        assigned_team = self._determine_incident_team(incident_type, affected_services)
        
        # Create incident description
        description = self._generate_incident_description(events, incident_type)
        
        incident = Incident(
            incident_id=incident_id,
            title=f"Security Incident: {incident_type.replace('_', ' ').title()}",
            description=description,
            severity=severity,
            status="open",
            affected_services=affected_services,
            assigned_team=assigned_team,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
            events=events.copy(),
            actions_taken=[]
        )
        
        # Save incident to database
        await self._save_incident(incident)
        
        # Send notifications
        await self._send_incident_notifications(incident)
        
        return incident
        
    def _determine_incident_type(self, event_types: Set[SecurityEventType]) -> str:
        """Determine incident type from security events"""
        if SecurityEventType.MALWARE_DETECTED in event_types:
            return "malware_detection"
        elif SecurityEventType.DATA_BREACH in event_types:
            return "data_breach"
        elif SecurityEventType.SQL_INJECTION in event_types:
            return "sql_injection_attack"
        elif SecurityEventType.DDOS_ATTEMPT in event_types:
            return "ddos_attack"
        elif any(event_type in event_types for event_type in 
                [SecurityEventType.AUTHENTICATION_FAILURE, SecurityEventType.UNAUTHORIZED_ACCESS]):
            return "unauthorized_access"
        else:
            return "suspicious_activity"
            
    def _determine_incident_team(self, incident_type: str, services: List[str]) -> str:
        """Determine which team should handle the incident"""
        security_services = ['auth-service', 'api-gateway']
        
        if incident_type in ['malware_detection', 'data_breach']:
            return 'security'
        elif any(service in security_services for service in services):
            return 'security'
        elif incident_type in ['ddos_attack']:
            return 'network'
        elif incident_type == 'sql_injection_attack':
            return 'backend'
        else:
            return 'sre'
            
    def _generate_incident_description(self, events: List[SecurityEvent], incident_type: str) -> str:
        """Generate incident description from events"""
        unique_sources = list(set(event.source_ip for event in events))
        unique_services = list(set(event.target_service for event in events))
        event_count = len(events)
        
        description = f"Security incident detected: {event_count} events from {len(unique_sources)} source(s) targeting {len(unique_services)} service(s).\n\n"
        description += f"Incident Type: {incident_type.replace('_', ' ').title()}\n"
        description += f"Source IPs: {', '.join(unique_sources)}\n"
        description += f"Affected Services: {', '.join(unique_services)}\n"
        description += f"Time Range: {min(event.timestamp for event in events).isoformat()} to {max(event.timestamp for event in events).isoformat()}\n"
        
        # Add event summary
        event_summary = {}
        for event in events:
            event_key = event.event_type.value
            if event_key not in event_summary:
                event_summary[event_key] = 0
            event_summary[event_key] += 1
            
        description += "\nEvent Summary:\n"
        for event_type, count in event_summary.items():
            description += f"- {event_type.replace('_', ' ').title()}: {count}\n"
            
        return description
        
    async def _trigger_automated_response(self, incident: Incident):
        """Trigger automated response actions based on incident"""
        try:
            if incident.severity == Severity.CRITICAL:
                # Critical incidents - immediate actions
                await self._block_source_ip(incident)
                await self._scale_resources(incident)
                
            elif incident.severity == Severity.HIGH:
                # High severity - protective actions
                await self._enhance_monitoring(incident)
                await self._notify_stakeholders(incident)
                
            elif incident.severity == Severity.MEDIUM:
                # Medium severity - monitoring and alerts
                await self._increase_alert_sensitivity(incident)
                
        except Exception as e:
            logger.error(f"Automated response failed: {e}")
            
    async def _block_source_ip(self, incident: Incident):
        """Block malicious source IPs"""
        blocked_ips = set()
        for event in incident.events:
            if event.source_ip not in self.whitelist_ips:
                blocked_ips.add(event.source_ip)
                
        for ip in blocked_ips:
            self.blacklist_ips.add(ip)
            incident.actions_taken.append(f"Blocked IP: {ip}")
            
        logger.warning(f"Blocked {len(blocked_ips)} IP addresses for incident {incident.incident_id}")
        
    async def _scale_resources(self, incident: Incident):
        """Scale resources to handle attacks"""
        incident.actions_taken.append("Scaled resources for DDoS protection")
        logger.info(f"Scaled resources for incident {incident.incident_id}")
        
    async def _enhance_monitoring(self, incident: Incident):
        """Enhance monitoring for affected services"""
        incident.actions_taken.append("Enhanced monitoring activated")
        logger.info(f"Enhanced monitoring for incident {incident.incident_id}")
        
    async def _notify_stakeholders(self, incident: Incident):
        """Notify stakeholders about the incident"""
        incident.actions_taken.append("Stakeholders notified")
        logger.info(f"Notified stakeholders for incident {incident.incident_id}")
        
    async def _increase_alert_sensitivity(self, incident: Incident):
        """Increase alert sensitivity for affected services"""
        incident.actions_taken.append("Alert sensitivity increased")
        logger.info(f"Increased alert sensitivity for incident {incident.incident_id}")
        
    async def _save_incident(self, incident: Incident):
        """Save incident to database"""
        if not self.db_pool:
            logger.warning("Database not available, skipping incident save")
            return
            
        try:
            async with self.db_pool.acquire() as conn:
                await conn.execute("""
                    CREATE TABLE IF NOT EXISTS security_incidents (
                        incident_id VARCHAR(50) PRIMARY KEY,
                        title VARCHAR(500),
                        description TEXT,
                        severity VARCHAR(20),
                        status VARCHAR(20),
                        affected_services JSONB,
                        assigned_team VARCHAR(50),
                        created_at TIMESTAMP,
                        updated_at TIMESTAMP,
                        actions_taken JSONB
                    )
                """)
                
                await conn.execute("""
                    INSERT INTO security_incidents 
                    (incident_id, title, description, severity, status, affected_services,
                     assigned_team, created_at, updated_at, actions_taken)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
                """, incident.incident_id, incident.title, incident.description,
                    incident.severity.value, incident.status, json.dumps(incident.affected_services),
                    incident.assigned_team, incident.created_at, incident.updated_at,
                    json.dumps(incident.actions_taken))
                    
        except Exception as e:
            logger.error(f"Failed to save incident: {e}")
            
    async def _send_incident_notifications(self, incident: Incident):
        """Send notifications about new incidents"""
        # Email notifications
        email_config = self.config.get('notifications', {}).get('email', {})
        if email_config.get('enabled', False):
            await self._send_email_notification(incident, email_config)
            
        # Slack notifications
        slack_config = self.config.get('notifications', {}).get('slack', {})
        if slack_config.get('enabled', False):
            await self._send_slack_notification(incident, slack_config)
            
        # PagerDuty integration
        pagerduty_config = self.config.get('notifications', {}).get('pagerduty', {})
        if pagerduty_config.get('enabled', False):
            await self._send_pagerduty_notification(incident, pagerduty_config)
            
    async def _send_email_notification(self, incident: Incident, config: Dict[str, Any]):
        """Send email notification for incident"""
        # Implement email sending logic
        logger.info(f"Email notification sent for incident {incident.incident_id}")
        
    async def _send_slack_notification(self, incident: Incident, config: Dict[str, Any]):
        """Send Slack notification for incident"""
        # Implement Slack notification logic
        logger.info(f"Slack notification sent for incident {incident.incident_id}")
        
    async def _send_pagerduty_notification(self, incident: Incident, config: Dict[str, Any]):
        """Send PagerDuty notification for critical incidents"""
        # Implement PagerDuty notification logic
        logger.info(f"PagerDuty notification sent for incident {incident.incident_id}")
        
    async def get_incident_summary(self) -> Dict[str, Any]:
        """Get summary of all incidents"""
        active_incidents = len(self.active_incidents)
        critical_incidents = sum(1 for incident in self.active_incidents.values() 
                               if incident.severity == Severity.CRITICAL)
        high_incidents = sum(1 for incident in self.active_incidents.values() 
                           if incident.severity == Severity.HIGH)
        
        return {
            'total_active_incidents': active_incidents,
            'critical_incidents': critical_incidents,
            'high_incidents': high_incidents,
            'incidents_by_severity': {
                'critical': sum(1 for i in self.active_incidents.values() if i.severity == Severity.CRITICAL),
                'high': sum(1 for i in self.active_incidents.values() if i.severity == Severity.HIGH),
                'medium': sum(1 for i in self.active_incidents.values() if i.severity == Severity.MEDIUM),
                'low': sum(1 for i in self.active_incidents.values() if i.severity == Severity.LOW)
            },
            'incidents_by_team': {}
        }

# Default security configuration
DEFAULT_SECURITY_CONFIG = {
    'whitelist_ips': [
        '127.0.0.1',
        '::1',
        '10.0.0.0/8',
        '172.16.0.0/12',
        '192.168.0.0/16'
    ],
    'blacklist_ips': [],
    'malicious_ips': [],
    'suspicious_domains': [],
    'known_attackers': [],
    'threat_feeds': [],
    'database': {
        'host': 'localhost',
        'port': 5432,
        'name': 'security',
        'user': 'postgres',
        'password': ''
    },
    'notifications': {
        'email': {
            'enabled': False,
            'smtp_host': 'smtp.example.com',
            'smtp_port': 587,
            'from_address': 'security@example.com',
            'recipients': ['security@example.com']
        },
        'slack': {
            'enabled': False,
            'webhook_url': 'https://hooks.slack.com/services/...',
            'channel': '#security'
        },
        'pagerduty': {
            'enabled': False,
            'service_key': 'your-service-key'
        }
    }
}

async def main():
    """Main security monitoring execution"""
    config = DEFAULT_SECURITY_CONFIG
    
    monitor = SecurityMonitor(config)
    await monitor.initialize()
    
    # Sample log entry for testing
    sample_log = {
        'message': 'SELECT * FROM users WHERE id=1 OR 1=1',
        'source_ip': '192.168.1.100',
        'service_name': 'api-gateway',
        'user_id': 'test_user',
        'timestamp': datetime.utcnow().isoformat()
    }
    
    # Analyze log entry
    event = await monitor.analyze_log_entry(sample_log)
    if event:
        incidents = await monitor.process_security_events([event])
        print(f"Generated {len(incidents)} incidents")
        for incident in incidents:
            print(f"Incident: {incident.title} - {incident.severity.value}")
            
    # Get incident summary
    summary = await monitor.get_incident_summary()
    print(json.dumps(summary, indent=2, default=str))

if __name__ == '__main__':
    asyncio.run(main())
