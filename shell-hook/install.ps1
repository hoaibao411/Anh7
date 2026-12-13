# ═══════════════════════════════════════════════
# Anh 7 — Đăng ký làm trình quản lý tệp mặc định (Windows)
# Chạy với quyền admin nếu cần thay đổi HKLM
# CÓ NÚT KHÔI PHỤC: chạy uninstall.ps1
# ═══════════════════════════════════════════════
param(
    [string]$ExePath = ""
)

$ErrorActionPreference = "Stop"

# Tìm exe
if (-not $ExePath) {
    $ExePath = Join-Path $PSScriptRoot "..\Anh 7.exe"
    if (-not (Test-Path $ExePath)) {
        $ExePath = (Get-Process -Name "Anh 7" -ErrorAction SilentlyContinue | Select-Object -First 1).Path
    }
}
if (-not $ExePath -or -not (Test-Path $ExePath)) {
    Write-Error "Khong tim thay Anh 7.exe. Truyen duong dan qua -ExePath"
    exit 1
}
$ExePath = (Resolve-Path $ExePath).Path
Write-Host "Dang ky: $ExePath" -ForegroundColor Cyan

# ── Backup registry hiện tại ──
$backupFile = Join-Path $PSScriptRoot "registry-backup.reg"
Write-Host "Backup registry -> $backupFile"
$backupKeys = @(
    "HKCU\Software\Classes\Directory\shell",
    "HKCU\Software\Classes\Folder\shell",
    "HKCU\Software\Classes\Drive\shell"
)
"Windows Registry Editor Version 5.00`r`n" | Out-File $backupFile -Encoding ASCII
foreach ($key in $backupKeys) {
    $result = reg export $key "$env:TEMP\anh7_backup_temp.reg" /y 2>&1
    if (Test-Path "$env:TEMP\anh7_backup_temp.reg") {
        Get-Content "$env:TEMP\anh7_backup_temp.reg" | Where-Object { $_ -notmatch "^Windows Registry" } | Add-Content $backupFile
        Remove-Item "$env:TEMP\anh7_backup_temp.reg" -Force
    }
}

# ── Đăng ký ──
$entries = @(
    @{ Key = "HKCU\Software\Classes\Directory\shell\anh7";          Value = "Mo bang Anh 7" },
    @{ Key = "HKCU\Software\Classes\Directory\shell\anh7\command";  Value = "`"$ExePath`" `"%1`"" },
    @{ Key = "HKCU\Software\Classes\Folder\shell\anh7";             Value = "Mo bang Anh 7" },
    @{ Key = "HKCU\Software\Classes\Folder\shell\anh7\command";     Value = "`"$ExePath`" `"%1`"" },
    @{ Key = "HKCU\Software\Classes\Drive\shell\anh7";              Value = "Mo bang Anh 7" },
    @{ Key = "HKCU\Software\Classes\Drive\shell\anh7\command";      Value = "`"$ExePath`" `"%1`"" }
)

foreach ($e in $entries) {
    reg add $e.Key /ve /d $e.Value /f | Out-Null
}

# Đặt làm mặc định
reg add "HKCU\Software\Classes\Directory\shell" /ve /d "anh7" /f | Out-Null
reg add "HKCU\Software\Classes\Folder\shell" /ve /d "anh7" /f | Out-Null
reg add "HKCU\Software\Classes\Drive\shell" /ve /d "anh7" /f | Out-Null

# Icon
foreach ($base in @("Directory", "Folder", "Drive")) {
    reg add "HKCU\Software\Classes\$base\shell\anh7" /v "Icon" /d "$ExePath" /f | Out-Null
}

# Protocol handler anh7://
reg add "HKCU\Software\Classes\anh7" /ve /d "URL:Anh7 Protocol" /f | Out-Null
reg add "HKCU\Software\Classes\anh7" /v "URL Protocol" /d "" /f | Out-Null
reg add "HKCU\Software\Classes\anh7\shell\open\command" /ve /d "`"$ExePath`" `"%1`"" /f | Out-Null

Write-Host ""
Write-Host "Da dang ky Anh 7 lam trinh quan ly tep mac dinh!" -ForegroundColor Green
Write-Host "Khoi phuc: chay uninstall.ps1" -ForegroundColor Yellow
Write-Host "Backup: $backupFile" -ForegroundColor DarkGray
