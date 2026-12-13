/**
 * grid.js — File/folder grid & list rendering
 */
const Grid = (() => {
  let contentEl, entries = [], selected = new Set(), viewMode = "grid";

  function init() {
    contentEl = document.getElementById("content");
  }

  function setViewMode(mode) {
    viewMode = mode;
    if (entries.length) renderEntries(entries);
  }

  function renderEntries(items) {
    entries = items;
    selected.clear();
    updateStatusSelected();

    if (!items || !items.length) {
      contentEl.innerHTML = `<div class="empty-state">
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1"><rect x="8" y="6" width="32" height="36" rx="4"/><line x1="16" y1="18" x2="32" y2="18"/><line x1="16" y1="24" x2="28" y2="24"/></svg>
        <span>Thư mục trống</span>
      </div>`;
      return;
    }

    const cls = viewMode === "list" ? "file-list" : "file-grid";
    contentEl.innerHTML = `<div class="${cls}" id="fileContainer">
      ${items.map((e, i) => renderItem(e, i)).join("")}
    </div>`;

    // Event delegation
    const container = document.getElementById("fileContainer");
    container.addEventListener("click", onClick);
    container.addEventListener("dblclick", onDblClick);
    container.addEventListener("contextmenu", onContextMenu);

    // Status
    document.getElementById("statusCount").textContent = `${items.length} mục`;
  }

  function renderItem(entry, index) {
    const iconSize = viewMode === "list" ? 18 : 42;
    const metaHtml = viewMode === "list"
      ? `<span class="file-meta">${entry.is_dir ? "" : formatSize(entry.size)}</span>
         <span class="file-meta">${entry.modified}</span>`
      : "";

    return `<div class="file-item" data-index="${index}" data-path="${escHtml(entry.path)}" data-isdir="${entry.is_dir}" draggable="true">
      <div class="file-icon">${Icons.get(entry.icon_type, iconSize)}</div>
      <span class="file-name">${escHtml(entry.name)}</span>
      ${metaHtml}
    </div>`;
  }

  function renderThisPC(drives) {
    const folders = ["Desktop", "Documents", "Downloads", "Pictures", "Music", "Videos"];
    contentEl.innerHTML = `
      <div class="section-header" data-section="folders">
        <svg viewBox="0 0 12 12"><path d="M3 4.5l3 3 3-3" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>
        <span>Folders</span>
      </div>
      <div class="file-grid" id="folderSection">
        ${folders.map(f => `<div class="file-item sidebar-nav" data-id="${f.toLowerCase()}">
          <div class="file-icon">${Icons.get("folder-" + f.toLowerCase(), 56)}</div>
          <span class="file-name">${f}</span>
        </div>`).join("")}
      </div>
      <div class="section-header" data-section="drives" style="margin-top:var(--gap-lg)">
        <svg viewBox="0 0 12 12"><path d="M3 4.5l3 3 3-3" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>
        <span>Devices and drives</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:var(--gap-md);" id="driveSection">
        ${drives.map(d => {
          const pct = d.total_bytes > 0 ? ((d.total_bytes - d.free_bytes) / d.total_bytes * 100) : 0;
          return `<div class="drive-card" data-path="${escHtml(d.path)}">
            <div class="drive-icon">${Icons.getSidebar("nav-drive")}</div>
            <div class="drive-info">
              <div class="drive-name">${escHtml(d.name)}</div>
              <div class="drive-bar"><div class="drive-bar-fill" style="width:${pct}%"></div></div>
              <div class="drive-space">${formatBytes(d.free_bytes)} free of ${formatBytes(d.total_bytes)}</div>
            </div>
          </div>`;
        }).join("")}
      </div>`;

    // Click handlers
    contentEl.querySelectorAll(".sidebar-nav").forEach(el => {
      el.addEventListener("click", () => {
        const id = el.dataset.id;
        Sidebar.setActive(id);
        Sidebar.highlightForPath(null);
        App.navigate(App.specialDirs[id] || App.specialDirs.home);
      });
      el.addEventListener("dblclick", () => {
        const id = el.dataset.id;
        App.navigate(App.specialDirs[id] || App.specialDirs.home);
      });
    });
    contentEl.querySelectorAll(".drive-card").forEach(el => {
      el.addEventListener("click", () => App.navigate(el.dataset.path));
      el.addEventListener("dblclick", () => App.navigate(el.dataset.path));
    });
    document.getElementById("statusCount").textContent = `${drives.length} ổ đĩa`;
  }

  // ── Events ──
  function onClick(e) {
    const item = e.target.closest(".file-item");
    if (!item) { clearSelection(); return; }
    const idx = parseInt(item.dataset.index);

    if (e.ctrlKey || e.metaKey) {
      toggleSelect(item, idx);
    } else if (e.shiftKey && selected.size > 0) {
      rangeSelect(idx);
    } else {
      clearSelection();
      selectItem(item, idx);
    }
  }

  function onDblClick(e) {
    const item = e.target.closest(".file-item");
    if (!item) return;
    const entry = entries[parseInt(item.dataset.index)];
    if (!entry) return;
    if (entry.is_dir) {
      App.navigate(entry.path);
    } else {
      Bridge.fs.open(entry.path);
    }
  }

  function onContextMenu(e) {
    e.preventDefault();
    const item = e.target.closest(".file-item");
    if (item && !item.classList.contains("selected")) {
      clearSelection();
      selectItem(item, parseInt(item.dataset.index));
    }
    App.showContextMenu(e.clientX, e.clientY, item ? "file" : "blank");
  }

  // ── Selection ──
  function selectItem(el, idx) {
    el.classList.add("selected");
    selected.add(idx);
    updateStatusSelected();
  }
  function toggleSelect(el, idx) {
    if (selected.has(idx)) { el.classList.remove("selected"); selected.delete(idx); }
    else { el.classList.add("selected"); selected.add(idx); }
    updateStatusSelected();
  }
  function rangeSelect(toIdx) {
    const fromIdx = Math.min(...selected);
    clearSelection();
    const lo = Math.min(fromIdx, toIdx), hi = Math.max(fromIdx, toIdx);
    document.querySelectorAll(".file-item").forEach(el => {
      const i = parseInt(el.dataset.index);
      if (i >= lo && i <= hi) { el.classList.add("selected"); selected.add(i); }
    });
    updateStatusSelected();
  }
  function clearSelection() {
    document.querySelectorAll(".file-item.selected").forEach(e => e.classList.remove("selected"));
    selected.clear();
    updateStatusSelected();
  }
  function updateStatusSelected() {
    const el = document.getElementById("statusSelected");
    if (selected.size > 0) {
      const totalSize = [...selected].reduce((s, i) => s + (entries[i]?.size || 0), 0);
      el.textContent = `${selected.size} đã chọn${totalSize > 0 ? " (" + formatSize(totalSize) + ")" : ""}`;
    } else {
      el.textContent = "";
    }
  }

  function getSelected() {
    return [...selected].map(i => entries[i]).filter(Boolean);
  }

  // ── Helpers ──
  function formatSize(bytes) {
    if (bytes === 0) return "";
    const units = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return (bytes / Math.pow(1024, i)).toFixed(i > 0 ? 1 : 0) + " " + units[i];
  }
  function formatBytes(bytes) {
    return formatSize(bytes) || "0 B";
  }
  function escHtml(s) {
    return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  }

  return { init, renderEntries, renderThisPC, setViewMode, getSelected, clearSelection, entries: () => entries };
})();
