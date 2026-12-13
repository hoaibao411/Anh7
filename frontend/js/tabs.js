/**
 * tabs.js — Tab management
 */
const Tabs = (() => {
  let tabs = [];
  let activeId = null;
  let nextId = 2;
  let barEl;

  function init() {
    barEl = document.getElementById("tabBar");
    tabs = [{ id: "tab-1", label: "This PC", path: "__THISPC__" }];
    activeId = "tab-1";
    render();

    document.getElementById("btnNewTab").addEventListener("click", addTab);
  }

  function render() {
    const tabsHtml = tabs.map(t =>
      `<button class="tab${t.id === activeId ? ' active' : ''}" data-id="${t.id}">
        <span>${escHtml(t.label)}</span>
        ${tabs.length > 1 ? `<button class="tab-close" data-close="${t.id}">×</button>` : ""}
      </button>`
    ).join("");

    barEl.innerHTML = tabsHtml +
      `<button class="tab-add" id="btnNewTab" title="Tab mới">+</button>`;

    // Events
    barEl.querySelectorAll(".tab").forEach(el => {
      el.addEventListener("click", e => {
        if (e.target.closest(".tab-close")) return;
        switchTo(el.dataset.id);
      });
    });
    barEl.querySelectorAll(".tab-close").forEach(el => {
      el.addEventListener("click", e => {
        e.stopPropagation();
        closeTab(el.dataset.close);
      });
    });
    document.getElementById("btnNewTab").addEventListener("click", addTab);
  }

  function addTab() {
    const id = "tab-" + nextId++;
    tabs.push({ id, label: "This PC", path: "__THISPC__" });
    activeId = id;
    render();
    App.navigate("__THISPC__");
  }

  function closeTab(id) {
    if (tabs.length <= 1) return;
    const idx = tabs.findIndex(t => t.id === id);
    tabs.splice(idx, 1);
    if (activeId === id) {
      activeId = tabs[Math.min(idx, tabs.length - 1)].id;
    }
    render();
    const active = tabs.find(t => t.id === activeId);
    App.navigate(active.path);
  }

  function switchTo(id) {
    if (id === activeId) return;
    // Save current path
    const cur = tabs.find(t => t.id === activeId);
    if (cur) cur.path = App.currentPath;

    activeId = id;
    render();
    const tab = tabs.find(t => t.id === id);
    App.navigate(tab.path);
  }

  function updateActive(label, path) {
    const tab = tabs.find(t => t.id === activeId);
    if (tab) {
      tab.label = label;
      tab.path = path;
    }
    render();
  }

  function escHtml(s) { return s.replace(/</g,"&lt;").replace(/>/g,"&gt;"); }

  return { init, updateActive };
})();
