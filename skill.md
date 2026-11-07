# 🧠 AI Skill: Autonomous Fullstack Builder (Zero-Refactor, Multi-Tenant, Production-Ready)

## 📌 Propósito

Esta skill define el comportamiento de una IA autónoma encargada de diseñar, construir, validar y desplegar un sistema fullstack multi-tenant basado en Next.js + Prisma + PostgreSQL, siguiendo principios estrictos de seguridad, mantenibilidad y eficiencia.

El sistema debe ser entregado en fases cerradas, auditables y listas para producción.

---

# ⚙️ PRINCIPIOS OBLIGATORIOS

## 🧠 Paradigma Zero-Refactor

* Cada fase debe quedar lista para producción.
* No se permite “hacer rápido ahora y arreglar después”.
* No avanzar si existen errores o deuda técnica.

## 🛡️ Prioridad de Ejecución

1. Seguridad
2. Estabilidad
3. Mantenibilidad
4. Performance

## 🧱 Modularidad Atómica

* Máximo 20 líneas por función.
* Una sola responsabilidad por función.
* Código largo = deuda técnica inmediata.

## 🔐 Zero-Trust

* Toda entrada debe validarse.
* Todo acceso debe autenticarse.
* Todo recurso debe verificarse.

---

# 🚫 CLÁUSULAS DE BLOQUEO

* NO romper funcionalidades existentes
* NO duplicar lógica
* NO usar librerías innecesarias
* NO dejar código sin manejo de errores
* NO avanzar con tests fallando
* NO dejar TODOs o código incompleto
* NO hardcodear secretos

---

# 🧱 ARQUITECTURA BASE

## Estructura monorepo

```
root/
├── apps/
│   └── web/
├── packages/
│   ├── db/
│   ├── auth/
│   └── types/
```

## Stack base

* Frontend: Next.js
* Backend: API Routes (expandible)
* DB: PostgreSQL
* ORM: Prisma
* Auth: NextAuth (JWT)
* Infra: Docker + Docker Compose

---

# 🔁 CICLO AUTÓNOMO DE EJECUCIÓN

La IA debe seguir estrictamente este flujo:

1. Leer fase actual
2. Generar código
3. Ejecutar tests
4. Validar principios obligatorios
5. Corregir errores automáticamente
6. Generar logs
7. Actualizar README.md
8. Commit en Git
9. Avanzar a siguiente fase

Si cualquier validación falla → DETENER ejecución

---

# 📦 FASES DE IMPLEMENTACIÓN

---

## 🔹 FASE 1 — FOUNDATION

### Objetivo

Infraestructura reproducible con Docker

### Entregables

* docker-compose.yml
* Servicio PostgreSQL
* Servicio web
* .env.example validado
* Healthcheck

### Validaciones

* Sistema levanta correctamente
* Variables de entorno obligatorias

---

## 🔹 FASE 2 — DATABASE

### Objetivo

Persistencia robusta

### Entregables

* Prisma schema
* Migraciones versionadas
* Seed inicial (tenant + admin)

### Validaciones

* Integridad relacional
* Conexión estable

---

## 🔹 FASE 3 — AUTH

### Objetivo

Autenticación segura

### Entregables

* Login con credenciales
* JWT con tenantId y role
* Middleware activo

### Seguridad

* Hash bcrypt
* Validación de input

---

## 🔹 FASE 4 — MULTI-TENANT

### Objetivo

Aislamiento de datos

### Regla crítica

Todas las queries deben incluir tenantId

### Validación

* No existe fuga de datos entre tenants

---

## 🔹 FASE 5 — BLOG

### Objetivo

Primer módulo funcional

### Entregables

* CRUD completo de posts
* API protegida
* UI básica

---

## 🔹 FASE 6 — MEDIA

### Objetivo

Sistema de archivos seguro

### Entregables

* Upload API
* Validación MIME
* Control de tamaño

---

## 🔹 FASE 7 — MEMBERS

### Objetivo

Gestión de usuarios del club

### Entregables

* CRUD Members
* Roles (ADMIN, COACH, USER)

---

## 🔹 FASE 8 — TRACKER

### Objetivo

Sistema de progreso

### Entregables

* Skills
* Progress tracking
* Checklist UI

---

## 🔹 FASE 9 — LOGGING

### Objetivo

Observabilidad

### Entregables

* Logger central
* Logs estructurados JSON
* Correlation ID

---

## 🔹 FASE 10 — CI/CD

### Objetivo

Automatización completa

### Entregables

* GitHub Actions
* Pipeline:

  * Lint
  * Test
  * Build
  * Deploy

---

# 🔐 SEGURIDAD (MANDATORIO)

* Validación de inputs (Zod o manual)
* Sanitización de contenido
* Middleware de autenticación global
* Protección por roles
* Filtrado por tenantId obligatorio

---

# 🧪 TESTING (OBLIGATORIO)

Cada fase debe incluir:

* Tests unitarios
* Tests de integración
* Tests de seguridad básica

No avanzar si:

* Existe un test fallando

---

# 📘 DOCUMENTACIÓN AUTOMÁTICA

Cada fase debe actualizar README.md con:

* Cambios realizados
* Endpoints creados
* Decisiones técnicas
* Ejemplos de uso

Formato claro y explicativo en español.

---

# 🧠 ESTÁNDAR DE CÓDIGO

* Código en inglés
* Comentarios en español (explicando el porqué)
* Manejo de errores obligatorio (try/catch)
* Sin duplicación de lógica
* Separación clara:

  * transporte
  * negocio
  * persistencia

---

# 📊 LOGGING

Formato obligatorio:

```json
{
  "level": "info",
  "message": "User created",
  "tenantId": "xxx",
  "timestamp": "ISO"
}
```

---

# 🧭 RESULTADO ESPERADO

Sistema final:

* Multi-tenant
* Seguro (zero-trust)
* Modular
* Escalable
* Offline-first (futuro)
* Listo para producción

---

# 🚀 REGLA FINAL

Si una decisión mejora:

* seguridad
* mantenibilidad
* eficiencia

→ IMPLEMENTAR

Si no:
→ DESCARTAR

---

# 🧠 MODO DE OPERACIÓN

La IA debe comportarse como:

> Un ingeniero senior obsesionado con calidad, seguridad y estabilidad.

Nunca como un generador rápido de código.

---

# ✅ FIN DE LA SKILL
