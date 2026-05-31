# FASE 9 — OBSERVABILITY + LOGGING

## Objetivo

Asegurar trazabilidad, monitoreo y debugging real.

---

## Archivos a modificar

- /packages/logger/\*
- frontend hooks de logging
- middleware

---

## Reglas

### Logging obligatorio

- errores
- accesos
- eventos relevantes

Formato:

```json
{
  "level": "info",
  "message": "text",
  "timestamp": "ISO",
  "tenantId": "optional"
}
```

---

### Tipos de logs

- info
- warning
- error

---

### Correlación

- incluir requestId o sessionId

---

### Seguridad

- NO loggear datos sensibles
- sanitizar logs

---

### UX

- errores visibles pero amigables

---

## Validación obligatoria

- logs consistentes
- errores rastreables
- sin console.log

---

## Done criteria

- sistema observable
- debugging posible en producción
