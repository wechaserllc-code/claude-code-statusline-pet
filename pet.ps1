# 创意宠物：由状态栏里的像素小狗唤起。ideapet://poke 弹出菜单，ideapet://note 打开输入框，ideapet://rec 开始录音。
# 创意存到「文档\创意本\创意.md」（英文界面是 Documents\Ideas\ideas.md），录音存在同一个文件夹。
# 界面语言读同目录的 lang.txt：zh 或 en。
param([string]$Uri = 'ideapet://note')
# 先记下「被点了」，状态栏里的小狗靠这个文件的修改时间做反应
if ($Uri -like 'ideapet://poke*') { [IO.File]::WriteAllText("$PSScriptRoot\poke", '') }
Add-Type -AssemblyName PresentationFramework, PresentationCore, WindowsBase
Add-Type -Namespace Win -Name Mci -MemberDefinition '[DllImport("winmm.dll", CharSet=CharSet.Unicode)] public static extern int mciSendString(string cmd, System.Text.StringBuilder ret, int len, IntPtr hwnd);'

$lang = 'en'
try { $lang = "$(Get-Content "$PSScriptRoot\lang.txt" -TotalCount 1 -ErrorAction Stop)".Trim().ToLower() } catch {}
$L = if ($lang -eq 'zh') {
  @{ folder = '创意本'; file = '创意.md'; ideaTitle = '🐶 记一条创意'; hint = 'Enter 保存　Shift+Enter 换行　Esc 取消'
    recTitle = '🐶 录音'; recording = '● 录音中…'; stop = '停止并保存'; noMic = '没找到麦克风，插上麦克风后再试。'
    app = '创意宠物'; recPrefix = '录音-'; note = '✏  记创意'; rec = '🎙  录音' }
} else {
  @{ folder = 'Ideas'; file = 'ideas.md'; ideaTitle = '🐶 Jot down an idea'; hint = 'Enter: save   Shift+Enter: new line   Esc: cancel'
    recTitle = '🐶 Recording'; recording = '● Recording…'; stop = 'Stop and save'; noMic = 'No microphone found. Plug one in and try again.'
    app = 'Idea Pet'; recPrefix = 'rec-'; note = '✏  Jot an idea'; rec = '🎙  Record' }
}
$dir = Join-Path ([Environment]::GetFolderPath('MyDocuments')) $L.folder
New-Item -ItemType Directory -Force $dir | Out-Null
$notes = Join-Path $dir $L.file
$utf8 = New-Object Text.UTF8Encoding($false)
$area = [Windows.SystemParameters]::WorkArea

function Add-Note($text) {
  $stamp = Get-Date -Format 'yyyy-MM-dd HH:mm'
  [IO.File]::AppendAllText($notes, "- **$stamp** $text`r`n", $utf8)
}

function Show-Window([xml]$x) {
  $w = [Windows.Markup.XamlReader]::Load((New-Object Xml.XmlNodeReader $x))
  $w.Left = $area.Right - $w.Width - 16
  $w.Top = $area.Bottom - $w.Height - 16
  $w
}

function Show-IdeaInput {
  $dlg = Show-Window @'
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        Width="380" Height="190" Topmost="True"
        WindowStyle="ToolWindow" ResizeMode="NoResize" Background="#FFF8EC">
  <DockPanel Margin="10">
    <TextBlock Name="hint" DockPanel.Dock="Bottom" Margin="0,6,0,0" Foreground="#888" FontSize="12"/>
    <TextBox Name="box" AcceptsReturn="True" TextWrapping="Wrap" FontSize="15" Padding="6"
             VerticalScrollBarVisibility="Auto" BorderBrush="#FF9F43"/>
  </DockPanel>
</Window>
'@
  $dlg.Title = $L.ideaTitle
  $dlg.FindName('hint').Text = $L.hint
  $box = $dlg.FindName('box')
  $box.Add_PreviewKeyDown({
      param($s, $e)
      if ($e.Key -eq 'Escape') { $dlg.Close() }
      elseif ($e.Key -eq 'Return' -and -not ([Windows.Input.Keyboard]::Modifiers -band [Windows.Input.ModifierKeys]::Shift)) {
        $e.Handled = $true
        $text = $box.Text.Trim()
        if ($text) { Add-Note ($text -replace "\r?\n", "`r`n  ") }
        $dlg.Close()
      }
    })
  $dlg.Add_ContentRendered({ $dlg.Activate(); $box.Focus() })
  $dlg.ShowDialog() | Out-Null
}

function Send-Mci($cmd) { [Win.Mci]::mciSendString($cmd, $null, 0, [IntPtr]::Zero) }

function Show-Recorder {
  $ok = (Send-Mci 'open new type waveaudio alias ideapet') -eq 0
  if ($ok) {
    Send-Mci 'set ideapet bitspersample 16 channels 1 samplespersec 16000 bytespersec 32000 alignment 2' | Out-Null
    $ok = (Send-Mci 'record ideapet') -eq 0
  }
  if (-not $ok) {
    Send-Mci 'close ideapet' | Out-Null
    [Windows.MessageBox]::Show($L.noMic, $L.app) | Out-Null
    return
  }
  $dlg = Show-Window @'
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        Width="260" Height="130" Topmost="True"
        WindowStyle="ToolWindow" ResizeMode="NoResize" Background="#FFF8EC">
  <StackPanel Margin="12">
    <TextBlock Name="state" Foreground="#FF3B30" FontSize="16" Margin="0,0,0,10"/>
    <Button Name="stop" FontSize="14" Padding="8,4" IsDefault="True"/>
  </StackPanel>
</Window>
'@
  $dlg.Title = $L.recTitle
  $dlg.FindName('state').Text = $L.recording
  $dlg.FindName('stop').Content = $L.stop
  $dlg.FindName('stop').Add_Click({ $dlg.Close() })
  $dlg.ShowDialog() | Out-Null # 关窗口就是停止并保存
  $name = $L.recPrefix + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.wav'
  $tmp = Join-Path $env:TEMP 'ideapet-rec.wav'
  Send-Mci 'stop ideapet' | Out-Null
  Send-Mci "save ideapet `"$tmp`"" | Out-Null
  Send-Mci 'close ideapet' | Out-Null
  if (Test-Path $tmp) {
    Move-Item $tmp (Join-Path $dir $name) -Force
    Add-Note "🎙 [$name]($name)"
  }
}

# 点小狗时在鼠标上方弹出小菜单；点别处或按 Esc 关闭
function Show-Menu {
  Add-Type -AssemblyName System.Windows.Forms
  $p = [Windows.Forms.Cursor]::Position
  $scale = [Windows.Forms.Screen]::PrimaryScreen.Bounds.Width / [Windows.SystemParameters]::PrimaryScreenWidth
  [xml]$x = @'
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        Title="🐶" WindowStyle="None" AllowsTransparency="True" Background="Transparent" Topmost="True"
        ShowInTaskbar="False" SizeToContent="WidthAndHeight" ResizeMode="NoResize" Left="-2000" Top="-2000">
  <Border Background="#2B2140" BorderBrush="#FF69B4" BorderThickness="2" CornerRadius="6" Padding="6">
    <StackPanel>
      <Button Name="note" FontSize="15" Padding="14,6" Margin="2"/>
      <Button Name="rec" FontSize="15" Padding="14,6" Margin="2"/>
    </StackPanel>
  </Border>
</Window>
'@
  $w = [Windows.Markup.XamlReader]::Load((New-Object Xml.XmlNodeReader $x))
  $w.FindName('note').Content = $L.note
  $w.FindName('rec').Content = $L.rec
  $script:choice = $null
  $w.FindName('note').Add_Click({ $script:choice = 'note'; $w.Close() })
  $w.FindName('rec').Add_Click({ $script:choice = 'rec'; $w.Close() })
  $w.Add_ContentRendered({
      $w.Left = $p.X / $scale - $w.ActualWidth / 2
      $w.Top = $p.Y / $scale - $w.ActualHeight - 14
      $w.Activate()
    })
  $w.Add_Deactivated({ try { $w.Close() } catch {} })
  $w.Add_PreviewKeyDown({ param($s, $e) if ($e.Key -eq 'Escape') { $w.Close() } })
  $w.ShowDialog() | Out-Null
  $script:choice
}

$act = if ($Uri -like 'ideapet://poke*') { Show-Menu } elseif ($Uri -like 'ideapet://rec*') { 'rec' } else { 'note' }
if ($act -eq 'rec') { Show-Recorder } elseif ($act -eq 'note') { Show-IdeaInput }
