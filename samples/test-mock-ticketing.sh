#!/usr/bin/env bash
# =====================================================================
# Testa o workflow 06-mock-ticketing-webhook.json isoladamente,
# sem depender do Supervisor. Util para validar que o mock esta no ar
# antes de plugar a URL no Tool: create_ticket do workflow 01.
#
# Uso:
#   bash samples/test-mock-ticketing.sh
#
# Ou apontando para outro host/porta:
#   MOCK_URL=http://n8n.local:5678/webhook/mock-ticketing \
#     bash samples/test-mock-ticketing.sh
# =====================================================================

set -euo pipefail

MOCK_URL="${MOCK_URL:-http://localhost:5678/webhook/mock-ticketing}"
PAYLOAD_FILE="$(dirname "$0")/mock-ticket-payload.json"

echo ">> POST $MOCK_URL"
echo ">> body: $PAYLOAD_FILE"
echo "----------------------------------------"

curl --silent --show-error --fail \
  -X POST "$MOCK_URL" \
  -H "Content-Type: application/json" \
  --data @"$PAYLOAD_FILE" | jq .

echo ""
echo "----------------------------------------"
echo ">> Teste 2: payload incompleto (deve devolver status=OpenWithWarnings)"
echo "----------------------------------------"

curl --silent --show-error \
  -X POST "$MOCK_URL" \
  -H "Content-Type: application/json" \
  --data '{"summary":"teste sem priority","reporter":"x@y"}' | jq '.validation, .status, .ticketId'
