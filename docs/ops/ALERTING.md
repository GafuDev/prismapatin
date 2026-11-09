# Arquitectura y Runbook de Alertas (Alerting) — Prisma Patín

Este documento define la estrategia, canales, umbrales y procedimientos de escalamiento para el sistema de alertas de **Prisma Patín**.

---

## 1. Matriz de Severidad y Canales

| Nivel | Definición | Canales Activos | SLA Respuesta | Destinatario |
|---|---|---|---|---|
| **CRITICAL** | Caída de servicio, DB inaccesible, fallo de integridad criptográfica | Slack (#alertas-criticas), Email, SMS/Llamada | < 15 minutos | On-Call Lead / DevOps |
| **ERROR** | Excepciones no controladas (500s), fallo en integración externa (Resend, Upstash) | Slack (#alertas-criticas), Email, Sentry | < 2 horas | Equipo Backend |
| **WARNING** | Racha de rate-limiting alta, consumo >75% de recursos, retry de webhooks | Sentry Issues, Logs internos | Próximo día hábil | Desarrollador asignado |
| **INFO** | Despliegues exitosos, rotación de claves, ejecución de backups | Slack (#deploys-log), Logs | No requiere acción | Todo el equipo |

---

## 2. Canales de Notificación

### 2.1. Canal de Slack (`#alertas-criticas`)
- **Mecanismo:** Slack Incoming Webhooks.
- **Variable requerida:** `SLACK_ALERT_WEBHOOK_URL`.
- **Formato:** Mensajes estructurados en Block Kit con emoji de severidad, resumen de error y contexto sanitizado.
- **Tolerancia a fallos:** Peticiones HTTP aisladas con timeout de 4 segundos. Si Slack falla o experimenta degradación, la aplicación no bloquea su ejecución.

### 2.2. Notificación por Email (Resend)
- **Mecanismo:** Despacho transaccional vía Resend SDK.
- **Variable requerida:** `ALERT_EMAIL_TO` (ej. `alertas@prismapatin.cl`).
- **Uso:** Fallos de grado ERROR y CRITICAL para asegurar redundancia en caso de caída de Slack.

### 2.3. Sentry Error Tracking
- **Mecanismo:** SDK `@sentry/nextjs` en cliente y servidor.
- **Filtro de privacidad:** `scrubSentryEvent` elimina correos electrónicos, datos de menores y datos biométricos antes de su envío.
- **Intercepción:** El hook `beforeSend` despacha automáticamente la alerta a Slack ante eventos con nivel `error` en producción.

### 2.4. Monitoreo Sintético Externo (UptimeRobot / BetterStack)
- **Endpoint monitoreado:** `GET https://prismapatin.cl/api/health`
- **Frecuencia de sondeo:** Cada 60 segundos.
- **Condición de alerta:** 2 fallos consecutivos (código HTTP distinto a 200 o latencia >5000ms).
- **Canal de alerta del monitor:** Notificación directa al equipo de guardia y canal de incidentes.

---

## 3. Variables de Entorno Requeridas

| Variable | Tipo | Entorno | Descripción |
|---|---|---|---|
| `SLACK_ALERT_WEBHOOK_URL` | URL | Producción (obligatoria), Staging/Dev (opcional) | URL del Webhook entrante de Slack |
| `ALERT_EMAIL_TO` | Email | Producción (opcional pero recomendado) | Casilla destino de emails de alerta |
| `SENTRY_DSN` | URL | Producción y Staging | Ingest URL del proyecto en Sentry |

---

## 4. Configuración del Webhook en Slack

1. Ingresar a [Slack API Console](https://api.slack.com/apps).
2. Crear una App llamada **Prisma Patín AlertBot** en el workspace correspondiente.
3. Activar la funcionalidad **Incoming Webhooks**.
4. Añadir un nuevo Webhook al canal `#alertas-criticas`.
5. Copiar la URL generada (`https://hooks.slack.com/services/...`) y configurarla en `prod.env` como `SLACK_ALERT_WEBHOOK_URL`.

---

## 5. Procedimiento de Actuación ante Alertas (Playbook)

1. **Recepción:** El ingeniero de guardia recibe la notificación en `#alertas-criticas` o correo.
2. **Reconocimiento:** Responder en el hilo de Slack con el emoji `:eyes:` (investigando) en menos de 15 minutos.
3. **Diagnóstico:**
   - Inspeccionar el correlationId incluido en la alerta.
   - Revisar estado del servidor: `ssh deploy@vps 'docker compose -f docker-compose.prod.yml ps'`
   - Consultar logs recientes: `docker compose -f docker-compose.prod.yml logs --tail=100 web`
   - Revisar Sentry para consultar el stack trace sanitizado.
4. **Mitigación / Rollback:**
   - Si el fallo fue introducido por el último despliegue, ejecutar el procedimiento de Rollback documentado en `docs/ops/DEPLOY_PROD.md`.
   - Si es un corte externo (Upstash/Resend), verificar status page del proveedor.
5. **Cierre:** Una vez restablecido el servicio, publicar en el hilo de Slack la causa raíz (RCA) y marcar con el emoji `:white_check_mark:`.

