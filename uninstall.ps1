# Remove the status line and the dog. Notes in Documents are kept.
# Usage:  irm https://raw.githubusercontent.com/wechaserllc-code/claude-code-statusline-pet/main/uninstall.ps1 | iex
& {
  $dir = Join-Path $env:USERPROFILE '.claude\statusline-pet'
  if (Test-Path (Join-Path $dir 'setup.js')) { node (Join-Path $dir 'setup.js') uninstall }
  Remove-Item 'HKCU:\Software\Classes\ideapet' -Recurse -Force -ErrorAction SilentlyContinue
  if (Test-Path $dir) { Remove-Item $dir -Recurse -Force }
  Write-Host 'Removed. Restart Claude Code.' -ForegroundColor Green
}
