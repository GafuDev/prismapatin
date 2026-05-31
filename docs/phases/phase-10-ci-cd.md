# FASE 10 — CI/CD + PRODUCCIÓN

## Objetivo

Automatizar validación, build y despliegue.

---

## Archivos a modificar

- /.github/workflows/\*
- package.json scripts
- Docker config

---

## Reglas

### Pipeline mínimo

1. install
2. lint
3. typecheck
4. build
5. test (si existen)

---

### Seguridad

- no exponer secretos
- usar variables seguras

---

### Validación

- NO merge si falla pipeline

---

### Dependencias

- revisar npm audit
- no forzar fixes peligrosos

---

### Logging

- logs de build claros
- errores visibles

---

### Principio mínimo privilegio

- permisos mínimos en CI

---

## Validación obligatoria

- pipeline pasa sin errores
- build reproducible
- docker funcional

---

## Done criteria

- CI/CD activo
- despliegue confiable
- base lista para escalar
