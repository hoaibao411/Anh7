#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod fs_ops;
mod system;
mod explorer_hook;

use tauri::Manager;

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_os::init())
        .invoke_handler(tauri::generate_handler![
            // Filesystem
            fs_ops::read_directory,
            fs_ops::get_home_dir,
            fs_ops::get_special_dirs,
            fs_ops::list_drives,
            fs_ops::create_folder,
            fs_ops::rename_entry,
            fs_ops::delete_entries,
            fs_ops::trash_entries,
            fs_ops::copy_entries,
            fs_ops::move_entries,
            fs_ops::get_entry_info,
            fs_ops::open_file,
            fs_ops::search_files,
            // System
            system::get_system_info,
            // Explorer hook
            explorer_hook::register_as_default,
            explorer_hook::unregister_default,
            explorer_hook::is_registered,
        ])
        .setup(|app| {
            let window = app.get_webview_window("main")
                .expect("cửa sổ chính không tìm thấy");

            // Cửa sổ trong suốt cho hiệu ứng acrylic
            #[cfg(target_os = "windows")]
            {
                use window_vibrancy::apply_mica;
                let _ = apply_mica(&window, Some(true));
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("lỗi khởi chạy Anh 7");
}
