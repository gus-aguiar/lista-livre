#!/usr/bin/env bash
# Deploy lista-livre to the VPS. Code and question bank ship separately:
#
#   deploy/deploy.sh code            build image from HEAD on this PC, docker load
#                                    on the VPS, compose up --wait (auto rollback)
#   deploy/deploy.sh seed            publish a batch: rsync data/{bank,manifest}.json
#                                    + data/media to /opt/lista-livre/seed, restart
#   deploy/deploy.sh seed-rollback   go back to the previous seed (dated dir)
#
# Seed layout on the VPS (/opt/lista-livre):
#   seed/                  live, bind-mounted :ro at /app/seed
#   seed.prev-<UTC stamp>/ previous seed(s), hard-linked (cheap); last 2 kept
# The VPS has 1 vCPU: never build there.
set -euo pipefail

HOST="${DEPLOY_HOST:-minha-vps}"
DIR=/opt/lista-livre
URL="${PUBLIC_URL:-https://lista.72-60-148-65.sslip.io}"
cd "$(dirname "$0")/.."

wait_healthy() {
  ssh "$HOST" "for i in \$(seq 1 60); do s=\$(docker inspect -f '{{.State.Health.Status}}' lista-livre 2>/dev/null); [ \"\$s\" = healthy ] && exit 0; sleep 3; done; exit 1"
}

smoke() {
  local body
  body=$(curl -fsS --max-time 20 "$URL/api/health")
  echo "health: $body"
  grep -q '"status":"ok"' <<<"$body"
  curl -fsS --max-time 20 -o /dev/null "$URL/" && echo "/: 200"
}

case "${1:-}" in
  code)
    [ -z "$(git status --porcelain -- . ':!.maestri' ':!.wt')" ] || { echo "working tree sujo" >&2; exit 1; }
    sha=$(git rev-parse --short HEAD)
    docker build -t "lista-livre:$sha" .
    docker save "lista-livre:$sha" | gzip -1 | ssh "$HOST" 'gunzip | docker load'
    scp -q compose.yaml "$HOST:$DIR/compose.yaml"
    prev=$(ssh "$HOST" "docker inspect -f '{{.Image}}' lista-livre 2>/dev/null || true")
    ssh "$HOST" "test -d $DIR/seed" || { echo "falta $DIR/seed: rode 'deploy.sh seed' antes" >&2; exit 1; }
    ssh "$HOST" "cd $DIR && docker tag lista-livre:$sha lista-livre:latest && docker compose up -d --no-build"
    if ! wait_healthy || ! smoke; then
      echo "falhou; voltando para $prev" >&2
      ssh "$HOST" "cd $DIR && docker tag $prev lista-livre:latest && docker compose up -d --no-build"
      exit 1
    fi
    echo "no ar: lista-livre:$sha (anterior: $prev)"
    ;;
  seed)
    for f in data/bank.json data/manifest.json data/media; do [ -e "$f" ] || { echo "falta $f" >&2; exit 1; }; done
    stamp=$(date -u +%Y%m%dT%H%M%SZ)
    # Stage next to the live dir, hard-linking unchanged files (only the delta travels).
    ssh "$HOST" "mkdir -p $DIR/seed && rm -rf $DIR/seed.next"
    rsync -a --delete --link-dest="$DIR/seed" --chmod=Du=rwx,Dgo=rx,Fu=rw,Fgo=r \
      data/bank.json data/manifest.json data/media "$HOST:$DIR/seed.next/"
    ssh "$HOST" "cd $DIR && mv seed seed.prev-$stamp && mv seed.next seed && docker compose restart lista-livre \
      && ls -1d seed.prev-* | sort | head -n -2 | xargs -r rm -rf"
    if ! wait_healthy || ! smoke; then
      echo "falhou; voltando para seed.prev-$stamp" >&2
      ssh "$HOST" "cd $DIR && mv seed seed.bad-$stamp && mv seed.prev-$stamp seed && docker compose restart lista-livre"
      exit 1
    fi
    echo "seed publicado (anterior: $DIR/seed.prev-$stamp)"
    ;;
  seed-rollback)
    ssh "$HOST" "cd $DIR && p=\$(ls -1d seed.prev-* | sort | tail -1) && test -n \"\$p\" \
      && mv seed seed.bad-\$(date -u +%Y%m%dT%H%M%SZ) && mv \"\$p\" seed && docker compose restart lista-livre && echo \"voltou para \$p\""
    wait_healthy && smoke
    ;;
  *) sed -n '2,13p' "$0"; exit 2 ;;
esac
