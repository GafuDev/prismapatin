# FASE 1 — DESIGN SYSTEM (GLIDE UI)

## Objetivo

Crear sistema de diseño base consistente, minimalista y elegante basado en “glide”.

---

## Archivos a modificar

- /apps/web/components/ui/\*
- /apps/web/app/globals.css
- /apps/web/lib/theme.ts

---

## Reglas

### Visual

- 90% neutro / 10% color dinámico
- bordes redondeados (16px+)
- sombras suaves
- mucho espacio en blanco

### Paleta

--bg: #F8FAFC
--surface: #FFFFFF
--text: #0F172A
--muted: #64748B
--primary: #60A5FA
--secondary: #A78BFA
--accent: #F472B6

---

### Base técnica

- 1 responsabilidad por componente
- no duplicar lógica
- máximo 300 líneas por archivo

---

### Seguridad

- NO dangerouslySetInnerHTML
- inputs preparados para validación futura

---

### Dependencias

- NO agregar librerías innecesarias

---

## Validación obligatoria

- UI consistente en colores y spacing
- componentes reutilizables
- sin errores en consola

---

## Done criteria

- Button, Card, Input, Container listos
- tokens centralizados
- base visual limpia y coherente
