"""
Monitoring Configuration Module
Centralized configuration management for security monitoring systems.
"""

import os
import json
from typing import Dict, Any, Optional, List
from dataclasses import dataclass, asdict
from datetime import timedelta


@dataclass
class MonitoringConfig:
    """Central monitoring configuration"""
    # Service settings
    service_name: str = "stockon_security"
    environment: str = "production"
    version: str = "1.0.0"
    
    # Prometheus metrics settings
    metrics_enabled: bool = True
    metrics_port: int = 8000
    metrics_endpoint: str = "/metrics"
    metrics_prefix: str = "stockon_security_"
    
    # Audit logging settings
    audit_enabled: bool = True
    audit_log_file: str = "/var/log/stockon_audit.log"
    audit_buffer_size: int = 1000
    audit_flush_interval: int = 300  # seconds
    sentry_dsn: Optional[str] = None
    audit_secret_key: Optional[str] = None
    
    # JWT middleware settings
    jwt_secret_key: Optional[str] = None
    jwt_algorithm: str = "HS256"
    jwt_token_expiry: int = 86400  # 24 hours
    jwt_refresh_expiry: int = 604800  # 7 days
    jwt_max_login_attempts: int = 5
    jwt_lockout_duration: int = 300  # 5 minutes
    jwt_require_https: bool = True
    
    # Security event tracking settings
    events_enabled: bool = True
    correlation_window: int = 900  # 15 minutes
    correlation_threshold: int = 3
    threat_patterns_enabled: bool = True
    automated_response_enabled: bool = True
    
    # Rate limiting settings
    rate_limit_enabled: bool = True
    default_limit: int = 1000
    default_window: int = 3600  # 1 hour
    block_duration: int = 900   # 15 minutes
    burst_limit: int = 50
    whitelist_enabled: bool = True
    blacklist_enabled: bool = True
    
    # Security headers
    security_headers_enabled: bool = True
    strict_transport_security: bool = True
    content_security_policy: bool = True
    x_frame_options: str = "DENY"
    x_content_type_options: str = "nosniff"
    
    # Alerting settings
    alerting_enabled: bool = True
    alert_email: Optional[str] = None
    alert_slack_webhook: Optional[str] = None
    critical_threshold: int = 10  # Critical events per hour
    
    # Database settings (for future use)
    database_url: Optional[str] = None
    database_pool_size: int = 10
    
    # Cache settings
    cache_enabled: bool = True
    cache_ttl: int = 300  # 5 minutes
    
    # Logging settings
    log_level: str = "INFO"
    log_format: str = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"
    log_file: str = "/var/log/stockon_security.log"
    log_max_size: int = 10485760  # 10MB
    log_backup_count: int = 5
    
    # Performance settings
    max_workers: int = 4
    request_timeout: int = 30
    batch_size: int = 100
    flush_interval: int = 60
    
    # Compliance settings
    gdpr_enabled: bool = True
    hipaa_enabled: bool = False
    pci_dss_enabled: bool = False
    data_retention_days: int = 365
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary"""
        return asdict(self)
    
    def to_json(self) -> str:
        """Convert to JSON string"""
        return json.dumps(self.to_dict(), indent=2)
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'MonitoringConfig':
        """Create from dictionary"""
        return cls(**data)
    
    @classmethod
    def from_env(cls) -> 'MonitoringConfig':
        """Create configuration from environment variables"""
        return cls(
            service_name=os.getenv('SERVICE_NAME', cls.service_name),
            environment=os.getenv('ENVIRONMENT', cls.environment),
            version=os.getenv('SERVICE_VERSION', cls.version),
            
            # Metrics settings
            metrics_enabled=os.getenv('METRICS_ENABLED', 'true').lower() == 'true',
            metrics_port=int(os.getenv('METRICS_PORT', str(cls.metrics_port))),
            
            # Audit settings
            audit_enabled=os.getenv('AUDIT_ENABLED', 'true').lower() == 'true',
            sentry_dsn=os.getenv('SENTRY_DSN'),
            audit_secret_key=os.getenv('AUDIT_SECRET_KEY'),
            
            # JWT settings
            jwt_secret_key=os.getenv('JWT_SECRET_KEY'),
            jwt_algorithm=os.getenv('JWT_ALGORITHM', cls.jwt_algorithm),
            jwt_token_expiry=int(os.getenv('JWT_TOKEN_EXPIRY', str(cls.jwt_token_expiry))),
            
            # Rate limiting
            rate_limit_enabled=os.getenv('RATE_LIMIT_ENABLED', 'true').lower() == 'true',
            
            # Security headers
            security_headers_enabled=os.getenv('SECURITY_HEADERS_ENABLED', 'true').lower() == 'true',
            
            # Alerting
            alerting_enabled=os.getenv('ALERTING_ENABLED', 'true').lower() == 'true',
            alert_email=os.getenv('ALERT_EMAIL'),
            alert_slack_webhook=os.getenv('ALERT_SLACK_WEBHOOK'),
            
            # Logging
            log_level=os.getenv('LOG_LEVEL', cls.log_level),
            log_file=os.getenv('LOG_FILE', cls.log_file)
        )


@dataclass
class SecurityRule:
    """Security rule configuration"""
    name: str
    description: str
    conditions: Dict[str, Any]
    actions: List[str]
    thresholds: Dict[str, int]
    enabled: bool = True
    severity: str = "medium"  # low, medium, high, critical
    
    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


class MonitoringRules:
    """Pre-defined security monitoring rules"""
    
    @staticmethod
    def get_default_rules() -> List[SecurityRule]:
        """Get default security rules"""
        return [
            SecurityRule(
                name="brute_force_protection",
                description="Protect against brute force attacks",
                severity="high",
                conditions={
                    "event_type": "failed_login",
                    "source_ip": "any"
                },
                actions=["block_ip", "log_incident", "notify_security"],
                thresholds={
                    "max_attempts": 10,
                    "time_window": 900  # 15 minutes
                }
            ),
            SecurityRule(
                name="privilege_escalation_detection",
                description="Detect unauthorized privilege escalation attempts",
                severity="critical",
                conditions={
                    "event_type": "unauthorized_access",
                    "resource_pattern": "/admin/*"
                },
                actions=["immediate_alert", "escalate_incident", "enable_watch_mode"],
                thresholds={
                    "max_attempts": 1,
                    "time_window": 300  # 5 minutes
                }
            ),
            SecurityRule(
                name="data_exfiltration_protection",
                description="Detect potential data exfiltration",
                severity="high",
                conditions={
                    "event_type": "data_access",
                    "operation": "export"
                },
                actions=["log_incident", "audit_log"],
                thresholds={
                    "data_size_limit": 10485760,  # 10MB
                    "frequency_limit": 5
                }
            ),
            SecurityRule(
                name="sql_injection_detection",
                description="Detect SQL injection attempts",
                severity="high",
                conditions={
                    "event_type": "malicious_request",
                    "pattern": "sql_injection"
                },
                actions=["block_ip", "log_incident", "notify_security"],
                thresholds={
                    "pattern_match": 1
                }
            ),
            SecurityRule(
                name="rate_limit_violation",
                description="Track and respond to rate limit violations",
                severity="medium",
                conditions={
                    "event_type": "rate_limit_exceeded"
                },
                actions=["log_event", "update_metrics"],
                thresholds={
                    "violation_count": 3,
                    "time_window": 3600  # 1 hour
                }
            )
        ]


class AlertingConfig:
    """Alerting configuration"""
    
    def __init__(self):
        self.alert_channels = {
            'email': {
                'enabled': bool(os.getenv('ALERT_EMAIL_ENABLED', 'true').lower() == 'true'),
                'smtp_server': os.getenv('SMTP_SERVER'),
                'smtp_port': int(os.getenv('SMTP_PORT', '587')),
                'username': os.getenv('SMTP_USERNAME'),
                'password': os.getenv('SMTP_PASSWORD'),
                'from_address': os.getenv('ALERT_FROM_EMAIL'),
                'to_addresses': [addr.strip() for addr in os.getenv('ALERT_EMAIL', '').split(',') if addr.strip()]
            },
            'slack': {
                'enabled': bool(os.getenv('SLACK_ALERT_ENABLED', 'false').lower() == 'true'),
                'webhook_url': os.getenv('ALERT_SLACK_WEBHOOK'),
                'channel': os.getenv('SLACK_CHANNEL', '#security-alerts'),
                'username': 'Security Monitor'
            },
            'webhook': {
                'enabled': bool(os.getenv('WEBHOOK_ALERT_ENABLED', 'false').lower() == 'true'),
                'url': os.getenv('ALERT_WEBHOOK_URL'),
                'timeout': 10
            }
        }
        
        self.alert_thresholds = {
            'critical_events_per_hour': int(os.getenv('CRITICAL_EVENTS_THRESHOLD', '10')),
            'failed_login_attempts_per_hour': int(os.getenv('FAILED_LOGIN_THRESHOLD', '50')),
            'rate_limit_violations_per_hour': int(os.getenv('RATE_LIMIT_THRESHOLD', '100')),
            'blocked_ips_per_hour': int(os.getenv('BLOCKED_IPS_THRESHOLD', '20'))
        }
    
    def get_alert_channel_config(self, channel: str) -> Dict[str, Any]:
        """Get configuration for specific alert channel"""
        return self.alert_channels.get(channel, {})
    
    def is_alert_enabled(self, channel: str) -> bool:
        """Check if alert channel is enabled"""
        return self.alert_channels.get(channel, {}).get('enabled', False)


class ComplianceConfig:
    """Compliance and regulatory configuration"""
    
    def __init__(self):
        self.gdpr_config = {
            'enabled': os.getenv('GDPR_ENABLED', 'true').lower() == 'true',
            'data_retention_days': int(os.getenv('GDPR_RETENTION_DAYS', '365')),
            'right_to_be_forgotten': os.getenv('GDPR_RIGHT_TO_DELETION', 'true').lower() == 'true',
            'data_portability': os.getenv('GDPR_DATA_PORTABILITY', 'true').lower() == 'true',
            'consent_tracking': os.getenv('GDPR_CONSENT_TRACKING', 'true').lower() == 'true'
        }
        
        self.hipaa_config = {
            'enabled': os.getenv('HIPAA_ENABLED', 'false').lower() == 'true',
            'audit_logging': os.getenv('HIPAA_AUDIT_LOGGING', 'true').lower() == 'true',
            'access_control': os.getenv('HIPAA_ACCESS_CONTROL', 'true').lower() == 'true',
            'data_encryption': os.getenv('HIPAA_DATA_ENCRYPTION', 'true').lower() == 'true'
        }
        
        self.pci_config = {
            'enabled': os.getenv('PCI_DSS_ENABLED', 'false').lower() == 'true',
            'card_data_protection': os.getenv('PCI_CARD_DATA_PROTECTION', 'true').lower() == 'true',
            'network_security': os.getenv('PCI_NETWORK_SECURITY', 'true').lower() == 'true',
            'vulnerability_management': os.getenv('PCI_VULNERABILITY_MGMT', 'true').lower() == 'true'
        }
    
    def get_applicable_requirements(self) -> List[str]:
        """Get list of applicable compliance requirements"""
        requirements = []
        
        if self.gdpr_config['enabled']:
            requirements.extend([
                'gdpr_data_retention',
                'gdpr_right_to_deletion',
                'gdpr_consent_management',
                'gdpr_data_portability'
            ])
        
        if self.hipaa_config['enabled']:
            requirements.extend([
                'hipaa_audit_logging',
                'hipaa_access_control',
                'hipaa_data_encryption'
            ])
        
        if self.pci_config['enabled']:
            requirements.extend([
                'pci_card_data_protection',
                'pci_network_security',
                'pci_vulnerability_management'
            ])
        
        return requirements


# Global configuration instances
monitoring_config = MonitoringConfig.from_env()
alerting_config = AlertingConfig()
compliance_config = ComplianceConfig()
security_rules = MonitoringRules.get_default_rules()


def load_config_from_file(config_path: str) -> MonitoringConfig:
    """Load configuration from JSON file"""
    try:
        with open(config_path, 'r') as f:
            config_data = json.load(f)
        return MonitoringConfig.from_dict(config_data)
    except Exception as e:
        raise ValueError(f"Failed to load config from {config_path}: {e}")


def save_config_to_file(config: MonitoringConfig, config_path: str):
    """Save configuration to JSON file"""
    try:
        with open(config_path, 'w') as f:
            f.write(config.to_json())
    except Exception as e:
        raise ValueError(f"Failed to save config to {config_path}: {e}")


def validate_config(config: MonitoringConfig) -> List[str]:
    """Validate configuration and return list of issues"""
    issues = []
    
    # Check required environment variables
    required_vars = [
        ('JWT_SECRET_KEY', config.jwt_secret_key),
        ('AUDIT_SECRET_KEY', config.audit_secret_key),
    ]
    
    for var_name, var_value in required_vars:
        if not var_value:
            issues.append(f"Required environment variable {var_name} is not set")
    
    # Check port ranges
    if not (1 <= config.metrics_port <= 65535):
        issues.append(f"Invalid metrics port: {config.metrics_port}")
    
    # Check numeric values
    if config.jwt_token_expiry <= 0:
        issues.append("JWT token expiry must be positive")
    
    if config.rate_limit_enabled and config.default_limit <= 0:
        issues.append("Default rate limit must be positive")
    
    return issues


if __name__ == "__main__":
    # Example usage and testing
    print("Monitoring Configuration - Test Mode")
    
    # Test configuration loading
    config = MonitoringConfig.from_env()
    print(f"Loaded configuration for service: {config.service_name}")
    
    # Validate configuration
    issues = validate_config(config)
    if issues:
        print(f"Configuration issues found: {len(issues)}")
        for issue in issues:
            print(f"  - {issue}")
    else:
        print("Configuration is valid")
    
    # Test configuration saving
    try:
        config_path = "/tmp/monitoring_config.json"
        save_config_to_file(config, config_path)
        print(f"Configuration saved to {config_path}")
        
        # Test loading
        loaded_config = load_config_from_file(config_path)
        print(f"Configuration loaded from file: {loaded_config.service_name}")
        
    except Exception as e:
        print(f"Configuration file operations failed: {e}")
    
    # Test alerting configuration
    print(f"Alert email enabled: {alerting_config.is_alert_enabled('email')}")
    print(f"Slack alerts enabled: {alerting_config.is_alert_enabled('slack')}")
    
    # Test compliance configuration
    requirements = compliance_config.get_applicable_requirements()
    print(f"Applicable compliance requirements: {len(requirements)}")
    for req in requirements:
        print(f"  - {req}")
    
    # Test security rules
    print(f"Default security rules loaded: {len(security_rules)}")
    for rule in security_rules:
        print(f"  - {rule.name}: {rule.description}")