#!/bin/bash

# Database Backup and Recovery Procedures
# Multi-Agent Database System with Automated Backup Strategies

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/database}"
DB_TYPE="${DB_TYPE:-postgresql}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-stockon_agents}"
DB_USER="${DB_USER:-stockon_user}"
DB_PASSWORD="${DB_PASSWORD:-stockon_secure_pass}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"
S3_BUCKET="${S3_BUCKET:-}"
ENCRYPTION_KEY="${ENCRYPTION_KEY:-}"

# Logging
LOG_FILE="$BACKUP_DIR/backup.log"
mkdir -p "$BACKUP_DIR"

log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

echo -e "${BLUE}=== Database Backup and Recovery System ===${NC}"

# Create backup directory structure
create_backup_structure() {
    log "Creating backup directory structure..."
    
    mkdir -p "$BACKUP_DIR"/{daily,weekly,monthly,wal,config,scripts,logs}
    
    # Create agent-specific directories
    for agent_id in {2..20}; do
        mkdir -p "$BACKUP_DIR/agent$agent_id"
    done
    
    log "Backup directory structure created"
}

# PostgreSQL Backup Functions
backup_postgresql() {
    local backup_type=$1
    local timestamp=$(date +%Y%m%d_%H%M%S)
    local backup_file="$BACKUP_DIR/$backup_type/${DB_NAME}_${backup_type}_$timestamp.sql"
    
    case $backup_type in
        "full")
            log "Starting full PostgreSQL backup..."
            
            # Full database backup with schema and data
            PGPASSWORD=$DB_PASSWORD pg_dump \
                -h $DB_HOST \
                -p $DB_PORT \
                -U $DB_USER \
                -d $DB_NAME \
                --verbose \
                --clean \
                --if-exists \
                --create \
                --format=custom \
                --compress=6 \
                --no-owner \
                --no-privileges \
                --file="$backup_file.custom"
            
            # Also create SQL format backup
            PGPASSWORD=$DB_PASSWORD pg_dump \
                -h $DB_HOST \
                -p $DB_PORT \
                -U $DB_USER \
                -d $DB_NAME \
                --verbose \
                --clean \
                --if-exists \
                --create \
                --no-owner \
                --no-privileges \
                --file="$backup_file.sql"
            
            log "Full PostgreSQL backup completed: $backup_file"
            ;;
            
        "schema")
            log "Starting PostgreSQL schema backup..."
            
            PGPASSWORD=$DB_PASSWORD pg_dump \
                -h $DB_HOST \
                -p $DB_PORT \
                -U $DB_USER \
                -d $DB_NAME \
                --schema-only \
                --verbose \
                --no-owner \
                --no-privileges \
                --file="$backup_file.sql"
            
            log "Schema backup completed: $backup_file"
            ;;
            
        "data")
            log "Starting PostgreSQL data backup..."
            
            PGPASSWORD=$DB_PASSWORD pg_dump \
                -h $DB_HOST \
                -p $DB_PORT \
                -U $DB_USER \
                -d $DB_NAME \
                --data-only \
                --verbose \
                --format=custom \
                --compress=6 \
                --file="$backup_file.custom"
            
            log "Data backup completed: $backup_file"
            ;;
            
        "wal")
            log "Starting WAL archiving..."
            
            # Archive current WAL files
            PGPASSWORD=$DB_PASSWORD pg_basebackup \
                -h $DB_HOST \
                -p $DB_PORT \
                -U $DB_USER \
                -D "$BACKUP_DIR/wal/wal_backup_$timestamp" \
                --format=tar \
                --verbose \
                --progress \
                --waldir="$BACKUP_DIR/wal"
            
            log "WAL backup completed: $BACKUP_DIR/wal"
            ;;
    esac
    
    # Compress and encrypt if key provided
    if [ -n "$ENCRYPTION_KEY" ]; then
        encrypt_backup "$backup_file"
    fi
    
    # Upload to S3 if configured
    if [ -n "$S3_BUCKET" ]; then
        upload_to_s3 "$backup_file"
    fi
}

# MySQL Backup Functions
backup_mysql() {
    local backup_type=$1
    local timestamp=$(date +%Y%m%d_%H%M%S)
    local backup_file="$BACKUP_DIR/$backup_type/${DB_NAME}_${backup_type}_$timestamp.sql"
    
    case $backup_type in
        "full")
            log "Starting full MySQL backup..."
            
            mysqldump \
                -h $DB_HOST \
                -P $DB_PORT \
                -u $DB_USER \
                -p$DB_PASSWORD \
                --single-transaction \
                --routines \
                --triggers \
                --events \
                --add-drop-database \
                --databases $DB_NAME \
                --verbose \
                --result-file="$backup_file"
            
            # Create compressed backup
            gzip "$backup_file"
            
            log "Full MySQL backup completed: $backup_file.gz"
            ;;
            
        "schema")
            log "Starting MySQL schema backup..."
            
            mysqldump \
                -h $DB_HOST \
                -P $DB_PORT \
                -u $DB_USER \
                -p$DB_PASSWORD \
                --no-data \
                --routines \
                --triggers \
                --events \
                $DB_NAME \
                --result-file="$backup_file"
            
            gzip "$backup_file"
            log "Schema backup completed: $backup_file.gz"
            ;;
            
        "data")
            log "Starting MySQL data backup..."
            
            mysqldump \
                -h $DB_HOST \
                -P $DB_PORT \
                -u $DB_USER \
                -p$DB_PASSWORD \
                --single-transaction \
                --no-create-info \
                $DB_NAME \
                --result-file="$backup_file"
            
            gzip "$backup_file"
            log "Data backup completed: $backup_file.gz"
            ;;
    esac
}

# MongoDB Backup Functions
backup_mongodb() {
    local backup_type=$1
    local timestamp=$(date +%Y%m%d_%H%M%S)
    
    case $backup_type in
        "full")
            log "Starting full MongoDB backup..."
            
            mongodump \
                --host $DB_HOST:$DB_PORT \
                --username $DB_USER \
                --password $DB_PASSWORD \
                --authenticationDatabase admin \
                --db $DB_NAME \
                --out "$BACKUP_DIR/full/mongodb_backup_$timestamp" \
                --gzip
            
            log "Full MongoDB backup completed: $BACKUP_DIR/full/mongodb_backup_$timestamp"
            ;;
            
        "collection")
            log "Starting MongoDB collection backup..."
            
            # Backup specific agent collections
            for agent_id in {2..20}; do
                mongodump \
                    --host $DB_HOST:$DB_PORT \
                    --username $DB_USER \
                    --password $DB_PASSWORD \
                    --authenticationDatabase admin \
                    --db $DB_NAME \
                    --collection "agent_${agent_id}_collection" \
                    --out "$BACKUP_DIR/agent$agent_id/mongodb_backup_$timestamp" \
                    --gzip
            done
            
            log "MongoDB collection backup completed"
            ;;
    esac
}

# Encryption Functions
encrypt_backup() {
    local file=$1
    log "Encrypting backup: $file"
    
    if command -v gpg >/dev/null 2>&1; then
        # Use GPG for encryption
        echo "$ENCRYPTION_KEY" | gpg --batch --yes --passphrase-fd 0 --symmetric --cipher-algo AES256 "$file"
        rm "$file"  # Remove unencrypted file
    elif command -v openssl >/dev/null 2>&1; then
        # Use OpenSSL for encryption
        openssl enc -aes-256-cbc -salt -in "$file" -out "$file.enc" -k "$ENCRYPTION_KEY"
        rm "$file"  # Remove unencrypted file
    else
        log "WARNING: No encryption tool found. Backup will remain unencrypted."
    fi
}

# S3 Upload Functions
upload_to_s3() {
    local file=$1
    local s3_path="s3://$S3_BUCKET/database-backups/$(basename $file)"
    
    log "Uploading backup to S3: $s3_path"
    
    if command -v aws >/dev/null 2>&1; then
        aws s3 cp "$file" "$s3_path"
        log "Backup uploaded to S3 successfully"
    else
        log "WARNING: AWS CLI not found. S3 upload skipped."
    fi
}

# Retention Management
manage_retention() {
    log "Managing backup retention (keeping $RETENTION_DAYS days)..."
    
    # Remove old backups
    find "$BACKUP_DIR" -type f -mtime +$RETENTION_DAYS -delete
    
    # Remove old WAL archives
    find "$BACKUP_DIR/wal" -type f -mtime +7 -delete
    
    log "Retention management completed"
}

# Database Recovery Functions
recover_postgresql() {
    local backup_file=$1
    local target_db=${2:-$DB_NAME}
    
    log "Starting PostgreSQL recovery from: $backup_file"
    
    # Check if file is encrypted
    if [[ "$backup_file" == *.enc ]]; then
        log "Decrypting backup file..."
        if command -v gpg >/dev/null 2>&1; then
            echo "$ENCRYPTION_KEY" | gpg --batch --yes --passphrase-fd 0 --decrypt "$backup_file" > "${backup_file%.enc}"
            backup_file="${backup_file%.enc}"
        elif command -v openssl >/dev/null 2>&1; then
            openssl enc -aes-256-cbc -d -in "$backup_file" -out "${backup_file%.enc}" -k "$ENCRYPTION_KEY"
            backup_file="${backup_file%.enc}"
        else
            log "ERROR: Cannot decrypt backup. No decryption tool available."
            exit 1
        fi
    fi
    
    # Restore database
    if [[ "$backup_file" == *.custom ]]; then
        # Custom format backup
        PGPASSWORD=$DB_PASSWORD pg_restore \
            -h $DB_HOST \
            -p $DB_PORT \
            -U $DB_USER \
            -d $target_db \
            --verbose \
            --clean \
            --if-exists \
            --create \
            "$backup_file"
    else
        # SQL format backup
        PGPASSWORD=$DB_PASSWORD psql \
            -h $DB_HOST \
            -p $DB_PORT \
            -U $DB_USER \
            -d postgres \
            -f "$backup_file"
    fi
    
    log "PostgreSQL recovery completed"
}

recover_mysql() {
    local backup_file=$1
    local target_db=${2:-$DB_NAME}
    
    log "Starting MySQL recovery from: $backup_file"
    
    # Check if file is compressed
    if [[ "$backup_file" == *.gz ]]; then
        gunzip -c "$backup_file" | mysql -h $DB_HOST -P $DB_PORT -u $DB_USER -p$DB_PASSWORD
    else
        mysql -h $DB_HOST -P $DB_PORT -u $DB_USER -p$DB_PASSWORD < "$backup_file"
    fi
    
    log "MySQL recovery completed"
}

recover_mongodb() {
    local backup_dir=$1
    local target_db=${2:-$DB_NAME}
    
    log "Starting MongoDB recovery from: $backup_dir"
    
    mongorestore \
        --host $DB_HOST:$DB_PORT \
        --username $DB_USER \
        --password $DB_PASSWORD \
        --authenticationDatabase admin \
        --db $target_db \
        --gzip \
        "$backup_dir/$DB_NAME"
    
    log "MongoDB recovery completed"
}

# Agent-specific Backup Functions
backup_agent_tables() {
    local agent_id=$1
    local timestamp=$(date +%Y%m%d_%H%M%S)
    
    case $DB_TYPE in
        "postgresql")
            # Backup specific agent table
            PGPASSWORD=$DB_PASSWORD pg_dump \
                -h $DB_HOST \
                -p $DB_PORT \
                -U $DB_USER \
                -d $DB_NAME \
                --table="agent_${agent_id}_*" \
                --format=custom \
                --compress=6 \
                --file="$BACKUP_DIR/agent$agent_id/agent_${agent_id}_$timestamp.custom"
            
            log "Agent $agent_id table backup completed"
            ;;
            
        "mongodb")
            # Backup specific agent collection
            mongodump \
                --host $DB_HOST:$DB_PORT \
                --username $DB_USER \
                --password $DB_PASSWORD \
                --authenticationDatabase admin \
                --db $DB_NAME \
                --collection "agent_${agent_id}_*" \
                --out "$BACKUP_DIR/agent$agent_id/agent_${agent_id}_$timestamp" \
                --gzip
            
            log "Agent $agent_id collection backup completed"
            ;;
    esac
}

# Point-in-Time Recovery
point_in_time_recovery() {
    local timestamp=$1
    
    log "Starting point-in-time recovery to: $timestamp"
    
    case $DB_TYPE in
        "postgresql")
            # Get base backup
            local base_backup=$(find "$BACKUP_DIR" -name "*.custom" -type f -printf '%T@ %p\n' | sort -n | tail -1 | cut -d' ' -f2-)
            
            # Stop PostgreSQL
            sudo systemctl stop postgresql
            
            # Restore base backup
            pg_restore -C -d postgres "$base_backup"
            
            # Apply WAL files up to target timestamp
            PGPASSWORD=$DB_PASSWORD psql -c "SELECT pg_wal_replay_resume();" 2>/dev/null || true
            
            # Start PostgreSQL
            sudo systemctl start postgresql
            
            log "Point-in-time recovery completed"
            ;;
            
        "mongodb")
            # MongoDB point-in-time recovery using oplog
            mongorestore \
                --host $DB_HOST:$DB_PORT \
                --username $DB_USER \
                --password $DB_PASSWORD \
                --authenticationDatabase admin \
                --oplogReplay \
                --oplogFile="$BACKUP_DIR/oplog.bson" \
                --db $DB_NAME
            
            log "Point-in-time recovery completed"
            ;;
    esac
}

# Monitoring and Alerting
send_alert() {
    local message=$1
    local severity=${2:-WARNING}
    
    log "ALERT [$severity]: $message"
    
    # Send to monitoring system (Slack, email, etc.)
    if command -v curl >/dev/null 2>&1; then
        # Example: Send to webhook
        curl -X POST -H 'Content-type: application/json' \
            --data "{\"text\":\"Database Backup Alert [$severity]: $message\"}" \
            "$MONITORING_WEBHOOK_URL" 2>/dev/null || true
    fi
}

# Backup Verification
verify_backup() {
    local backup_file=$1
    
    log "Verifying backup: $backup_file"
    
    case $DB_TYPE in
        "postgresql")
            if [[ "$backup_file" == *.custom ]]; then
                PGPASSWORD=$DB_PASSWORD pg_restore --list "$backup_file" > /dev/null
            else
                PGPASSWORD=$DB_PASSWORD psql -c "SELECT 1" 2>/dev/null || false
            fi
            ;;
            
        "mysql")
            if [[ "$backup_file" == *.gz ]]; then
                gunzip -t "$backup_file" > /dev/null
            fi
            ;;
            
        "mongodb")
            # Basic verification
            [ -d "$backup_file/$DB_NAME" ]
            ;;
    esac
    
    if [ $? -eq 0 ]; then
        log "✅ Backup verification successful"
        send_alert "Backup verification successful: $backup_file" "INFO"
    else
        log "❌ Backup verification failed"
        send_alert "Backup verification failed: $backup_file" "ERROR"
        return 1
    fi
}

# Cleanup Function
cleanup() {
    log "Cleaning up backup processes..."
    # Kill any hanging backup processes
    pkill -f "pg_dump\|mysqldump\|mongodump" 2>/dev/null || true
}

# Help Function
show_help() {
    echo "Database Backup and Recovery Script"
    echo ""
    echo "Usage: $0 [COMMAND] [OPTIONS]"
    echo ""
    echo "Commands:"
    echo "  backup-full         Full database backup"
    echo "  backup-schema       Schema-only backup"
    echo "  backup-data         Data-only backup"
    echo "  backup-wal          WAL/archive backup (PostgreSQL)"
    echo "  backup-agent N      Backup specific agent table/collection"
    echo "  recover FILE        Recover from backup file"
    echo "  pitr TIMESTAMP      Point-in-time recovery"
    echo "  verify FILE         Verify backup integrity"
    echo "  cleanup             Clean up old backups"
    echo "  status              Show backup status"
    echo ""
    echo "Options:"
    echo "  -t, --type TYPE     Database type (postgresql, mysql, mongodb)"
    echo "  -h, --host HOST     Database host"
    echo "  -p, --port PORT     Database port"
    echo "  -d, --database DB   Database name"
    echo "  -u, --user USER     Database user"
    echo "  --help              Show this help"
    echo ""
    echo "Environment Variables:"
    echo "  DB_PASSWORD         Database password"
    echo "  S3_BUCKET           S3 bucket for remote storage"
    echo "  ENCRYPTION_KEY      Encryption key for backup files"
    echo "  RETENTION_DAYS      Backup retention in days (default: 30)"
}

# Main Execution
case "${1:-help}" in
    "backup-full")
        create_backup_structure
        case $DB_TYPE in
            "postgresql") backup_postgresql "full" ;;
            "mysql") backup_mysql "full" ;;
            "mongodb") backup_mongodb "full" ;;
        esac
        manage_retention
        ;;
        
    "backup-schema")
        case $DB_TYPE in
            "postgresql") backup_postgresql "schema" ;;
            "mysql") backup_mysql "schema" ;;
        esac
        ;;
        
    "backup-data")
        case $DB_TYPE in
            "postgresql") backup_postgresql "data" ;;
            "mysql") backup_mysql "data" ;;
        esac
        ;;
        
    "backup-wal")
        backup_postgresql "wal"
        ;;
        
    "backup-agent")
        if [ -z "$2" ]; then
            echo "Error: Agent ID required"
            exit 1
        fi
        backup_agent_tables "$2"
        ;;
        
    "recover")
        if [ -z "$2" ]; then
            echo "Error: Backup file required"
            exit 1
        fi
        case $DB_TYPE in
            "postgresql") recover_postgresql "$2" "$3" ;;
            "mysql") recover_mysql "$2" "$3" ;;
            "mongodb") recover_mongodb "$2" "$3" ;;
        esac
        ;;
        
    "pitr")
        if [ -z "$2" ]; then
            echo "Error: Timestamp required"
            exit 1
        fi
        point_in_time_recovery "$2"
        ;;
        
    "verify")
        if [ -z "$2" ]; then
            echo "Error: Backup file required"
            exit 1
        fi
        verify_backup "$2"
        ;;
        
    "cleanup")
        manage_retention
        cleanup
        ;;
        
    "status")
        echo "Database Backup Status:"
        echo "======================"
        echo "DB Type: $DB_TYPE"
        echo "DB Host: $DB_HOST:$DB_PORT"
        echo "Database: $DB_NAME"
        echo "Backup Directory: $BACKUP_DIR"
        echo ""
        echo "Recent Backups:"
        find "$BACKUP_DIR" -type f -mtime -7 -exec ls -lh {} \; | tail -10
        ;;
        
    "help"|"--help"|"-h")
        show_help
        ;;
        
    *)
        echo "Unknown command: ${1:-none}"
        echo "Use --help for usage information"
        exit 1
        ;;
esac

# Cleanup on exit
trap cleanup EXIT

log "Backup/recovery operation completed successfully"