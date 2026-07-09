#!/usr/bin/env bash
set -euo pipefail

APP_NAME="${APP_NAME:-dsp-learning-interactive-webapp}"
REMOTE_HOST="${REMOTE_HOST:-mothserver}"
REMOTE_USER="${REMOTE_USER:-fmarton}"
REMOTE_BASE_DIR="${REMOTE_BASE_DIR:-/srv}"
REMOTE_DIR="${REMOTE_BASE_DIR}/${APP_NAME}"
HOST_PORT="${HOST_PORT:-8086}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

if ! command -v rsync >/dev/null 2>&1; then
  echo "Hiba: az rsync nincs telepitve helyben." >&2
  exit 1
fi

if ! command -v ssh >/dev/null 2>&1; then
  echo "Hiba: az ssh nincs telepitve helyben." >&2
  exit 1
fi

echo "Deploy cel: ${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_DIR}"

ssh "${REMOTE_USER}@${REMOTE_HOST}" "mkdir -p '${REMOTE_DIR}'"

rsync -az --delete \
  --exclude '.git/' \
  --exclude 'node_modules/' \
  --exclude 'dist/' \
  --exclude '.DS_Store' \
  "${REPO_ROOT}/" "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_DIR}/"

echo "Remote docker-compose.yml checksum deploy utan:"
ssh "${REMOTE_USER}@${REMOTE_HOST}" "cd '${REMOTE_DIR}' && sha256sum docker-compose.yml"

ssh "${REMOTE_USER}@${REMOTE_HOST}" \
  "cd '${REMOTE_DIR}' && \
   export HOST_PORT='${HOST_PORT}' && \
   if command -v docker-compose >/dev/null 2>&1; then \
     docker-compose up -d --build --force-recreate --remove-orphans; \
   else \
     docker compose up -d --build --force-recreate --remove-orphans; \
   fi"

echo "Deploy kesz. URL: http://${REMOTE_HOST}:${HOST_PORT}"
