GAPS QUE NO ESTÁN EN NINGÚN LADO (para pensar, no para ejecutar aún)
Cosas que ni el roadmap ni el handoff cubren y que un auditor industrial marcaría:

Data retention policy documentada (¿cuánto tiempo guardas posts, logs, backups?). Obligatorio GDPR.

Derecho de acceso/portabilidad (usuario descarga sus datos en JSON). Requerido legalmente.

Onboarding de nuevos clubes (si algún día vendes a un segundo tenant, ¿cómo creas uno? ¿CLI? ¿Super-admin?). HANDOFF lo descarta como "admin multi-tenant" pero no tiene plan.

SLA / uptime monitoring externo (Better Stack, UptimeRobot free) — 5 min de config, te avisa si el server cae.

Chaos test de restore real (tomas el backup de ayer, restauras en máquina limpia, la app funciona). Sin esto "tienes backups" es una frase.

Estos no van al roadmap v1.0/v2.0. Van a v2.1 — Compliance & Ops. Anótalos, no los ejecutes ahora.

### Deuda técnica v2.0
- **Upstash + Edge Runtime:** el middleware importa `@upstash/redis` que usa `process.version`. En Docker/VPS funciona. Si se migra a Vercel/Edge, añadir `export const runtime = "nodejs"` al middleware o usar el cliente Edge específico.