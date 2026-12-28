$ErrorActionPreference = 'Stop'

$projectDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$javaPath = Join-Path $projectDir 'runtime\java\bin\java.exe'
$nodePath = Join-Path $projectDir 'runtime\node\node.exe'
$driverDir = Join-Path $projectDir 'driver'
$appDir = Join-Path $projectDir 'app'
$dbPath = Join-Path $projectDir 'db\getjobs.db'

function Fail($message) {
    Write-Host $message -ForegroundColor Red
    Read-Host 'Press Enter to exit'
    exit 1
}

if (-not (Test-Path -LiteralPath $javaPath)) { Fail "Java runtime not found: $javaPath" }
if (-not (Test-Path -LiteralPath $nodePath)) { Fail "Node.js runtime not found: $nodePath" }
if (-not (Test-Path -LiteralPath (Join-Path $driverDir 'package\cli.js'))) { Fail "Browser driver not found: $driverDir" }
if (-not (Test-Path -LiteralPath $dbPath)) { Fail "Database not found: $dbPath" }
$jar = Get-ChildItem -LiteralPath $appDir -Filter '*.jar' -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $jar) { Fail "Application not found in: $appDir" }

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

    Fail 'Port 9527 is occupied by another process. Close that process or free the port, then retry.'
}

Set-Location -LiteralPath $projectDir
$env:SERVER_ADDRESS = '127.0.0.1'
# The patchright driver needs a node executable; the bundled one keeps the package self-contained.
$env:PLAYWRIGHT_NODEJS_PATH = $nodePath

Write-Host 'Starting Get Jobs...' -ForegroundColor Cyan
Write-Host 'The workbench opens automatically at http://localhost:6866 (first start takes a moment).' -ForegroundColor Green
Write-Host 'Keep this window open while using Get Jobs. Close it to stop.' -ForegroundColor Yellow

& $javaPath "-Dplaywright.cli.dir=$driverDir" -jar $jar.FullName

if ($LASTEXITCODE -ne 0) {
    Write-Host "Application exited with code: $LASTEXITCODE" -ForegroundColor Red
    Read-Host 'Press Enter to exit'
}
