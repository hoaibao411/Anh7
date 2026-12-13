# ═══════════════════════════════════════════════
# Anh 7 — Khôi phục Windows Explorer mặc định
# An toàn: chỉ xoá key của Anh 7, không đụng key khác
# ═══════════════════════════════════════════════
$ErrorActionPreference = "SilentlyContinue"

Write-Host "Dang khoi phuc Explorer mac dinh..." -ForegroundColor Cyan

# Xoá key Anh 7
$keysToDelete = @(
    "HKCU\Software\Classes\Directory\shell\anh7",
    "HKCU\Software\Classes\Folder\shell\anh7",
    "HKCU\Software\Classes\Drive\shell\anh7",
    "HKCU\Software\Classes\anh7"
)
foreach ($key in $keysToDelete) {
    reg delete $key /f 2>$null
}

# Xoá default value (trả về cho Windows Explorer)
$defaultKeys = @(
    "HKCU\Software\Classes\Directory\shell",
    "HKCU\Software\Classes\Folder\shell",
    "HKCU\Software\Classes\Drive\shell"
)
foreach ($key in $defaultKeys) {
    reg delete $key /ve /f 2>$null
}

# Nếu có backup, hỏi khôi phục
$backupFile = Join-Path $PSScriptRoot "registry-backup.reg"
if (Test-Path $backupFile) {
    Write-Host ""
    $confirm = Read-Host "Tim thay backup registry ($backupFile). Khoi phuc? (y/n)"
    if ($confirm -eq "y") {
        reg import $backupFile
        Write-Host "Da khoi phuc tu backup" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "Da khoi phuc Windows Explorer mac dinh!" -ForegroundColor Green
Write-Host "Khoi dong lai Explorer de thay doi co hieu luc." -ForegroundColor Yellow
