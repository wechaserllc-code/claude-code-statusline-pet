// 像素小狗：状态栏里的电子宠物，两行高、7 格宽。
// 性格和毛色出生时随机定下，存在 pet.json；被点时间取自 poke 文件的修改时间（pet.ps1 负责更新，macOS 上是 IdeaPet.app）。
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
// 五种性格：毛色，以及中英文两套台词（idle 是自言自语，poke 是被点时的反应）
const KINDS = {
  tsundere: {
    color: [232, 170, 80],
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
const OLD_NAMES = { 傲娇: 'tsundere', 话痨: 'chatty', 佛系: 'zen', 毒舌: 'snarky', 粘人: 'clingy' }; // 早期版本存的是中文名
const names = Object.keys(KINDS);

module.exports = (now, ctx = {}) => {
  let me;
  try { me = JSON.parse(fs.readFileSync(file('pet.json'), 'utf8')); } catch {}
  if (me && OLD_NAMES[me.kind]) me.kind = OLD_NAMES[me.kind];
  if (!me || !KINDS[me.kind]) {
    me = { kind: names[Math.floor(Math.random() * names.length)], born: now };
    fs.writeFileSync(file('pet.json'), JSON.stringify(me));
  }
  const kind = KINDS[me.kind];
  let lastPoke = me.born;
  try { lastPoke = fs.statSync(file('poke')).mtimeMs; } catch {}

  // 说话：刚被点 8 秒内给反应；超过 15 分钟没人理，每 4 分钟有 45% 的可能自言自语 20 秒
  const pick = (list, r) => list[Math.floor(r * list.length)];
  // 四分之一的时候"串性格"，说出别的性格的话
  const pool = (key, r) => (r < 0.25 ? KINDS[pick(names, r * 4)][lang][key] : kind[lang][key]);
  const poked = now - lastPoke < 8000;
  const idleMin = (now - lastPoke) / 60000;
  let speech = '';
  if (poked) {
    const seed = Math.floor(lastPoke);
    speech = pick(pool('poke', hash(seed)), hash(seed + 1));
  } else if (idleMin > 15) {
    const slot = Math.floor(now / 240000);
    if (hash(slot) < 0.45 && now % 240000 < 20000) {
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
  // 动作很少：约一分钟眨一次眼，偶尔吐舌头
  const frame = Math.floor(now / 3000);
  const shut = poked || hash(frame) < 0.05;                        // 闭眼：被点时眯眼笑，平时偶尔眨眼
  const tongue = poked || hash(Math.floor(now / 60000) + 31) < 0.2; // 吐舌头：按分钟算，五分之一的时间
  const grid = [
    poked ? 'EEFFFFWWFFFFEE' : '.EFFFFWWFFFFE.',                    // 被点时耳朵竖起来
    shut ? 'EEFEEFWWFEEFEE' : 'EEFKWFWWFKWFEE',                     // 眼睛：黑眼珠带一点白色高光；闭眼是一道深色
    'EEFWWWKKWWWFEE',                                               // 白嘴套、黑鼻头
    tongue ? '..FFWWTTWWFF..' : '..FFWWWWWWFF..',
  ];
  const fur = kind.color;
  const pal = { F: fur, E: fur.map(v => Math.round(v * 0.55)), W: [250, 246, 238], K: [30, 24, 24], T: [255, 110, 140] };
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
