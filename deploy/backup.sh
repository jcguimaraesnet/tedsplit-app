#!/usr/bin/env bash
# Daily backup of the Ted Split database on the server. Installed as
# /opt/tedsplit/backup.sh (root, 755) and run by /etc/cron.d/tedsplit-backup
# at 03:15 UTC. Keeps 14 days in /opt/tedsplit/backups and logs to
# backups/backup.log.
set -euo pipefail
umask 077
APP_DIR=/opt/tedsplit
BACKUP_DIR="$APP_DIR/backups"
STAMP=$(date -u +%Y%m%d-%H%M%S)
TMP="$BACKUP_DIR/.tedsplit-db-$STAMP.dump.tmp"
mkdir -p "$BACKUP_DIR"
trap 'rm -f "$TMP"' EXIT
docker compose -f "$APP_DIR/compose.yaml" exec -T postgres \
  sh -c 'pg_dump -U "$POSTGRES_USER" -Fc "$POSTGRES_DB"' > "$TMP"
mv "$TMP" "$BACKUP_DIR/tedsplit-db-$STAMP.dump"
find "$BACKUP_DIR" -name 'tedsplit-db-*.dump' -mtime +14 -delete
echo "$(date -u +%FT%TZ) backup ok: tedsplit-db-$STAMP.dump ($(du -h "$BACKUP_DIR/tedsplit-db-$STAMP.dump" | cut -f1))"
