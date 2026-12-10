#!/bin/bash
# Atualização automática no servidor (roda a cada 5 min pelo kanban-atualizar.timer).
# Busca o repositório público (sem senha). Se há versão nova na main E os testes do GitHub passaram nela:
# faz backup, atualiza, confere se a plataforma subiu; se não subir, volta para a versão anterior.
set -euo pipefail
REPO=/opt/kanban/repo
API=https://api.github.com/repos/pscontrata/plataforma-kanban-de-vagas
COMPOSE="docker compose -f $REPO/deploy/docker-compose.yml --env-file $REPO/deploy/.env"
cd "$REPO"
exec 9>/tmp/kanban-atualizar.lock; flock -n 9 || exit 0

git fetch -q origin main
ATUAL=$(git rev-parse HEAD); NOVA=$(git rev-parse origin/main)
[ "$ATUAL" = "$NOVA" ] && exit 0

# Testes do GitHub nessa versão: todos concluídos e com sucesso
RES=$(curl -fsS -m 20 -H 'Accept: application/vnd.github+json' "$API/commits/$NOVA/check-runs") || { echo "GitHub não respondeu; tento depois"; exit 0; }
# a publicação da página de inscrição (job "publicar", GitHub Pages) não decide nada aqui: falha dela não segura a plataforma
TESTES='[.check_runs[] | select(.name != "publicar")]'
TOTAL=$(echo "$RES" | jq "$TESTES | length")
PENDENTES=$(echo "$RES" | jq "$TESTES | map(select(.status != \"completed\")) | length")
FALHAS=$(echo "$RES" | jq "$TESTES | map(select(.status == \"completed\" and .conclusion != \"success\" and .conclusion != \"skipped\")) | length")
if [ "$TOTAL" = "0" ] || [ "$PENDENTES" != "0" ]; then echo "testes de ${NOVA:0:7} ainda rodando; espero"; exit 0; fi
if [ "$FALHAS" != "0" ]; then echo "testes de ${NOVA:0:7} falharam; não atualizo"; exit 0; fi

echo "atualizando ${ATUAL:0:7} -> ${NOVA:0:7}"
bash "$REPO/deploy/backup.sh"
subir() { git checkout -q --detach "$1" && $COMPOSE up -d --build --remove-orphans 2>&1 | tail -3; }
saudavel() { for i in $(seq 1 30); do curl -fsS -m 3 http://127.0.0.1:3000/api/saude | grep -q '"ok":true' && return 0; sleep 2; done; return 1; }
subir "$NOVA"
if saudavel; then
  echo "ok: no ar ${NOVA:0:7} ($(curl -fsS http://127.0.0.1:3000/api/saude))"
  docker image prune -f >/dev/null
else
  echo "ERRO: ${NOVA:0:7} não subiu; voltando para ${ATUAL:0:7}"
  subir "$ATUAL"; saudavel && echo "voltou para ${ATUAL:0:7}" || echo "ERRO: a versão anterior também não respondeu"
  exit 1
fi
