#!/bin/bash
# ═══════════════════════════════════════════════
# Anh 7 — Khôi phục file manager mặc định (Linux)
# ═══════════════════════════════════════════════
set -e

echo "Đang khôi phục file manager mặc định..."

# Khôi phục từ backup
PREV_FM=""
if [ -f "$HOME/.config/anh7-previous-fm.txt" ]; then
    PREV_FM=$(cat "$HOME/.config/anh7-previous-fm.txt")
fi

if [ -n "$PREV_FM" ] && [ "$PREV_FM" != "unknown" ] && [ "$PREV_FM" != "anh7.desktop" ]; then
    xdg-mime default "$PREV_FM" inode/directory
    echo "✓ Đã khôi phục: $PREV_FM"
else
    # Tìm file manager phổ biến
    for fm in nautilus.desktop nemo.desktop org.kde.dolphin.desktop thunar.desktop pcmanfm.desktop; do
        if [ -f "/usr/share/applications/$fm" ] || [ -f "$HOME/.local/share/applications/$fm" ]; then
            xdg-mime default "$fm" inode/directory
            echo "✓ Đã khôi phục: $fm"
            break
        fi
    done
fi

# Khôi phục mimeapps.list nếu có backup
if [ -f "$HOME/.config/anh7-backup-mimeapps.list" ]; then
    read -p "Tìm thấy backup mimeapps.list. Khôi phục? (y/n) " confirm
    if [ "$confirm" = "y" ]; then
        cp "$HOME/.config/anh7-backup-mimeapps.list" "$HOME/.config/mimeapps.list"
        echo "✓ Đã khôi phục mimeapps.list từ backup"
    fi
fi

# Dọn dẹp
rm -f "$HOME/.config/anh7-previous-fm.txt"
rm -f "$HOME/.config/anh7-backup-mimeapps.list"
update-desktop-database "$HOME/.local/share/applications" 2>/dev/null || true

echo ""
echo "✓ Đã khôi phục file manager mặc định!"
