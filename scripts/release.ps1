# Usage: .\scripts\release.ps1 [patch|minor|major|X.Y.Z] [--dry-run] [--yes] [--push]
# Runs scripts/release.sh in the Bash that comes with Git for Windows, so both
# systems follow the same rules. The bash.exe on PATH can be WSL, which has its
# own Node, SSH keys and packages. It is not used.
$ErrorActionPreference = 'Stop'

$options = @{ '-DryRun' = '--dry-run'; '-Yes' = '--yes'; '-Push' = '--push'; '-Help' = '--help' }
$arguments = @(foreach ($argument in $args) {
    if ($options.ContainsKey("$argument")) { $options["$argument"] } else { "$argument" }
})

foreach ($tool in 'git', 'node', 'npm') {
    if (-not (Get-Command $tool -CommandType Application -ErrorAction SilentlyContinue)) {
        Write-Host "Release aborted: $tool is not installed or not on PATH"
        exit 1
    }
}
# <Git>/mingw64/libexec/git-core
$folder = "$(git --exec-path)"
$bash = $null
while ($folder -and -not $bash) {
    $candidate = Join-Path $folder 'bin\bash.exe'
    if ((Test-Path $candidate) -and (Test-Path (Join-Path $folder 'usr\bin'))) { $bash = $candidate }
    $folder = Split-Path $folder -Parent
}
if (-not $bash) {
    Write-Host 'Release aborted: bash.exe of Git for Windows not found'
    exit 1
}

& $bash ("$PSScriptRoot/release.sh" -replace '\\', '/') @arguments
exit $LASTEXITCODE
