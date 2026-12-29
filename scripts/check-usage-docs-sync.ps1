<#
.SYNOPSIS
    Check that the generated usage documentation says what its sources say now

.DESCRIPTION
    Compares content, not file times (see check-usage-docs-sync.sh).
    Exit code 0: up to date. Exit code 1: needs regeneration.

.PARAMETER Fix
    Regenerate the documents if they are out of date
#>

param(
    [switch]$Fix
)

Set-Location (Split-Path -Parent $PSScriptRoot)

node scripts/generate-usage-docs.mjs --check
if ($LASTEXITCODE -eq 0) {
    Write-Host "Usage documentation sync check passed" -ForegroundColor Green
    exit 0
}

if ($Fix) {
    node scripts/generate-usage-docs.mjs
    exit $LASTEXITCODE
}

Write-Host "Run with -Fix to regenerate, or run: node scripts/generate-usage-docs.mjs" -ForegroundColor Yellow
exit 1
