/**
 * app.js — Main controller
 */
const App = (() => {
  let currentPath = "__THISPC__";
  let history = ["__THISPC__"];
  let historyIdx = 0;
  let specialDirs = {};
  let showHidden = false;

  async function init() {
    // Boot screen
    await Boot.init();

    // Init modules
    Grid.init();
    Sidebar.render();
    Toolbar.init();
    Tabs.init();
    Drag.init();
    Wobbly.init();

    // Load special directories
    if (Bridge.isTauri()) {
      specialDirs = await Bridge.fs.specialDirs();
      Sidebar.setSpecialDirs(specialDirs);
    } else {
      // Dev fallback
      specialDirs = {
        home: "/home/user",
        desktop: "/home/user/Desktop",
        documents: "/home/user/Documents",
        downloads: "/home/user/Downloads",
        pictures: "/home/user/Pictures",
        music: "/home/user/Music",
        videos: "/home/user/Videos",
      };
      Sidebar.setSpecialDirs(specialDirs);
    }

    // Navigate to This PC
    navigate("__THISPC__");

    // Handle CLI arguments (mở thư mục từ Explorer hook)
    if (Bridge.isTauri()) {
      const args = window.__TAURI__?.cli?.getMatches?.();
      if (args) {
        args.then(m => {
          const pathArg = m?.args?.path?.value;
          if (pathArg) navigate(pathArg);
        }).catch(() => {});
      }
    }
  }

  async function navigate(path) {
    if (!path) return;
    currentPath = path;

    // Update breadcrumb
    updateBreadcrumb(path);
    // Update sidebar highlight
    Sidebar.highlightForPath(path);
    // Update status
    document.getElementById("statusPath").textContent = path === "__THISPC__" ? "This PC" : path;

    if (path === "__THISPC__") {
      await loadThisPC();
      Tabs.updateActive("This PC", path);
    } else if (path === "__NETWORK__") {
      Grid.renderEntries([]);
      Tabs.updateActive("Network", path);
    } else {
      await loadDirectory(path);
      const name = path.split(/[/\\]/).filter(Boolean).pop() || path;
      Tabs.updateActive(name, path);
    }

    // History
    if (history[historyIdx] !== path) {
      history = history.slice(0, historyIdx + 1);
      history.push(path);
      historyIdx = history.length - 1;
    }
    updateNavButtons();
  }

  async function loadDirectory(path) {
    try {
      const entries = await Bridge.fs.readDir(path, showHidden);
      Grid.renderEntries(entries);
    } catch (err) {
      document.getElementById("content").innerHTML =
        `<div class="empty-state"><span>Lỗi: ${err}</span></div>`;
    }
  }

  async function loadThisPC() {
    try {
      const drives = await Bridge.fs.listDrives();
      Grid.renderThisPC(drives);
    } catch (err) {
      Grid.renderThisPC([]);
    }
  }

  async function search(query) {
    if (!currentPath || currentPath === "__THISPC__") return;
    try {
      const results = await Bridge.fs.search(currentPath, query, 100);
      Grid.renderEntries(results);
      document.getElementById("statusCount").textContent = `${results.length} kết quả cho "${query}"`;
    } catch (err) {
      console.error("Search failed:", err);
    }
  }

  function refresh() { navigate(currentPath); }

  function goBack() {
    if (historyIdx > 0) {
      historyIdx--;
      navigate(history[historyIdx]);
    }
  }

  function goForward() {
    if (historyIdx < history.length - 1) {
      historyIdx++;
      navigate(history[historyIdx]);
    }
  }

  function goUp() {
    if (!currentPath || currentPath === "__THISPC__") return;
    const sep = currentPath.includes("\\") ? "\\" : "/";
    const parts = currentPath.split(sep).filter(Boolean);
    if (parts.length <= 1) {
      navigate("__THISPC__");
    } else {
      parts.pop();
      let parent = parts.join(sep);
      // Windows: C:\Users → needs trailing backslash on drive root
      if (parent.length === 2 && parent[1] === ":") parent += sep;
      // Linux: /home → starts with /
      if (currentPath.startsWith("/") && !parent.startsWith("/")) parent = "/" + parent;
      navigate(parent);
    }
  }

  function updateBreadcrumb(path) {
    const bc = document.getElementById("breadcrumb");
    if (path === "__THISPC__" || path === "__NETWORK__") {
      bc.innerHTML = `<span class="breadcrumb-segment" data-path="__THISPC__">This PC</span>
        <input class="breadcrumb-input" id="breadcrumbInput" spellcheck="false">`;
      return;
    }
    const sep = path.includes("\\") ? "\\" : "/";
    const parts = path.split(sep).filter(Boolean);
    let built = path.startsWith("/") ? "/" : "";

    const segs = parts.map((part, i) => {
      built += part + (i < parts.length - 1 ? sep : "");
      const fullPath = path.startsWith("/") ? built : built;
      return `<span class="breadcrumb-segment" data-path="${fullPath.replace(/"/g, '&quot;')}">${part}</span>`;
    });

    bc.innerHTML = `<span class="breadcrumb-segment" data-path="__THISPC__">This PC</span>
      <span class="breadcrumb-sep">›</span>
      ${segs.join('<span class="breadcrumb-sep">›</span>')}
      <input class="breadcrumb-input" id="breadcrumbInput" spellcheck="false">`;

    // Click to navigate
    bc.querySelectorAll(".breadcrumb-segment").forEach(seg => {
      seg.addEventListener("click", () => navigate(seg.dataset.path));
    });
  }

  function updateNavButtons() {
    document.getElementById("btnBack").disabled = historyIdx <= 0;
    document.getElementById("btnForward").disabled = historyIdx >= history.length - 1;
    document.getElementById("btnUp").disabled = !currentPath || currentPath === "__THISPC__";
  }

  function showContextMenu(x, y, type) {
    Toolbar.showContextMenu(x, y, type);
  }

  // Public API
  return {
    init,
    navigate,
    refresh,
    search,
    goBack,
    goForward,
    goUp,
    showContextMenu,
    get currentPath() { return currentPath; },
    get specialDirs() { return specialDirs; },
    showHidden,
  };
})();

// ── Khởi động ──
document.addEventListener("DOMContentLoaded", () => App.init());
