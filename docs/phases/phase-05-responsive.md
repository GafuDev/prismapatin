# FASE 5 — RESPONSIVE + HARDENING UI

## Objetivo

Asegurar adaptabilidad + cerrar seguridad frontend.

---

## Archivos a modificar

- layouts
- components
- middleware (headers)

---

## Reglas

### Responsive

- mobile-first
- hero adaptable
- cards en stack

---

### Seguridad (OWASP/NIST)

✔ Headers

- CSP bien configurado
- X-Frame-Options
- no-sniff

✔ XSS

- sanitización activa
- NO dangerouslySetInnerHTML

✔ Auth

- cookies httpOnly
- sameSite strict
- secure true

✔ Validación

- inputs validados

✔ Rate limit

- endpoints protegidos

✔ CORS

- restrictivo

---

### Logging

- errores UI
- eventos relevantes
- correlación básica

---

### Principio mínimo privilegio

- UI no expone funciones no autorizadas

---

### Dependencias

- revisar npm audit
- no agregar librerías innecesarias

---

## Validación obligatoria

- UI funcional en mobile
- seguridad activa
- sin warnings críticos

---

## Done criteria

- frontend listo para producción
- consistente, seguro, usable
