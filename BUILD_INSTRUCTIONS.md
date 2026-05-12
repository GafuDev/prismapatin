# Prisma Patín — Build & Run

## Requisitos previos

- Docker y Docker Compose instalados
- Node.js 22+ (para desarrollo local sin Docker)

## Build y ejecución con Docker

### 1. Configurar variables de entorno

```bash
cp .env.example .env.local
```

Edita `.env.local` con tus valores (los defaults están listos para desarrollo):

```bash
POSTGRES_DB=patinaje_app
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres_password
DATABASE_URL=postgresql://postgres:postgres_password@db:5432/patinaje_app
NEXTAUTH_SECRET=tu-clave-secreta-minimo-32-caracteres
NEXTAUTH_URL=http://localhost:3000
ALLOWED_ORIGINS=http://localhost:3000
```

### 2. Construir e iniciar servicios

```bash
docker-compose up --build
```

Esto:
- Instala dependencias
- Genera Prisma Client
- Compila la aplicación Next.js
- Inicia PostgreSQL
- Inicia el servidor web en `http://localhost:3000`

### 3. Acceder a la aplicación

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Desarrollo local (sin Docker)

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar base de datos

Asegúrate de que PostgreSQL esté ejecutándose en `localhost:5432`, luego:

```bash
npm run db:push
```

### 3. Iniciar servidor de desarrollo

```bash
npm run dev
```

La aplicación estará disponible en [http://localhost:3000](http://localhost:3000).

## Scripts útiles

```bash
# Build de producción
npm run build

# Iniciar servidor de producción
npm start

# Verificar tipos TypeScript
npm run typecheck

# Lint del código
npm run lint

# Reset de base de datos (development)
npm run db:reset

# Prisma Studio (visualizar datos)
npm run db:studio
```

## Estructura del proyecto

```
apps/web/
├── app/
│   ├── (public)/       # Rutas públicas (homepage, about, etc)
│   ├── (dashboard)/    # Rutas protegidas
│   └── api/            # API routes
├── components/
│   ├── ui/             # Componentes reutilizables
│   └── home/           # Componentes de homepage
└── lib/                # Utilidades y helpers

packages/
├── auth/               # NextAuth config
├── db/                 # Prisma schema
├── logger/             # Logger utility
└── types/              # TypeScript types
```

## Características de la UI

- **Mobile-first**: Diseño optimizado para dispositivos móviles
- **Animaciones fluidas**: Transiciones suaves con cubic-bezier
- **Modo oscuro compatible**: Respeta preferencias del sistema
- **Responsive**: Breakpoints en 720px y 1024px
- **Accesible**: ARIA labels, focus states, motion respects

## Variables CSS disponibles

```css
--bg: #f8fafc                      /* Fondo principal */
--surface: #ffffff                 /* Superficies (cards) */
--text: #0f172a                    /* Texto principal */
--muted: #64748b                   /* Texto secundario */
--primary: #60a5fa                 /* Azul */
--secondary: #a78bfa               /* Púrpura */
--accent: #f472b6                  /* Rosa */
--radius: 32px                     /* Border radius grande */
--radius-soft: 24px                /* Border radius suave */
--transition: cubic-bezier(...)    /* Función de timing */
```

## Troubleshooting

**Error: "baseUrl" deprecation warning**
- Ya está solucionado con `ignoreDeprecations: "6.0"` en `tsconfig.base.json`

**Los puertos 3000 o 5432 están en uso**
```bash
# Cambiar puertos en docker-compose.yml
# O matar procesos:
# macOS/Linux: sudo lsof -ti:3000 | xargs kill -9
# Windows: netstat -ano | findstr :3000
```

**Base de datos no se conecta**
- Verifica que `DATABASE_URL` está correcto
- Espera a que PostgreSQL esté healthy (chequea logs: `docker-compose logs db`)

---

**Desarrollado con ❄️ elegancia para patinaje artístico**
