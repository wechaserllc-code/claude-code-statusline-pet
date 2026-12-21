# Claude Code status line + pixel dog for Windows.
# Usage:  irm https://raw.githubusercontent.com/wechaserllc-code/claude-code-statusline-pet/main/install.ps1 | iex
& {
  $ErrorActionPreference = 'Stop'
  $repo = 'https://raw.githubusercontent.com/wechaserllc-code/claude-code-statusline-pet/main'
  $dir = Join-Path $env:USERPROFILE '.claude\statusline-pet'
  if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host 'Node.js is required. Install it first:  winget install OpenJS.NodeJS.LTS' -ForegroundColor Yellow
    return
  }
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  New-Item -ItemType Directory -Force $dir | Out-Null
  foreach ($f in 'statusline.js', 'dog.js', 'pet.ps1', 'launch.vbs', 'setup.js', 'uninstall.ps1') {
    Invoke-WebRequest "$repo/$f" -OutFile (Join-Path $dir $f) -UseBasicParsing
  }
  # ideapet:// links (the dog in the status line) open launch.vbs
  $key = 'HKCU:\Software\Classes\ideapet'
  New-Item "$key\shell\open\command" -Force | Out-Null
  Set-ItemProperty $key '(default)' 'URL:Idea Pet'
  Set-ItemProperty $key 'URL Protocol' ''
  Set-ItemProperty "$key\shell\open\command" '(default)' "wscript.exe `"$dir\launch.vbs`" `"%1`""
  # Claude Code settings, editor terminal settings
  node (Join-Path $dir 'setup.js') install
  Write-Host ''
  Write-Host 'Done. Restart your editor / terminal and start Claude Code again.' -ForegroundColor Green
  Write-Host 'Hold Ctrl and click the dog to jot down an idea.'
}
