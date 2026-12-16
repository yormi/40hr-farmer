#!/usr/bin/env bash
# Deploys Idea capture beside the DM bot. Its Caddy route lives in social/InstaDm/chat-test/deploy.sh.
set -euo pipefail
HOST=root@172.105.6.173
cd "$(dirname "$0")"

ssh "$HOST" 'id ideas >/dev/null 2>&1 || useradd --system --home /opt/idea-capture --shell /usr/sbin/nologin ideas; mkdir -p /opt/idea-capture/data; chown ideas:ideas /opt/idea-capture/data'
tar czf - server.mjs index.html | ssh "$HOST" 'tar xzf - --no-same-owner -C /opt/idea-capture'
ssh "$HOST" 'install -m 600 /dev/stdin /etc/idea-capture.env' < ../../../../.secrets/anthropic.env
ssh "$HOST" bash -s <<'REMOTE'
set -euo pipefail
cat > /etc/systemd/system/idea-capture.service <<UNIT
[Unit]
Description=Idea capture
After=network-online.target

[Service]
User=ideas
WorkingDirectory=/opt/idea-capture
EnvironmentFile=/etc/idea-capture.env
ExecStart=/usr/local/bin/node server.mjs
Restart=always
MemoryMax=200M
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=/opt/idea-capture/data
ProtectHome=true

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable --now idea-capture.service
systemctl restart idea-capture.service
REMOTE
echo "Deployed to https://172-105-6-173.ip.linodeusercontent.com/capture/"
