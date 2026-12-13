/**
 * icons.js — Neon SVG icons cho File Explorer
 * Mỗi icon trả về SVG string, gradient neon purple/blue/cyan
 */
const Icons = (() => {
  const neonGrad = (id, c1 = "#a855f7", c2 = "#60a5fa") =>
    `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>`;

  const icons = {
    // ── Thư mục ──
    "folder": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      ${neonGrad("gf")}
      <path d="M6 12a4 4 0 014-4h8l4 4h16a4 4 0 014 4v20a4 4 0 01-4 4H10a4 4 0 01-4-4V12z" fill="url(#gf)" opacity="0.7"/>
      <path d="M6 16h36v20a4 4 0 01-4 4H10a4 4 0 01-4-4V16z" fill="url(#gf)" opacity="0.9"/>
    </svg>`,
    "folder-desktop": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      ${neonGrad("gfd", "#7c3aed", "#3b82f6")}
      <path d="M6 12a4 4 0 014-4h8l4 4h16a4 4 0 014 4v20a4 4 0 01-4 4H10a4 4 0 01-4-4V12z" fill="url(#gfd)" opacity="0.8"/>
      <rect x="17" y="18" width="14" height="10" rx="1" stroke="white" stroke-width="1.5" opacity="0.7"/>
      <line x1="24" y1="28" x2="24" y2="32" stroke="white" stroke-width="1.5" opacity="0.7"/>
      <line x1="20" y1="32" x2="28" y2="32" stroke="white" stroke-width="1.5" opacity="0.7"/>
    </svg>`,
    "folder-documents": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      ${neonGrad("gfdo", "#6d28d9", "#2563eb")}
      <path d="M6 12a4 4 0 014-4h8l4 4h16a4 4 0 014 4v20a4 4 0 01-4 4H10a4 4 0 01-4-4V12z" fill="url(#gfdo)" opacity="0.8"/>
      <rect x="18" y="17" width="12" height="15" rx="1" stroke="white" stroke-width="1.3" opacity="0.7"/>
      <line x1="21" y1="22" x2="27" y2="22" stroke="white" stroke-width="1" opacity="0.5"/>
      <line x1="21" y1="25" x2="27" y2="25" stroke="white" stroke-width="1" opacity="0.5"/>
      <line x1="21" y1="28" x2="25" y2="28" stroke="white" stroke-width="1" opacity="0.5"/>
    </svg>`,
    "folder-downloads": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      ${neonGrad("gfdl", "#4f46e5", "#0ea5e9")}
      <path d="M6 12a4 4 0 014-4h8l4 4h16a4 4 0 014 4v20a4 4 0 01-4 4H10a4 4 0 01-4-4V12z" fill="url(#gfdl)" opacity="0.8"/>
      <path d="M24 18v10m0 0l-3-3m3 3l3-3" stroke="white" stroke-width="1.5" opacity="0.7"/>
      <line x1="19" y1="31" x2="29" y2="31" stroke="white" stroke-width="1.5" opacity="0.7"/>
    </svg>`,
    "folder-pictures": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      ${neonGrad("gfp", "#7c3aed", "#06b6d4")}
      <path d="M6 12a4 4 0 014-4h8l4 4h16a4 4 0 014 4v20a4 4 0 01-4 4H10a4 4 0 01-4-4V12z" fill="url(#gfp)" opacity="0.8"/>
      <circle cx="20" cy="22" r="2.5" stroke="white" stroke-width="1.3" opacity="0.7"/>
      <path d="M17 32l4-5 3 3 4-6 5 8H17z" stroke="white" stroke-width="1.3" fill="none" opacity="0.7"/>
    </svg>`,
    "folder-music": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      ${neonGrad("gfm", "#9333ea", "#ec4899")}
      <path d="M6 12a4 4 0 014-4h8l4 4h16a4 4 0 014 4v20a4 4 0 01-4 4H10a4 4 0 01-4-4V12z" fill="url(#gfm)" opacity="0.8"/>
      <path d="M22 29v-10l8-2v10" stroke="white" stroke-width="1.3" fill="none" opacity="0.7"/>
      <circle cx="20" cy="29" r="2" stroke="white" stroke-width="1.3" opacity="0.7"/>
      <circle cx="28" cy="27" r="2" stroke="white" stroke-width="1.3" opacity="0.7"/>
    </svg>`,
    "folder-videos": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      ${neonGrad("gfv", "#7c3aed", "#f43f5e")}
      <path d="M6 12a4 4 0 014-4h8l4 4h16a4 4 0 014 4v20a4 4 0 01-4 4H10a4 4 0 01-4-4V12z" fill="url(#gfv)" opacity="0.8"/>
      <path d="M21 20v10l8-5z" fill="white" opacity="0.7"/>
    </svg>`,

    // ── File types ──
    "file-generic": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      <rect x="12" y="6" width="24" height="36" rx="3" fill="rgba(100,70,220,0.3)" stroke="rgba(168,85,247,0.5)" stroke-width="1"/>
      <path d="M28 6v8h8" stroke="rgba(168,85,247,0.5)" stroke-width="1" fill="none"/>
    </svg>`,
    "file-image": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      ${neonGrad("gfi", "#06b6d4", "#a855f7")}
      <rect x="12" y="6" width="24" height="36" rx="3" fill="url(#gfi)" opacity="0.4" stroke="rgba(6,182,212,0.5)" stroke-width="1"/>
      <circle cx="20" cy="20" r="3" stroke="white" stroke-width="1" opacity="0.6"/>
      <path d="M14 36l6-8 4 4 6-9 6 13H14z" fill="rgba(6,182,212,0.3)"/>
    </svg>`,
    "file-video": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      <rect x="12" y="6" width="24" height="36" rx="3" fill="rgba(244,63,94,0.3)" stroke="rgba(244,63,94,0.5)" stroke-width="1"/>
      <path d="M21 20v10l8-5z" fill="rgba(244,63,94,0.7)"/>
    </svg>`,
    "file-audio": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      <rect x="12" y="6" width="24" height="36" rx="3" fill="rgba(236,72,153,0.3)" stroke="rgba(236,72,153,0.5)" stroke-width="1"/>
      <path d="M22 28v-8l6-2v8" stroke="rgba(236,72,153,0.8)" stroke-width="1.2" fill="none"/>
      <circle cx="20" cy="28" r="2" fill="rgba(236,72,153,0.6)"/>
    </svg>`,
    "file-pdf": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      <rect x="12" y="6" width="24" height="36" rx="3" fill="rgba(239,68,68,0.3)" stroke="rgba(239,68,68,0.5)" stroke-width="1"/>
      <text x="24" y="30" text-anchor="middle" fill="rgba(239,68,68,0.8)" font-size="10" font-weight="600">PDF</text>
    </svg>`,
    "file-word": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      <rect x="12" y="6" width="24" height="36" rx="3" fill="rgba(37,99,235,0.3)" stroke="rgba(37,99,235,0.5)" stroke-width="1"/>
      <text x="24" y="30" text-anchor="middle" fill="rgba(37,99,235,0.8)" font-size="10" font-weight="600">W</text>
    </svg>`,
    "file-excel": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      <rect x="12" y="6" width="24" height="36" rx="3" fill="rgba(22,163,74,0.3)" stroke="rgba(22,163,74,0.5)" stroke-width="1"/>
      <text x="24" y="30" text-anchor="middle" fill="rgba(22,163,74,0.8)" font-size="10" font-weight="600">X</text>
    </svg>`,
    "file-powerpoint": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      <rect x="12" y="6" width="24" height="36" rx="3" fill="rgba(234,88,12,0.3)" stroke="rgba(234,88,12,0.5)" stroke-width="1"/>
      <text x="24" y="30" text-anchor="middle" fill="rgba(234,88,12,0.8)" font-size="10" font-weight="600">P</text>
    </svg>`,
    "file-archive": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      <rect x="12" y="6" width="24" height="36" rx="3" fill="rgba(161,98,7,0.3)" stroke="rgba(161,98,7,0.5)" stroke-width="1"/>
      <rect x="22" y="10" width="4" height="3" fill="rgba(161,98,7,0.5)"/><rect x="22" y="15" width="4" height="3" fill="rgba(161,98,7,0.5)"/>
      <rect x="22" y="20" width="4" height="3" fill="rgba(161,98,7,0.5)"/>
      <rect x="20" y="26" width="8" height="6" rx="1" stroke="rgba(161,98,7,0.6)" stroke-width="1"/>
    </svg>`,
    "file-exe": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      ${neonGrad("gfe", "#7c3aed", "#3b82f6")}
      <rect x="12" y="6" width="24" height="36" rx="3" fill="url(#gfe)" opacity="0.3" stroke="rgba(124,58,237,0.5)" stroke-width="1"/>
      <path d="M20 20l4 4 4-4M20 28l4-4 4 4" stroke="rgba(124,58,237,0.7)" stroke-width="1.3"/>
    </svg>`,
    "file-code": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      <rect x="12" y="6" width="24" height="36" rx="3" fill="rgba(34,211,238,0.2)" stroke="rgba(34,211,238,0.4)" stroke-width="1"/>
      <path d="M20 19l-4 5 4 5M28 19l4 5-4 5" stroke="rgba(34,211,238,0.7)" stroke-width="1.3" fill="none"/>
    </svg>`,
    "file-text": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      <rect x="12" y="6" width="24" height="36" rx="3" fill="rgba(148,163,184,0.2)" stroke="rgba(148,163,184,0.4)" stroke-width="1"/>
      <line x1="18" y1="18" x2="30" y2="18" stroke="rgba(148,163,184,0.5)" stroke-width="1"/>
      <line x1="18" y1="22" x2="30" y2="22" stroke="rgba(148,163,184,0.5)" stroke-width="1"/>
      <line x1="18" y1="26" x2="26" y2="26" stroke="rgba(148,163,184,0.5)" stroke-width="1"/>
    </svg>`,
    "file-disk": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      <rect x="12" y="6" width="24" height="36" rx="3" fill="rgba(100,116,139,0.2)" stroke="rgba(100,116,139,0.4)" stroke-width="1"/>
      <circle cx="24" cy="22" r="6" stroke="rgba(100,116,139,0.5)" stroke-width="1"/>
      <circle cx="24" cy="22" r="2" fill="rgba(100,116,139,0.4)"/>
    </svg>`,
    "file-font": (s = 42) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none">
      <rect x="12" y="6" width="24" height="36" rx="3" fill="rgba(168,85,247,0.2)" stroke="rgba(168,85,247,0.4)" stroke-width="1"/>
      <text x="24" y="30" text-anchor="middle" fill="rgba(168,85,247,0.7)" font-size="16" font-weight="700">A</text>
    </svg>`,

    // ── Sidebar / nav icons ──
    "nav-home":     () => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M3 9l6-6 6 6M5 7.5V15h3v-4h2v4h3V7.5"/></svg>`,
    "nav-gallery":  () => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2" y="3" width="14" height="12" rx="2"/><circle cx="7" cy="8" r="1.5"/><path d="M2 13l4-4 2 2 3-4 5 6"/></svg>`,
    "nav-desktop":  () => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2" y="3" width="14" height="10" rx="1.5"/><line x1="9" y1="13" x2="9" y2="15"/><line x1="6" y1="15" x2="12" y2="15"/></svg>`,
    "nav-documents":() => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="4" y="2" width="10" height="14" rx="1.5"/><line x1="7" y1="6" x2="11" y2="6"/><line x1="7" y1="9" x2="11" y2="9"/><line x1="7" y1="12" x2="10" y2="12"/></svg>`,
    "nav-downloads":() => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M9 3v8m0 0l-3-3m3 3l3-3"/><path d="M3 12v2a2 2 0 002 2h8a2 2 0 002-2v-2"/></svg>`,
    "nav-pictures": () => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2" y="3" width="14" height="12" rx="2"/><circle cx="7" cy="8" r="1.5"/><path d="M14 15l-4-5-2 2-3-4-3 7"/></svg>`,
    "nav-music":    () => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M7 14V5l8-2v9"/><circle cx="5" cy="14" r="2"/><circle cx="13" cy="12" r="2"/></svg>`,
    "nav-videos":   () => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2" y="4" width="14" height="10" rx="2"/><path d="M7 7v4l4-2z" fill="currentColor" opacity="0.6"/></svg>`,
    "nav-pc":       () => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2" y="2" width="14" height="10" rx="1.5"/><line x1="9" y1="12" x2="9" y2="14"/><line x1="5" y1="14" x2="13" y2="14"/><line x1="5" y1="16" x2="13" y2="16"/></svg>`,
    "nav-network":  () => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="9" cy="4" r="2"/><circle cx="4" cy="14" r="2"/><circle cx="14" cy="14" r="2"/><line x1="9" y1="6" x2="4" y2="12"/><line x1="9" y1="6" x2="14" y2="12"/></svg>`,
    "nav-onedrive": () => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M5 13a3 3 0 01-.5-5.95A5 5 0 0114 8a3 3 0 01.5 5.95H5z"/></svg>`,
    "nav-drive":    () => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="3" y="7" width="12" height="6" rx="1.5"/><circle cx="13" cy="10" r="1"/><line x1="5" y1="10" x2="9" y2="10"/></svg>`,
    "nav-settings": () => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="9" cy="9" r="2.5"/><path d="M9 2v2m0 10v2M2 9h2m10 0h2M4.2 4.2l1.4 1.4m7 7l1.4 1.4M13.8 4.2l-1.4 1.4m-7 7l-1.4 1.4"/></svg>`,
  };

  return {
    get: (type, size) => icons[type] ? icons[type](size) : icons["file-generic"](size),
    getSidebar: (name) => icons[name] ? icons[name]() : "",
  };
})();
