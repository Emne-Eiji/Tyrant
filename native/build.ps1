# TYRANT — native Windows build.
# Produces a single self-contained Tyrant.exe (game embedded) + a zip in dist\.
# Requires: .NET SDK 8  (winget install Microsoft.DotNet.SDK.8)
param(
    [string]$Configuration = "Release",
    [string]$Version = "2.0.0"
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $root "dist\Tyrant-win-x64"
$zipPath = Join-Path $root "dist\Tyrant-win-x64-v$Version.zip"

Write-Host "Publishing TYRANT (win-x64, self-contained, single file)..."
dotnet publish (Join-Path $PSScriptRoot "Tyrant.csproj") `
    -c $Configuration `
    -r win-x64 `
    --self-contained true `
    -p:PublishSingleFile=true `
    -p:IncludeNativeLibrariesForSelfExtract=true `
    -p:DebugType=None `
    -p:Version=$Version `
    -o $outDir

$exe = Join-Path $outDir "Tyrant.exe"
if (-not (Test-Path $exe)) { throw "Build failed: $exe not found" }

if (Test-Path $zipPath) { Remove-Item $zipPath }
Compress-Archive -Path $outDir -DestinationPath $zipPath

Write-Host ""
Write-Host "Done."
Write-Host "  exe : $exe  ($([math]::Round((Get-Item $exe).Length/1MB,1)) MB)"
Write-Host "  zip : $zipPath  ($([math]::Round((Get-Item $zipPath).Length/1MB,1)) MB)"
Write-Host "Run:  $exe        (add --fullscreen or just press F11 in the window)"
