# Lighthouse móvil — F7.1 (`AUD-028`)

Medición ejecutada en local (`npm run build && npm run start`, `NODE_ENV=production`, `ALLOW_DEGRADED_PROD=true`) con dispositivo móvil emulado.

| Ruta solicitada | Ruta final | Perf | A11y | BP | SEO | LCP (s) | CLS | TBT (ms) | FCP (s) | Meta LCP <2.5s / CLS <0.1 |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| `/` | `/` | 100 | 94 | 100 | 100 | 1.02 | 0 | 62 | 0.86 | PASS |
| `/auth/login` | `/auth/login` | 100 | 95 | 100 | 100 | 0.73 | 0 | 19 | 0.64 | PASS |
| `/dashboard` | `/dashboard` | 100 | 94 | 100 | 100 | 1.06 | 0 | 66 | 0.85 | PASS |
| `/dashboard/members` | `/dashboard/members` | 100 | 96 | 93 | 66 | 0.92 | 0 | 81 | 0.84 | PASS |
