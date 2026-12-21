#!/bin/sh
# Claude Code status line + pixel dog for macOS.
# Usage:  curl -fsSL https://raw.githubusercontent.com/wechaserllc-code/claude-code-statusline-pet/main/install.sh | sh
set -e
repo=https://raw.githubusercontent.com/wechaserllc-code/claude-code-statusline-pet/main
dir="$HOME/.claude/statusline-pet"
if ! command -v node >/dev/null; then
  echo 'Node.js is required. Install it first:  brew install node'
  exit 1
fi
mkdir -p "$dir"
for f in statusline.js lang.js dog.js pet.applescript setup.js uninstall.sh; do
  curl -fsSL "$repo/$f" -o "$dir/$f"
done
# ideapet:// links (the dog in the status line) open IdeaPet.app, compiled here from pet.applescript
app="$dir/IdeaPet.app"
plist="$app/Contents/Info.plist"
rm -rf "$app"
osacompile -o "$app" "$dir/pet.applescript"
plutil -replace CFBundleIdentifier -string io.github.wechaserllc-code.ideapet "$plist"
plutil -replace CFBundleURLTypes -json '[{"CFBundleURLName":"Idea Pet","CFBundleURLSchemes":["ideapet"]}]' "$plist"
plutil -replace LSUIElement -bool true "$plist"
plutil -replace NSMicrophoneUsageDescription -string 'The dog records voice memos. 小狗录音要用麦克风。' "$plist"
plutil -replace NSDocumentsFolderUsageDescription -string 'Ideas and recordings are saved in Documents. 创意和录音存在「文稿」里。' "$plist"
codesign --force --sign - "$app"
/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -f "$app"
# Claude Code settings, editor terminal settings
node "$dir/setup.js" install
