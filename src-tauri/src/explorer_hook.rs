use serde::Serialize;

/// Mục 4: Đăng ký / gỡ Anh 7 làm trình quản lý tệp mặc định
/// Windows: chỉnh registry HKCU\Software\Classes\Directory\shell
/// Linux: xdg-mime default + mimeapps.list

#[derive(Serialize)]
pub struct HookStatus {
    registered: bool,
    method: String,
}

#[tauri::command]
pub fn is_registered() -> HookStatus {
    #[cfg(target_os = "windows")]
    { is_registered_windows() }
    #[cfg(target_os = "linux")]
    { is_registered_linux() }
    #[cfg(not(any(target_os = "windows", target_os = "linux")))]
    { HookStatus { registered: false, method: "unsupported".into() } }
}

#[tauri::command]
pub fn register_as_default() -> Result<String, String> {
    #[cfg(target_os = "windows")]
    { register_windows() }
    #[cfg(target_os = "linux")]
    { register_linux() }
    #[cfg(not(any(target_os = "windows", target_os = "linux")))]
    { Err("Hệ điều hành không hỗ trợ".into()) }
}

#[tauri::command]
pub fn unregister_default() -> Result<String, String> {
    #[cfg(target_os = "windows")]
    { unregister_windows() }
    #[cfg(target_os = "linux")]
    { unregister_linux() }
    #[cfg(not(any(target_os = "windows", target_os = "linux")))]
    { Err("Hệ điều hành không hỗ trợ".into()) }
}

// ═══════════════════════════════════════════════
// WINDOWS
// ═══════════════════════════════════════════════

#[cfg(target_os = "windows")]
fn get_exe_path() -> String {
    std::env::current_exe()
        .unwrap_or_default()
        .to_string_lossy()
        .to_string()
}

#[cfg(target_os = "windows")]
fn is_registered_windows() -> HookStatus {
    use std::process::Command;
    let out = Command::new("reg")
        .args(["query", r"HKCU\Software\Classes\Directory\shell\anh7"])
        .output();
    let registered = out.map(|o| o.status.success()).unwrap_or(false);
    HookStatus { registered, method: "registry".into() }
}

#[cfg(target_os = "windows")]
fn register_windows() -> Result<String, String> {
    use std::process::Command;
    let exe = get_exe_path();

    // 1. Directory\shell — mở thư mục
    let cmds = vec![
        // Đặt Anh 7 làm mặc định khi mở thư mục
        format!(r#"reg add "HKCU\Software\Classes\Directory\shell\anh7" /ve /d "Mở bằng Anh 7" /f"#),
        format!(r#"reg add "HKCU\Software\Classes\Directory\shell\anh7" /v "Icon" /d "{exe}" /f"#),
        format!(r#"reg add "HKCU\Software\Classes\Directory\shell\anh7\command" /ve /d "\"{exe}\" \"%1\"" /f"#),
        // Đặt làm mặc định
        format!(r#"reg add "HKCU\Software\Classes\Directory\shell" /ve /d "anh7" /f"#),
        // Folder\shell
        format!(r#"reg add "HKCU\Software\Classes\Folder\shell\anh7" /ve /d "Mở bằng Anh 7" /f"#),
        format!(r#"reg add "HKCU\Software\Classes\Folder\shell\anh7" /v "Icon" /d "{exe}" /f"#),
        format!(r#"reg add "HKCU\Software\Classes\Folder\shell\anh7\command" /ve /d "\"{exe}\" \"%1\"" /f"#),
        format!(r#"reg add "HKCU\Software\Classes\Folder\shell" /ve /d "anh7" /f"#),
        // Drive\shell
        format!(r#"reg add "HKCU\Software\Classes\Drive\shell\anh7" /ve /d "Mở bằng Anh 7" /f"#),
        format!(r#"reg add "HKCU\Software\Classes\Drive\shell\anh7\command" /ve /d "\"{exe}\" \"%1\"" /f"#),
        format!(r#"reg add "HKCU\Software\Classes\Drive\shell" /ve /d "anh7" /f"#),
        // Protocol handler anh7://
        format!(r#"reg add "HKCU\Software\Classes\anh7" /ve /d "URL:Anh7 Protocol" /f"#),
        format!(r#"reg add "HKCU\Software\Classes\anh7" /v "URL Protocol" /d "" /f"#),
        format!(r#"reg add "HKCU\Software\Classes\anh7\shell\open\command" /ve /d "\"{exe}\" \"%1\"" /f"#),
    ];

    for cmd in &cmds {
        let out = Command::new("cmd")
            .args(["/C", cmd])
            .output()
            .map_err(|e| format!("Lỗi chạy lệnh: {e}"))?;
        if !out.status.success() {
            let err = String::from_utf8_lossy(&out.stderr);
            return Err(format!("Lỗi registry: {err}"));
        }
    }

    Ok("Đã đăng ký Anh 7 làm trình quản lý tệp mặc định".into())
}

#[cfg(target_os = "windows")]
fn unregister_windows() -> Result<String, String> {
    use std::process::Command;
    let keys = [
        r"HKCU\Software\Classes\Directory\shell\anh7",
        r"HKCU\Software\Classes\Folder\shell\anh7",
        r"HKCU\Software\Classes\Drive\shell\anh7",
        r"HKCU\Software\Classes\anh7",
    ];
    for key in &keys {
        let _ = Command::new("reg")
            .args(["delete", key, "/f"])
            .output();
    }
    // Khôi phục mặc định
    let _ = Command::new("reg")
        .args(["delete", r"HKCU\Software\Classes\Directory\shell", "/ve", "/f"])
        .output();
    let _ = Command::new("reg")
        .args(["delete", r"HKCU\Software\Classes\Folder\shell", "/ve", "/f"])
        .output();
    let _ = Command::new("reg")
        .args(["delete", r"HKCU\Software\Classes\Drive\shell", "/ve", "/f"])
        .output();

    Ok("Đã khôi phục Explorer mặc định".into())
}

// ═══════════════════════════════════════════════
// LINUX
// ═══════════════════════════════════════════════

#[cfg(target_os = "linux")]
fn is_registered_linux() -> HookStatus {
    use std::process::Command;
    let out = Command::new("xdg-mime")
        .args(["query", "default", "inode/directory"])
        .output();
    let registered = out.map(|o| {
        String::from_utf8_lossy(&o.stdout).contains("anh7")
    }).unwrap_or(false);
    HookStatus { registered, method: "xdg-mime".into() }
}

#[cfg(target_os = "linux")]
fn register_linux() -> Result<String, String> {
    use std::process::Command;

    // 1. Chép desktop file vào applications
    let desktop_src = std::env::current_exe()
        .unwrap_or_default()
        .parent()
        .unwrap_or(std::path::Path::new(""))
        .join("../share/applications/anh7.desktop");

    let local_apps = dirs::data_dir()
        .unwrap_or_default()
        .join("applications");
    let _ = std::fs::create_dir_all(&local_apps);

    let desktop_content = format!(
        "[Desktop Entry]\nName=Anh 7\nExec={} %U\nIcon=anh7\nType=Application\nCategories=System;FileManager;\nMimeType=inode/directory;\nTerminal=false\nStartupWMClass=Anh 7\n",
        std::env::current_exe().unwrap_or_default().display()
    );
    let desktop_path = local_apps.join("anh7.desktop");
    std::fs::write(&desktop_path, &desktop_content)
        .map_err(|e| format!("Lỗi ghi desktop file: {e}"))?;

    // 2. Đăng ký làm mặc định
    Command::new("xdg-mime")
        .args(["default", "anh7.desktop", "inode/directory"])
        .output()
        .map_err(|e| format!("Lỗi xdg-mime: {e}"))?;

    // 3. Cập nhật database
    let _ = Command::new("update-desktop-database")
        .arg(local_apps.to_string_lossy().as_ref())
        .output();

    Ok("Đã đăng ký Anh 7 làm trình quản lý tệp mặc định".into())
}

#[cfg(target_os = "linux")]
fn unregister_linux() -> Result<String, String> {
    use std::process::Command;
    // Khôi phục nautilus / nemo / dolphin
    for fm in &["nautilus.desktop", "nemo.desktop", "org.kde.dolphin.desktop", "thunar.desktop"] {
        if let Ok(out) = Command::new("which")
            .arg(fm.split('.').next().unwrap_or(""))
            .output()
        {
            if out.status.success() {
                let _ = Command::new("xdg-mime")
                    .args(["default", fm, "inode/directory"])
                    .output();
                return Ok(format!("Đã khôi phục {} làm mặc định", fm));
            }
        }
    }
    Ok("Đã gỡ đăng ký Anh 7".into())
}
