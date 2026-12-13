/**
 * toolbar.js — Toolbar actions + context menu
 */
const Toolbar = (() => {
  let clipboard = { mode: null, paths: [] }; // mode: "copy" | "cut"

  function init() {
    // Window buttons
    document.getElementById("btnMinimize").addEventListener("click", () => Bridge.window.minimize());
    document.getElementById("btnMaximize").addEventListener("click", () => Bridge.window.maximize());
    document.getElementById("btnClose").addEventListener("click", () => Bridge.window.close());

    // Titlebar drag
    document.querySelector(".titlebar").addEventListener("mousedown", e => {
      if (e.target.closest(".titlebar-buttons")) return;
      if (e.detail === 2) { Bridge.window.maximize(); return; }
    });

    // Navigation
    document.getElementById("btnBack").addEventListener("click", () => App.goBack());
    document.getElementById("btnForward").addEventListener("click", () => App.goForward());
    document.getElementById("btnUp").addEventListener("click", () => App.goUp());

    // Actions
    document.getElementById("btnNew").addEventListener("click", newFolder);
    document.getElementById("btnCut").addEventListener("click", () => clipboardAction("cut"));
    document.getElementById("btnCopy").addEventListener("click", () => clipboardAction("copy"));
    document.getElementById("btnPaste").addEventListener("click", pasteAction);
    document.getElementById("btnRename").addEventListener("click", renameAction);
    document.getElementById("btnDelete").addEventListener("click", deleteAction);

    // View toggle
    document.getElementById("btnView").addEventListener("click", () => {
      const mode = Grid.viewMode === "grid" ? "list" : "grid";
      Grid.setViewMode(mode);
    });

    // Search
    let searchTimeout;
    document.getElementById("searchInput").addEventListener("input", e => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        const q = e.target.value.trim();
        if (q.length >= 2) App.search(q);
        else App.refresh();
      }, 300);
    });

    // Breadcrumb click-to-edit
    const bc = document.getElementById("breadcrumb");
    bc.addEventListener("dblclick", () => {
      bc.classList.add("editing");
      const input = document.getElementById("breadcrumbInput");
      input.value = App.currentPath || "";
      input.focus();
      input.select();
    });
    document.getElementById("breadcrumbInput").addEventListener("keydown", e => {
      if (e.key === "Enter") {
        bc.classList.remove("editing");
        App.navigate(e.target.value);
      } else if (e.key === "Escape") {
        bc.classList.remove("editing");
      }
    });
    document.getElementById("breadcrumbInput").addEventListener("blur", () => {
      bc.classList.remove("editing");
    });

    // Settings
    document.getElementById("btnDetails").addEventListener("click", () => {
      document.getElementById("settingsOverlay").classList.add("visible");
    });
    document.getElementById("toggleWobbly").addEventListener("click", function() {
      Wobbly.setEnabled(this.classList.contains("on"));
    });
    document.getElementById("toggleHidden").addEventListener("click", function() {
      App.showHidden = this.classList.contains("on");
      App.refresh();
    });
    document.getElementById("selectView").addEventListener("change", e => {
      Grid.setViewMode(e.target.value);
    });
    document.getElementById("btnRegisterDefault").addEventListener("click", async () => {
      try {
        const msg = await Bridge.hook.register();
        alert(msg);
      } catch (e) { alert("Lỗi: " + e); }
    });
    document.getElementById("btnUnregister").addEventListener("click", async () => {
      try {
        const msg = await Bridge.hook.unregister();
        alert(msg);
      } catch (e) { alert("Lỗi: " + e); }
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", onKeyDown);

    // Close context menu on click outside
    document.addEventListener("click", () => hideContextMenu());
  }

  function onKeyDown(e) {
    if (e.target.tagName === "INPUT") return;
    const ctrl = e.ctrlKey || e.metaKey;

    if (ctrl && e.key === "c") { clipboardAction("copy"); e.preventDefault(); }
    if (ctrl && e.key === "x") { clipboardAction("cut"); e.preventDefault(); }
    if (ctrl && e.key === "v") { pasteAction(); e.preventDefault(); }
    if (e.key === "Delete")    { deleteAction(); e.preventDefault(); }
    if (e.key === "F2")        { renameAction(); e.preventDefault(); }
    if (ctrl && e.key === "a") { selectAll(); e.preventDefault(); }
    if (e.key === "Backspace") { App.goUp(); e.preventDefault(); }
    if (e.key === "F5" || (ctrl && e.key === "r")) { App.refresh(); e.preventDefault(); }
  }

  async function newFolder() {
    if (!App.currentPath || App.currentPath === "__THISPC__") return;
    const name = prompt("Tên thư mục mới:");
    if (!name) return;
    try {
      await Bridge.fs.createFolder(App.currentPath, name);
      App.refresh();
    } catch (e) { alert("Lỗi: " + e); }
  }

  function clipboardAction(mode) {
    const sel = Grid.getSelected();
    if (!sel.length) return;
    clipboard = { mode, paths: sel.map(s => s.path) };
    // Visual feedback for cut
    if (mode === "cut") {
      document.querySelectorAll(".file-item.selected").forEach(el => {
        el.style.opacity = "0.5";
      });
    }
  }

  async function pasteAction() {
    if (!clipboard.paths.length || !App.currentPath) return;
    try {
      if (clipboard.mode === "copy") {
        await Bridge.fs.copy(clipboard.paths, App.currentPath);
      } else {
        await Bridge.fs.move(clipboard.paths, App.currentPath);
        clipboard = { mode: null, paths: [] };
      }
      App.refresh();
    } catch (e) { alert("Lỗi dán: " + e); }
  }

  async function renameAction() {
    const sel = Grid.getSelected();
    if (sel.length !== 1) return;
    const entry = sel[0];

    const item = document.querySelector(".file-item.selected");
    if (!item) return;

    const nameEl = item.querySelector(".file-name");
    const oldName = entry.name;

    const input = document.createElement("input");
    input.className = "rename-input";
    input.value = oldName;
    nameEl.replaceWith(input);
    input.focus();
    // Select name without extension
    const dot = oldName.lastIndexOf(".");
    input.setSelectionRange(0, dot > 0 && !entry.is_dir ? dot : oldName.length);

    const finish = async () => {
      const newName = input.value.trim();
      input.replaceWith(nameEl);
      if (newName && newName !== oldName) {
        try {
          await Bridge.fs.rename(entry.path, newName);
          App.refresh();
        } catch (e) { alert("Lỗi đổi tên: " + e); }
      }
    };
    input.addEventListener("keydown", e => {
      if (e.key === "Enter") finish();
      if (e.key === "Escape") { input.replaceWith(nameEl); }
    });
    input.addEventListener("blur", finish);
  }

  async function deleteAction() {
    const sel = Grid.getSelected();
    if (!sel.length) return;
    const paths = sel.map(s => s.path);
    try {
      await Bridge.fs.trash(paths);
      App.refresh();
    } catch (e) {
      // Fallback: xoá thẳng nếu trash không hoạt động
      if (confirm(`Không thể đưa vào thùng rác. Xoá vĩnh viễn ${sel.length} mục?`)) {
        await Bridge.fs.delete(paths);
        App.refresh();
      }
    }
  }

  function selectAll() {
    document.querySelectorAll(".file-item").forEach(el => el.classList.add("selected"));
  }

  // ── Context menu ──
  function showContextMenu(x, y, type) {
    const menu = document.getElementById("contextMenu");
    const items = type === "file"
      ? [
          { label: "Mở", icon: "📂", action: () => { const s = Grid.getSelected()[0]; if (s?.is_dir) App.navigate(s.path); else Bridge.fs.open(s.path); } },
          { type: "sep" },
          { label: "Cắt", icon: "✂️", shortcut: "Ctrl+X", action: () => clipboardAction("cut") },
          { label: "Sao chép", icon: "📋", shortcut: "Ctrl+C", action: () => clipboardAction("copy") },
          { type: "sep" },
          { label: "Đổi tên", icon: "✏️", shortcut: "F2", action: renameAction },
          { label: "Đưa vào thùng rác", icon: "🗑️", shortcut: "Del", cls: "danger", action: deleteAction },
        ]
      : [
          { label: "Thư mục mới", icon: "📁", action: newFolder },
          { type: "sep" },
          { label: "Dán", icon: "📋", shortcut: "Ctrl+V", action: pasteAction },
          { type: "sep" },
          { label: "Làm mới", icon: "🔄", shortcut: "F5", action: () => App.refresh() },
          { label: "Cài đặt", icon: "⚙️", action: () => document.getElementById("settingsOverlay").classList.add("visible") },
        ];

    menu.innerHTML = items.map(i => {
      if (i.type === "sep") return `<div class="context-sep"></div>`;
      return `<div class="context-item${i.cls ? ' ' + i.cls : ''}">
        <span>${i.icon}</span>
        <span style="flex:1">${i.label}</span>
        ${i.shortcut ? `<span style="color:var(--text-muted);font-size:11px">${i.shortcut}</span>` : ""}
      </div>`;
    }).join("");

    // Attach actions
    const actionItems = items.filter(i => !i.type);
    menu.querySelectorAll(".context-item").forEach((el, idx) => {
      el.addEventListener("click", () => {
        hideContextMenu();
        actionItems[idx].action();
      });
    });

    // Position
    menu.style.left = Math.min(x, window.innerWidth - 220) + "px";
    menu.style.top  = Math.min(y, window.innerHeight - menu.children.length * 36) + "px";
    menu.classList.add("visible");
  }

  function hideContextMenu() {
    document.getElementById("contextMenu").classList.remove("visible");
  }

  return { init, showContextMenu, hideContextMenu };
})();
