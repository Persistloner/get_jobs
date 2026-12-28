param(
    [switch]$SkipBuild,
    [switch]$RebuildRuntime,
    [string]$NodePath
)

$ErrorActionPreference = 'Stop'

$repo = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Definition)
$packDir = Join-Path $repo 'release\pack'
$outRoot = Join-Path $repo 'build\release'
$cacheDir = Join-Path $outRoot '_cache'
$stageRoot = Join-Path $outRoot 'stage'
$stageDir = Join-Path $stageRoot 'get_jobs'
$jarDir = Join-Path $repo 'build\libs'
$sourceDb = Join-Path $repo 'db\getjobs.db'

function Remove-Under($path, $root) {
    if (-not (Test-Path -LiteralPath $path)) { return }
    $fullPath = [IO.Path]::GetFullPath($path)
    $fullRoot = [IO.Path]::GetFullPath($root)
    if (-not $fullPath.StartsWith($fullRoot, [StringComparison]::OrdinalIgnoreCase)) {
        throw "Refusing to delete outside $fullRoot : $fullPath"
    }
    Remove-Item -Recurse -Force -LiteralPath $fullPath
}

function Find-Jdk {
    if ($env:JAVA_HOME -and (Test-Path -LiteralPath "$env:JAVA_HOME\bin\jlink.exe")) {
        return $env:JAVA_HOME
    }
    $candidate = Get-ChildItem (Join-Path $repo '..\tools\jdk-unpacked') -Directory -ErrorAction SilentlyContinue |
        Where-Object { Test-Path -LiteralPath "$($_.FullName)\bin\jlink.exe" } |
        Select-Object -First 1
    if ($candidate) { return $candidate.FullName }
    $onPath = Get-Command jlink.exe -ErrorAction SilentlyContinue
    if ($onPath) { return Split-Path -Parent (Split-Path -Parent $onPath.Source) }
    throw 'JDK 21 not found. Set JAVA_HOME to a JDK with bin/jlink.exe.'
}

# 1. Application jar (frontend dist and page resources are bundled inside it).
$jdk = Find-Jdk
$env:JAVA_HOME = $jdk
$env:Path = "$jdk\bin;$env:Path"
if (-not $SkipBuild) {
    Push-Location $repo
    try {
        & .\gradlew.bat '-Dhttps.proxyHost=' '-Dhttps.proxyPort=' '-Dhttp.proxyHost=' '-Dhttp.proxyPort=' bootJar --no-problems-report --console plain
        if ($LASTEXITCODE -ne 0) { throw 'bootJar failed' }
    } finally {
        Pop-Location
    }
}
$jar = Get-ChildItem -LiteralPath $jarDir -Filter 'get_jobs-*.jar' -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -notmatch '-plain\.jar$' } |
    Sort-Object LastWriteTime -Descending | Select-Object -First 1
if (-not $jar) { throw "No jar found in $jarDir. Run without -SkipBuild first." }
$version = [regex]::Match($jar.Name, '^get_jobs-(.+)\.jar$').Groups[1].Value
Write-Host "Jar: $($jar.Name) ($([math]::Round($jar.Length / 1MB, 1)) MB), version $version" -ForegroundColor Cyan

# 2. Trimmed Java runtime via jlink. Modules: jdeps over all bundled libraries plus
#    TLS, charset and locale modules that are loaded dynamically at runtime.
$runtimeDir = Join-Path $cacheDir 'runtime-java'
$modules = 'java.base,java.compiler,java.desktop,java.instrument,java.net.http,java.prefs,java.rmi,' +
    'java.scripting,java.security.jgss,java.sql,java.sql.rowset,java.naming,java.xml,jdk.attach,jdk.jdi,' +
    'jdk.jfr,jdk.management,jdk.net,jdk.unsupported,jdk.crypto.ec,jdk.crypto.cryptoki,jdk.zipfs,' +
    'jdk.localedata,jdk.charsets'
if ($RebuildRuntime -or -not (Test-Path -LiteralPath "$runtimeDir\bin\java.exe")) {
    Remove-Under $runtimeDir $outRoot
    New-Item -ItemType Directory -Force -Path $cacheDir | Out-Null
    & "$jdk\bin\jlink.exe" --add-modules $modules --output $runtimeDir --strip-debug --no-header-files --no-man-pages --compress=zip-6 --include-locales=zh,en
    if ($LASTEXITCODE -ne 0) { throw 'jlink failed' }
}
Write-Host "Java runtime: $runtimeDir" -ForegroundColor Cyan

# 3. Node.js executable for the patchright driver (taken from the maintainer's machine).
if (-not $NodePath) {
    $nodeCommand = Get-Command node.exe -ErrorAction SilentlyContinue
    if (-not $nodeCommand) { throw 'node.exe not found on PATH. Pass -NodePath <path to node.exe>.' }
    $NodePath = $nodeCommand.Source
}
Write-Host "Node: $NodePath" -ForegroundColor Cyan

# 4. Clean database: schema and public filter options only, no personal data.
$python = Get-Command python.exe -ErrorAction SilentlyContinue
if (-not $python) { throw 'python.exe not found on PATH (needed to build the clean database).' }
if (-not (Test-Path -LiteralPath $sourceDb)) { throw "Missing $sourceDb. Start the app once so the database exists." }

# 5. Stage the portable folder.
Remove-Under $stageRoot $outRoot
New-Item -ItemType Directory -Force -Path "$stageDir\app", "$stageDir\db", "$stageDir\runtime\node" | Out-Null
Copy-Item -LiteralPath $jar.FullName -Destination "$stageDir\app\"
Copy-Item -LiteralPath (Join-Path $repo 'build\patchright-driver') -Destination "$stageDir\driver" -Recurse
Copy-Item -LiteralPath $runtimeDir -Destination "$stageDir\runtime\java" -Recurse
Copy-Item -LiteralPath $NodePath -Destination "$stageDir\runtime\node\node.exe"
& $python.Source (Join-Path $repo 'release\clean-db.py') $sourceDb "$stageDir\db\getjobs.db"
if ($LASTEXITCODE -ne 0) { throw 'clean-db.py failed' }
Copy-Item -LiteralPath (Join-Path $packDir 'launch.ps1') -Destination $stageDir
Copy-Item -LiteralPath (Join-Path $packDir '启动.bat') -Destination $stageDir
Copy-Item -LiteralPath (Join-Path $packDir '使用说明.txt') -Destination $stageDir

# 6. Zip with a top-level get_jobs folder.
$zipPath = Join-Path $outRoot "get_jobs-$version-win64.zip"
Remove-Under $zipPath $outRoot
Compress-Archive -LiteralPath $stageDir -DestinationPath $zipPath -CompressionLevel Optimal
$zip = Get-Item -LiteralPath $zipPath
Write-Host "Release: $($zip.FullName) ($([math]::Round($zip.Length / 1MB, 1)) MB)" -ForegroundColor Green
