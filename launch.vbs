' Launch pet.ps1 without a console window. Argument: the ideapet:// link.
' Only three known links are passed on, so a crafted link cannot inject anything.
a = ""
If WScript.Arguments.Count > 0 Then a = LCase(WScript.Arguments(0))
u = "ideapet://poke"
If InStr(a, "ideapet://rec") = 1 Then u = "ideapet://rec"
If InStr(a, "ideapet://note") = 1 Then u = "ideapet://note"
dir = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
CreateObject("WScript.Shell").Run "powershell -NoProfile -STA -ExecutionPolicy Bypass -File """ & dir & "\pet.ps1"" " & u, 0, False
