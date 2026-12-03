param(
    [string]$WorkspaceDir = (Split-Path -Parent $PSScriptRoot),
    [switch]$GlobalOnly,
    [switch]$WorkspaceOnly
)

$ErrorActionPreference = "Stop"
$SkillName = "chalkboard-collage-shorts"
$SourceDir = Join-Path $PSScriptRoot "skills\$SkillName"

if (-not (Test-Path $SourceDir)) {
    throw "Skill source directory not found: $SourceDir"
}

function Copy-SkillTo([string]$DestRoot) {
    $Target = Join-Path $DestRoot $SkillName
    New-Item -ItemType Directory -Force -Path $DestRoot | Out-Null
    if (Test-Path $Target) {
        Remove-Item -Recurse -Force $Target
    }
    Copy-Item -Recurse -Force $SourceDir $Target
    Write-Host "Installed '$SkillName' -> $Target" -ForegroundColor Green
}

if (-not $GlobalOnly) {
    Copy-SkillTo (Join-Path $WorkspaceDir ".agents\skills")
}
if (-not $WorkspaceOnly) {
    Copy-SkillTo (Join-Path $env:USERPROFILE ".gemini\config\skills")
}

Write-Host "`nDone! Antigravity will now automatically discover '$SkillName'." -ForegroundColor Cyan
