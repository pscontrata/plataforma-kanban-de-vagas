#!/bin/bash
# Backup diário do banco da plataforma. Guarda 30 diários e 12 mensais (o do dia 1 de cada mês).
# Instalado como serviço com timer (deploy/instalar-backup.sh). Pasta: /opt/kanban/backups
set -euo pipefail
PASTA=/opt/kanban/backups
COMPOSE="docker compose -f /opt/kanban/repo/deploy/docker-compose.yml --env-file /opt/kanban/repo/deploy/.env"
mkdir -p "$PASTA/diarios" "$PASTA/mensais"
HOJE=$(date +%F)
ARQ="$PASTA/diarios/kanban_$HOJE.dump"
$COMPOSE exec -T banco pg_dump -U kanban_app -d kanban_vagas -Fc > "$ARQ.tmp"
# confere se o arquivo é um backup legível antes de aceitar
$COMPOSE exec -T banco pg_restore --list < "$ARQ.tmp" > /dev/null
mv "$ARQ.tmp" "$ARQ"
chmod 600 "$ARQ"
[ "$(date +%d)" = "01" ] && cp "$ARQ" "$PASTA/mensais/kanban_$(date +%Y-%m).dump"
ls -1t "$PASTA"/diarios/kanban_*.dump | tail -n +31 | xargs -r rm -f
ls -1t "$PASTA"/mensais/kanban_*.dump | tail -n +13 | xargs -r rm -f
echo "backup ok: $ARQ ($(du -h "$ARQ" | cut -f1))"
