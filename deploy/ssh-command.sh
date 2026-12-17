#!/bin/sh
# Forced command of the `deploy` user's SSH key, installed as
# /usr/local/bin/tedsplit-deploy (root, 755). GitHub Actions connects with
# `ssh deploy@server "<commit sha> --secrets"` and sends the app secrets on
# stdin; deploy.sh validates every argument and every secret. The `deploy`
# user is not in the docker group and cannot read /opt/tedsplit/.env; sudo
# allows only this one script.
set -f
# Split into words on purpose (globbing is off): "<sha> --secrets" is two
# arguments.
# shellcheck disable=SC2086
exec sudo -n /opt/tedsplit/deploy.sh ${SSH_ORIGINAL_COMMAND:-latest}
