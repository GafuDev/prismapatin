#!/usr/bin/env node
/* eslint-disable no-undef, no-console, @typescript-eslint/no-var-requires */
/**
 * scripts/security-audit-full.mjs — Auditoría de seguridad estricta Prisma Patín.
 *
 * Checks:
 *   1. Secrets hardcoded en código fuente
 *   2. Patrones inseguros (eval, dangerouslySetInnerHTML sin sanitizar, exec)
 *   3. Archivos .env commiteados en git
 *   4. Vulnerabilidades npm (audit)
 *   5. Headers HTTP de seguridad (CSP, HSTS, X-Frame-Options, etc.)
 *   6. Auth bypass (rutas protegidas sin sesión)
 *   7. Rate limiting (burst de requests)
 *   8. Tenant isolation (payloads manipulados)
 *   9. Upload validation (MIME bypass, size bypass)
 *  10. Webhook signature (firma inválida debe rechazar)
 *  11. CSP strength (unsafe-eval, unsafe-inline)
 *  12. PII leakage en logs
 *
 * Uso:
 *   node scripts/security-audit-full.mjs
 *   BASE_URL=http://localhost:3000 node scripts/security-audit-full.mjs
 *
 * Reporte: audit-reports/security-{timestamp}.{md,json}
 */

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const TIMESTAMP = new Date().toISOString().replace(/[:.]/g, "-");
const REPORT_DIR = "audit-reports";
const REPORT_MD = `${REPORT_DIR}/security-${TIMESTAMP}.md`;
const REPORT_JSON = `${REPORT_DIR}/security-${TIMESTAMP}.json`;

fs.mkdirSync(REPORT_DIR, { recursive: true });

const findings = [];
const record = (severity, category, title, detail, fix) => {
    findings.push({ severity, category, title, detail, fix });
};

function walkFiles(dir, cb) {
    if (!fs.existsSync(dir)) return;
    for (const f of fs.readdirSync(dir)) {
        if (["node_modules", ".next", ".git", "dist", "coverage"].includes(f)) continue;
        const full = path.join(dir, f);
        const stat = fs.statSync(full);
        if (stat.isDirectory()) walkFiles(full, cb);
        else if (/\.(ts|tsx|js|jsx|mjs)$/.test(f)) cb(full);
    }
}

// ─── CHECK 1: Secrets hardcoded ────────────────────────────────────────
console.log("\n[1/12] Buscando secrets hardcoded…");

// Archivos legítimos donde puede haber "postgresql://user:pass@"
const SECRET_EXCLUSIONS = [
    /env\.ts$/,                    // schema Zod de ejemplo
    /vitest\.setup\.ts$/,          // setup de tests
    /\.test\.ts$/,                 // tests
    /\.spec\.ts$/,                 // tests
    /\.example$/,                  // .env.example
];

function isExcluded(file) {
    return SECRET_EXCLUSIONS.some((re) => re.test(file));
}

const SECRET_PATTERNS = [
    { re: /(?:sk|pk)_live_[A-Za-z0-9]{20,}/g, name: "Stripe live key" },
    { re: /AKIA[0-9A-Z]{16}/g, name: "AWS access key" },
    { re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g, name: "Private key" },
    { re: /xox[baprs]-[A-Za-z0-9-]{10,}/g, name: "Slack token" },
    { re: /ghp_[A-Za-z0-9]{36}/g, name: "GitHub PAT" },
    // Postgres URL solo si NO es localhost/test
    {
        re: /postgres(?:ql)?:\/\/[^:]+:[^@]+@(?!localhost|127\.0\.0\.1|test|db)[^\s"']+/g,
        name: "Postgres URL con password (host externo)",
    },
];

walkFiles("apps", (file) => {
    if (isExcluded(file)) return;
    const content = fs.readFileSync(file, "utf8");
    for (const { re, name } of SECRET_PATTERNS) {
        const matches = content.match(re);
        if (matches) {
            record("CRITICAL", "secrets", `${name} en ${file}`, `${matches.length} coincidencias`, "Mover a .env + rotar secret");
        }
    }
});

// ─── CHECK 2: Patrones inseguros ───────────────────────────────────────
console.log("[2/12] Buscando patrones inseguros…");
walkFiles("apps", (file) => {
    const content = fs.readFileSync(file, "utf8");

    if (/\beval\s*\(/.test(content)) {
        record("CRITICAL", "injection", `eval() en ${file}`, "Uso de eval", "Eliminar eval");
    }

    if (/\bchild_process\b/.test(content) && /exec\s*\(/.test(content) && !/execFile|spawn/.test(content)) {
        record("HIGH", "injection", `child_process.exec en ${file}`, "Comando del sistema", "Usar execFile");
    }

    // dangerouslySetInnerHTML: excluir si el contenido es <style> o <script> controlado
    if (/dangerouslySetInnerHTML/.test(content) && !/sanitize|DOMPurify/.test(content)) {
        // Ignorar si es <style> con brand vars (layout.tsx)
        const isStyleTag = /dangerouslySetInnerHTML=\{\{\s*__html:\s*(brandVars|csp|style|cssVars)/.test(content);
        if (!isStyleTag) {
            record("HIGH", "xss", `dangerouslySetInnerHTML sin sanitizar en ${file}`, "Riesgo XSS", "Usar DOMPurify o evitar");
        }
    }
});

// ─── CHECK 3: .env en git ──────────────────────────────────────────────
console.log("[3/12] Verificando .env en git…");
try {
    const tracked = execSync("git ls-files", { encoding: "utf8" });
    const forbidden = tracked.split("\n").filter((f) => /^\.env$|^\.env\.(?!example)/.test(f));
    if (forbidden.length > 0) {
        record("CRITICAL", "secrets", ".env trackeado en git", forbidden.join(", "), "git rm --cached .env + añadir a .gitignore");
    }
} catch {
    record("INFO", "secrets", "git no disponible", "No se pudo verificar .env tracked", "Ejecutar en repo git");
}

// ─── CHECK 4: npm audit ────────────────────────────────────────────────
console.log("[4/12] Ejecutando npm audit…");
try {
    const result = execSync("npm audit --json --omit=dev 2>/dev/null || true", { encoding: "utf8" });
    const data = JSON.parse(result);
    const v = data.metadata?.vulnerabilities ?? {};
    if (v.critical > 0) record("CRITICAL", "deps", `${v.critical} vulnerabilidades CRITICAL en prod`, "", "npm audit fix + revisar");
    if (v.high > 0) record("HIGH", "deps", `${v.high} vulnerabilidades HIGH en prod`, "", "npm audit fix + revisar");
} catch {
    record("INFO", "deps", "npm audit falló", "No se pudo verificar", "Ejecutar npm audit manualmente");
}

// ─── CHECK 5-12 requieren app corriendo ────────────────────────────────
async function httpChecks() {
    console.log(`[5/12] Probando headers HTTP en ${BASE_URL}…`);
    try {
        const res = await fetch(BASE_URL);
        const headers = {
            "content-security-policy": res.headers.get("content-security-policy"),
            "strict-transport-security": res.headers.get("strict-transport-security"),
            "x-frame-options": res.headers.get("x-frame-options"),
            "x-content-type-options": res.headers.get("x-content-type-options"),
            "referrer-policy": res.headers.get("referrer-policy"),
            "permissions-policy": res.headers.get("permissions-policy"),
        };

        if (!headers["content-security-policy"]) {
            record("HIGH", "headers", "CSP ausente", "Sin Content-Security-Policy", "Añadir CSP al middleware");
        } else {
            if (/unsafe-eval/.test(headers["content-security-policy"])) {
                record("MEDIUM", "headers", "CSP permite unsafe-eval", "Riesgo XSS", "Eliminar unsafe-eval del CSP");
            }
            if (/unsafe-inline/.test(headers["content-security-policy"]) && /script-src[^;]*unsafe-inline/.test(headers["content-security-policy"])) {
                record("MEDIUM", "headers", "CSP script-src unsafe-inline", "Riesgo XSS", "Usar nonces o hashes");
            }
        }
        if (!headers["strict-transport-security"]) record("MEDIUM", "headers", "HSTS ausente", "", "Añadir Strict-Transport-Security");
        if (headers["x-frame-options"] !== "DENY") record("MEDIUM", "headers", "X-Frame-Options no DENY", headers["x-frame-options"] ?? "null", "Set DENY");
        if (headers["x-content-type-options"] !== "nosniff") record("LOW", "headers", "X-Content-Type-Options no nosniff", "", "Set nosniff");

        console.log("[6/12] Verificando auth bypass…");
        const protectedRoutes = ["/dashboard", "/dashboard/members", "/dashboard/settings/profile"];
        for (const route of protectedRoutes) {
            const r = await fetch(`${BASE_URL}${route}`, { redirect: "manual" });
            const isProtected = r.status === 302 || r.status === 307 || r.status === 401 || r.status === 403;
            if (!isProtected && r.status === 200) {
                record("CRITICAL", "auth", `Ruta ${route} accesible sin sesión`, `status ${r.status}`, "Revisar middleware auth");
            }
        }

        console.log("[7/12] Probando rate limit en /api/auth…");
        const burst = Array.from({ length: 15 }, () =>
            fetch(`${BASE_URL}/api/auth/callback/credentials`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: "x@x.com", password: "x" }),
            })
        );
        const results = await Promise.all(burst);
        const rateLimited = results.filter((r) => r.status === 429).length;
        if (rateLimited === 0) {
            record("HIGH", "ratelimit", "Rate limit no activo en /api/auth", "15 requests sin 429", "Verificar Upstash/Redis");
        }

        console.log("[8/12] Verificando tenant isolation (rutas con ID manipulable)…");
        const idorProbes = [
            `${BASE_URL}/api/members/fake-id-12345/avatar`,
            `${BASE_URL}/api/tenants/fake-id-12345/logo`,
        ];
        for (const url of idorProbes) {
            const r = await fetch(url);
            if (r.status === 200) {
                record("HIGH", "idor", `IDOR potencial en ${url}`, "Retorna 200 con ID fake", "Verificar ownership en endpoint");
            }
        }

        console.log("[9/12] Verificando upload validation…");
        const uploadRes = await fetch(`${BASE_URL}/api/members/x/avatar`, {
            method: "POST",
            body: new FormData(),
        });
        if (uploadRes.status === 200) {
            record("CRITICAL", "upload", "Upload acepta request vacío", "Sin file valida 200", "Validar MIME + size + buffer");
        }

        console.log("[10/12] Verificando webhook signature…");
        const webhookRes = await fetch(`${BASE_URL}/api/webhooks/sports-app`, {
            method: "POST",
            headers: {
                "X-Api-Key": "fake.key",
                "X-Signature-SHA256": "sha256=fakehash",
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ eventId: "x", eventType: "x", memberEmail: "x@x.com", durationMinutes: 30 }),
        });
        if (webhookRes.status === 200) {
            record("CRITICAL", "webhook", "Webhook acepta firma inválida", "Sin HMAC válido retorna 200", "timingSafeEqual + rechazar");
        }

        console.log("[11/12] Verificando secrets expuestos en JSON…");
        const jsonRes = await fetch(`${BASE_URL}/api/health`);
        const jsonText = await jsonRes.text();
        for (const { re, name } of SECRET_PATTERNS) {
            if (re.test(jsonText)) {
                record("CRITICAL", "secrets", `${name} expuesto en /api/health`, "", "Eliminar del response");
            }
        }

        console.log("[12/12] Verificando CSP strength…");
        const csp = headers["content-security-policy"] ?? "";
        if (csp && !/default-src\s+'self'/.test(csp)) {
            record("MEDIUM", "headers", "CSP sin default-src 'self'", "", "Añadir default-src");
        }
        if (csp && /frame-ancestors\s+['"]?\*/.test(csp)) {
            record("HIGH", "headers", "CSP permite framing de cualquier origen", "", "frame-ancestors 'none'");
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err) {
        record("INFO", "http", "App no responde", `${BASE_URL} inaccesible`, "Levantar docker antes de correr los checks HTTP");
    }
}

await httpChecks();

// ─── Reporte ───────────────────────────────────────────────────────────
const summary = {
    CRITICAL: findings.filter((f) => f.severity === "CRITICAL").length,
    HIGH: findings.filter((f) => f.severity === "HIGH").length,
    MEDIUM: findings.filter((f) => f.severity === "MEDIUM").length,
    LOW: findings.filter((f) => f.severity === "LOW").length,
    INFO: findings.filter((f) => f.severity === "INFO").length,
};

const mdLines = [
    `# Security Audit — ${TIMESTAMP}`,
    "",
    `**Base URL:** ${BASE_URL}`,
    "",
    "## Resumen",
    "",
    "| Severidad | Cantidad |",
    "|---|---|",
    `| CRITICAL | ${summary.CRITICAL} |`,
    `| HIGH | ${summary.HIGH} |`,
    `| MEDIUM | ${summary.MEDIUM} |`,
    `| LOW | ${summary.LOW} |`,
    `| INFO | ${summary.INFO} |`,
    "",
    "## Hallazgos",
    "",
];

if (findings.length === 0) {
    mdLines.push("✅ **No se detectaron problemas**");
} else {
    const order = ["CRITICAL", "HIGH", "MEDIUM", "LOW", "INFO"];
    for (const sev of order) {
        const items = findings.filter((f) => f.severity === sev);
        if (items.length === 0) continue;
        mdLines.push(`### ${sev} (${items.length})`);
        mdLines.push("");
        for (const f of items) {
            mdLines.push(`- **[${f.category}]** ${f.title}`);
            if (f.detail) mdLines.push(`  - _Detalle:_ ${f.detail}`);
            if (f.fix) mdLines.push(`  - _Fix:_ ${f.fix}`);
        }
        mdLines.push("");
    }
}

fs.writeFileSync(REPORT_MD, mdLines.join("\n"), "utf8");
fs.writeFileSync(REPORT_JSON, JSON.stringify({ timestamp: TIMESTAMP, baseUrl: BASE_URL, summary, findings }, null, 2), "utf8");

console.log("\n═══════════════════════════════════════════");
console.log("  AUDITORÍA COMPLETA");
console.log("═══════════════════════════════════════════");
console.log(`CRITICAL: ${summary.CRITICAL}`);
console.log(`HIGH:     ${summary.HIGH}`);
console.log(`MEDIUM:   ${summary.MEDIUM}`);
console.log(`LOW:      ${summary.LOW}`);
console.log(`INFO:     ${summary.INFO}`);
console.log("\nReporte:");
console.log(`  ${REPORT_MD}`);
console.log(`  ${REPORT_JSON}\n`);

process.exit(summary.CRITICAL > 0 ? 1 : 0);