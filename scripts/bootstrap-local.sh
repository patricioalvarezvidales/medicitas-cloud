#!/usr/bin/env bash
set -euo pipefail
command -v docker >/dev/null || { echo "Docker no está instalado."; exit 1; }
docker compose up --build -d
echo "Esperando a que el frontend responda..."
for i in {1..60}; do
  if curl -fsS http://localhost:8080 >/dev/null 2>&1; then
    echo "MediCitas: http://localhost:8080"
    echo "Grafana:    http://localhost:3000 (admin/admin)"
    echo "Prometheus: http://localhost:9090"
    exit 0
  fi
  sleep 2
done
echo "La aplicación no respondió a tiempo. Revisa: docker compose logs"
exit 1
