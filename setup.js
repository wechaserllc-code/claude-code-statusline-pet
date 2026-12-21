// 安装 / 卸载时改配置文件：node setup.js install | uninstall
// 改之前会把原文件另存一份 .bak-statusline-pet（只存第一次）。
const fs = require('fs');
const path = require('path');
const os = require('os');
const mode = process.argv[2] || 'install';
const here = __dirname.replace(/\\/g, '/');
const mac = process.platform === 'darwin';

// 界面语言：取系统「首选语言」列表的第一项（不是显示语言），中文用 zh，其余用 en。已有 lang.txt 就不动
const langFile = path.join(__dirname, 'lang.txt');
if (mode === 'install' && !fs.existsSync(langFile)) {
  let tag = '';
  try {
    const out = require('child_process').execSync(mac ? 'defaults read -g AppleLanguages' : 'reg query "HKCU\\Control Panel\\International\\User Profile" /v Languages', { encoding: 'utf8' });
    tag = (out.match(mac ? /([A-Za-z][A-Za-z0-9-]*)/ : /REG_MULTI_SZ\s+([A-Za-z0-9-]+)/) || [])[1] || '';
  } catch {}
  if (!tag) tag = Intl.DateTimeFormat().resolvedOptions().locale;
  fs.writeFileSync(langFile, /^zh/i.test(tag) ? 'zh' : 'en');
}

// 读 JSON、改、写回；文件带注释等解析不了的情况就跳过并提示手动改
function edit(file, empty, change, manual) {
  try {
    let data = empty;
    if (fs.existsSync(file)) {
      const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
      if (text.trim()) data = JSON.parse(text);
      if (!fs.existsSync(file + '.bak-statusline-pet')) fs.copyFileSync(file, file + '.bak-statusline-pet');
    }
    if (change(data) === false) return;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
    console.log('updated  ' + file);
  } catch (e) {
    console.log('SKIPPED  ' + file + '  (' + e.message + ')');
    if (manual) console.log('         add this by hand: ' + manual);
  }
}

// 1. Claude Code 设置：状态栏命令、每 3 秒刷新；Windows 上还要强制输出可点击链接（macOS 的终端默认就输出，不用加）
const claude = path.join(os.homedir(), '.claude', 'settings.json');
if (mode === 'install') {
  edit(claude, {}, s => {
    s.statusLine = { type: 'command', command: `node "${here}/statusline.js"`, refreshInterval: 3 };
    if (!mac) s.env = Object.assign({}, s.env, { FORCE_HYPERLINK: '1' });
  }, '"statusLine": {"type":"command","command":"node \\"' + here + '/statusline.js\\"","refreshInterval":3}' + (mac ? '' : ', "env": {"FORCE_HYPERLINK":"1"}'));
} else {
  edit(claude, {}, s => {
    if (!s.statusLine || !String(s.statusLine.command).includes('statusline-pet')) return false;
    delete s.statusLine;
    if (!mac && s.env) { delete s.env.FORCE_HYPERLINK; if (!Object.keys(s.env).length) delete s.env; }
  });
}

// 2. VS Code 系编辑器的内置终端：允许点 ideapet:// 链接；Shift+Enter 换行
const appData = mac ? path.join(os.homedir(), 'Library', 'Application Support') : process.env.APPDATA;
if (mode === 'install' && appData) {
  for (const name of ['Code', 'Code - Insiders', 'VSCodium', 'Cursor', 'Windsurf', 'Antigravity IDE']) {
    const user = path.join(appData, name, 'User');
    if (!fs.existsSync(user)) continue;
    edit(path.join(user, 'settings.json'), {}, s => {
      const key = 'terminal.integrated.allowedLinkSchemes';
      const list = s[key] || ['file', 'http', 'https', 'mailto', 'vscode', 'vscode-insiders'];
      if (list.includes('ideapet')) return false;
      s[key] = [...list, 'ideapet'];
    }, '"terminal.integrated.allowedLinkSchemes": ["file","http","https","mailto","vscode","vscode-insiders","ideapet"]');
    edit(path.join(user, 'keybindings.json'), [], k => {
      if (k.some(b => b.key === 'shift+enter' && /terminal/i.test(b.when || ''))) return false;
      k.push({ key: 'shift+enter', command: 'workbench.action.terminal.sendSequence', args: { text: '\u001b\r' }, when: 'terminalFocus' });
    }, '{"key":"shift+enter","command":"workbench.action.terminal.sendSequence","args":{"text":"\\u001b\\r"},"when":"terminalFocus"}');
  }
}

if (mode === 'install') {
  const zh = fs.readFileSync(langFile, 'utf8').trim() === 'zh';
  const key = mac ? 'Cmd' : 'Ctrl';
  console.log(zh
    ? '\n装好了。重开编辑器或终端，再启动 Claude Code。按住 ' + key + ' 点小狗可以记创意。\n界面语言：中文（改 ' + langFile + ' 为 en 可切换成英文）'
    : '\nDone. Restart your editor or terminal, then start Claude Code again. Hold ' + key + ' and click the dog to jot down an idea.\nLanguage: English (put zh in ' + langFile + ' for Chinese)');
}
