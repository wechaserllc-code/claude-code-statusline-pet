# Claude Code Status Line + Pixel Dog (Windows)

**English** | [中文](#中文)

A richer bottom status line for [Claude Code](https://claude.com/claude-code) on Windows, with a pixel dog living on the right. The dog blinks, talks now and then, and takes quick notes: hold Ctrl and click it to jot down an idea or record a voice memo.

> **Windows 10 / 11 only.** Not for macOS or Linux.
> The interface follows your system's preferred language: Chinese or English.

```
5h 30% 1h 40m left (resets 11:00)  |  Week 44% 3d 9h left (resets 12/24 19:00)      ▟▛▜█▛▜▙
Mem 30% (9.5/31.4G)  |  CPU 12%  |  Tokens 884k  |  Context 17% (169k/1M)           ▀▙█▀█▟▀
```

## Install with one command

Run this in PowerShell:

```powershell
irm https://raw.githubusercontent.com/wechaserllc-code/claude-code-statusline-pet/main/install.ps1 | iex
```

Then **restart your editor or terminal** and start Claude Code again.

Requirements: Claude Code and [Node.js](https://nodejs.org) (`winget install OpenJS.NodeJS.LTS` if you don't have it).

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

- **Click it**: hold Ctrl and click the dog. A small menu opens above the mouse with "Jot an idea" and "Record".
  - Jot an idea: an input box opens. Enter saves, Shift+Enter adds a line, Esc cancels.
  - Record: a small recorder opens. Click "Stop and save" to finish.
  - Everything is kept in `Documents\Ideas`: text is appended to `ideas.md`, recordings are `.wav` files in the same folder. (With the Chinese interface the folder is `文档\创意本` and the file is `创意.md`.)
- **Reactions**: when clicked, it perks its ears, squints, sticks out its tongue and says a line.
- **Talking to itself**: if you haven't clicked it for 15 minutes, it sometimes says a line by itself. It comments when your quota or context is nearly used up, or when it's past midnight.
- **Personality**: on first run it draws one of five at random (tsundere, chatty, zen, snarky, clingy), and its fur color goes with the personality. To draw again, delete `%USERPROFILE%\.claude\statusline-pet\pet.json`.
- **Not distracting**: it mostly sits still and blinks about once a minute.

## Language

The installer reads the first entry of your Windows preferred-languages list (Settings > Time & language > Language & region). If it is Chinese, the interface is Chinese; anything else gets English. This is the preferred language, not the Windows display language, so an English Windows with Chinese listed first gets Chinese.

To switch by hand, put `zh` or `en` in `%USERPROFILE%\.claude\statusline-pet\lang.txt`. Reinstalling keeps your choice.

## What the installer changes

1. Downloads the scripts to `%USERPROFILE%\.claude\statusline-pet\`.
2. Edits `%USERPROFILE%\.claude\settings.json`: sets `statusLine` (refreshed every 3 seconds) and adds the environment variable `FORCE_HYPERLINK=1`, so Claude Code prints clickable links in Windows terminals.
3. Registers the `ideapet://` link for the current user (`HKCU\Software\Classes\ideapet`). Clicking the dog uses it to open the menu.
4. If VS Code, Cursor, Windsurf, VSCodium or Antigravity is installed: allows `ideapet://` links in its terminal, and adds Shift+Enter as "new line" in the terminal (left alone if you already have it).

Before editing any settings file, the installer saves the original next to it as `.bak-statusline-pet`. If a settings file has comments and can't be parsed, it is skipped and the lines to add by hand are printed.

No administrator rights needed.

## Uninstall

```powershell
irm https://raw.githubusercontent.com/wechaserllc-code/claude-code-statusline-pet/main/uninstall.ps1 | iex
```

This removes the script folder, the `ideapet` registry entry and the status line settings in Claude Code. Your notes are kept. The two editor settings are harmless and are not removed.

## Known limits

- **Clicking the dog** needs a terminal that supports clickable links (OSC 8). It has been confirmed in Antigravity's built-in terminal; other terminals have not been checked one by one. If nothing happens, make sure you restarted the editor after installing.
- The dog is drawn with quadrant block characters (`▟▛▜█`). A terminal font without them will show it wrong.
- No CPU temperature: Windows doesn't expose it without hardware-monitoring software.
- Only Chinese and English are included. Other languages get English.

## Customize

- Status line content and colors: `statusline.js`
- The dog's looks, personalities and lines: `dog.js`
- Menu, input box and recorder: `pet.ps1`

Edit the files in `%USERPROFILE%\.claude\statusline-pet\`. Changes show up within a few seconds.

## License

MIT

---

# 中文

[English](#claude-code-status-line--pixel-dog-windows) | **中文**

给 Windows 上的 [Claude Code](https://claude.com/claude-code) 换一条信息更全的底部状态栏，右边住着一只像素小狗。它会眨眼、偶尔说话，还能帮你随手记东西：按住 Ctrl 点它，可以记一条创意或录一段音。

> **Windows 10 / 11 专用**，macOS 和 Linux 不适用。
> 界面跟随系统的首选语言：中文或英文。

```
5小时 30% 剩 1小时40分 (11:00 重置)  |  本周 44% 剩 3天9小时 (12/24 19:00 重置)      ▟▛▜█▛▜▙
内存 30% (9.5/31.4G)  |  CPU 12%  |  会话token 884k  |  上下文 17% (169k/1M)        ▀▙█▀█▟▀
```

## 一条命令安装

在 PowerShell 里运行：

```powershell
irm https://raw.githubusercontent.com/wechaserllc-code/claude-code-statusline-pet/main/install.ps1 | iex
```

装完后**重开编辑器或终端**，再启动 Claude Code。

需要先装好：Claude Code、[Node.js](https://nodejs.org)（没有的话运行 `winget install OpenJS.NodeJS.LTS`）。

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

- **点它**：按住 Ctrl 点小狗，鼠标上方弹出菜单「记创意」「录音」。
  - 记创意：弹出输入框，Enter 保存，Shift+Enter 换行，Esc 取消。
  - 录音：弹出录音小窗，点「停止并保存」结束。
  - 内容都存在「文档\创意本」：文字追加到 `创意.md`，录音是同一文件夹里的 `.wav`。（英文界面下是 `Documents\Ideas` 和 `ideas.md`。）
- **反应**：被点后会竖耳朵、眯眼、吐舌头，并说一句话。
- **自言自语**：超过 15 分钟没点它，它偶尔会自己说一句；额度或上下文快用完、凌晨还没睡时，会说对应的话。
- **性格**：第一次运行时从傲娇、话痨、佛系、毒舌、粘人里随机抽一个，毛色跟着性格走。想重新抽，删掉 `%USERPROFILE%\.claude\statusline-pet\pet.json`。
- **不打扰**：平时基本不动，大约一分钟眨一次眼。

## 语言

安装时读取 Windows「首选语言」列表的第一项（设置 > 时间和语言 > 语言和区域）。是中文就用中文界面，其他语言一律用英文。看的是首选语言，不是 Windows 的显示语言，所以英文版 Windows 只要把中文排在首选语言第一位，装出来就是中文。

想手动切换，把 `%USERPROFILE%\.claude\statusline-pet\lang.txt` 的内容改成 `zh` 或 `en`。重装不会覆盖你的选择。

## 安装脚本改了什么

1. 把脚本下载到 `%USERPROFILE%\.claude\statusline-pet\`。
2. 改 `%USERPROFILE%\.claude\settings.json`：设置 `statusLine`（每 3 秒刷新），并加环境变量 `FORCE_HYPERLINK=1`，让 Claude Code 在 Windows 终端里输出可点击的链接。
3. 在当前用户的注册表里登记 `ideapet://` 链接（`HKCU\Software\Classes\ideapet`），点小狗时靠它唤起菜单。
4. 如果装了 VS Code、Cursor、Windsurf、VSCodium 或 Antigravity：在它的终端里允许点 `ideapet://` 链接，并加上 Shift+Enter 在终端里换行的快捷键（已有就不动）。

改任何配置文件之前，都会先把原文件另存为同目录下的 `.bak-statusline-pet`。配置文件里带注释、脚本读不了时会跳过，并把要手动加的内容打印出来。

不需要管理员权限。

## 卸载

```powershell
irm https://raw.githubusercontent.com/wechaserllc-code/claude-code-statusline-pet/main/uninstall.ps1 | iex
```

会删掉脚本文件夹、注册表里的 `ideapet` 项和 Claude Code 设置里的状态栏配置。记下的内容保留。编辑器里加的那两项设置不影响别的功能，没有自动删除。

## 已知限制

- **点击小狗**依赖终端支持可点击链接（OSC 8）。已在 Antigravity 的内置终端里确认可用，其他终端没有逐个验证；点了没反应时，先确认装完后重开过编辑器。
- 小狗用四分块字符（`▟▛▜█` 这一类）画成，终端字体缺这些字符时会显示不正常。
- 读不到 CPU 温度：Windows 不装硬件监控软件拿不到这个数。
- 目前只有中文和英文，其他语言显示英文。

## 自己改

- 状态栏的内容、颜色：`statusline.js`
- 小狗的画法、性格、台词：`dog.js`
- 点击后的菜单、输入框、录音：`pet.ps1`

改的是 `%USERPROFILE%\.claude\statusline-pet\` 里的文件，保存后几秒内生效。

## 许可

MIT
