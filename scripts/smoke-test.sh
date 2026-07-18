#!/usr/bin/env bash
set -euo pipefail
BASE_URL=${BASE_URL:-http://localhost:8080}
TOKEN=$(curl -fsS "$BASE_URL/api/auth/login" -H 'Content-Type: application/json' -d '{"email":"admin@medicitas.local","password":"Demo123!"}' | node -pe 'JSON.parse(fs.readFileSync(0,"utf8")).token')
curl -fsS "$BASE_URL/api/patients?active=true" -H "Authorization: Bearer $TOKEN" >/dev/null
curl -fsS "$BASE_URL/api/doctors?active=true" -H "Authorization: Bearer $TOKEN" >/dev/null
curl -fsS "$BASE_URL/api/appointments" -H "Authorization: Bearer $TOKEN" >/dev/null
echo "Smoke test correcto: autenticación y APIs principales disponibles."
