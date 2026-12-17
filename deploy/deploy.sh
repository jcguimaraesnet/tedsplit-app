#!/bin/sh
# Runs on the server as the forced command of the `deploy` user's SSH key:
# GitHub Actions connects with `ssh deploy@server <commit sha>` and this
# script deploys that image. The key can do nothing else.
set -eu

TAG="${SSH_ORIGINAL_COMMAND:-latest}"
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
