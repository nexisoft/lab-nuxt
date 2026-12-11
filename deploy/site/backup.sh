#!/usr/bin/env bash
# deploy/site/backup.sh: copies the site's database and uploads into ./backups and keeps 14 days.
# Run it daily from cron as the user who owns this folder, e.g. /etc/cron.d/<site>-backup:
#   30 2 * * * <user> /srv/sites/<site>/backup.sh >> /srv/sites/<site>/backup.log 2>&1
# deploy.sh also runs it before each release.
# Also copy ./backups off the server now and then: a backup on the same disk is lost with the disk.
set -euo pipefail
cd "$(dirname "$0")"
# shellcheck source=/dev/null
. ./.env

# postgres://user:password@host:port/name, from cms.env
uri=$(grep '^DATABASE_URI=' cms.env | cut -d= -f2-)
db_user=$(printf '%s' "$uri" | sed -E 's|^[a-z]+://([^:/@]+).*|\1|')
db_pass=$(printf '%s' "$uri" | sed -E 's|^[a-z]+://[^:/@]+:([^@]*)@.*|\1|')
db_name=$(printf '%s' "$uri" | sed -E 's|.*/([^/?]+)([?].*)?$|\1|')
stamp=$(date +%F-%H%M%S)

mkdir -p backups
docker exec -e PGPASSWORD="$db_pass" "$POSTGRES_CONTAINER" \
  pg_dump -h 127.0.0.1 -U "$db_user" --no-owner --no-privileges "$db_name" \
  | gzip > "backups/db-$stamp.sql.gz"
docker compose exec -T cms tar czf - -C /app/media . > "backups/media-$stamp.tar.gz"
find backups -type f -mtime +14 -delete

echo "$(date '+%F %T') backup done: backups/db-$stamp.sql.gz, backups/media-$stamp.tar.gz"
