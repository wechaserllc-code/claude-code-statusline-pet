// 像素小狗：状态栏里的电子宠物，两行高、7 格宽。
// 每次启动 Claude 随机抽一种性格，毛色、台词、话多话少、平时的动作、被点时的反应都跟着性格走。
// 被点时间取自 poke 文件的修改时间（pet.ps1 负责更新，macOS 上是 IdeaPet.app）。
const fs = require('fs');
const path = require('path');
const file = n => path.join(__dirname, n);
// 把整数打散成 0~1 的伪随机数：同一个时间片里多次刷新结果一致
const hash = n => {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 2 ** 32;
};

const { lang } = require('./lang.js');
// 五种性格，各有：
//   color 毛色
//   talk  多少分钟没人理才开口，以及之后每 4 分钟开口的可能
//   pose  动作：平时的样子和被点（s.poked）时的反应。只写和默认不一样的部件，部件有哪些画法见下面「画像素」
//   zh / en 两套台词（idle 是自言自语，poke 是被点时的反应）
const KINDS = {
  tsundere: {
    color: [232, 170, 80],
    talk: [15, 0.35],
    // 扭头不看你，偶尔偷瞄一眼；被点时脸红、紧闭双眼
    pose: s => (s.poked ? { eyes: 'shut', cheeks: 'blush' } : { eyes: s.r < 0.08 ? 'open' : 'away' }),
    zh: {
      idle: ['哼，才不是想你呢。', '你忙你的，我无所谓。', '……就不能看我一眼？', '我可没在等你点我。', '有点子也不告诉我？小气。'],
      poke: ['别、别乱戳！', '哼，算你有眼光。', '就这一次哦。', '找我干嘛……说吧。'],
    },
    en: {
      idle: ['Hmph. Not like I missed you.', "Do your thing. I don't care.", '...Not even one glance?', "I wasn't waiting for a click.", "Got an idea and won't share?"],
      poke: ['H-hey, no poking!', 'Hmph. Good taste, I guess.', 'Just this once.', 'What do you want... go on.'],
    },
  },
  chatty: {
    color: [214, 122, 52],
    talk: [5, 0.8],
    // 嘴闲不住：有时一张一合，有时吐着舌头，耳朵时不时竖一下；被点时竖耳朵、瞪大眼、吐舌头
    pose: s => (s.poked ? { ears: 'up', eyes: 'big', mouth: 'tongue' }
      : { ears: s.r < 0.15 ? 'up' : 'mid', mouth: s.mood < 0.25 ? 'tongue' : s.mood < 0.6 && s.frame % 2 ? 'open' : 'closed' }),
    zh: {
      idle: ['你知道吗，我能闻出点子的味道！', '我刚追了一圈自己的尾巴。', '在想啥？说出来我帮你记。', '好安静啊，聊两句呗？', '我梦见自己变成了一行代码。'],
      poke: ['来啦来啦！要记什么？', '我就知道你有新点子！', '快说快说，我听着！', '哎呀终于理我了！'],
    },
    en: {
      idle: ['Did you know I can smell ideas?', 'Just chased my tail. Again.', "Thinking? Say it, I'll note it.", 'So quiet. Wanna chat?', 'I dreamed I was a line of code.'],
      poke: ["Here, here! What's the idea?", 'Knew you had a new one!', "Go go go, I'm listening!", 'Finally, some attention!'],
    },
  },
  zen: {
    color: [156, 158, 170],
    talk: [30, 0.2],
    // 耷拉着耳朵闭目养神，偶尔睁眼看看；被点时只睁开一只眼
    pose: s => ({ ears: 'down', eyes: s.poked ? 'peek' : s.r < 0.08 ? 'open' : 'shut' }),
    zh: {
      idle: ['不急，慢慢来。', '趴着也挺好。', '点子来了自然会来。', '喝口水吧。', '今天也是平静的一天。'],
      poke: ['嗯，在呢。', '随缘记一条？', '好，慢慢说。', '来了就好。'],
    },
    en: {
      idle: ['No rush. Take your time.', 'Lying here is nice.', 'Ideas come when they come.', 'Drink some water.', 'Another calm day.'],
      poke: ["Mm. I'm here.", 'Jot one down, maybe?', 'Okay. Take it slow.', 'Glad you came.'],
    },
  },
  snarky: {
    color: [140, 92, 58],
    talk: [15, 0.45],
    // 歪着一只耳朵，时不时冲你吐舌头；被点时挤一只眼、吐舌头
    pose: s => ({ ears: 'cock', eyes: s.poked ? 'wink' : 'open', mouth: s.poked || s.mood < 0.3 ? 'tongue' : 'closed' }),
    zh: {
      idle: ['又在发呆？', '点子不记，等着忘是吧。', '你的灵感比我的骨头还少。', '需求改第几版了？', '盯着屏幕不会自己写完的。'],
      poke: ['哟，舍得理我了？', '戳我干嘛，有事说事。', '行吧，这次点子靠谱吗？', '轻点，我的鼻子很金贵。'],
    },
    en: {
      idle: ['Zoning out again?', 'Not writing it down? Enjoy forgetting.', 'You have fewer ideas than I have bones.', 'Which revision is this now?', "Staring won't finish it."],
      poke: ['Oh, now you notice me?', 'Why the poke? Spit it out.', 'Fine. Is this idea any good?', 'Easy. This nose is precious.'],
    },
  },
  clingy: {
    color: [242, 204, 146],
    talk: [8, 0.6],
    // 睁着大眼睛望着你，半小时没人理就时不时耷拉耳朵掉眼泪；被点时竖耳朵、眯眼笑、脸红、吐舌头
    pose: s => (s.poked ? { ears: 'up', eyes: 'shut', cheeks: 'blush', mouth: 'tongue' }
      : s.idleMin > 30 && s.mood < 0.3 ? { ears: 'down', eyes: 'big', cheeks: 'tear' } : { eyes: 'big' }),
    zh: {
      idle: ['你还在吗？', '好久没理我了……', '陪我玩一会儿嘛。', '我一直在这儿等你哦。', '摸摸我好不好？'],
      poke: ['嘿嘿，你来啦！', '最喜欢被你戳了！', '再戳一下嘛！', '我就知道你没忘了我！'],
    },
    en: {
      idle: ['Are you still there?', "It's been so long...", 'Play with me a bit?', "I've been waiting right here.", 'Pet me, please?'],
      poke: ['Hehe, you came!', 'I love your pokes!', 'One more poke?', "Knew you didn't forget me!"],
    },
  },
};
// 看情况说的话
const FACTS = {
  zh: { five: '五小时额度快见底了，省着点。', context: '上下文快满了，该压缩了。', late: '都几点了，还不睡？', lonely: '你是不是把我忘了？' },
  en: { five: '5-hour quota is almost gone. Go easy.', context: 'Context is nearly full. Time to compact.', late: 'Look at the time. Go to bed.', lonely: 'Did you forget about me?' },
}[lang];
const names = Object.keys(KINDS);

module.exports = (now, ctx = {}) => {
  // 抽性格：由会话编号算出来，所以同一个会话里不变，下次启动 Claude 换一只
  let seed = 0;
  for (const ch of String(ctx.session)) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) | 0;
  const kind = KINDS[names[Math.floor(hash(seed) * names.length)]];
  let lastPoke = 0;
  try { lastPoke = fs.statSync(file('poke')).mtimeMs; } catch {}

  // 说话：刚被点 8 秒内给反应；没人理超过 talk 的第一个数（分钟）后，每 4 分钟按第二个数的可能自言自语 20 秒
  const [quiet, chance] = kind.talk;
  const pick = (list, r) => list[Math.floor(r * list.length)];
  // 四分之一的时候"串性格"，说出别的性格的话
  const pool = (key, r) => (r < 0.25 ? KINDS[pick(names, r * 4)][lang][key] : kind[lang][key]);
  const poked = now - lastPoke < 8000;
  const idleMin = (now - lastPoke) / 60000;
  let speech = '';
  if (poked) {
    const seed = Math.floor(lastPoke);
    speech = pick(pool('poke', hash(seed)), hash(seed + 1));
  } else if (idleMin > quiet) {
    const slot = Math.floor(now / 240000);
    if (hash(slot) < chance && now % 240000 < 20000) {
      const facts = [];
      if (ctx.five > 80) facts.push(FACTS.five);
      if (ctx.context > 80) facts.push(FACTS.context);
      if (ctx.hour < 5) facts.push(FACTS.late);
      if (idleMin > 120) facts.push(FACTS.lonely);
      const r = hash(slot + 7);
      speech = facts.length && r < 0.4 ? pick(facts, r / 0.4) : pick(pool('idle', hash(slot + 3)), hash(slot + 5));
    }
  }

  // 画像素：14 x 4。每格文字用四分块字符（2 x 2 个小像素）画，所以每格最多两种颜色。
  // 脸由四个部件拼成，每个部件有几种画法（左、右各两个小像素）。动作很少：每 3 秒才可能换一次样子
  const EARS = { mid: ['.E', 'E.'], up: ['EE', 'EE'], down: ['..', '..'], cock: ['EE', 'E.'] };   // 耳尖：平常、竖起、耷拉、只竖一只
  const EYES = { open: ['KW', 'KW'], away: ['WK', 'WK'], big: ['KK', 'KK'], shut: ['EE', 'EE'], peek: ['KW', 'EE'], wink: ['EE', 'KW'] }; // 黑眼珠带一点白色高光；闭眼是一道深色
  const CHEEKS = { plain: ['FW', 'WF'], blush: ['BB', 'BB'], tear: ['FA', 'WF'] };               // 脸颊：平常、脸红、挂一滴眼泪
  const MOUTH = { closed: 'WW', open: 'MM', tongue: 'TT' };
  const frame = Math.floor(now / 3000);
  const p = {
    ears: 'mid', eyes: 'open', cheeks: 'plain', mouth: 'closed',
    ...kind.pose({ poked, idleMin, frame, r: hash(frame), mood: hash(Math.floor(now / 60000) + 31) }), // r 每 3 秒换一个数，mood 每分钟换一个
  };
  if (!poked && hash(frame + 17) < 0.05) p.eyes = 'shut';                                         // 谁都会眨眼，大约一分钟一次
  const [earL, earR] = EARS[p.ears], [eyeL, eyeR] = EYES[p.eyes], [cheekL, cheekR] = CHEEKS[p.cheeks];
  const grid = [
    earL + 'FFFFWWFFFF' + earR,
    'EEF' + eyeL + 'FWWF' + eyeR + 'FEE',
    'EE' + cheekL + 'WWKKWW' + cheekR + 'EE',                                                     // 白嘴套、黑鼻头
    '..FFWW' + MOUTH[p.mouth] + 'WWFF..',
  ];
  const fur = kind.color;
  // F 毛、E 深色毛（耳朵）、W 白、K 黑、T 舌头、B 脸红、A 眼泪、M 张开的嘴
  const pal = { F: fur, E: fur.map(v => Math.round(v * 0.55)), W: [250, 246, 238], K: [30, 24, 24], T: [255, 110, 140], B: [255, 150, 160], A: [120, 200, 255], M: [150, 40, 50] };
  const QUAD = ' ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█';
  const rows = [0, 2].map(y => {
    let out = '';
    for (let x = 0; x < 14; x += 2) {
      // 这一格的 4 个小像素，顺序：左上 右上 左下 右下
      const px = [grid[y][x], grid[y][x + 1], grid[y + 1][x], grid[y + 1][x + 1]];
      const count = {};
      for (const p of px) count[p] = (count[p] || 0) + 1;
      const [a, b] = Object.keys(count).sort((m, n) => count[n] - count[m]); // 只留最多的两种颜色
      const ink = a === '.' ? b : a, back = a === '.' ? a : b;             // 透明只能当底色
      let bits = 0;
      px.forEach((p, k) => { if (p === ink) bits |= 1 << k; });
      const codes = [];
      if (ink) codes.push('38;2;' + pal[ink].join(';'));
      if (back && back !== '.') codes.push('48;2;' + pal[back].join(';'));
      out += codes.length ? `\x1b[${codes.join(';')}m${QUAD[bits]}\x1b[0m` : ' ';
    }
    return `\x1b]8;;ideapet://poke\x07${out}\x1b]8;;\x07`; // 整只小狗可点（按住 Ctrl 点，macOS 是 Cmd）
  });
  return { rows, width: 7, speech };
};
