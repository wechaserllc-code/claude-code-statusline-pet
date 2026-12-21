# Claude Code 状态栏 + 像素小狗（Windows）

给 Windows 上的 [Claude Code](https://claude.com/claude-code) 换一条信息更全的底部状态栏，右边住着一只会眨眼、会说话的像素小狗。按住 Ctrl 点小狗，可以随手记一条创意或录一段音。

> 这是 **Windows 10 / 11 专用**的配置方案。macOS 和 Linux 不适用。
>
> A richer status line for Claude Code on **Windows**, with a pixel dog that takes quick notes. Chinese UI.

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
| 5 小时额度 | 已用百分比、距离重置的倒计时、重置时刻 |
| 本周额度 | 已用百分比、倒计时、重置日期和时刻 |
| 内存 | 本机内存占用百分比和已用 / 总量 |
| CPU | 本机 CPU 占用百分比 |
| 会话 token | 这个会话累计用掉的 token（输入、输出、缓存读写都算，不含子代理） |
| 上下文 | 当前对话占上下文窗口的比例和已用量 / 窗口大小 |

- 所有百分比统一着色：低于 60% 绿色，60%–80% 黄色，超过 80% 红色。
- 额度数据只有 Claude 订阅用户才有，并且要等会话里第一次回复之后才出现。
- 重置时间按本机时区显示。

## 小狗

- **点它**：按住 Ctrl 点小狗，鼠标上方弹出菜单「记创意」「录音」。
  - 记创意：弹出输入框，Enter 保存，Shift+Enter 换行，Esc 取消。
  - 录音：弹出录音小窗，点「停止并保存」结束。
  - 内容都存在「文档\创意本」：文字追加到 `创意.md`，录音是同一文件夹里的 `.wav`。
- **反应**：被点后会竖耳朵、眯眼、吐舌头，并说一句话。
- **自言自语**：超过 15 分钟没点它，它偶尔会自己说一句；额度或上下文快用完、凌晨还没睡时，会说对应的话。
- **性格**：第一次运行时从傲娇、话痨、佛系、毒舌、粘人里随机抽一个，毛色跟着性格走。想重新抽，删掉 `%USERPROFILE%\.claude\statusline-pet\pet.json`。
- **不打扰**：平时基本不动，大约一分钟眨一次眼。

## 安装脚本改了什么

1. 把脚本下载到 `%USERPROFILE%\.claude\statusline-pet\`。
2. 改 `%USERPROFILE%\.claude\settings.json`：设置 `statusLine`（每 3 秒刷新），并加环境变量 `FORCE_HYPERLINK=1`，让 Claude Code 在 Windows 终端里输出可点击的链接。
3. 在当前用户的注册表里登记 `ideapet://` 链接（`HKCU\Software\Classes\ideapet`），点小狗时靠它唤起菜单。
4. 如果装了 VS Code、Cursor、Windsurf、VSCodium 或 Antigravity：在它的用户设置里允许终端点 `ideapet://` 链接，并加上 Shift+Enter 在终端里换行的快捷键（已有就不动）。

改任何配置文件之前，都会先把原文件另存为同目录下的 `.bak-statusline-pet`。配置文件里带注释、脚本读不了时会跳过，并把要手动加的内容打印出来。

不需要管理员权限。

## 卸载

```powershell
irm https://raw.githubusercontent.com/wechaserllc-code/claude-code-statusline-pet/main/uninstall.ps1 | iex
```

会删掉脚本文件夹、注册表里的 `ideapet` 项和 Claude Code 设置里的状态栏配置。「文档\创意本」里记下的内容保留。编辑器里加的那两项设置不影响别的功能，没有自动删除。

## 已知限制

- **点击小狗**依赖终端支持可点击链接（OSC 8）。目前只在 Antigravity 的内置终端里做过模拟测试，其他终端没有逐个验证；点了没反应时，先确认已经重开过编辑器。
- 小狗用四分块字符（`▟▛▜█` 这一类）画成，终端字体缺这些字符时会显示不正常。
- 读不到 CPU 温度：Windows 不装硬件监控软件拿不到这个数。
- 界面和小狗的台词是中文。

## 自己改

- 状态栏的内容、颜色：`statusline.js`。
- 小狗的画法、性格、台词：`dog.js`。
- 点击后的菜单、输入框、录音：`pet.ps1`。

改的是 `%USERPROFILE%\.claude\statusline-pet\` 里的文件，保存后几秒内生效。

## 许可

MIT
