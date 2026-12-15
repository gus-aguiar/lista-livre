#!/usr/bin/env bash
# Deploy lista-livre to the VPS as the unprivileged `ops` user (no root).
# Code and question bank ship separately:
#
#   deploy/deploy.sh code            build image from HEAD on this PC and hand it
#                                    to the VPS wrapper (snapshot, up --wait,
#                                    automatic rollback)
#   deploy/deploy.sh rollback        back to the image before the last deploy
#   deploy/deploy.sh status          container, image, id, health
#   deploy/deploy.sh seed            publish a batch: rsync data/{bank,manifest}.json
#                                    + data/media to seed.incoming, wrapper swaps it in
#   deploy/deploy.sh seed-rollback   back to the previous seed
#
# The VPS side is /usr/local/sbin/lista-livre-deploy, run through sudo by `ops`
# (source: vitrine-kit/infra/ops-deploy). The compose file, the env file and the
# Caddy edge belong to root: this script never sends them. See docs/DEPLOY.md.
# The VPS has 1 vCPU: never build there.
set -euo pipefail

HOST="${DEPLOY_HOST:-vps-ops}"
REMOTE="sudo lista-livre-deploy"
URL="${PUBLIC_URL:-https://lista.spyrotech.com.br}"
cd "$(dirname "$0")/.."

smoke() {
  local body
  body=$(curl -fsS --retry 5 --retry-delay 3 --retry-all-errors --max-time 20 "$URL/api/health")
  echo "health: $body"
  grep -q '"status":"ok"' <<<"$body"
  curl -fsS --max-time 20 -o /dev/null "$URL/" && echo "/: 200"
}

# The old bank keeps serving while the new one loads beside it, so "healthy" is
# not "published": wait until the server says which one is in use.
wait_bank() {
  local state i
  for i in $(seq 1 120); do
    state=$(curl -fsS --max-time 20 "$URL/api/health" | sed -n 's/.*"acervo":"\([a-z]*\)".*/\1/p') || state=
    case "$state" in
      pronto) echo "acervo novo no ar"; return 0 ;;
      erro) echo "acervo novo recusado; o anterior segue atendendo" >&2; return 1 ;;
    esac
    sleep 10
  done
  echo "acervo novo não ficou pronto em 20 min" >&2
  return 1
}

case "${1:-}" in
  code)
    # Build exactly what is committed: other work in progress in this checkout
    # (uncommitted or untracked files) never reaches the image.
    # Only what is merged goes to production: HEAD must be on origin/main.
    git fetch -q origin main
    git merge-base --is-ancestor HEAD origin/main || {
      echo "HEAD não está no origin/main: faça o merge antes do deploy" >&2
      exit 1
    }
    sha=$(git rev-parse --short HEAD)
    src=$(mktemp -d)
    trap 'rm -rf "$src"' EXIT
    git archive HEAD | tar -x -C "$src"
    docker build -t "lista-livre:$sha" "$src"
    # Only the sha tag goes in the tar: the wrapper refuses any other name.
    docker save "lista-livre:$sha" | gzip -1 | ssh "$HOST" "$REMOTE $sha"
    if ! smoke; then
      echo "smoke público falhou; voltando para a imagem anterior" >&2
      ssh "$HOST" "$REMOTE rollback"
      exit 1
    fi
    echo "no ar: lista-livre:$sha"
    ;;
  rollback)
    ssh "$HOST" "$REMOTE rollback"
    smoke
    ;;
  status)
    ssh "$HOST" "$REMOTE status"
    ;;
  seed)
    for f in data/bank.json data/manifest.json data/media; do [ -e "$f" ] || { echo "falta $f" >&2; exit 1; }; done
    # seed.incoming already holds the current bank: only the delta travels.
    rsync -a --delete --chmod=Du=rwx,Dgo=rx,Fu=rw,Fgo=r \
      data/bank.json data/manifest.json data/media "$HOST:/opt/lista-livre/seed.incoming/"
    ssh "$HOST" "$REMOTE seed"
    if ! smoke || ! wait_bank; then
      echo "seed não assumiu; voltando para o seed anterior" >&2
      ssh "$HOST" "$REMOTE seed-rollback"
      exit 1
    fi
    echo "seed publicado"
    ;;
  seed-rollback)
    ssh "$HOST" "$REMOTE seed-rollback"
    smoke
    ;;
  *) sed -n '2,17p' "$0"; exit 2 ;;
esac
