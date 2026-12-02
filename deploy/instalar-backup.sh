#!/bin/bash
# Instala o backup diário (02:30, horário de São Paulo) como serviço do sistema. Rodar uma vez no servidor, com sudo.
set -euo pipefail
cat > /etc/systemd/system/kanban-backup.service <<'EOF'
[Unit]
Description=Backup do banco da Plataforma Kanban de Vagas
After=docker.service
[Service]
Type=oneshot
User=pscontrata
ExecStart=/bin/bash /opt/kanban/repo/deploy/backup.sh
EOF
cat > /etc/systemd/system/kanban-backup.timer <<'EOF'
[Unit]
Description=Backup diário da Plataforma Kanban de Vagas
[Timer]
OnCalendar=*-*-* 02:30:00
Persistent=true
[Install]
WantedBy=timers.target
EOF
systemctl daemon-reload
systemctl enable --now kanban-backup.timer
systemctl list-timers kanban-backup.timer --no-pager
