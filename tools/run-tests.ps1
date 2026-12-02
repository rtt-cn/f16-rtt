# 用途：在本模块目录中执行本地手测前的非破坏性自动检查。
# 使用：在 PowerShell 中运行  powershell -ExecutionPolicy Bypass -File .\tools\run-tests.ps1

$ErrorActionPreference = "Stop"
$modulePath = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $modulePath

$failed = $false

function Invoke-NodeCheck([string]$path) {
    & node --check $path
    if ($LASTEXITCODE -ne 0) { $script:failed = $true }
}

Invoke-NodeCheck "data.js"
Invoke-NodeCheck "rules.js"

Get-ChildItem -LiteralPath (Join-Path $modulePath "modules") -Filter "*.js" -File |
    Sort-Object Name |
    ForEach-Object { Invoke-NodeCheck $_.FullName }

Get-ChildItem -LiteralPath (Join-Path $modulePath "tests") -Filter "*.js" -File |
    Sort-Object Name |
    ForEach-Object {
        Write-Host ("RUN " + $_.Name)
        & node $_.FullName
        if ($LASTEXITCODE -ne 0) { $script:failed = $true }
    }

& git -c safe.directory=D:/f16-rtt diff --check
if ($LASTEXITCODE -ne 0) { $failed = $true }

if ($failed) {
    Write-Error "One or more module checks failed."
    exit 1
}

Write-Host "All module checks passed."
exit 0
