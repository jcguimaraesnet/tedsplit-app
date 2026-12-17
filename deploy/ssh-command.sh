#!/bin/sh
# Forced command of the `deploy` user's SSH key, installed as
# /usr/local/bin/tedsplit-deploy (root, 755). GitHub Actions connects with
# `ssh deploy@server <commit sha>`; the sha arrives in SSH_ORIGINAL_COMMAND
# and deploy.sh validates it. The `deploy` user is not in the docker group
# and cannot read /opt/tedsplit/.env; sudo allows only this one script.
exec sudo -n /opt/tedsplit/deploy.sh "${SSH_ORIGINAL_COMMAND:-latest}"
