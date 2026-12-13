use serde::Serialize;
use std::process::Command;

#[derive(Serialize)]
pub struct WallpaperInfo {
    name: String,
    path: String,
}

#[tauri::command]
pub fn list_wallpapers() -> Vec<WallpaperInfo> {
    // Tìm wallpaper trong thư mục assets của app
    let app_dir = std::env::current_exe()
        .unwrap_or_default()
        .parent()
        .unwrap_or(std::path::Path::new(""))
        .join("wallpapers");

    let mut walls = Vec::new();
    if let Ok(entries) = std::fs::read_dir(&app_dir) {
        for e in entries.flatten() {
            let p = e.path();
            if p.extension().map_or(false, |x| ["jpg","jpeg","png","webp"].iter().any(|&ext| x == ext)) {
                walls.push(WallpaperInfo {
                    name: p.file_stem().unwrap_or_default().to_string_lossy().to_string(),
                    path: p.to_string_lossy().to_string(),
                });
            }
        }
    }
    walls
}

#[tauri::command]
pub fn set_wallpaper(path: String) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        Command::new("powershell")
            .args(["-NoProfile", "-Command", &format!(
                "Add-Type -TypeDefinition 'using System.Runtime.InteropServices; public class W {{ [DllImport(\"user32.dll\", CharSet=CharSet.Auto)] public static extern int SystemParametersInfo(int a,int b,string c,int d); }}'; [W]::SystemParametersInfo(0x0014,0,\"{}\",0x01|0x02)",
                path.replace('\\', "\\\\")
            )])
            .output()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(target_os = "linux")]
    {
        let _ = Command::new("gsettings")
            .args(["set", "org.gnome.desktop.background", "picture-uri", &format!("file://{path}")])
            .output();
        let _ = Command::new("gsettings")
            .args(["set", "org.gnome.desktop.background", "picture-uri-dark", &format!("file://{path}")])
            .output();
    }
    Ok(())
}

#[tauri::command]
pub fn is_dark_mode() -> bool {
    #[cfg(target_os = "windows")]
    {
        Command::new("reg")
            .args(["query", r"HKCU\SOFTWARE\Microsoft\Windows\CurrentVersion\Themes\Personalize", "/v", "AppsUseLightTheme"])
            .output()
            .map(|o| String::from_utf8_lossy(&o.stdout).contains("0x0"))
            .unwrap_or(false)
    }
    #[cfg(target_os = "linux")]
    {
        Command::new("gsettings")
            .args(["get", "org.gnome.desktop.interface", "color-scheme"])
            .output()
            .map(|o| String::from_utf8_lossy(&o.stdout).contains("dark"))
            .unwrap_or(false)
    }
    #[cfg(not(any(target_os = "windows", target_os = "linux")))]
    { false }
}

#[tauri::command]
pub fn set_dark_mode(enabled: bool) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        let val = if enabled { "0" } else { "1" };
        let _ = Command::new("reg")
            .args(["add", r"HKCU\SOFTWARE\Microsoft\Windows\CurrentVersion\Themes\Personalize",
                "/v", "AppsUseLightTheme", "/t", "REG_DWORD", "/d", val, "/f"])
            .output();
        let _ = Command::new("reg")
            .args(["add", r"HKCU\SOFTWARE\Microsoft\Windows\CurrentVersion\Themes\Personalize",
                "/v", "SystemUsesLightTheme", "/t", "REG_DWORD", "/d", val, "/f"])
            .output();
    }
    #[cfg(target_os = "linux")]
    {
        let scheme = if enabled { "prefer-dark" } else { "prefer-light" };
        let _ = Command::new("gsettings")
            .args(["set", "org.gnome.desktop.interface", "color-scheme", scheme])
            .output();
    }
    Ok(())
}
