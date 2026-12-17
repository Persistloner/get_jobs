$ErrorActionPreference = 'Stop'

$projectDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$javaPath = Join-Path $projectDir '..\tools\jdk-unpacked\jdk-21.0.13+9\bin\java.exe'
$driverDir = Join-Path $projectDir 'build\patchright-driver'
$jarPath = Join-Path $projectDir 'build\libs\get_jobs-2.0.1.jar'

if (-not (Test-Path -LiteralPath $javaPath)) {
    Write-Host "Java not found: $javaPath" -ForegroundColor Red
    Read-Host 'Press Enter to exit'
    exit 1
}

if (-not (Test-Path -LiteralPath (Join-Path $driverDir 'package\cli.js'))) {
    Write-Host "Playwright driver not found: $driverDir" -ForegroundColor Red
    Read-Host 'Press Enter to exit'
    exit 1
}

if (-not (Test-Path -LiteralPath $jarPath)) {
    Write-Host "Application JAR not found: $jarPath" -ForegroundColor Red
    Read-Host 'Press Enter to exit'
    exit 1
}

$backendUrl = 'http://127.0.0.1:9527'
$workbenchUrl = 'http://localhost:6866'
$portListener = Get-NetTCPConnection -LocalPort 9527 -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
if ($portListener) {
    $isGetJobsRunning = $false
    try {
        $health = Invoke-RestMethod -Uri "$backendUrl/api/health" -TimeoutSec 3
        $isGetJobsRunning = $health.status -eq 'UP' -and $health.service -eq 'GetJobs'
    } catch {
        # A listener without the Get Jobs health response belongs to another service.
    }

    if ($isGetJobsRunning) {
        Write-Host 'Get Jobs is already running. Opening the workbench...' -ForegroundColor Yellow
        try {
            Invoke-WebRequest -Uri $workbenchUrl -UseBasicParsing -TimeoutSec 3 | Out-Null
            Start-Process $workbenchUrl
        } catch {
            Start-Process $backendUrl
        }
        exit 0
    }

    Write-Host 'Port 9527 is occupied by another process. Close that process or free the port, then retry.' -ForegroundColor Red
    Read-Host 'Press Enter to exit'
    exit 1
}

Set-Location -LiteralPath $projectDir
$env:JAVA_HOME = Split-Path -Parent (Split-Path -Parent $javaPath)

Write-Host 'Starting Get Jobs...' -ForegroundColor Cyan
Write-Host 'Open http://localhost:6866 after startup.' -ForegroundColor Green
Write-Host 'Close this window to stop the service.' -ForegroundColor Yellow

& $javaPath "-Dplaywright.cli.dir=$driverDir" -jar $jarPath

if ($LASTEXITCODE -ne 0) {
    Write-Host "Application exited with code: $LASTEXITCODE" -ForegroundColor Red
    Read-Host 'Press Enter to exit'
}
