#!/usr/bin/env python3
"""
Monitoring Service Starter
Starts the monitoring system as a background service.
"""

import os
import sys
import signal
import time
import logging
from datetime import datetime
from typing import Optional

# Add monitoring modules to path
sys.path.insert(0, os.path.dirname(__file__))

from monitoring.monitoring_system import monitoring_system, initialize_monitoring
from monitoring.config import monitoring_config
from monitoring.security_metrics import security_metrics


class MonitoringService:
    """Background monitoring service"""
    
    def __init__(self):
        self.running = False
        self.pid_file = "/tmp/stockon_monitoring.pid"
        self.log_file = "/var/log/stockon_monitoring_service.log"
        self.logger = self._setup_logging()
    
    def _setup_logging(self) -> logging.Logger:
        """Setup logging for the service"""
        # Create log directory if it doesn't exist
        log_dir = os.path.dirname(self.log_file)
        if log_dir and not os.path.exists(log_dir):
            os.makedirs(log_dir, exist_ok=True)
        
        # Configure logging
        logging.basicConfig(
            level=getattr(logging, monitoring_config.log_level),
            format=monitoring_config.log_format,
            handlers=[
                logging.FileHandler(self.log_file),
                logging.StreamHandler(sys.stdout)
            ]
        )
        
        return logging.getLogger('monitoring_service')
    
    def start(self):
        """Start the monitoring service"""
        try:
            self.logger.info("Starting Stockon Security Monitoring Service...")
            
            # Check if already running
            if self.is_running():
                self.logger.error("Service is already running")
                return False
            
            # Initialize monitoring system
            init_result = initialize_monitoring()
            
            if not init_result['success']:
                self.logger.error(f"Failed to initialize monitoring system: {init_result.get('error')}")
                return False
            
            # Write PID file
            self.write_pid_file()
            
            # Set up signal handlers
            signal.signal(signal.SIGTERM, self._signal_handler)
            signal.signal(signal.SIGINT, self._signal_handler)
            
            self.running = True
            self.logger.info("Monitoring service started successfully")
            self.logger.info(f"Service PID: {os.getpid()}")
            self.logger.info(f"Environment: {monitoring_config.environment}")
            
            # Main service loop
            self.main_loop()
            
            return True
            
        except Exception as e:
            self.logger.error(f"Failed to start service: {e}")
            return False
    
    def stop(self):
        """Stop the monitoring service"""
        self.logger.info("Stopping monitoring service...")
        self.running = False
        
        try:
            # Shutdown monitoring system
            monitoring_system.shutdown()
            
            # Remove PID file
            self.remove_pid_file()
            
            self.logger.info("Monitoring service stopped")
            
        except Exception as e:
            self.logger.error(f"Error during shutdown: {e}")
    
    def restart(self):
        """Restart the monitoring service"""
        self.logger.info("Restarting monitoring service...")
        self.stop()
        time.sleep(2)  # Brief pause before restart
        self.start()
    
    def status(self):
        """Check service status"""
        if self.is_running():
            # Get additional status information
            try:
                health = monitoring_system.get_health_status()
                metrics = monitoring_system.get_metrics_summary()
                
                print("Stockon Security Monitoring Service: RUNNING")
                print(f"PID: {self.get_pid()}")
                print(f"Health Status: {health['status']}")
                print(f"Components Active: {sum(1 for status in health['components'].values() if status == 'healthy')}")
                print(f"Total Events Tracked: {metrics.get('security_events', {}).get('total_events', 0)}")
                print(f"Audit Events Logged: {metrics.get('audit_logger', {}).get('total_events', 0)}")
                print(f"Rate Limited Requests: {metrics.get('rate_limiter', {}).get('requests_blocked', 0)}")
                
                return True
            except Exception as e:
                print(f"Error getting status: {e}")
                return False
        else:
            print("Stockon Security Monitoring Service: STOPPED")
            return False
    
    def main_loop(self):
        """Main service loop"""
        last_health_check = 0
        
        while self.running:
            try:
                current_time = time.time()
                
                # Health check every minute
                if current_time - last_health_check >= 60:
                    health = monitoring_system.get_health_status()
                    
                    if health['status'] != 'healthy':
                        self.logger.warning(f"Health check issues detected: {health['status']}")
                    
                    last_health_check = current_time
                
                # Sleep for a short period
                time.sleep(1)
                
            except KeyboardInterrupt:
                break
            except Exception as e:
                self.logger.error(f"Error in main loop: {e}")
                time.sleep(5)  # Brief pause on error
    
    def is_running(self) -> bool:
        """Check if service is running"""
        try:
            pid = self.get_pid()
            if pid is None:
                return False
            
            # Check if process exists
            os.kill(pid, 0)
            return True
            
        except (OSError, ProcessLookupError):
            # Clean up stale PID file
            self.remove_pid_file()
            return False
        except Exception:
            return False
    
    def get_pid(self) -> Optional[int]:
        """Get PID from PID file"""
        try:
            if os.path.exists(self.pid_file):
                with open(self.pid_file, 'r') as f:
                    return int(f.read().strip())
            return None
        except (ValueError, FileNotFoundError):
            return None
    
    def write_pid_file(self):
        """Write PID file"""
        try:
            with open(self.pid_file, 'w') as f:
                f.write(str(os.getpid()))
        except Exception as e:
            self.logger.error(f"Failed to write PID file: {e}")
    
    def remove_pid_file(self):
        """Remove PID file"""
        try:
            if os.path.exists(self.pid_file):
                os.remove(self.pid_file)
        except Exception as e:
            self.logger.error(f"Failed to remove PID file: {e}")
    
    def _signal_handler(self, signum, frame):
        """Handle system signals"""
        self.logger.info(f"Received signal {signum}")
        self.running = False


def main():
    """Main entry point"""
    import argparse
    
    parser = argparse.ArgumentParser(description='Stockon Security Monitoring Service')
    parser.add_argument('command', choices=['start', 'stop', 'restart', 'status'],
                       help='Service command to execute')
    
    args = parser.parse_args()
    
    service = MonitoringService()
    
    if args.command == 'start':
        service.start()
    elif args.command == 'stop':
        service.stop()
    elif args.command == 'restart':
        service.restart()
    elif args.command == 'status':
        service.status()


if __name__ == '__main__':
    # Set environment variables for demo if not set
    if not os.getenv('JWT_SECRET_KEY'):
        os.environ['JWT_SECRET_KEY'] = 'demo-jwt-secret-key'
    if not os.getenv('AUDIT_SECRET_KEY'):
        os.environ['AUDIT_SECRET_KEY'] = 'demo-audit-secret-key'
    if not os.getenv('ENVIRONMENT'):
        os.environ['ENVIRONMENT'] = 'demo'
    
    main()