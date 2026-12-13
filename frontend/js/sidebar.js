/**
 * sidebar.js — Navigation sidebar
 */
const Sidebar = (() => {
  let el, specialDirs = {};

  const items = [
    { id: "home",      icon: "nav-home",      label: "Home" },
    { id: "gallery",   icon: "nav-gallery",   label: "Gallery" },
    { id: "onedrive",  icon: "nav-onedrive",  label: "OneDrive" },
    { type: "divider" },
    { id: "desktop",   icon: "nav-desktop",   label: "Desktop" },
    { id: "documents", icon: "nav-documents", label: "Documents" },
    { id: "downloads", icon: "nav-downloads", label: "Downloads" },
    { id: "pictures",  icon: "nav-pictures",  label: "Pictures" },
    { id: "music",     icon: "nav-music",     label: "Music" },
    { id: "videos",    icon: "nav-videos",    label: "Videos" },
    { type: "divider" },
    { id: "thispc",    icon: "nav-pc",        label: "This PC" },
    { id: "network",   icon: "nav-network",   label: "Network" },
  ];

  function render() {
    el = document.getElementById("sidebar");
    el.innerHTML = items.map(item => {
      if (item.type === "divider") return `<div class="sidebar-divider"></div>`;
      return `<div class="sidebar-item" data-id="${item.id}">
        <span class="sidebar-icon">${Icons.getSidebar(item.icon)}</span>
        <span>${item.label}</span>
      </div>`;
    }).join("");

    el.addEventListener("click", e => {
      const item = e.target.closest(".sidebar-item");
      if (!item) return;
      const id = item.dataset.id;
      setActive(id);
      navigateTo(id);
    });
  }

  function setActive(id) {
    el.querySelectorAll(".sidebar-item").forEach(i => i.classList.remove("active"));
    const item = el.querySelector(`[data-id="${id}"]`);
    if (item) item.classList.add("active");
  }

  function navigateTo(id) {
    const pathMap = {
      home:      specialDirs.home,
      desktop:   specialDirs.desktop,
      documents: specialDirs.documents,
      downloads: specialDirs.downloads,
      pictures:  specialDirs.pictures,
      music:     specialDirs.music,
      videos:    specialDirs.videos,
      thispc:    "__THISPC__",
      network:   "__NETWORK__",
      gallery:   specialDirs.pictures,
      onedrive:  specialDirs.home, // Fallback
    };
    const path = pathMap[id];
    if (path) App.navigate(path);
  }

  function setSpecialDirs(dirs) {
    specialDirs = dirs;
  }

  function highlightForPath(path) {
    if (!path || path === "__THISPC__") return setActive("thispc");
    for (const [key, val] of Object.entries(specialDirs)) {
      if (path === val) return setActive(key);
    }
  }

  return { render, setActive, setSpecialDirs, highlightForPath };
})();
