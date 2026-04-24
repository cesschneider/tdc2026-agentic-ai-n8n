#!/usr/bin/env bash
# Substitua pela URL do webhook do seu n8n (Production ou Test).
N8N_WEBHOOK_URL="https://tdc2026.app.n8n.cloud/webhook/ticket-triage"

curl -sS -X POST "$N8N_WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  --data @"$(dirname "$0")/payload-exemplo.json" | jq .
