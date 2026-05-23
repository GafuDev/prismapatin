# ⛸️ Prisma Patín — Plataforma de Gestión Deportiva

¡Bienvenido al repositorio oficial de Prisma Patín! Esta plataforma fue diseñada a medida para gestionar clubes de patinaje artístico, combinando herramientas operativas con un sistema innovador de gamificación para mantener a las patinadoras motivadas y enfocadas en su desarrollo técnico.

## 🛠️ Stack Tecnológico

La plataforma está construida sobre tecnologías modernas, orientadas a la escalabilidad, mantenibilidad y rendimiento óptimo:

*   **Next.js 15 (App Router):** Framework principal de React para frontend y backend ligero.
*   **Turborepo:** Sistema de build de alto rendimiento para monorepos, que nos permite separar la lógica en `apps` y `packages`.
*   **Prisma ORM:** Manejo de base de datos tipo seguro (type-safe) y migraciones.
*   **PostgreSQL:** Motor de base de datos relacional robusto.
*   **Docker & Docker Compose:** Contenerización completa para entornos de desarrollo y producción estandarizados.
*   **Tailwind CSS v4:** Sistema de utilidades para un diseño ágil, responsivo y fiel a nuestra paleta de colores.

## 🏗️ Arquitectura del Sistema

*   **Multi-tenant (Multiusuario):** El sistema fue diseñado desde sus cimientos para soportar múltiples clubes (`Tenant`) de forma aislada. Todos los registros críticos de la base de datos están vinculados por un `tenantId`. La seguridad a nivel de consultas de base de datos previene la fuga de información entre clubes.
*   **Server Actions:** Utilizamos la última arquitectura de Next.js. Las mutaciones de datos (CRUD) se manejan a través de Server Actions seguras, lo que elimina la necesidad de endpoints de API tradicionales, reduce la carga del cliente y mejora el SEO.
*   **Doble Motor de Gamificación:** Un enfoque innovador que permite recompensar hitos de forma automática (Motor del Sistema) o premiar el esfuerzo de forma manual (Motor del Coach).

## 🛡️ Seguridad y Hardening Avanzado (FASE 7)

La seguridad no es una característica opcional, es un principio base de esta aplicación a nivel industrial:

*   **CSP (Content Security Policy) Estricta:** Implementada vía middleware. Bloquea ejecución de scripts externos no autorizados y previene ataques de inyección (XSS) y Clickjacking (`X-Frame-Options: DENY`).
*   **Aislamiento de Datos (Multi-Tenant):** Las operaciones de base de datos están inyectadas a nivel de backend con el `tenantId` derivado de la sesión encriptada. Es imposible que un club acceda a la información técnica de otro club.
*   **Zod Validation:** Todas las entradas de usuario, tanto en el frontend como en Server Actions, son estrictamente validadas y sanitizadas con esquemas `zod`.
*   **Protección Rate Limiting:** Middleware integrado para prevenir abusos y ataques DDoS básicos (`429 Too Many Requests`), con limitación basada en ráfagas de acceso (100req/sec controladas a nivel de app).
*   **Logging Estructurado (`@repo/logger`):** Trazabilidad total de cada evento.
*   **Auditoría Activa:** Se incluye un script de auditoría en Python (`scripts/security_audit.py`) diseñado para testear resiliencia contra SQLi, XSS y evasión de autenticación.

## ✨ Funcionalidades y Gamificación (Doble Motor)

1.  **Dashboard de Gestión:** Un panel centralizado (`/dashboard`) donde los administradores y coaches pueden tener una visión global del estado del club.
2.  **CRUD de Miembros (`/dashboard/members`):** Gestión completa del ciclo de vida de los atletas del club.
3.  **Progress System (`/dashboard/progress`):** Seguimiento detallado del avance técnico mediante barras de progreso interactivas para cada habilidad.
4.  **Sistema de Gamificación (Doble Motor):**
    *   **Motor 1 (Manual/Coach):** El entrenador cuenta con una interfaz rápida para otorgar puntos ("Esfuerzo", "Actitud") premiando habilidades blandas.
    *   **Motor 2 (Automático/Sistema):** Al llegar una habilidad técnica al 100%, el sistema inyecta automáticamente 50 puntos. Si se completa todo el nivel, inyecta 200 puntos + una medalla.
    *   **Badges:** Reconocimiento visual ("Constante", "Imparable") basado en cruces de umbrales automáticos, que fomentan la retención y la disciplina.

## 🎨 Sistema de Diseño Emocional

Más que una base de datos, Prisma Patín es un motivador. El diseño sigue el principio "90% claro, 10% color":
*   **Blanco Hielo (`#F8FAFC`):** Espacio y legibilidad, huyendo del agotamiento visual del modo oscuro global.
*   **Acento Rosa (`#F472B6`):** Para elementos accionables y carga emocional.
*   **Acento Violeta (`#A78BFA`):** Utilizado para enmarcar logros consolidados y transiciones elegantes.

## ⚖️ Aspectos Legales Completados

El sistema incorpora páginas informativas con contenido real adaptado a operaciones modernas (SaaS):
*   `/legal/terminos`: Reglas de la plataforma.
*   `/legal/privacidad`: Tratamiento de los datos de menores y deportistas en general.
*   `/legal/cookies`: Aclaratoria sobre el uso exclusivo de cookies esenciales de NextAuth (sin rastreadores intrusivos).

## 🚀 Inicio Rápido (Desarrollo)

1.  **Requisitos:** Node.js (v20+), Docker, y Docker Compose.
2.  **Clonar y configurar:**
    ```bash
    git clone https://github.com/GafuDev/prismapatin.git
    cd prismapatin
    npm install
    ```
3.  **Levantar Base de Datos y Aplicación:**
    ```bash
    docker-compose up -d db
    npm run db:deploy # Ejecuta las migraciones
    npm run dev       # Levanta el servidor local en http://localhost:3000
    ```

## 🔑 Credenciales de Prueba

Para probar el sistema localmente o en un entorno staging:

*   **Tenant Slug (Club):** `prisma`
*   **Email:** `admin@prisma.com`
*   **Password:** `prisma1234`

---
*No estamos haciendo software. Estamos creando motivación, autoestima y disciplina para cada patinadora.* 💜
