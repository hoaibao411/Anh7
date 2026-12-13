use serde::Serialize;
use std::fs;
use std::path::{Path, PathBuf};
use std::time::SystemTime;
use chrono::{DateTime, Local};

#[derive(Serialize, Clone)]
pub struct FileEntry {
    name: String,
    path: String,
    is_dir: bool,
    is_hidden: bool,
    size: u64,
    modified: String,
    extension: String,
    icon_type: String,
}

#[derive(Serialize)]
pub struct DriveInfo {
    name: String,
    path: String,
    total_bytes: u64,
    free_bytes: u64,
    label: String,
}

#[derive(Serialize)]
pub struct SpecialDirs {
    home: String,
    desktop: String,
    documents: String,
    downloads: String,
    pictures: String,
    music: String,
    videos: String,
}

fn format_time(time: SystemTime) -> String {
    let dt: DateTime<Local> = time.into();
    dt.format("%d/%m/%Y %H:%M").to_string()
}

fn icon_type_for(name: &str, is_dir: bool, ext: &str) -> String {
    if is_dir {
        return match name.to_lowercase().as_str() {
            "desktop" => "folder-desktop",
            "documents" | "tài liệu" => "folder-documents",
            "downloads" | "tải về" => "folder-downloads",
            "pictures" | "hình ảnh" => "folder-pictures",
            "music" | "nhạc" => "folder-music",
            "videos" | "video" => "folder-videos",
            _ => "folder",
        }.into();
    }
    match ext {
        "png" | "jpg" | "jpeg" | "gif" | "webp" | "svg" | "bmp" | "ico" => "file-image",
        "mp4" | "mkv" | "avi" | "mov" | "webm" | "flv" => "file-video",
        "mp3" | "wav" | "ogg" | "flac" | "aac" | "m4a" => "file-audio",
        "pdf" => "file-pdf",
        "doc" | "docx" | "odt" | "rtf" => "file-word",
        "xls" | "xlsx" | "ods" | "csv" => "file-excel",
        "ppt" | "pptx" | "odp" => "file-powerpoint",
        "zip" | "rar" | "7z" | "tar" | "gz" | "bz2" | "xz" => "file-archive",
        "exe" | "msi" | "appimage" | "deb" | "rpm" => "file-exe",
        "js" | "ts" | "py" | "rs" | "c" | "cpp" | "h" | "java" | "go"
        | "rb" | "php" | "swift" | "kt" | "lua" | "sh" | "bat" | "ps1"
        | "html" | "css" | "json" | "xml" | "yaml" | "toml" | "md" => "file-code",
        "txt" | "log" | "ini" | "cfg" | "conf" => "file-text",
        "iso" | "img" | "dmg" | "vmdk" => "file-disk",
        "ttf" | "otf" | "woff" | "woff2" => "file-font",
        _ => "file-generic",
    }.into()
}

fn is_hidden(path: &Path) -> bool {
    let name = path.file_name().unwrap_or_default().to_string_lossy();
    if name.starts_with('.') { return true; }

    #[cfg(target_os = "windows")]
    {
        use std::os::windows::fs::MetadataExt;
        if let Ok(meta) = path.metadata() {
            const FILE_ATTRIBUTE_HIDDEN: u32 = 0x2;
            return meta.file_attributes() & FILE_ATTRIBUTE_HIDDEN != 0;
        }
    }
    false
}

#[tauri::command]
pub fn read_directory(path: String, show_hidden: bool) -> Result<Vec<FileEntry>, String> {
    let dir = Path::new(&path);
    if !dir.is_dir() {
        return Err(format!("Không phải thư mục: {}", path));
    }

    let entries = fs::read_dir(dir).map_err(|e| format!("Không thể đọc: {e}"))?;
    let mut results: Vec<FileEntry> = Vec::new();

    for entry in entries.flatten() {
        let p = entry.path();
        let hidden = is_hidden(&p);
        if !show_hidden && hidden { continue; }

        let meta = match p.metadata() {
            Ok(m) => m,
            Err(_) => continue,
        };
        let name = p.file_name().unwrap_or_default().to_string_lossy().to_string();
        let ext = p.extension().unwrap_or_default().to_string_lossy().to_lowercase();
        let is_dir = meta.is_dir();

        results.push(FileEntry {
            icon_type: icon_type_for(&name, is_dir, &ext),
            name,
            path: p.to_string_lossy().to_string(),
            is_dir,
            is_hidden: hidden,
            size: if is_dir { 0 } else { meta.len() },
            modified: meta.modified().map(format_time).unwrap_or_default(),
            extension: ext,
        });
    }

    // Thư mục trước, rồi file, theo tên
    results.sort_by(|a, b| {
        b.is_dir.cmp(&a.is_dir)
            .then(a.name.to_lowercase().cmp(&b.name.to_lowercase()))
    });
    Ok(results)
}

#[tauri::command]
pub fn get_home_dir() -> Option<String> {
    dirs::home_dir().map(|p| p.to_string_lossy().to_string())
}

#[tauri::command]
pub fn get_special_dirs() -> SpecialDirs {
    let home = dirs::home_dir().unwrap_or_default();
    SpecialDirs {
        home: home.to_string_lossy().to_string(),
        desktop: dirs::desktop_dir().unwrap_or_else(|| home.join("Desktop")).to_string_lossy().to_string(),
        documents: dirs::document_dir().unwrap_or_else(|| home.join("Documents")).to_string_lossy().to_string(),
        downloads: dirs::download_dir().unwrap_or_else(|| home.join("Downloads")).to_string_lossy().to_string(),
        pictures: dirs::picture_dir().unwrap_or_else(|| home.join("Pictures")).to_string_lossy().to_string(),
        music: dirs::audio_dir().unwrap_or_else(|| home.join("Music")).to_string_lossy().to_string(),
        videos: dirs::video_dir().unwrap_or_else(|| home.join("Videos")).to_string_lossy().to_string(),
    }
}

#[tauri::command]
pub fn list_drives() -> Vec<DriveInfo> {
    let mut drives = Vec::new();

    #[cfg(target_os = "windows")]
    {
        for letter in b'A'..=b'Z' {
            let path = format!("{}:\\", letter as char);
            let p = Path::new(&path);
            if p.exists() {
                let (total, free) = disk_space(&path);
                let label = volume_label(&path);
                drives.push(DriveInfo {
                    name: format!("{} ({}:)", if label.is_empty() { "Ổ đĩa" } else { &label }, letter as char),
                    path,
                    total_bytes: total,
                    free_bytes: free,
                    label,
                });
            }
        }
    }

    #[cfg(target_os = "linux")]
    {
        if let Ok(content) = fs::read_to_string("/proc/mounts") {
            for line in content.lines() {
                let parts: Vec<&str> = line.split_whitespace().collect();
                if parts.len() >= 2 {
                    let device = parts[0];
                    let mount = parts[1];
                    if device.starts_with("/dev/") && !device.contains("loop") {
                        let (total, free) = disk_space(mount);
                        if total > 0 {
                            let label = Path::new(device)
                                .file_name().unwrap_or_default()
                                .to_string_lossy().to_string();
                            drives.push(DriveInfo {
                                name: format!("{} ({})", label, mount),
                                path: mount.to_string(),
                                total_bytes: total,
                                free_bytes: free,
                                label,
                            });
                        }
                    }
                }
            }
        }
    }

    drives
}

fn disk_space(path: &str) -> (u64, u64) {
    use sysinfo::Disks;
    let disks = Disks::new_with_refreshed_list();
    for d in disks.list() {
        if d.mount_point().to_string_lossy().starts_with(path)
            || path.starts_with(&d.mount_point().to_string_lossy().as_ref())
        {
            return (d.total_space(), d.available_space());
        }
    }
    (0, 0)
}

#[cfg(target_os = "windows")]
fn volume_label(path: &str) -> String {
    use std::process::Command;
    Command::new("cmd")
        .args(["/C", &format!("vol {}:", &path[..1])])
        .output()
        .ok()
        .and_then(|o| {
            let s = String::from_utf8_lossy(&o.stdout).to_string();
            s.lines().next()
                .and_then(|l| l.rsplit_once(' '))
                .map(|(_, label)| label.trim().to_string())
        })
        .unwrap_or_default()
}

#[cfg(not(target_os = "windows"))]
fn volume_label(_: &str) -> String { String::new() }

#[tauri::command]
pub fn create_folder(parent: String, name: String) -> Result<String, String> {
    let path = PathBuf::from(&parent).join(&name);
    fs::create_dir(&path).map_err(|e| format!("Không thể tạo thư mục: {e}"))?;
    Ok(path.to_string_lossy().to_string())
}

#[tauri::command]
pub fn rename_entry(path: String, new_name: String) -> Result<String, String> {
    let old = PathBuf::from(&path);
    let new = old.parent().unwrap_or(Path::new("")).join(&new_name);
    fs::rename(&old, &new).map_err(|e| format!("Không thể đổi tên: {e}"))?;
    Ok(new.to_string_lossy().to_string())
}

#[tauri::command]
pub fn delete_entries(paths: Vec<String>) -> Result<(), String> {
    for p in &paths {
        let path = Path::new(p);
        if path.is_dir() {
            fs::remove_dir_all(path).map_err(|e| format!("Lỗi xoá {p}: {e}"))?;
        } else {
            fs::remove_file(path).map_err(|e| format!("Lỗi xoá {p}: {e}"))?;
        }
    }
    Ok(())
}

#[tauri::command]
pub fn trash_entries(paths: Vec<String>) -> Result<(), String> {
    for p in &paths {
        trash::delete(p).map_err(|e| format!("Lỗi thùng rác {p}: {e}"))?;
    }
    Ok(())
}

#[tauri::command]
pub fn copy_entries(sources: Vec<String>, dest_dir: String) -> Result<(), String> {
    let dest = PathBuf::from(&dest_dir);
    for src in &sources {
        let src_path = PathBuf::from(src);
        let name = src_path.file_name().unwrap_or_default();
        let target = dest.join(name);
        if src_path.is_dir() {
            copy_dir_recursive(&src_path, &target)?;
        } else {
            fs::copy(&src_path, &target)
                .map_err(|e| format!("Lỗi sao chép {}: {e}", src))?;
        }
    }
    Ok(())
}

fn copy_dir_recursive(src: &Path, dst: &Path) -> Result<(), String> {
    fs::create_dir_all(dst).map_err(|e| format!("Lỗi tạo {}: {e}", dst.display()))?;
    for entry in fs::read_dir(src).map_err(|e| e.to_string())?.flatten() {
        let p = entry.path();
        let target = dst.join(entry.file_name());
        if p.is_dir() {
            copy_dir_recursive(&p, &target)?;
        } else {
            fs::copy(&p, &target).map_err(|e| e.to_string())?;
        }
    }
    Ok(())
}

#[tauri::command]
pub fn move_entries(sources: Vec<String>, dest_dir: String) -> Result<(), String> {
    let dest = PathBuf::from(&dest_dir);
    for src in &sources {
        let src_path = PathBuf::from(src);
        let name = src_path.file_name().unwrap_or_default();
        let target = dest.join(name);
        fs::rename(&src_path, &target).or_else(|_| {
            // Cross-device: copy then delete
            if src_path.is_dir() {
                copy_dir_recursive(&src_path, &target)?;
                fs::remove_dir_all(&src_path).map_err(|e| e.to_string())
            } else {
                fs::copy(&src_path, &target).map_err(|e| e.to_string())?;
                fs::remove_file(&src_path).map_err(|e| e.to_string())
            }
        })?;
    }
    Ok(())
}

#[derive(Serialize)]
pub struct EntryInfo {
    name: String,
    path: String,
    is_dir: bool,
    size: u64,
    modified: String,
    created: String,
    extension: String,
}

#[tauri::command]
pub fn get_entry_info(path: String) -> Result<EntryInfo, String> {
    let p = PathBuf::from(&path);
    let meta = p.metadata().map_err(|e| e.to_string())?;
    Ok(EntryInfo {
        name: p.file_name().unwrap_or_default().to_string_lossy().to_string(),
        path: p.to_string_lossy().to_string(),
        is_dir: meta.is_dir(),
        size: meta.len(),
        modified: meta.modified().map(format_time).unwrap_or_default(),
        created: meta.created().map(format_time).unwrap_or_default(),
        extension: p.extension().unwrap_or_default().to_string_lossy().to_string(),
    })
}

#[tauri::command]
pub fn open_file(path: String) -> Result<(), String> {
    open::that(&path).map_err(|e| format!("Không thể mở: {e}"))
}

#[tauri::command]
pub fn search_files(dir: String, query: String, max_results: usize) -> Result<Vec<FileEntry>, String> {
    let query_lower = query.to_lowercase();
    let mut results = Vec::new();
    search_recursive(Path::new(&dir), &query_lower, &mut results, max_results);
    Ok(results)
}

fn search_recursive(dir: &Path, query: &str, results: &mut Vec<FileEntry>, max: usize) {
    if results.len() >= max { return; }
    let Ok(entries) = fs::read_dir(dir) else { return };
    for entry in entries.flatten() {
        if results.len() >= max { break; }
        let p = entry.path();
        let name = p.file_name().unwrap_or_default().to_string_lossy().to_string();
        if name.to_lowercase().contains(query) {
            if let Ok(meta) = p.metadata() {
                let ext = p.extension().unwrap_or_default().to_string_lossy().to_lowercase();
                let is_dir = meta.is_dir();
                results.push(FileEntry {
                    icon_type: icon_type_for(&name, is_dir, &ext),
                    name,
                    path: p.to_string_lossy().to_string(),
                    is_dir,
                    is_hidden: is_hidden(&p),
                    size: if is_dir { 0 } else { meta.len() },
                    modified: meta.modified().map(format_time).unwrap_or_default(),
                    extension: ext,
                });
            }
        }
        if p.is_dir() && !is_hidden(&p) {
            search_recursive(&p, query, results, max);
        }
    }
}
