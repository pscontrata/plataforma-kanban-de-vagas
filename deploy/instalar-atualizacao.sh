#!/bin/bash
# Liga a atualização automática (a cada 5 min). Rodar uma vez no servidor, com sudo.
# Antes: /opt/kanban/repo precisa ser um clone do repositório público, com deploy/.env preenchido.
set -euo pipefail
apt-get install -y -q jq >/dev/null
cat > /etc/systemd/system/kanban-atualizar.service <<'EOF'
[Unit]
Description=Atualiza a Plataforma Kanban de Vagas com a versão aprovada nos testes do GitHub
After=docker.service network-online.target
[Service]
Type=oneshot
User=pscontrata
ExecStart=/bin/bash /opt/kanban/repo/deploy/atualizar.sh
EOF
cat > /etc/systemd/system/kanban-atualizar.timer <<'EOF'
[Unit]
Description=Confere a cada 5 minutos se há versão nova da Plataforma Kanban de Vagas
[Timer]
OnBootSec=2min
OnUnitActiveSec=5min
[Install]
WantedBy=timers.target
EOF
systemctl daemon-reload
systemctl enable --now kanban-atualizar.timer
systemctl list-timers kanban-atualizar.timer --no-pager
