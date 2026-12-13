/**
 * boot.js — Mục 6B: Hacker boot screen
 * Chữ xanh lá trên nền đen, log vô nghĩa, che giai đoạn khởi động
 */
const Boot = (() => {
  const logo = `
    █████╗ ███╗   ██╗██╗  ██╗    ███████╗
   ██╔══██╗████╗  ██║██║  ██║    ╚════██║
   ███████║██╔██╗ ██║███████║        ██╔╝
   ██╔══██║██║╚██╗██║██╔══██║       ██╔╝
   ██║  ██║██║ ╚████║██║  ██║       ██║
   ╚═╝  ╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝       ╚═╝
   ═══════ FILE EXPLORER v2.0 ═══════`;

  const fakeLines = [
    "[BOOT] Initializing kernel subsystem...",
    "[BOOT] Loading driver: ntfs-3g v2026.1.15",
    "[BOOT] Loading driver: ext4fs v6.8.0",
    "[  OK  ] Filesystem modules loaded",
    "[BOOT] Enumerating block devices...",
    "[  OK  ] Found 3 block devices",
    "[BOOT] Mounting /dev/sda1 -> C:\\",
    "[BOOT] Mounting /dev/sda2 -> D:\\",
    "[  OK  ] All volumes mounted",
    "[BOOT] Loading window compositor...",
    "[BOOT] Shader compilation: neon_glow.frag",
    "[BOOT] Shader compilation: acrylic_blur.frag",
    "[BOOT] Shader compilation: spring_physics.comp",
    "[  OK  ] GPU pipeline ready (Vulkan 1.3)",
    "[BOOT] Initializing drag subsystem...",
    "[BOOT] Physics engine: mass=1.0 stiffness=0.15 damping=0.85",
    "[  OK  ] Wobbly window module loaded",
    "[BOOT] Connecting to Tauri IPC bridge...",
    "[  OK  ] Bridge handshake complete",
    "[BOOT] Loading file type database (1247 extensions)...",
    "[  OK  ] Icon resolver ready",
    "[BOOT] Scanning user directories...",
    "[  OK  ] Home directory indexed",
    "[BOOT] Loading theme: neon-space-v2",
    "[  OK  ] CSS variables injected",
    "[BOOT] Starting window server...",
    "",
    "████████████████████████████████ 100%",
    "",
    "[  OK  ] Anh 7 Explorer ready. Welcome.",
  ];

  let screen, logoEl, linesEl;

  function init() {
    screen  = document.getElementById("bootScreen");
    logoEl  = document.getElementById("bootLogo");
    linesEl = document.getElementById("bootLines");

    if (!screen) return Promise.resolve();

    logoEl.textContent = logo;

    return new Promise(resolve => {
      let i = 0;
      const interval = setInterval(() => {
        if (i >= fakeLines.length) {
          clearInterval(interval);
          setTimeout(() => {
            screen.classList.add("hidden");
            resolve();
          }, 400);
          return;
        }
        const line = document.createElement("div");
        line.className = "boot-line";
        line.textContent = fakeLines[i];
        linesEl.appendChild(line);
        linesEl.scrollTop = linesEl.scrollHeight;
        i++;
      }, 60);
    });
  }

  return { init };
})();
