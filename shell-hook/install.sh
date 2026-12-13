#!/bin/bash
# ═══════════════════════════════════════════════
# Anh 7 — Đăng ký làm file manager mặc định (Linux)
# Hỗ trợ GNOME, KDE, XFCE, Cinnamon
# KHÔI PHỤC: chạy uninstall.sh
# ═══════════════════════════════════════════════
set -e

EXE_PATH="${1:-$(which anh7 2>/dev/null || echo "")}"
if [ -z "$EXE_PATH" ]; then
    # Tìm trong cùng thư mục
    SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
    for f in "$SCRIPT_DIR/../anh7" "$SCRIPT_DIR/../Anh 7" "/usr/bin/anh7" "$HOME/.local/bin/anh7"; do
        if [ -x "$f" ]; then EXE_PATH="$f"; break; fi
    done
fi
if [ -z "$EXE_PATH" ] || [ ! -f "$EXE_PATH" ]; then
    echo "Lỗi: Không tìm thấy anh7. Truyền đường dẫn: $0 /path/to/anh7"
    exit 1
fi
EXE_PATH="$(realpath "$EXE_PATH")"
echo "Đăng ký: $EXE_PATH"

# ── Backup ──
BACKUP="$HOME/.config/anh7-backup-mimeapps.list"
if [ -f "$HOME/.config/mimeapps.list" ]; then
    cp "$HOME/.config/mimeapps.list" "$BACKUP"
    echo "Backup: $BACKUP"
fi

CURRENT_FM=$(xdg-mime query default inode/directory 2>/dev/null || echo "unknown")
echo "$CURRENT_FM" > "$HOME/.config/anh7-previous-fm.txt"
echo "File manager trước: $CURRENT_FM"

# ── Tạo .desktop file ──
DESKTOP_DIR="$HOME/.local/share/applications"
mkdir -p "$DESKTOP_DIR"

cat > "$DESKTOP_DIR/anh7.desktop" << DESKTOP
[Desktop Entry]
Name=Anh 7
Comment=Trình khám phá tệp Windows 12
Exec=$EXE_PATH %U
Icon=anh7
Type=Application
Categories=System;FileManager;
MimeType=inode/directory;
Terminal=false
StartupWMClass=Anh 7
StartupNotify=true
DESKTOP

chmod +x "$DESKTOP_DIR/anh7.desktop"

# ── Đăng ký làm mặc định ──
xdg-mime default anh7.desktop inode/directory
update-desktop-database "$DESKTOP_DIR" 2>/dev/null || true

echo ""
echo "✓ Đã đăng ký Anh 7 làm trình quản lý tệp mặc định!"
echo "  Khôi phục: bash $(dirname "$0")/uninstall.sh"
