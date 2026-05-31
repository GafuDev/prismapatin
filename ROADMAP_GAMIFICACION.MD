# ROADMAP OFICIAL — SISTEMA DE GAMIFICACIÓN PRISMA PATÍN

## Objetivo

Transformar Prisma Patín desde una aplicación administrativa hacia una plataforma de entrenamiento gamificada capaz de aumentar la motivación, adherencia y compromiso de las patinadoras.

Este roadmap NO busca rehacer lo existente.

La prioridad es:

* Reutilizar la arquitectura actual.
* Reutilizar componentes existentes.
* Mantener consistencia visual.
* Evitar deuda técnica.
* Mantener compatibilidad con la base de datos actual.
* Mantener compatibilidad con Server Actions.
* Mantener compatibilidad con Next.js App Router.
* Mantener compatibilidad con el diseño Prisma ya implementado.

---

# REGLAS DEL PROYECTO

## Regla 1

NO crear componentes nuevos si ya existe uno reutilizable.

Ejemplo:

* ProfileScoreCard
* ProfileBadges
* ProfileProgress
* ProfileActivity
* MotionWrapper
* Card
* Button

Siempre extender antes que duplicar.

---

## Regla 2

NO hardcodear colores.

Utilizar exclusivamente:

```tsx
bg-primary
text-primary

bg-secondary
text-secondary

text-main-black
text-main-gray
```

o tokens equivalentes definidos en Tailwind.

---

## Regla 3

NO crear páginas aisladas con diseño distinto.

Toda nueva pantalla debe parecer parte del mismo producto.

Visualmente debe sentirse como:

* Home
* Dashboard Profile
* Progress

---

## Regla 4

Cada nueva funcionalidad debe incluir:

* Tipos
* Comentarios
* Casos borde
* Estados vacíos
* Manejo de errores

---

## Regla 5

Todo código nuevo debe ser entendible por un desarrollador junior.

Explicar:

* Qué hace
* Por qué existe
* Qué depende de él

---

# ESTADO ACTUAL

Actualmente existe:

## Perfil

* Score
* Badges
* Progress
* Activity
* Active Title

## Gamificación

* PointLog
* Badge
* MemberBadge
* Frame
* MemberFrame
* Title
* MemberTitle

## Motor Manual

Coach puede asignar puntos.

## Motor Automático

Completar habilidades genera puntos.

Completar niveles genera recompensas.

Por lo tanto la base está construida.

---

# FASE 4

# NIVEL Y EXPERIENCIA

Objetivo:

Convertir puntos en progresión visible.

---

## Crear

components/profile/ProfileLevelCard.tsx

---

## Mostrar

Nivel actual

XP actual

XP siguiente nivel

Porcentaje progreso

Barra visual

---

## Cálculo

NO crear tabla nueva.

Nivel se calcula dinámicamente.

Ejemplo:

Nivel 1 = 0 XP

Nivel 2 = 100 XP

Nivel 3 = 250 XP

Nivel 4 = 500 XP

Nivel 5 = 900 XP

Nivel 6 = 1400 XP

Nivel 7 = 2000 XP

Nivel 8 = 2800 XP

Nivel 9 = 3800 XP

Nivel 10 = 5000 XP

---

## Integración

Agregar ProfileLevelCard encima de:

ProfileScoreCard

en:

app/(dashboard)/profile/page.tsx

---

# FASE 5

# MOTOR DE BADGES

Objetivo:

Entregar insignias automáticamente.

---

## Crear

services/gamification/badge-engine.ts

---

## Responsabilidad

Evaluar si corresponde desbloquear badges.

---

## Ejemplos

100 puntos

Badge Esfuerzo

500 puntos

Badge Dedicación

1000 puntos

Badge Prisma

5 skills completas

Badge Técnica

10 skills completas

Badge Maestría

---

## Restricción

Nunca entregar una badge duplicada.

---

# FASE 6

# MOTOR DE TÍTULOS

Objetivo

Otorgar títulos automáticamente.

---

## Crear

services/gamification/title-engine.ts

---

## Ejemplos

1000 puntos

Promesa del Club

3000 puntos

Patinadora Elite

7000 puntos

Reina del Axel

15000 puntos

Leyenda Prisma

---

## Restricción

Solo un título activo.

Al desbloquear uno nuevo:

desactivar anterior.

activar nuevo.

---

# FASE 7

# MISIONES

Objetivo

Crear objetivos diarios y semanales.

---

## Crear Tablas

Mission

MemberMission

---

## Tipos

DAILY

WEEKLY

SPECIAL

---

## Ejemplos

Asistir entrenamiento

+10 XP

Practicar flexibilidad

+5 XP

Completar Axel

+50 XP

Ayudar compañera

+20 XP

---

## Pantalla

/dashboard/missions

---

## Diseño

Utilizar Card existente.

NO crear estilos nuevos.

---

# FASE 8

# RACHA

Objetivo

Premiar consistencia.

---

## Crear

StreakService

---

## Mostrar

🔥 Racha actual

12 días

---

## Premios

3 días

+20 XP

7 días

+50 XP

30 días

Marco especial

---

# FASE 9

# RANKING

Objetivo

Competencia sana dentro del club.

---

## Crear

/dashboard/ranking

---

## Mostrar

Top 10 del tenant.

Nunca global.

---

## Datos

SUM(PointLog.points)

---

## Diseño

Tarjetas reutilizables.

Avatar.

Posición.

Nivel.

XP.

---

# FASE 10

# TEMPORADAS

Objetivo

Crear ciclos de juego.

---

## Crear

Season

SeasonReward

MemberSeason

---

## Ejemplo

Temporada Invierno 2026

Duración:

90 días

---

## Recompensas

Badge exclusiva

Marco exclusivo

Título exclusivo

---

# PRIORIDAD DE IMPLEMENTACIÓN

Orden obligatorio:

1. ProfileLevelCard
2. Badge Engine
3. Title Engine
4. Missions
5. Ranking
6. Streaks
7. Seasons

---

# DEFINICIÓN DE ÉXITO

Una patinadora debe poder abrir Prisma y ver inmediatamente:

* Su nivel
* Su XP
* Su progreso
* Sus badges
* Sus títulos
* Sus logros recientes
* Sus objetivos pendientes

Sin necesidad de que un coach le explique el sistema.

La gamificación debe sentirse natural, clara y entretenida para niñas entre 6 y 19 años.
