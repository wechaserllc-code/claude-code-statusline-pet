// 状态栏：第一行 5 小时额度与周额度（用量、倒计时、重置时间）；第二行 内存、CPU、本会话 token、上下文；右边是像素小狗
const fs = require('fs');
const os = require('os');
const { lang } = require('./lang.js');
// 界面文字：中文 / 英文
const T = {
  zh: {
    h5: '5小时', week: '本周', mem: '内存', tok: '会话token', ctx: '上下文', soon: '即将重置',
    wait: '额度数据待首次回复后显示',
    left: (d, h, m) => '剩 ' + (d ? `${d}天${h}小时` : h ? `${h}小时${m}分` : `${m}分`),
    resets: when => `(${when} 重置)`, quote: s => `「${s}」`,
  },
  en: {
    h5: '5h', week: 'Week', mem: 'Mem', tok: 'Tokens', ctx: 'Context', soon: 'resetting',
    wait: 'Quota shows after the first reply',
    left: (d, h, m) => (d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`) + ' left',
    resets: when => `(resets ${when})`, quote: s => `"${s}"`,
  },
}[lang];
const cpuSnap = () => os.cpus().reduce((a, k) => {
  const t = k.times;
  a.idle += t.idle; a.all += t.user + t.nice + t.sys + t.idle + t.irq;
  return a;
}, { idle: 0, all: 0 });
const cpu0 = cpuSnap(), t0 = Date.now();
let raw = '';
process.stdin.on('data', d => (raw += d));
process.stdin.on('end', () => setTimeout(render, Math.max(0, 250 - (Date.now() - t0)))); // CPU 采样至少 250 毫秒

function render() {
  let input = {};
  try { input = JSON.parse(raw); } catch {}
  const limits = input.rate_limits || {};
  const c = (code, s) => `\x1b[${code}m${s}\x1b[0m`;
  const level = p => (p > 80 ? '1;91' : p >= 60 ? '1;93' : '1;92'); // 红 / 黄 / 绿
  const sep = c('90', '  |  ');
  const pad = n => String(n).padStart(2, '0');
  const countdown = sec => {
    if (sec <= 0) return T.soon;
    const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60);
    return T.left(d, h, m);
  };
  const part = (label, w, withDate) => {
    if (!w || w.used_percentage == null) return null;
    const p = Math.round(w.used_percentage);
    let s = `${c('1;96', label)} ${c(level(p), p + '%')}`;
    if (w.resets_at) {
      const t = new Date(w.resets_at * 1000);
      const hm = `${pad(t.getHours())}:${pad(t.getMinutes())}`;
      const when = withDate ? `${t.getMonth() + 1}/${t.getDate()} ${hm}` : hm;
      s += ` ${c('1;95', countdown(w.resets_at - Date.now() / 1000))} ${c('97', T.resets(when))}`;
    }
    return s;
  };
  const quota = [part(T.h5, limits.five_hour, false), part(T.week, limits.seven_day, true)].filter(Boolean);
  const line1 = quota.length ? quota.join(sep) : c('90', T.wait);

  // 内存
  const gb = n => (n / 2 ** 30).toFixed(1);
  const total = os.totalmem();
  let used = total - os.freemem();
  // macOS：os.freemem() 只算完全空闲的页，占用会一直接近 100%。改读 vm_stat，口径同「活动监视器」的已使用内存（App 内存 + 联动内存 + 被压缩）
  if (process.platform === 'darwin') {
    try {
      const vm = require('child_process').execSync('/usr/bin/vm_stat', { encoding: 'utf8' });
      const pages = name => +(vm.match(new RegExp(name + ':\\s+(\\d+)')) || [])[1] || 0;
      const macUsed = (pages('Anonymous pages') - pages('Pages purgeable') + pages('Pages wired down') + pages('Pages occupied by compressor')) * vm.match(/page size of (\d+)/)[1];
      if (macUsed > 0) used = macUsed;
    } catch {}
  }
  const memP = Math.round((used / total) * 100);
  const sys = [`${c('1;96', T.mem)} ${c(level(memP), memP + '%')} ${c('97', `(${gb(used)}/${gb(total)}G)`)}`];

  // CPU：两次采样之间的非空闲占比
  const cpu1 = cpuSnap(), dAll = cpu1.all - cpu0.all;
  if (dAll > 0) {
    const cpuP = Math.round((1 - (cpu1.idle - cpu0.idle) / dAll) * 100);
    sys.push(`${c('1;96', 'CPU')} ${c(level(cpuP), cpuP + '%')}`);
  }

  // 本会话 token：累加会话记录里每条回复的用量（输入 + 输出 + 缓存写入 + 缓存读取），按消息去重
  try {
    // 状态栏每 3 秒刷新一次，会话记录没变大就用上次算好的结果
    const cacheFile = require('path').join(os.tmpdir(), 'claude-statusline-tokens.json');
    const size = fs.statSync(input.transcript_path).size;
    let cache = {};
    try { cache = JSON.parse(fs.readFileSync(cacheFile, 'utf8')); } catch {}
    let sum = cache.sum;
    if (cache.path !== input.transcript_path || cache.size !== size) {
      const seen = new Map();
      for (const line of fs.readFileSync(input.transcript_path, 'utf8').split('\n')) {
        if (!line.includes('"usage"')) continue;
        try {
          const o = JSON.parse(line), u = o.message && o.message.usage;
          if (u) seen.set(o.message.id || o.uuid, u);
        } catch {}
      }
      sum = 0;
      for (const u of seen.values()) {
        sum += (u.input_tokens || 0) + (u.output_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0);
      }
      fs.writeFileSync(cacheFile, JSON.stringify({ path: input.transcript_path, size, sum }));
    }
    const fmt = n => (n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'k' : String(n));
    sys.push(`${c('1;96', T.tok)} ${c('1;97', fmt(sum))}`);
  } catch {}

  // 上下文：已用比例和已用量 / 窗口大小
  const cw = input.context_window || {};
  if (cw.used_percentage != null) {
    const u = cw.current_usage || {};
    const usedTok = (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0);
    const k = n => (n >= 1e6 ? n / 1e6 + 'M' : Math.round(n / 1e3) + 'k');
    const ctxP = Math.round(cw.used_percentage);
    sys.push(`${c('1;96', T.ctx)} ${c(level(ctxP), ctxP + '%')} ${c('97', `(${k(usedTok)}/${k(cw.context_window_size || 0)})`)}`);
  }

  // 像素小狗：贴在右边，占两行；它说话时显示在第二行、小狗左边，位置不够就先收起第二行靠右的参数。
  // 按住 Ctrl（macOS 是 Cmd）点它，由同目录的 pet.ps1（macOS 是 IdeaPet.app）处理
  let rows = [line1, sys.join(sep)];
  try {
    const five = limits.five_hour && limits.five_hour.used_percentage;
    const pet = require('./dog.js')(Date.now(), { session: input.session_id, five, context: cw.used_percentage, hour: new Date().getHours() });
    const width = s => [...s.replace(/\x1b\][^\x07]*\x07|\x1b\[[0-9;]*m/g, '')].reduce((n, ch) => n + (ch.codePointAt(0) > 0x2e7f ? 2 : 1), 0);
    const cols = +process.env.COLUMNS || 0;
    const col = Math.max(...rows.map(width), cols - 4 - pet.width - 2) + 2; // 有终端宽度就靠右，否则紧跟在参数后面
    let say = '';
    if (pet.speech) {
      say = c('1;93', T.quote(pet.speech)) + ' ';
      while (sys.length > 1 && width(sys.join(sep)) + 2 + width(say) > col) sys.pop();
      rows[1] = sys.join(sep);
    }
    rows = rows.map((r, i) => r + ' '.repeat(Math.max(1, col - width(r) - (i ? width(say) : 0))) + (i ? say : '') + pet.rows[i]);
  } catch {}
  console.log(rows.join('\n'));
}
