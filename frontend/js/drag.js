/**
 * drag.js — Mục 1: Linux-style drag & drop
 * Ghost preview, source opacity, drop highlight, settle animation, multi-file stack
 */
const Drag = (() => {
  let ghost = null;
  let dragItems = [];
  let dragSourceEls = [];
  let currentDropTarget = null;

  function init() {
    const content = document.getElementById("content");

    // ── Dragstart ──
    content.addEventListener("dragstart", e => {
      const item = e.target.closest(".file-item");
      if (!item) return;

      const selectedItems = Grid.getSelected();
      dragItems = selectedItems.length > 0 ? selectedItems : [Grid.entries()[parseInt(item.dataset.index)]];

      // Mark sources
      if (selectedItems.length > 0) {
        dragSourceEls = [...document.querySelectorAll(".file-item.selected")];
      } else {
        dragSourceEls = [item];
      }
      dragSourceEls.forEach(el => el.classList.add("dragging-source"));

      // Set drag data
      const paths = dragItems.map(i => i.path);
      e.dataTransfer.setData("application/json", JSON.stringify(paths));
      e.dataTransfer.effectAllowed = "copyMove";

      // Hide native ghost
      const emptyImg = new Image();
      emptyImg.src = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
      e.dataTransfer.setDragImage(emptyImg, 0, 0);

      // Create custom ghost
      createGhost(dragItems, e.clientX, e.clientY);
    });

    // ── Drag (move ghost) ──
    document.addEventListener("drag", e => {
      if (!ghost || e.clientX === 0) return; // clientX=0 khi kéo ra ngoài window
      requestAnimationFrame(() => {
        ghost.style.left = (e.clientX + 12) + "px";
        ghost.style.top  = (e.clientY + 12) + "px";
      });
    });

    // ── Dragover ──
    content.addEventListener("dragover", e => {
      e.preventDefault();
      e.dataTransfer.dropEffect = e.ctrlKey ? "copy" : "move";

      const target = e.target.closest(".file-item[data-isdir='true']");
      if (target !== currentDropTarget) {
        clearDropHighlight();
        currentDropTarget = target;
        if (target && !target.classList.contains("dragging-source")) {
          target.classList.add("drop-target");
        }
      }

      // Highlight content area khi kéo vào vùng trống
      if (!target) {
        content.classList.add("drag-over");
      } else {
        content.classList.remove("drag-over");
      }
    });

    // ── Dragleave ──
    content.addEventListener("dragleave", e => {
      if (!content.contains(e.relatedTarget)) {
        clearDropHighlight();
        content.classList.remove("drag-over");
      }
    });

    // ── Drop ──
    content.addEventListener("drop", async e => {
      e.preventDefault();
      content.classList.remove("drag-over");
      const target = e.target.closest(".file-item[data-isdir='true']");

      try {
        const pathsJson = e.dataTransfer.getData("application/json");
        if (!pathsJson) return;
        const paths = JSON.parse(pathsJson);
        const destDir = target
          ? target.dataset.path
          : App.currentPath;

        if (!destDir || destDir === "__THISPC__") return;

        if (e.ctrlKey) {
          await Bridge.fs.copy(paths, destDir);
        } else {
          await Bridge.fs.move(paths, destDir);
        }

        // Settle animation trên mục đích
        if (target) {
          target.classList.add("settling");
          target.addEventListener("animationend", () => target.classList.remove("settling"), { once: true });
        }

        // Reload
        App.refresh();
      } catch (err) {
        console.error("Drop failed:", err);
      } finally {
        cleanup();
      }
    });

    // ── Dragend ──
    document.addEventListener("dragend", cleanup);

    // ── Sidebar drop targets ──
    document.getElementById("sidebar").addEventListener("dragover", e => {
      e.preventDefault();
      const item = e.target.closest(".sidebar-item");
      if (item) item.classList.add("drop-target");
    });
    document.getElementById("sidebar").addEventListener("dragleave", e => {
      const item = e.target.closest(".sidebar-item");
      if (item) item.classList.remove("drop-target");
    });
    document.getElementById("sidebar").addEventListener("drop", async e => {
      e.preventDefault();
      const item = e.target.closest(".sidebar-item");
      if (!item) return;
      item.classList.remove("drop-target");

      const pathsJson = e.dataTransfer.getData("application/json");
      if (!pathsJson) return;
      const paths = JSON.parse(pathsJson);
      const id = item.dataset.id;
      const dest = App.specialDirs[id];
      if (!dest) return;

      try {
        if (e.ctrlKey) {
          await Bridge.fs.copy(paths, dest);
        } else {
          await Bridge.fs.move(paths, dest);
        }
        item.classList.add("settling");
        item.addEventListener("animationend", () => item.classList.remove("settling"), { once: true });
        App.refresh();
      } catch (err) {
        console.error("Sidebar drop failed:", err);
      } finally {
        cleanup();
      }
    });
  }

  function createGhost(items, x, y) {
    removeGhost();
    ghost = document.createElement("div");
    ghost.className = "drag-ghost" + (items.length > 1 ? " multi" : "");
    ghost.style.left = (x + 12) + "px";
    ghost.style.top  = (y + 12) + "px";

    const first = items[0];
    ghost.innerHTML = `
      <div class="file-icon">${Icons.get(first.icon_type, 36)}</div>
      <span class="file-name">${first.name}</span>
      ${items.length > 1 ? `<span class="drag-badge">+${items.length - 1}</span>` : ""}
    `;

    document.body.appendChild(ghost);
  }

  function removeGhost() {
    if (ghost) { ghost.remove(); ghost = null; }
  }

  function clearDropHighlight() {
    document.querySelectorAll(".drop-target").forEach(e => e.classList.remove("drop-target"));
    currentDropTarget = null;
  }

  function cleanup() {
    removeGhost();
    clearDropHighlight();
    dragSourceEls.forEach(el => el.classList.remove("dragging-source"));
    dragSourceEls = [];
    dragItems = [];
    document.getElementById("content").classList.remove("drag-over");
  }

  return { init };
})();
