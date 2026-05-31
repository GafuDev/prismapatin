# FASE 2 — MOTION SYSTEM

## Objetivo

Implementar sistema de animaciones suave tipo “glide”.

---

## Archivos a modificar

- /apps/web/lib/motion.ts
- /apps/web/components/ui/\*

---

## Reglas

### Animaciones

- glide-in
- float
- hover-lift
- fade-in

Duración:
200–400ms

---

### UX

- movimiento fluido, no brusco
- nunca exagerar animaciones

---

### Seguridad

- no ejecutar scripts dinámicos
- evitar manipulación directa del DOM

---

### Dependencias

- usar CSS o framer-motion (solo si necesario)

---

## Validación obligatoria

- animaciones suaves
- no afectan rendimiento
- no generan reflows innecesarios

---

## Done criteria

- sistema de motion reutilizable
- aplicado en botones y cards
- experiencia fluida tipo “hielo”
