# Sports App Webhook — API Reference

**Endpoint:** `POST /api/webhooks/sports-app`  
**Auth:** `X-Api-Key: <keyId>.<secret>` (bcrypt-verified against DB)  
**Signature:** `X-Signature-SHA256: sha256=<hmac-sha256-hex>` (body signed with decrypted raw secret)  
**Body limit:** 10 KB

## Request Body

```json
{
  "eventId":        "uuid-v4",
  "eventType":      "WORKOUT_COMPLETED",
  "memberEmail":    "skater@example.com",
  "durationMinutes": 45
}
```

## XP Mapping

| Duration          | XP awarded | Daily cap |
|-------------------|-----------|-----------|
| < 30 min          | 15 XP     | 50 XP/day |
| ≥ 30 min          | 30 XP     | 50 XP/day |
| ≥ 60 min          | 50 XP     | 50 XP/day |

## Response Codes

| Status | Body                            | Cause                              |
|--------|---------------------------------|------------------------------------|
| 200    | `{ ok: true, xpAwarded, eventId }` | Procesado correctamente          |
| 200    | `{ deduped: true, eventId }`    | eventId ya procesado (idempotente) |
| 401    | `{ error: "missing_api_key" }`  | Header ausente                     |
| 401    | `{ error: "invalid_api_key" }`  | Key inválida o revocada            |
| 401    | `{ error: "invalid_signature" }`| HMAC no coincide                   |
| 404    | `{ error: "member_not_found" }` | Email no existe en el tenant       |
| 413    | `{ error: "payload_too_large" }`| Cuerpo > 10 KB                     |
| 422    | `{ error: "invalid_payload" }`  | Payload no pasa validación Zod     |
| 500    | `{ error: "processing_failed" }`| Error interno (sin detalles)       |

## cURL de prueba

```bash
BODY='{"eventId":"evt-001","eventType":"WORKOUT_COMPLETED","memberEmail":"test@example.com","durationMinutes":45}'
SIG=$(echo -n "$BODY" | openssl dgst -sha256 -hmac "RAW_SECRET" | awk '{print $2}')
curl -X POST https://app.example.com/api/webhooks/sports-app \
  -H "Content-Type: application/json" \
  -H "X-Api-Key: keyId.secret" \
  -H "X-Signature-SHA256: sha256=$SIG" \
  -d "$BODY"
```

