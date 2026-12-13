use serde::Serialize;
use sysinfo::System;

#[derive(Serialize)]
pub struct SystemInfo {
    hostname: String,
    os_name: String,
    os_version: String,
    cpu_name: String,
    cpu_usage: f32,
    ram_total_gb: f64,
    ram_used_gb: f64,
    uptime_secs: u64,
}

#[tauri::command]
pub fn get_system_info() -> SystemInfo {
    let mut sys = System::new_all();
    sys.refresh_all();

    let ram_total = sys.total_memory() as f64 / 1_073_741_824.0;
    let ram_used = sys.used_memory() as f64 / 1_073_741_824.0;

    SystemInfo {
        hostname: System::host_name().unwrap_or_else(|| "PC".into()),
        os_name: System::name().unwrap_or_default(),
        os_version: System::os_version().unwrap_or_default(),
        cpu_name: sys.cpus().first().map(|c| c.brand().to_string()).unwrap_or_default(),
        cpu_usage: sys.global_cpu_usage(),
        ram_total_gb: (ram_total * 10.0).round() / 10.0,
        ram_used_gb: (ram_used * 10.0).round() / 10.0,
        uptime_secs: System::uptime(),
    }
}
