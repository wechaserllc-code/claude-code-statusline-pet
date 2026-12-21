-- 创意宠物（macOS）：由状态栏里的像素小狗唤起。ideapet://poke 弹出菜单，ideapet://note 打开输入框，ideapet://rec 开始录音。
-- 创意存到「文稿/创意本/创意.md」（英文界面是 Documents/Ideas/ideas.md），录音存在同一个文件夹。
-- 界面语言读同目录的 lang.txt：zh 或 en。install.sh 把这个文件编译成同目录下的 IdeaPet.app，改完要重新运行 install.sh。
use framework "Foundation"
use framework "AVFoundation"
use scripting additions

on open location uri
	set here to do shell script "dirname " & quoted form of POSIX path of (path to me)
	-- 只认三个已知链接，其余都当作 poke；链接里的内容不会被拿去执行
	set act to "poke"
	if uri starts with "ideapet://rec" then set act to "rec"
	if uri starts with "ideapet://note" then set act to "note"
	-- 先记下「被点了」，状态栏里的小狗靠这个文件的修改时间做反应
	if act is "poke" then do shell script "touch " & quoted form of (here & "/poke")

	set lang to "en"
	try
		set lang to do shell script "tr -d '[:space:]' < " & quoted form of (here & "/lang.txt") & " | tr A-Z a-z"
	end try
	if lang is "zh" then
		set L to {dirName:"创意本", fileName:"创意.md", ideaTitle:"🐶 记一条创意", hint:"Enter 保存　Esc 取消", recTitle:"🐶 录音", recording:"● 录音中…", stopBtn:"停止并保存", noMic:"录不了音：没找到麦克风，或者还没允许使用麦克风（系统设置 > 隐私与安全性 > 麦克风）。", appName:"创意宠物", recPrefix:"录音-", noteBtn:"✏  记创意", recBtn:"🎙  录音", cancelBtn:"取消", saveBtn:"保存"}
	else
		set L to {dirName:"Ideas", fileName:"ideas.md", ideaTitle:"🐶 Jot down an idea", hint:"Enter: save   Esc: cancel", recTitle:"🐶 Recording", recording:"● Recording…", stopBtn:"Stop and save", noMic:"Can't record: no microphone found, or microphone access is not allowed (System Settings > Privacy & Security > Microphone).", appName:"Idea Pet", recPrefix:"rec-", noteBtn:"✏  Jot an idea", recBtn:"🎙  Record", cancelBtn:"Cancel", saveBtn:"Save"}
	end if

	activate
	if act is "poke" then
		-- 20 秒不点就自己收起，免得被别的窗口盖住后一直占着
		set r to display dialog "🐶" buttons {cancelBtn of L, recBtn of L, noteBtn of L} default button 3 cancel button 1 with title appName of L giving up after 20
		if button returned of r is noteBtn of L then set act to "note"
		if button returned of r is recBtn of L then set act to "rec"
	end if
	if act is "note" then
		set r to display dialog hint of L default answer "" buttons {cancelBtn of L, saveBtn of L} default button 2 cancel button 1 with title ideaTitle of L
		addNote(notesDir(L) & "/" & fileName of L, text returned of r)
	end if
	if act is "rec" then recordAudio(L)
end open location

-- 存放创意和录音的文件夹，没有就建
on notesDir(L)
	set d to POSIX path of (path to documents folder) & dirName of L
	do shell script "mkdir -p " & quoted form of d
	return d
end notesDir

-- 往创意文件末尾加一条「- **日期 时间** 内容」；空内容不记，多行内容的续行缩进两格
on addNote(notesFile, txt)
	set txt to ((current application's NSString's stringWithString:txt)'s stringByTrimmingCharactersInSet:(current application's NSCharacterSet's whitespaceAndNewlineCharacterSet())) as text
	if txt is "" then return
	set AppleScript's text item delimiters to linefeed & "  "
	set txt to (paragraphs of txt) as text
	set AppleScript's text item delimiters to ""
	set f to open for access (notesFile as POSIX file) with write permission
	write ("- **" & (do shell script "date '+%Y-%m-%d %H:%M'") & "** " & txt & linefeed) to f starting at eof as «class utf8»
	close access f
end addNote

-- 录音：点「停止并保存」结束
on recordAudio(L)
	set d to notesDir(L)
	set wav to (recPrefix of L) & (do shell script "date '+%Y%m%d-%H%M%S'") & ".wav"
	set recorder to missing value
	-- 系统设置里已经不允许用麦克风（1 受限、2 已拒绝）就不用试了；还没问过（0）的话，开始录音时系统会弹窗询问
	if {1, 2} does not contain ((current application's AVCaptureDevice's authorizationStatusForMediaType:(current application's AVMediaTypeAudio)) as integer) then
		-- 16 位单声道 16 kHz 的 wav，和 Windows 版一样（1819304813 是线性 PCM 的格式代码 'lpcm'）
		set recorder to current application's AVAudioRecorder's alloc()'s initWithURL:(current application's NSURL's fileURLWithPath:(d & "/" & wav)) settings:{AVFormatIDKey:1819304813, AVSampleRateKey:16000, AVNumberOfChannelsKey:1, AVLinearPCMBitDepthKey:16} |error|:(missing value)
	end if
	if recorder is missing value or not (recorder's |record|() as boolean) then
		display dialog noMic of L buttons {"OK"} default button 1 with title appName of L
		return
	end if
	display dialog recording of L buttons {stopBtn of L} default button 1 with title recTitle of L
	recorder's |stop|()
	addNote(d & "/" & fileName of L, "🎙 [" & wav & "](" & wav & ")")
end recordAudio
