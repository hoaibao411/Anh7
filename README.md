# Anh 7 — File Explorer Windows 12

Trình quản lý tệp thay thế Windows Explorer, phong cách neon futuristic, chạy trên **Windows** và **Linux**.

## Tải về

> **[⬇ Tải bản mới nhất](../../releases)** — nhấp đôi file cài đặt là xong.

| Windows | Linux |
|---|---|
| `Anh7-Setup.exe` | `Anh7.AppImage` hoặc `anh7.deb` |

---

## Tính năng

- **Kéo thả kiểu Linux** — ghost preview, hiệu ứng thả settle, kéo nhiều file với badge số lượng
- **Cửa sổ rung Compiz** — wobbly window khi kéo, lò xo mềm mại, bật/tắt được
- **Giao diện neon space** — acrylic blur, gradient tím xanh, icon phát sáng
- **Thay thế Explorer** — đăng ký làm trình quản lý tệp mặc định, có nút khôi phục
- **Tab** — mở nhiều thư mục cùng lúc
- **Tìm kiếm** — tìm nhanh theo tên file
- **Theme tách rời** — đổi `theme.css` = đổi toàn bộ giao diện

## Cấu trúc

```
Anh7/
├── frontend/           # UI Explorer (HTML/CSS/JS)
│   ├── css/            # theme.css, explorer.css, drag.css, wobbly.css
│   ├── js/             # app.js, bridge.js, drag.js, wobbly.js, ...
│   └── index.html
├── src-tauri/          # Backend Rust (Tauri v2)
│   └── src/
│       ├── main.rs     # Khởi tạo app
│       ├── fs_ops.rs   # Thao tác filesystem
│       ├── system.rs   # Thông tin hệ thống
│       └── explorer_hook.rs  # Đăng ký thay Explorer
├── shell-hook/         # Script cài/gỡ file manager mặc định
│   ├── install.ps1     # Windows
│   ├── uninstall.ps1   # Windows (khôi phục)
│   ├── install.sh      # Linux
│   └── uninstall.sh    # Linux (khôi phục)
└── packaging/          # Cấu hình build installer
```

---

<details>
<summary><b>Dành cho developer — Build từ mã nguồn</b></summary>

### Yêu cầu

- [Rust](https://rustup.rs/) (stable)
- [Tauri CLI v2](https://tauri.app/)
- **Linux thêm**: `sudo apt install libwebkit2gtk-4.1-dev libgtk-3-dev libappindicator3-dev`

### Build

```bash
git clone https://github.com/hoaibao411/Anh7.git
cd Anh7

# Cài Tauri CLI
cargo install tauri-cli --version "^2"

# Chạy dev
cd src-tauri && cargo tauri dev

# Build release
cargo tauri build
```

Output: `src-tauri/target/release/bundle/`

### Test

```bash
# Windows
cargo tauri build --target x86_64-pc-windows-msvc
# → bundle/nsis/Anh7-Setup.exe

# Linux
cargo tauri build
# → bundle/deb/anh7_*.deb
# → bundle/appimage/anh7_*.AppImage
```

### Đăng ký làm file manager mặc định

```bash
# Windows (PowerShell, cần admin cho một số key)
powershell -ExecutionPolicy Bypass -File shell-hook/install.ps1

# Linux
bash shell-hook/install.sh
```

### Khôi phục Explorer mặc định

```bash
# Windows
powershell -ExecutionPolicy Bypass -File shell-hook/uninstall.ps1

# Linux
bash shell-hook/uninstall.sh
```

</details>

## Giấy phép

EPL-2.0
