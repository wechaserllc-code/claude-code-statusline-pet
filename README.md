# Claude Code Status Line + Pixel Dog (macOS / Windows)

**English** | [中文](#中文)

A richer bottom status line for [Claude Code](https://claude.com/claude-code) on macOS and Windows, with a pixel dog living on the right. The dog blinks, talks now and then, and takes quick notes: hold Cmd (macOS) or Ctrl (Windows) and click it to jot down an idea or record a voice memo.

> **macOS and Windows 10 / 11.** Not for Linux.
> The interface follows your system's preferred language: Chinese or English.

```
5h 30% 1h 40m left (resets 11:00)  |  Week 44% 3d 9h left (resets 12/24 19:00)      ▟▛▜█▛▜▙
Mem 30% (9.5/31.4G)  |  CPU 12%  |  Tokens 884k  |  Context 17% (169k/1M)           ▀▙█▀█▟▀
```

## Install with one command

**macOS**, in Terminal:

```sh
curl -fsSL https://raw.githubusercontent.com/wechaserllc-code/claude-code-statusline-pet/main/install.sh | sh
```

**Windows**, in PowerShell:

```powershell
irm https://raw.githubusercontent.com/wechaserllc-code/claude-code-statusline-pet/main/install.ps1 | iex
```

Then **restart your editor or terminal** and start Claude Code again.

Requirements: Claude Code and [Node.js](https://nodejs.org) (if you don't have it: `brew install node` on macOS, `winget install OpenJS.NodeJS.LTS` on Windows).

## What the status line shows

| Item | Meaning |
|---|---|
| 5h | 5-hour quota used, countdown to reset, reset time |
| Week | Weekly quota used, countdown, reset date and time |
| Mem | Memory in use on this PC, as a percentage and used / total |
| CPU | CPU load on this PC |
| Tokens | Tokens this session has used so far (input, output, cache reads and writes; subagents not counted) |
| Context | Share of the context window in use, and used / window size |

- Every percentage uses the same colors: green below 60%, yellow from 60% to 80%, red above 80%.
- Quota numbers exist only for Claude subscribers, and only appear after the first reply in a session.
- Reset times are shown in your local time zone.

## The dog

- **Click it**: hold Cmd (macOS) or Ctrl (Windows) and click the dog. A small menu opens with "Jot an idea" and "Record".
  - Jot an idea: an input box opens. Enter saves, Esc cancels. On Windows, Shift+Enter adds a line.
  - Record: a small recorder opens. Click "Stop and save" to finish. The first time on macOS, the system asks for microphone access.
  - Everything is kept in the `Ideas` folder in your Documents: text is appended to `ideas.md`, recordings are `.wav` files in the same folder. (With the Chinese interface the folder is `创意本` and the file is `创意.md`.)
- **Reactions**: when clicked, it says a line and reacts the way its personality would (see the table below).
- **Talking to itself**: after a while without a click (from 5 minutes for the chatty one to 30 for the zen one), it sometimes says a line by itself. It comments when your quota or context is nearly used up, or when it's past midnight.
- **Personality**: every time you start Claude Code it draws one of five at random and keeps it for that session. Fur color, lines, how much it talks, its habits and its reaction to a click all go with the personality:

  | Personality | Fur | Habits | When clicked |
  | --- | --- | --- | --- |
  | Tsundere | golden | looks away, sneaks a glance at you now and then | blushes and shuts its eyes tight |
  | Chatty | orange | mouth keeps moving, tongue often out, ears perk up now and then; talks the most | perks its ears, opens its eyes wide, sticks out its tongue |
  | Zen | gray | ears down, eyes closed, opens them once in a while; talks the least | opens one eye |
  | Snarky | brown | one ear cocked, sticks its tongue out at you now and then | winks with its tongue out |
  | Clingy | cream | big eyes on you; left alone for half an hour, its ears droop and a tear shows | perks its ears, beams, blushes, sticks out its tongue |

- **Not distracting**: it mostly sits still and blinks about once a minute. The chatty one moves its mouth more, but never faster than once every 3 seconds.

## Language

The installer reads the first entry of your system's preferred-languages list (macOS: System Settings > General > Language & Region; Windows: Settings > Time & language > Language & region). If it is Chinese, the interface is Chinese; anything else gets English. On Windows this is the preferred language, not the display language, so an English Windows with Chinese listed first gets Chinese.

To switch by hand, put `zh` or `en` in `lang.txt` in the install folder. Reinstalling keeps your choice.

## What the installer changes

1. Downloads the scripts to the install folder: `~/.claude/statusline-pet/` on macOS, `%USERPROFILE%\.claude\statusline-pet\` on Windows.
2. Edits Claude Code's `settings.json` (in the `.claude` folder): sets `statusLine` (refreshed every 3 seconds). On Windows it also adds the environment variable `FORCE_HYPERLINK=1`, so Claude Code prints clickable links in Windows terminals.
3. Registers the `ideapet://` link for the current user: on macOS through a small `IdeaPet.app` built in the install folder, on Windows in `HKCU\Software\Classes\ideapet`. Clicking the dog uses it to open the menu.
4. If VS Code, Cursor, Windsurf, VSCodium or Antigravity is installed: allows `ideapet://` links in its terminal, and adds Shift+Enter as "new line" in the terminal (left alone if you already have it).

Before editing any settings file, the installer saves the original next to it as `.bak-statusline-pet`. If a settings file has comments and can't be parsed, it is skipped and the lines to add by hand are printed.

No administrator rights needed.

## Uninstall

**macOS**:

```sh
curl -fsSL https://raw.githubusercontent.com/wechaserllc-code/claude-code-statusline-pet/main/uninstall.sh | sh
```

**Windows**:

```powershell
irm https://raw.githubusercontent.com/wechaserllc-code/claude-code-statusline-pet/main/uninstall.ps1 | iex
```

This removes the script folder, the `ideapet` link registration and the status line settings in Claude Code. Your notes are kept. The two editor settings are harmless and are not removed.

## Known limits

- **Clicking the dog** needs a terminal that supports clickable links (OSC 8). It has been confirmed in Antigravity's built-in terminal; other terminals have not been checked one by one. If nothing happens, make sure you restarted the editor after installing.
- The dog is drawn with quadrant block characters (`▟▛▜█`). A terminal font without them will show it wrong.
- No CPU temperature.
- Only Chinese and English are included. Other languages get English.

## Customize

- Status line content and colors: `statusline.js`
- The dog's looks, personalities and lines: `dog.js`
- Menu, input box and recorder: `pet.applescript` (macOS), `pet.ps1` (Windows)

Edit the files in the install folder. Changes show up within a few seconds, except `pet.applescript`, which has to be compiled into `IdeaPet.app` again.

## License

MIT

---

# 中文

[English](#claude-code-status-line--pixel-dog-macos--windows) | **中文**

给 macOS 和 Windows 上的 [Claude Code](https://claude.com/claude-code) 换一条信息更全的底部状态栏，右边住着一只像素小狗。它会眨眼、偶尔说话，还能帮你随手记东西：按住 Cmd（macOS）或 Ctrl（Windows）点它，可以记一条创意或录一段音。

> **支持 macOS 和 Windows 10 / 11**，不支持 Linux。
> 界面跟随系统的首选语言：中文或英文。

```
5小时 30% 剩 1小时40分 (11:00 重置)  |  本周 44% 剩 3天9小时 (12/24 19:00 重置)      ▟▛▜█▛▜▙
内存 30% (9.5/31.4G)  |  CPU 12%  |  会话token 884k  |  上下文 17% (169k/1M)        ▀▙█▀█▟▀
```

## 一条命令安装

**macOS**，在「终端」里运行：

```sh
curl -fsSL https://raw.githubusercontent.com/wechaserllc-code/claude-code-statusline-pet/main/install.sh | sh
```

**Windows**，在 PowerShell 里运行：

```powershell
irm https://raw.githubusercontent.com/wechaserllc-code/claude-code-statusline-pet/main/install.ps1 | iex
```

装完后**重开编辑器或终端**，再启动 Claude Code。

需要先装好：Claude Code、[Node.js](https://nodejs.org)（没有的话，macOS 运行 `brew install node`，Windows 运行 `winget install OpenJS.NodeJS.LTS`）。

## 状态栏显示什么

| 项目 | 说明 |
|---|---|
| 5小时 | 5 小时额度的已用百分比、距离重置的倒计时、重置时刻 |
| 本周 | 周额度的已用百分比、倒计时、重置日期和时刻 |
| 内存 | 本机内存占用百分比和已用 / 总量 |
| CPU | 本机 CPU 占用百分比 |
| 会话token | 这个会话累计用掉的 token（输入、输出、缓存读写都算，不含子代理） |
| 上下文 | 当前对话占上下文窗口的比例和已用量 / 窗口大小 |

- 所有百分比统一着色：低于 60% 绿色，60%–80% 黄色，超过 80% 红色。
- 额度数据只有 Claude 订阅用户才有，并且要等会话里第一次回复之后才出现。
- 重置时间按本机时区显示。

## 小狗

- **点它**：按住 Cmd（macOS）或 Ctrl（Windows）点小狗，弹出菜单「记创意」「录音」。
  - 记创意：弹出输入框，Enter 保存，Esc 取消；Windows 上可以用 Shift+Enter 换行。
  - 录音：弹出录音小窗，点「停止并保存」结束。macOS 第一次录音时，系统会问你要麦克风权限。
  - 内容都存在「文稿 / 文档」里的「创意本」文件夹：文字追加到 `创意.md`，录音是同一文件夹里的 `.wav`。（英文界面下是 `Ideas` 文件夹和 `ideas.md`。）
- **反应**：被点后会说一句话，并按自己的性格做出反应（见下面的表）。
- **自言自语**：一段时间没点它（话痨 5 分钟，佛系要 30 分钟），它偶尔会自己说一句；额度或上下文快用完、凌晨还没睡时，会说对应的话。
- **性格**：每次启动 Claude Code 随机抽一个，这次会话里不变。毛色、台词、话多话少、平时的小动作、被点时的反应都跟着性格走：

  | 性格 | 毛色 | 平时 | 被点时 |
  | --- | --- | --- | --- |
  | 傲娇 | 金黄 | 扭头不看你，偶尔偷瞄一眼 | 脸红，紧闭双眼 |
  | 话痨 | 橘色 | 嘴闲不住，常吐舌头，耳朵时不时竖一下；话最多 | 竖耳朵、瞪大眼、吐舌头 |
  | 佛系 | 灰色 | 耷拉着耳朵闭目养神，偶尔睁眼看看；话最少 | 只睁开一只眼 |
  | 毒舌 | 棕色 | 歪着一只耳朵，时不时冲你吐舌头 | 挤一只眼、吐舌头 |
  | 粘人 | 奶油色 | 睁着大眼睛望着你；半小时没人理会耷拉耳朵掉眼泪 | 竖耳朵、眯眼笑、脸红、吐舌头 |

- **不打扰**：平时基本不动，大约一分钟眨一次眼。话痨的嘴动得多一些，但最快也是 3 秒动一下。

## 语言

安装时读取系统「首选语言」列表的第一项（macOS：系统设置 > 通用 > 语言与地区；Windows：设置 > 时间和语言 > 语言和区域）。是中文就用中文界面，其他语言一律用英文。Windows 上看的是首选语言，不是显示语言，所以英文版 Windows 只要把中文排在首选语言第一位，装出来就是中文。

想手动切换，把安装文件夹里 `lang.txt` 的内容改成 `zh` 或 `en`。重装不会覆盖你的选择。

## 安装脚本改了什么

1. 把脚本下载到安装文件夹：macOS 是 `~/.claude/statusline-pet/`，Windows 是 `%USERPROFILE%\.claude\statusline-pet\`。
2. 改 `.claude` 文件夹里的 `settings.json`：设置 `statusLine`（每 3 秒刷新）；Windows 上还会加环境变量 `FORCE_HYPERLINK=1`，让 Claude Code 在 Windows 终端里输出可点击的链接。
3. 给当前用户登记 `ideapet://` 链接：macOS 靠安装文件夹里现编译的 `IdeaPet.app`，Windows 写进注册表 `HKCU\Software\Classes\ideapet`。点小狗时靠它唤起菜单。
4. 如果装了 VS Code、Cursor、Windsurf、VSCodium 或 Antigravity：在它的终端里允许点 `ideapet://` 链接，并加上 Shift+Enter 在终端里换行的快捷键（已有就不动）。

改任何配置文件之前，都会先把原文件另存为同目录下的 `.bak-statusline-pet`。配置文件里带注释、脚本读不了时会跳过，并把要手动加的内容打印出来。

不需要管理员权限。

## 卸载

**macOS**：

```sh
curl -fsSL https://raw.githubusercontent.com/wechaserllc-code/claude-code-statusline-pet/main/uninstall.sh | sh
```

**Windows**：

```powershell
irm https://raw.githubusercontent.com/wechaserllc-code/claude-code-statusline-pet/main/uninstall.ps1 | iex
```

会删掉脚本文件夹、`ideapet` 链接登记和 Claude Code 设置里的状态栏配置。记下的内容保留。编辑器里加的那两项设置不影响别的功能，没有自动删除。

## 已知限制

- **点击小狗**依赖终端支持可点击链接（OSC 8）。已在 Antigravity 的内置终端里确认可用，其他终端没有逐个验证；点了没反应时，先确认装完后重开过编辑器。
- 小狗用四分块字符（`▟▛▜█` 这一类）画成，终端字体缺这些字符时会显示不正常。
- 不显示 CPU 温度。
- 目前只有中文和英文，其他语言显示英文。

## 自己改

- 状态栏的内容、颜色：`statusline.js`
- 小狗的画法、性格、台词：`dog.js`
- 点击后的菜单、输入框、录音：`pet.applescript`（macOS）、`pet.ps1`（Windows）

改的是安装文件夹里的文件，保存后几秒内生效；只有 `pet.applescript` 例外，要重新编译成 `IdeaPet.app`。

## 许可

MIT
