param(
    [string]$ProjectRoot = (Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path))
)

$logsRoot = Join-Path $ProjectRoot "logs"
$archiveDir = Join-Path $logsRoot ("archive\" + (Get-Date -Format "yyyy-MM-dd_HHmmss"))

New-Item -ItemType Directory -Path $archiveDir -Force | Out-Null

$patterns = @("*.log", "*.err", "*.error", "*.out")
$moved = 0
$skipped = 0

foreach ($pattern in $patterns) {
    $files = Get-ChildItem -Path $ProjectRoot -File -Filter $pattern -ErrorAction SilentlyContinue
    foreach ($file in $files) {
        try {
            Move-Item -Path $file.FullName -Destination (Join-Path $archiveDir $file.Name) -Force -ErrorAction Stop
            $moved++
        } catch {
            $skipped++
            Write-Warning "Skipped (in use): $($file.Name)"
        }
    }
}

Write-Output "Logs archive: $archiveDir"
Write-Output "Moved: $moved"
Write-Output "Skipped: $skipped"
