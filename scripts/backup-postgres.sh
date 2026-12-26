#!/usr/bin/env sh
set -eu

BACKUP_DIR="${1:-/var/backups/webnex}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$BACKUP_DIR"

docker compose exec -T postgres pg_dump \
  -U "${POSTGRES_USER:-webnex}" \
  -d "${POSTGRES_DB:-webnex}" \
  --format=custom \
  --file="/backups/webnex-${TIMESTAMP}.dump"

chmod 600 "./backups/webnex-${TIMESTAMP}.dump"
echo "Created backup: ./backups/webnex-${TIMESTAMP}.dump"
