#!/usr/bin/env bash
# deploy/site/deploy.sh: puts one release live, and goes back to the previous one if it isn't healthy.
#
#   ./deploy.sh sha-1a2b3c4     a commit's images (GitHub Actions does this after every green build)
#   ./deploy.sh 1.2.0           a release tag
#
# Steps: back up, pull the images, start them, wait until both are healthy and the site can read the
# CMS. If any of that fails, the previous release is started again and the script ends with an error.
#
# GitHub Actions logs in with a key that can only run this script (docs/deployment.md, step 6). The
# release then arrives in SSH_ORIGINAL_COMMAND instead of as an argument.
set -euo pipefail
cd "$(dirname "$0")"

tag=${1:-${SSH_ORIGINAL_COMMAND:-}}
if ! [[ $tag =~ ^(sha-[0-9a-f]{7,40}|[0-9]+\.[0-9]+\.[0-9]+)$ ]]; then
  echo "Usage: deploy.sh sha-1a2b3c4 (or a version such as 1.2.0)" >&2
  exit 2
fi

# One deploy at a time: a second one waits for the first.
exec 9> .deploy.lock
flock -w 600 9 || { echo "Another deploy is still running" >&2; exit 1; }

previous=$(grep '^IMAGE_TAG=' .env | cut -d= -f2-)
use() { sed -i "s|^IMAGE_TAG=.*|IMAGE_TAG=$1|" .env; }
start() {
  docker compose up -d --wait --wait-timeout 180 \
    && docker compose exec -T web wget -qO- 'http://127.0.0.1:3000/api/health?deep=1' \
    && echo
}

echo "== $previous -> $tag"
if [ -n "$(docker compose ps -q --status running cms)" ]; then
  ./backup.sh
fi

use "$tag"
if ! docker compose pull -q; then
  use "$previous"
  echo "FAILED: could not download $tag. Nothing changed, $previous is still live." >&2
  exit 1
fi

if ! start; then
  # Logs can hold visitors' details, and GitHub shows this script's output to everyone when the
  # repository is public. So they stay on the server.
  (umask 077; docker compose logs --no-color --tail 200 > deploy-failed.log 2>&1) || true
  echo "FAILED: $tag is not healthy. Its log is on the server: $PWD/deploy-failed.log" >&2
  use "$previous"
  if start; then
    echo "ROLLED BACK: $previous is live again." >&2
  else
    echo "ROLLBACK FAILED: $previous is not healthy either. Check: docker compose logs" >&2
  fi
  exit 1
fi

# Keep this release and the previous one; remove older images of the same two names. Docker refuses to
# remove an image that a container still uses (another site on this server), and that is fine.
docker compose config --images | sed 's/:[^:/]*$//' | sort -u | while read -r name; do
  docker images "$name" --format '{{.Repository}}:{{.Tag}}' \
    | grep -v -e ":$tag\$" -e ":$previous\$" -e ':<none>$' \
    | xargs -r docker rmi > /dev/null 2>&1 || true
done

echo "LIVE: $tag (previous: $previous)"
