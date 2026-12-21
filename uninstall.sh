#!/bin/sh
# Remove the status line and the dog. Notes in Documents are kept.
# Usage:  curl -fsSL https://raw.githubusercontent.com/wechaserllc-code/claude-code-statusline-pet/main/uninstall.sh | sh
dir="$HOME/.claude/statusline-pet"
if [ -f "$dir/setup.js" ]; then node "$dir/setup.js" uninstall; fi
/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -u "$dir/IdeaPet.app" 2>/dev/null
rm -rf "$dir"
echo 'Removed. Restart Claude Code.'
