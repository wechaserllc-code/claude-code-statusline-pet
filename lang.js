// 界面语言：zh 或 en。安装时按系统的首选语言写进 lang.txt；改这个文件可以手动切换。
// UI language: zh or en. Written to lang.txt at install time from the system's preferred language; edit that file to switch.
const fs = require('fs');
const path = require('path');
let lang = '';
try { lang = fs.readFileSync(path.join(__dirname, 'lang.txt'), 'utf8').trim().toLowerCase(); } catch {}
if (lang !== 'zh' && lang !== 'en') lang = /^zh/i.test(Intl.DateTimeFormat().resolvedOptions().locale) ? 'zh' : 'en';
module.exports = { lang };
