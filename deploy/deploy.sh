#!/bin/sh
# Deploys one image of the app. Installed as /opt/tedsplit/deploy.sh (root,
# 755) and run as root through sudo by deploy/ssh-command.sh, the forced
# command of the `deploy` user's SSH key.
#
#   deploy.sh <tag> [--secrets]
#
# The tag is a commit sha or "latest"; nothing else is accepted.
# With --secrets, the app secrets kept in GitHub (environment "production")
# arrive on stdin, one NAME=value per line, and replace secrets.env, which
# compose.yaml reads after .env. Only the names below are accepted. Without
# --secrets (a manual run, for example), secrets.env stays as it is.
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

WITH_SECRETS=no
if [ $# -gt 2 ]; then
  echo "Too many arguments" >&2
  exit 1
fi
if [ $# -eq 2 ]; then
  if [ "$2" != "--secrets" ]; then
    echo "Invalid argument" >&2
    exit 1
  fi
  WITH_SECRETS=yes
fi

cd /opt/tedsplit

if [ "$WITH_SECRETS" = yes ]; then
  tmp=$(mktemp .secrets.env.XXXXXX)
  trap 'rm -f "$tmp"' EXIT
  while IFS= read -r line || [ -n "$line" ]; do
    case "$line" in
      *=*) ;;
      *)
        echo "Invalid secret line" >&2
        exit 1
        ;;
    esac
    name=${line%%=*}
    value=${line#*=}
    case "$name" in
      RESEND_API_KEY | GOOGLE_CLIENT_ID | GOOGLE_CLIENT_SECRET | VAPID_PUBLIC_KEY | VAPID_PRIVATE_KEY) ;;
      *)
        echo "Unknown secret: $name" >&2
        exit 1
        ;;
    esac
    # No quotes, spaces or $ reach the env file.
    if ! printf '%s' "$value" | grep -Eq '^[A-Za-z0-9._~+/=:@_-]+$'; then
      echo "Invalid value for $name" >&2
      exit 1
    fi
    printf '%s=%s\n' "$name" "$value" >>"$tmp"
  done
  chmod 600 "$tmp"
  mv "$tmp" secrets.env
  echo "Secrets: $(cut -d= -f1 secrets.env | tr '\n' ' ')"
fi

export TAG
docker compose pull --quiet web migrate
docker compose up -d --remove-orphans
docker image prune -f >/dev/null
echo "Deployed $TAG"
