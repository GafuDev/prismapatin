# 🧠 CODEX PROMPT — UI DEBUG SYSTEM (PRISMA PATÍN) — VERSION PROFESIONAL

## CONTEXTO

Sistema Next.js con:

* SSR + Client Components
* framer-motion (crítico)
* design system Glide
* arquitectura por fases

Problema actual:

👉 UI visible como texto plano
👉 elementos invisibles
👉 animaciones no ejecutadas
👉 posibles errores SSR + motion

---

# 🎯 OBJETIVO

Detectar y corregir la causa raíz del fallo de UI
SIN reconstruir innecesariamente el sistema

---

# ⚠️ PRINCIPIO FUNDAMENTAL

NO MODIFICAR TODO.

Primero aislar el problema.

---

# 🧪 FASE 0 — DIAGNÓSTICO POR CAPAS (OBLIGATORIO)

Evaluar en este orden:

---

## CAPA 1 — MOTION

Buscar:

* initial={{ opacity: 0 }}
* scale: 0
* transform oculto

Archivos críticos detectados:

* PageHero.tsx
* GlideHeroPro.tsx
* Sidebar.tsx

Acción:

👉 reemplazar temporalmente:

```tsx
initial={false}
```

👉 eliminar `whileInView`

Validar:

✔ UI aparece correctamente

---

## CAPA 2 — CLIENT vs SERVER

Buscar componentes que usen:

* motion
* useState
* useEffect

Si no tienen:

```tsx
"use client";
```

→ agregar

Validar:

✔ no errores de hydration
✔ animaciones ejecutan

---

## CAPA 3 — CSS GLOBAL

Buscar en globals.css:

* opacity
* transform
* animation

Acción:

👉 comentar temporalmente esas reglas

Validar:

✔ UI aparece sin interferencia

---

## CAPA 4 — LAYOUT

Detectar:

* absolute sin relative
* tamaños dinámicos (width/height sin límite)

Acción:

👉 corregir contenedores
👉 evitar crecimiento infinito

---

# 🧱 FASE 1 — RESTAURACIÓN CONTROLADA

Si UI ya aparece:

👉 reactivar motion PROGRESIVAMENTE:

1. opacity: 1 → 0 → 1 (solo animación)
2. agregar delay
3. evitar dependencia de viewport

---

# 🎨 FASE 2 — VALIDACIÓN DESIGN SYSTEM

Asegurar:

* fondo claro (#F8FAFC)
* cards blancas
* acento rosa (#F472B6)
* sombras suaves

NO modificar lógica

---

# 🛡️ FASE 3 — SEGURIDAD

Respetar:

* CSP
* no fuentes externas
* no dangerouslySetInnerHTML

---

# 🔁 FASE 4 — FALLBACK CRÍTICO

Si animation falla:

👉 UI DEBE SEGUIR VISIBLE

---

# 🚨 PROHIBIDO

❌ ocultar contenido por defecto
❌ depender solo de viewport
❌ animaciones que bloquean render
❌ modificar backend

---

# 🧠 RESULTADO ESPERADO

✔ UI visible sin animaciones
✔ UI fluida con animaciones
✔ sin errores SSR
✔ diseño consistente
✔ sin reconstrucción innecesaria

---

# 🧩 SI TODO FALLA

Recrear SOLO la capa visual:

* mantener estructura
* mantener datos
* rehacer estilos y motion

---

# 🎯 FILOSOFÍA FINAL

Primero hacer visible
Luego hacer bonito
Luego hacer animado
