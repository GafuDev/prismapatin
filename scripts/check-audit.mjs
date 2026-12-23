#!/usr/bin/env node
/* global process, console */
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const configPath = '.audit-allowlist.json';
const config = JSON.parse(readFileSync(configPath, 'utf-8'));
const allowlist = new Set(config.allowlist || []);

let output = '';
try {
  output = execSync('npm audit --omit=dev --json', { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'] });
} catch (err) {
  output = err.stdout?.toString() || '{}';
}

let audit;
try {
  audit = JSON.parse(output);
} catch {
  console.error('No se pudo parsear `npm audit --json`. Corriendo audit completo para diagnóstico:');
  execSync('npm audit --omit=dev --audit-level=high', { stdio: 'inherit' });
  process.exit(1);
}

const vulns = audit.vulnerabilities || {};
let failed = false;

for (const [name, info] of Object.entries(vulns)) {
  const sev = info.severity;
  if (sev !== 'high' && sev !== 'critical') continue;

  const advisories = (info.via || [])
    .filter((v) => typeof v === 'object' && v.url)
    .map((v) => {
      const m = v.url.match(/GHSA-[\w-]+/);
      return m ? m[0] : null;
    })
    .filter(Boolean);

  // Via solo con referencias (strings) = dependencia transitiva; la hoja
  // se valida por separado. No fallar aquí.
  if (advisories.length === 0) {
    console.log(`· ${name} [${sev}] transitiva (referencia a otra dependencia)`);
    continue;
  }

  const allAllowed = advisories.every((g) => allowlist.has(g));

  if (allAllowed) {
    console.log(`✓ ${name} [${sev}] allowlisted (${advisories.join(', ')})`);
  } else {
    const notAllowed = advisories.filter((g) => !allowlist.has(g));
    console.error(`✗ ${name} [${sev}] NOT allowlisted: ${notAllowed.join(', ')}`);
    failed = true;
  }
}

if (failed) {
  console.error('\n❌ Auditoría fallida: hay vulnerabilidades high/critical no allowlisted.');
  process.exit(1);
}
console.log('\n✅ Auditoría OK: solo vulnerabilidades high/critical allowlisted.');
