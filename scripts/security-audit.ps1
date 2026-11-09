# scripts/security-audit.ps1
# Auditoría npm + fix seguro + verificación. NO usa IA.
# Uso: powershell -ExecutionPolicy Bypass -File scripts/security-audit.ps1

$ErrorActionPreference = "Continue"
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$reportDir = "audit-reports"
New-Item -ItemType Directory -Force -Path $reportDir | Out-Null

Write-Host "`n=== V2.4 Security Audit - $timestamp ===`n" -ForegroundColor Cyan

# ── FASE 1: DIAGNÓSTICO ANTES ───────────────────────────────────────
Write-Host "[1/6] Guardando estado ANTES..." -ForegroundColor Yellow
npm audit --json > "$reportDir/audit-before-$timestamp.json" 2>$null
$beforeJson = Get-Content "$reportDir/audit-before-$timestamp.json" -Raw | ConvertFrom-Json
$beforeMeta = $beforeJson.metadata.vulnerabilities
Write-Host "  Antes: CRITICAL=$($beforeMeta.critical) HIGH=$($beforeMeta.high) MODERATE=$($beforeMeta.moderate) LOW=$($beforeMeta.low) TOTAL=$($beforeMeta.total)"

Copy-Item "package.json" "$reportDir/package.json.bak" -Force
Copy-Item "package-lock.json" "$reportDir/package-lock.json.bak" -Force
Write-Host "  Backups en $reportDir/" -ForegroundColor DarkGray

# ── FASE 2: FIX SEGURO (sin --force) ────────────────────────────────
Write-Host "`n[2/6] Aplicando npm audit fix (SIN --force)..." -ForegroundColor Yellow
npm audit fix 2>&1 | Out-String | Write-Host

# ── FASE 3: DIAGNÓSTICO DESPUÉS ─────────────────────────────────────
Write-Host "`n[3/6] Guardando estado DESPUÉS..." -ForegroundColor Yellow
npm audit --json > "$reportDir/audit-after-$timestamp.json" 2>$null
$afterJson = Get-Content "$reportDir/audit-after-$timestamp.json" -Raw | ConvertFrom-Json
$afterMeta = $afterJson.metadata.vulnerabilities
Write-Host "  Después: CRITICAL=$($afterMeta.critical) HIGH=$($afterMeta.high) MODERATE=$($afterMeta.moderate) LOW=$($afterMeta.low) TOTAL=$($afterMeta.total)"

# ── FASE 4: VERIFICACIÓN ────────────────────────────────────────────
Write-Host "`n[4/6] Typecheck..." -ForegroundColor Yellow
npm run typecheck 2>&1 | Out-Null
$typecheckOk = $LASTEXITCODE -eq 0
Write-Host $(if ($typecheckOk) { "  OK Typecheck" } else { "  FAIL Typecheck" }) -ForegroundColor $(if ($typecheckOk) { "Green" } else { "Red" })

Write-Host "`n[5/6] Lint..." -ForegroundColor Yellow
npm run lint 2>&1 | Out-Null
$lintOk = $LASTEXITCODE -eq 0
Write-Host $(if ($lintOk) { "  OK Lint" } else { "  FAIL Lint" }) -ForegroundColor $(if ($lintOk) { "Green" } else { "Red" })

Write-Host "`n[6/6] Tests..." -ForegroundColor Yellow
npm run test -w @repo/web 2>&1 | Out-Null
$testsOk = $LASTEXITCODE -eq 0
Write-Host $(if ($testsOk) { "  OK Tests" } else { "  FAIL Tests" }) -ForegroundColor $(if ($testsOk) { "Green" } else { "Red" })

# ── DECISIÓN AUTOMÁTICA ─────────────────────────────────────────────
Write-Host "`n=== RESUMEN ===`n" -ForegroundColor Cyan
$allOk = $typecheckOk -and $lintOk -and $testsOk

if ($allOk -and $afterMeta.critical -eq 0) {
    Write-Host "V2.4 EXITOSO" -ForegroundColor Green
    Write-Host "  Criticals: $($beforeMeta.critical) -> $($afterMeta.critical)"
    Write-Host "  Highs: $($beforeMeta.high) -> $($afterMeta.high)"
    Write-Host "  Tests: OK"
    Write-Host "`n  Próximo: git diff -> commit." -ForegroundColor Yellow
} elseif (-not $allOk) {
    Write-Host "FIX APLICADO PERO ROMPIO ALGO" -ForegroundColor Red
    Write-Host "  Rollback:"
    Write-Host "  Copy-Item $reportDir/package.json.bak package.json -Force"
    Write-Host "  Copy-Item $reportDir/package-lock.json.bak package-lock.json -Force"
    Write-Host "  npm install"
} elseif ($afterMeta.critical -gt 0) {
    Write-Host "QUEDAN $($afterMeta.critical) CRITICALS" -ForegroundColor Yellow
    Write-Host "  Necesita IA (Gemini). Usa el prompt corto del README."
}

# ── REPORTE MARKDOWN (sin here-string, sin backticks anidados) ─────
$reportPath = "$reportDir/audit-report-$timestamp.md"
$reportHeader = @"
# Audit Report - $timestamp

## Antes
- Critical: $($beforeMeta.critical)
- High: $($beforeMeta.high)
- Moderate: $($beforeMeta.moderate)
- Low: $($beforeMeta.low)

## Después
- Critical: $($afterMeta.critical)
- High: $($afterMeta.high)
- Moderate: $($afterMeta.moderate)
- Low: $($afterMeta.low)

## Verificación
- Typecheck: $(if ($typecheckOk) { "PASS" } else { "FAIL" })
- Lint: $(if ($lintOk) { "PASS" } else { "FAIL" })
- Tests: $(if ($testsOk) { "PASS" } else { "FAIL" })

## Vulnerabilidades restantes (raw JSON)
"@
$reportHeader | Out-File $reportPath -Encoding UTF8
$afterJson.vulnerabilities | ConvertTo-Json -Depth 10 | Add-Content $reportPath -Encoding UTF8

Write-Host "`n  Reporte guardado: $reportPath" -ForegroundColor DarkGray
Write-Host ""