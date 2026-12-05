# Builds dist/video-zoom-for-twitch-<version>.zip for release / Chrome Web Store upload.
# Usage: powershell -ExecutionPolicy Bypass -File tools\package.ps1
# Entry names use forward slashes (PowerShell 5.1 Compress-Archive writes backslashes, which some stores reject).
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$root = Split-Path -Parent $PSScriptRoot
$manifest = Get-Content -Raw -Encoding UTF8 (Join-Path $root 'manifest.json') | ConvertFrom-Json
$version = $manifest.version
if (-not $version) { throw 'manifest.json has no version' }
$include = @('manifest.json', 'content.js', 'LICENSE', 'icons', '_locales')

$dist = Join-Path $root 'dist'
New-Item -ItemType Directory -Force $dist | Out-Null
$zipPath = Join-Path $dist ("video-zoom-for-twitch-$version.zip")
$tmpPath = "$zipPath.tmp"
if (Test-Path $tmpPath) { Remove-Item $tmpPath -Force }

$files = foreach ($item in $include) {
  $p = Join-Path $root $item
  if (-not (Test-Path $p)) { throw "Missing: $item" }
  # Folders: only .png / .json (keeps Thumbs.db, .DS_Store etc. out of the zip)
  if ((Get-Item $p).PSIsContainer) { Get-ChildItem $p -Recurse -File | Where-Object { $_.Extension -in '.png', '.json' } } else { Get-Item $p }
}

$zip = [System.IO.Compression.ZipFile]::Open($tmpPath, 'Create')
try {
  foreach ($f in $files) {
    $rel = $f.FullName.Substring($root.Length + 1).Replace('\', '/')
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $f.FullName, $rel, 'Optimal') | Out-Null
    Write-Host "  + $rel"
  }
} finally { $zip.Dispose() }

Move-Item -Force $tmpPath $zipPath
$hash = (Get-FileHash -Algorithm SHA256 $zipPath).Hash
Write-Host "Built: $zipPath"
Write-Host "SHA256: $hash"
