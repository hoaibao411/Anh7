/**
 * bridge.js — Tauri IPC wrapper
 */
const Bridge = (() => {
  const invoke = (...a) => {
    // Tauri v2: __TAURI_INTERNALS__.invoke
    // Tauri v2 (bundled): __TAURI__.core.invoke
    const fn = window.__TAURI_INTERNALS__?.invoke
            ?? window.__TAURI__?.core?.invoke;
    return fn ? fn(...a) : Promise.reject("Tauri not available");
  };
  const isTauri = () => !!(window.__TAURI_INTERNALS__ || window.__TAURI__);

  return {
    isTauri,
    fs: {
      readDir:    (path, showHidden = false) => invoke("read_directory", { path, showHidden }),
      homeDir:    ()        => invoke("get_home_dir"),
      specialDirs:()        => invoke("get_special_dirs"),
      listDrives: ()        => invoke("list_drives"),
      createFolder:(parent, name) => invoke("create_folder", { parent, name }),
      rename:     (path, newName)  => invoke("rename_entry", { path, newName }),
      delete:     (paths)   => invoke("delete_entries", { paths }),
      trash:      (paths)   => invoke("trash_entries", { paths }),
      copy:       (sources, destDir) => invoke("copy_entries", { sources, destDir }),
      move:       (sources, destDir) => invoke("move_entries", { sources, destDir }),
      info:       (path)    => invoke("get_entry_info", { path }),
      open:       (path)    => invoke("open_file", { path }),
      search:     (dir, query, maxResults = 100) => invoke("search_files", { dir, query, maxResults }),
    },
    system: {
      info:       () => invoke("get_system_info"),
    },
    hook: {
      register:   () => invoke("register_as_default"),
      unregister: () => invoke("unregister_default"),
      isRegistered:()=> invoke("is_registered"),
    },
    window: {
      async minimize() {
        const w = window.__TAURI_INTERNALS__ || window.__TAURI__;
        if (w?.window?.getCurrentWindow) (await w.window.getCurrentWindow()).minimize();
      },
      async maximize() {
        const w = window.__TAURI_INTERNALS__ || window.__TAURI__;
        if (!w?.window?.getCurrentWindow) return;
        const win = await w.window.getCurrentWindow();
        (await win.isMaximized()) ? win.unmaximize() : win.maximize();
      },
      async close() {
        const w = window.__TAURI_INTERNALS__ || window.__TAURI__;
        if (w?.window?.getCurrentWindow) (await w.window.getCurrentWindow()).close();
      },
      async startDrag() {
        const w = window.__TAURI_INTERNALS__ || window.__TAURI__;
        if (w?.window?.getCurrentWindow) (await w.window.getCurrentWindow()).startDragging();
      },
    },
  };
})();
