# FASE 6 — DASHBOARD (BASE OPERATIVA)

## Objetivo

Construir el dashboard interno del club (usuarios autenticados), claro, rápido y funcional.

---

## Archivos a modificar

- /apps/web/app/(dashboard)/layout.tsx
- /apps/web/app/(dashboard)/page.tsx
- /apps/web/components/dashboard/\*

---

## Reglas

### UX

- navegación simple (sidebar o top nav)
- máximo 5–6 secciones visibles
- priorizar claridad sobre diseño complejo

---

### Componentes

- DashboardLayout
- Sidebar / Navbar
- SummaryCards (estado rápido)
- RecentActivity

---

### Seguridad

- acceso SOLO autenticado
- respetar roles (ADMIN, COACH, USER)
- no mostrar acciones no autorizadas

---

### Logging

- acceso al dashboard
- errores de carga
- intentos fallidos de acceso

---

### Principio mínimo privilegio

- mostrar solo lo necesario según rol

---

## Validación obligatoria

- acceso bloqueado sin sesión
- navegación fluida
- sin errores en consola

---

## Done criteria

- dashboard funcional
- navegación clara
- integración con auth correcta
