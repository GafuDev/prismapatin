$ErrorActionPreference = "Stop"

function Require-Env($name) {
  try {
    $value = [Environment]::GetEnvironmentVariable($name)
    if ([string]::IsNullOrWhiteSpace($value)) { throw "$name is required" }
    return $value
  } catch {
    throw "Environment validation failed: $($_.Exception.Message)"
  }
}

try {
  $database = Require-Env "POSTGRES_DB"
  $user = Require-Env "POSTGRES_USER"
  $timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
  $backupDir = Join-Path (Get-Location) "backups"
  New-Item -ItemType Directory -Force -Path $backupDir | Out-Null
  $target = Join-Path $backupDir "$database-$timestamp.sql"
  docker-compose exec -T db pg_dump -U $user -d $database | Set-Content -Path $target
  Write-Output "Backup written to $target"
} catch {
  Write-Error $_.Exception.Message
  exit 1
}
