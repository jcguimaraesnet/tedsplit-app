#!/bin/sh
# Deploys one image of the app. Installed as /opt/tedsplit/deploy.sh (root,
# 755) and run as root through sudo by deploy/ssh-command.sh, the forced
# command of the `deploy` user's SSH key. The argument is a commit sha (or
# "latest"); nothing else is accepted.
set -eu

TAG="${1:-latest}"
case "$TAG" in
  latest) ;;
  *)
    if ! printf '%s' "$TAG" | grep -Eq '^[0-9a-f]{40}$'; then
      echo "Invalid tag" >&2
      exit 1
    fi
    ;;
esac

cd /opt/tedsplit
export TAG
docker compose pull --quiet web migrate
docker compose up -d --remove-orphans
docker image prune -f >/dev/null
echo "Deployed $TAG"
