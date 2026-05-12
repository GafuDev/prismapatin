# 🧠 CODEX / ANTIGRAVITY PROMPT — FRONTEND EXPANSION (PRODUCTION READY)

## CONTEXTO

Proyecto Next.js multi-tenant ya operativo con sistema "Glide UI".

Stack:

* Next.js App Router
* TypeScript estricto
* Prisma + Auth ya implementado
* Seguridad base activa (CSP, CORS, rate limit, validación)

Objetivo:
Expandir frontend sin generar deuda técnica.

---

# 🚨 REGLAS CRÍTICAS

* NO romper funcionalidades existentes
* NO duplicar lógica
* NO usar any
* NO usar dangerouslySetInnerHTML
* Máx 300 líneas por archivo
* 1 responsabilidad por componente
* Server Components por defecto
* Cliente solo donde sea necesario
* Código tipado con @repo/types
* Manejo de errores obligatorio
* Logging obligatorio (sin console.log)

---

# 🎯 FASE 1 — FOOTER INDUSTRIAL

## Objetivo

Crear Footer global robusto, reutilizable y consistente.

## Archivos

* /apps/web/components/layout/Footer.tsx
* /apps/web/app/layout.tsx

## Requisitos

### UI

* 4 columnas:

  1. Marca + propuesta
  2. Navegación
  3. Legal
  4. Redes + newsletter

* Estética:

  * fondo oscuro (slate-950 o gradiente)
  * hover con #F472B6
  * tipografía consistente

### Arquitectura

* links centralizados en constante
* componente desacoplado

### Seguridad

* enlaces externos:
  rel="noopener noreferrer"

### Logging

* errores de render (si existen)

---

## Validación

* visible en todas las páginas
* responsive
* sin romper layout

---

## Done

Footer consistente, reutilizable, limpio

---

# 🏗️ FASE 2 — RUTAS BASE (ANTI-404)

## Objetivo

Eliminar errores de navegación y preparar SEO.

## Rutas

* /nosotros
* /clases
* /blog
* /galeria
* /contacto

## Requisitos

### Estructura

Cada página:

* Hero (título + breadcrumb)
* Placeholder elegante

### UX

* consistente con Home
* jerarquía clara

### RSC

* Server Components por defecto

---

## Validación

* rutas accesibles
* sin errores de navegación

---

## Done

Router limpio, sin 404

---

# 🎨 FASE 3 — CONTENIDO VISUAL

## Objetivo

Dar valor real a cada página.

---

## /nosotros

* historia
* misión
* layout imagen/texto

## /clases

* cards por nivel
* precios y horarios

## /galeria

* grid optimizado (next/image)
* lightbox simple

## /contacto

* formulario validado (Zod)
* server actions
* mapa placeholder

---

## Seguridad

* sanitización inputs
* validación estricta

---

## Validación

* UX clara
* sin sobrecarga

---

## Done

páginas funcionales y útiles

---

# 🔍 FASE 4 — SEO + GEO

## Objetivo

Optimización profesional para buscadores.

---

## Implementar

### Metadata API

* title
* description
* openGraph

### Archivos

* sitemap.ts
* robots.txt
* manifest.json

### GEO

* lang="es"
* region CL

---

## Validación

* metadatos correctos
* rutas indexables

---

## Done

SEO técnico completo

---

# 🧊 FASE 5 — MOTION GLIDE

## Objetivo

Refinar experiencia visual.

---

## Reglas

* animaciones sutiles:

  * fade
  * slide
* opcional framer-motion

---

## UX

* fluido
* sin exageración

---

## Validación

* sin impacto performance

---

## Done

UI viva pero elegante con Motion Glide (Framer Motion) ✅

---

# 🛡️ FASE 6 — HARDENING FINAL

## Seguridad obligatoria

✔ CSP estricta
✔ XSS bloqueado
✔ CORS restrictivo
✔ Rate limit en endpoints
✔ cookies seguras

---

## Logging

Debe registrar:

* errores reales
* intentos fallidos
* eventos críticos

---

## Principio mínimo privilegio

* UI no expone acciones indebidas

---

## Validación

* sin warnings críticos
* sin console.log

---

## Done

frontend seguro

---

# 📘 FASE 7 — README

Actualizar README.md con:

* arquitectura actual
* rutas creadas
* decisiones técnicas
* cómo ejecutar
* seguridad aplicada

---

# 🧪 VALIDACIÓN FINAL

NO finalizar hasta que:

* docker levanta sin errores
* todas las rutas funcionan
* UI consistente
* seguridad activa
* logs funcionando
* sin errores consola

---

# 🧠 COMPORTAMIENTO

Actuar como:
Senior Engineer + Auditor de Seguridad

No generar código innecesario.
Priorizar claridad, seguridad y mantenibilidad.
