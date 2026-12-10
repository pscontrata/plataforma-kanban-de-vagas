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
if [ "$(date +%d)" = "01" ]; then cp "$ARQ" "$PASTA/mensais/kanban_$(date +%Y-%m).dump"; fi
# apaga os mais antigos (nomes com data: a ordem alfabética é a ordem do tempo)
find "$PASTA/diarios" -name 'kanban_*.dump' | sort -r | tail -n +31 | xargs -r rm -f
find "$PASTA/mensais" -name 'kanban_*.dump' | sort -r | tail -n +13 | xargs -r rm -f
echo "backup ok: $ARQ ($(du -h "$ARQ" | cut -f1))"
# v0.46: cópia fora da VPS. O servidor manda o arquivo ao receptor do Apps Script, que guarda numa pasta do Drive
# da conta da PS (30 dias + 12 meses). Se falhar, o backup local continua valendo e o erro aparece para a Master
# em Configurações › Integrações; amanhã tenta de novo.
if ! $COMPOSE exec -T app node src/enviar-backup.js "kanban_$HOJE.dump" < "$ARQ"; then
  echo "aviso: a cópia fora da VPS não foi feita hoje (ver Configurações › Integrações)"
fi
