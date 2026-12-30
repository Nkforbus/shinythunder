(() => {
  "use strict";

  const STORAGE_KEY = "shinythunder_workspace_v1";
  const THEME_KEY = "shinythunder_theme";

  const ICONS = [
    "📄", "📝", "🧭", "📌", "💡", "🎯",
    "✅", "📋", "🗂️", "🚀", "🔬", "⚙️",
    "📚", "🎨", "🧩", "⚡", "🌱", "💬",
    "🔍", "🛠️", "📈", "🏁", "🧠", "✨"
  ];

  const BLOCK_TYPES = [
    { type: "paragraph", label: "Text", icon: "¶" },
    { type: "h2", label: "Heading", icon: "H2" },
    { type: "h3", label: "Subheading", icon: "H3" },
    { type: "todo", label: "Checklist", icon: "☑" },
    { type: "bullet", label: "Bullet", icon: "•" },
    { type: "numbered", label: "Numbered", icon: "1." },
    { type: "callout", label: "Callout", icon: "💡" },
    { type: "quote", label: "Quote", icon: "❝" },
    { type: "code", label: "Code", icon: "</>" },
    { type: "image", label: "Image", icon: "🖼" },
    { type: "divider", label: "Divider", icon: "—" }
  ];

  const CODE_LANGS = ["text", "javascript", "typescript", "python", "html", "css", "json", "bash", "sql"];

  const uid = (prefix = "id") => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

  const nowIso = () => new Date().toISOString();

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeUrl(raw, allowDataImage = false) {
    const trimmed = String(raw ?? "").trim();
    if (!trimmed) return "";
    if (allowDataImage && /^data:image\/(png|jpeg|jpg|gif|webp|svg\+xml);base64,/i.test(trimmed)) {
      return trimmed;
    }
    if (/^(https?:\/\/|mailto:|#)/i.test(trimmed)) {
      return trimmed;
    }
    return "";
  }

  function renderInlineMarkdown(raw) {
    let text = escapeHtml(raw);
    const codeSpans = [];
    text = text.replace(/`([^`]+)`/g, (_, code) => {
      const idx = codeSpans.push(`<code>${code}</code>`) - 1;
      return `\u0000CODE${idx}\u0000`;
    });

    text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, label, url) => {
      const decodedUrl = url.replace(/&amp;/g, "&");
      const safe = sanitizeUrl(decodedUrl);
      if (!safe) return match;
      return `<a href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    });

    text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    text = text.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");

    text = text.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codeSpans[Number(i)] || "");
    return text;
  }

  function formatRelativeDate(iso) {
    if (!iso) return "Just now";
    const diff = Date.now() - new Date(iso).getTime();
    const min = Math.floor(diff / 60000);
    if (min < 1) return "Just now";
    if (min < 60) return `${min}m ago`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h ago`;
    const d = Math.floor(hr / 24);
    if (d < 7) return `${d}d ago`;
    return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  }

  function countWords(page) {
    const parts = [page.title || "", page.subtitle || ""];
    for (const b of page.blocks || []) {
      if (b.text) parts.push(b.text);
      if (b.caption) parts.push(b.caption);
    }
    const text = parts.join(" ").trim();
    if (!text) return 0;
    return text.split(/\s+/).length;
  }

  function createSeedState() {
    const wsId = uid("ws");
    const p1 = {
      id: uid("pg"),
      workspaceId: wsId,
      icon: "🧭",
      title: "Welcome to shinythunder",
      subtitle: "A calm workspace to create, edit, and cleanly view your notes, specs, and checklists.",
      tags: ["guide", "workspace"],
      pinned: true,
      archived: false,
      createdAt: nowIso(),
      updatedAt: nowIso(),
      blocks: [
        {
          id: uid("blk"),
          type: "callout",
          icon: "💡",
          text: "Switch between **Edit**, **Split**, and **View** in the top bar (or press `⌘E` / `Ctrl+E`). Everything auto-saves locally in your browser."
        },
        { id: uid("blk"), type: "h2", text: "What you can do" },
        {
          id: uid("blk"),
          type: "bullet",
          text: "**Add workspaces & pages** — Click the workspace name at the top-left to create new workspaces, or click **New page** to start from a blank canvas or template."
        },
        {
          id: uid("blk"),
          type: "bullet",
          text: "**Edit with structured blocks or Markdown** — Add headings, checklists, callouts, quotes, code blocks, and images, or toggle **Markdown** in the header to edit raw text."
        },
        {
          id: uid("blk"),
          type: "bullet",
          text: "**Read cleanly in View mode** — Distraction-free typography with an automatic heading outline, copyable code blocks, and interactive checklists."
        },
        { id: uid("blk"), type: "h2", text: "Try this quick checklist" },
        { id: uid("blk"), type: "todo", checked: true, text: "Open this workspace and explore the sidebar" },
        { id: uid("blk"), type: "todo", checked: false, text: "Toggle **Split** mode to edit and preview side by side" },
        { id: uid("blk"), type: "todo", checked: false, text: "Create a new page using the **Project brief** template" },
        { id: uid("blk"), type: "todo", checked: false, text: "Press `⌘K` (or `Ctrl+K`) to search across all pages" },
        { id: uid("blk"), type: "h2", text: "Inline formatting & code" },
        {
          id: uid("blk"),
          type: "paragraph",
          text: "Paragraphs support **bold**, *italic*, `inline code`, and [clickable links](https://github.com/Nkforbus/shinythunder). Code blocks include a one-click copy button in View mode:"
        },
        {
          id: uid("blk"),
          type: "code",
          lang: "javascript",
          text: `// Export a page as clean Markdown\nconst markdown = blocksToMarkdown(activePage);\nconsole.log(markdown);`
        },
        { id: uid("blk"), type: "divider", text: "" },
        {
          id: uid("blk"),
          type: "quote",
          text: "Good tools stay out of the way so ideas can take shape clearly."
        }
      ]
    };

    const p2 = {
      id: uid("pg"),
      workspaceId: wsId,
      icon: "🎯",
      title: "Q1 Product Brief",
      subtitle: "Outline goals, scope, and delivery milestones for the next release.",
      tags: ["planning", "product"],
      pinned: false,
      archived: false,
      createdAt: nowIso(),
      updatedAt: nowIso(),
      blocks: [
        { id: uid("blk"), type: "h2", text: "Objective" },
        {
          id: uid("blk"),
          type: "paragraph",
          text: "Ship a lightweight workspace experience where contributors can draft proposals, track checklists, and share polished read-only views without friction."
        },
        { id: uid("blk"), type: "h2", text: "Key milestones" },
        { id: uid("blk"), type: "numbered", text: "Finalize block editor interactions and keyboard shortcuts" },
        { id: uid("blk"), type: "numbered", text: "Verify responsive layout across desktop, tablet, and mobile" },
        { id: uid("blk"), type: "numbered", text: "Support Markdown import/export and full JSON backups" },
        { id: uid("blk"), type: "h3", text: "Launch checklist" },
        { id: uid("blk"), type: "todo", checked: true, text: "Draft initial workspace schema" },
        { id: uid("blk"), type: "todo", checked: false, text: "Collect feedback from first group of users" },
        { id: uid("blk"), type: "todo", checked: false, text: "Publish v1.0 release notes" }
      ]
    };

    const p3 = {
      id: uid("pg"),
      workspaceId: wsId,
      icon: "📝",
      title: "Weekly Sync Notes",
      subtitle: "Running notes and action items from the Monday check-in.",
      tags: ["notes"],
      pinned: false,
      archived: false,
      createdAt: nowIso(),
      updatedAt: nowIso(),
      blocks: [
        { id: uid("blk"), type: "h2", text: "Highlights" },
        { id: uid("blk"), type: "bullet", text: "Simplified navigation so adding a page takes one click." },
        { id: uid("blk"), type: "bullet", text: "Added drag-and-drop reordering for both pages and content blocks." },
        { id: uid("blk"), type: "h2", text: "Next steps" },
        { id: uid("blk"), type: "todo", checked: false, text: "Share updated prototype link for review" },
        { id: uid("blk"), type: "todo", checked: false, text: "Document export workflow in README" }
      ]
    };

    return {
      activeWorkspaceId: wsId,
      activePageId: p1.id,
      mode: "edit",
      rawMode: false,
      workspaces: [{ id: wsId, name: "shinythunder", createdAt: nowIso() }],
      pages: [p1, p2, p3]
    };
  }

  function createPageFromTemplate(templateKey, workspaceId) {
    const base = {
      id: uid("pg"),
      workspaceId,
      pinned: false,
      archived: false,
      createdAt: nowIso(),
      updatedAt: nowIso()
    };

    if (templateKey === "brief") {
      return {
        ...base,
        icon: "🧭",
        title: "New Project Brief",
        subtitle: "One-line summary of what this project achieves.",
        tags: ["planning"],
        blocks: [
          { id: uid("blk"), type: "h2", text: "Goals" },
          { id: uid("blk"), type: "bullet", text: "Define the primary user outcome" },
          { id: uid("blk"), type: "bullet", text: "List measurable success criteria" },
          { id: uid("blk"), type: "h2", text: "Scope" },
          { id: uid("blk"), type: "paragraph", text: "Describe what is included in v1 and what is intentionally deferred." },
          { id: uid("blk"), type: "h2", text: "Milestones" },
          { id: uid("blk"), type: "todo", checked: false, text: "Draft proposal and collect review" },
          { id: uid("blk"), type: "todo", checked: false, text: "Complete build and QA pass" },
          { id: uid("blk"), type: "h2", text: "Open questions" },
          { id: uid("blk"), type: "callout", icon: "❓", text: "Add unresolved decisions or dependencies here." }
        ]
      };
    }

    if (templateKey === "checklist") {
      return {
        ...base,
        icon: "✅",
        title: "New Checklist",
        subtitle: "Track tasks interactively in Edit or View mode.",
        tags: ["tasks"],
        blocks: [
          { id: uid("blk"), type: "h2", text: "Top priority" },
          { id: uid("blk"), type: "todo", checked: false, text: "First important task" },
          { id: uid("blk"), type: "todo", checked: false, text: "Second important task" },
          { id: uid("blk"), type: "h2", text: "Follow-ups" },
          { id: uid("blk"), type: "todo", checked: false, text: "Nice-to-have improvement" }
        ]
      };
    }

    if (templateKey === "notes") {
      const today = new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
      return {
        ...base,
        icon: "📝",
        title: `Meeting Notes — ${today}`,
        subtitle: "Attendees: ",
        tags: ["notes"],
        blocks: [
          { id: uid("blk"), type: "h2", text: "Agenda" },
          { id: uid("blk"), type: "numbered", text: "Review progress" },
          { id: uid("blk"), type: "numbered", text: "Discuss blockers" },
          { id: uid("blk"), type: "h2", text: "Key takeaways" },
          { id: uid("blk"), type: "bullet", text: "" },
          { id: uid("blk"), type: "h2", text: "Action items" },
          { id: uid("blk"), type: "todo", checked: false, text: "Assign owner and due date" }
        ]
      };
    }

    return {
      ...base,
      icon: "📄",
      title: "",
      subtitle: "",
      tags: [],
      blocks: [{ id: uid("blk"), type: "paragraph", text: "" }]
    };
  }

  function blocksToMarkdown(page) {
    const lines = [];
    if (page.title) lines.push(`# ${page.title}`, "");
    if (page.subtitle) lines.push(`> ${page.subtitle}`, "");

    let numCounter = 0;
    for (const b of page.blocks || []) {
      if (b.type === "numbered") {
        numCounter += 1;
      } else {
        numCounter = 0;
      }

      switch (b.type) {
        case "h2":
          lines.push(`## ${b.text || ""}`, "");
          break;
        case "h3":
          lines.push(`### ${b.text || ""}`, "");
          break;
        case "todo":
          lines.push(`- [${b.checked ? "x" : " "}] ${b.text || ""}`);
          break;
        case "bullet":
          lines.push(`- ${b.text || ""}`);
          break;
        case "numbered":
          lines.push(`${numCounter}. ${b.text || ""}`);
          break;
        case "quote":
          lines.push(
            String(b.text || "")
              .split("\n")
              .map((l) => `> ${l}`)
              .join("\n"),
            ""
          );
          break;
        case "callout":
          lines.push(`> ${b.icon || "💡"} ${b.text || ""}`, "");
          break;
        case "code":
          lines.push(`\`\`\`${b.lang || ""}`, b.text || "", "```", "");
          break;
        case "image":
          if (b.url) lines.push(`![${b.caption || "Image"}](${b.url})`, "");
          break;
        case "divider":
          lines.push("---", "");
          break;
        default:
          lines.push(b.text || "", "");
          break;
      }
    }
    return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
  }

  function markdownToBlocks(mdText) {
    const lines = String(mdText || "").replace(/\r\n/g, "\n").split("\n");
    const blocks = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      if (line.trim() === "") {
        i += 1;
        continue;
      }

      if (line.trim().startsWith("```")) {
        const lang = line.trim().slice(3).trim() || "text";
        const codeLines = [];
        i += 1;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(lines[i]);
          i += 1;
        }
        i += 1;
        blocks.push({ id: uid("blk"), type: "code", lang, text: codeLines.join("\n") });
        continue;
      }

      if (/^---+$/.test(line.trim())) {
        blocks.push({ id: uid("blk"), type: "divider", text: "" });
        i += 1;
        continue;
      }

      const h3 = line.match(/^###\s+(.*)$/);
      if (h3) {
        blocks.push({ id: uid("blk"), type: "h3", text: h3[1] });
        i += 1;
        continue;
      }

      const h2 = line.match(/^##\s+(.*)$/);
      if (h2) {
        blocks.push({ id: uid("blk"), type: "h2", text: h2[1] });
        i += 1;
        continue;
      }

      const h1 = line.match(/^#\s+(.*)$/);
      if (h1) {
        blocks.push({ id: uid("blk"), type: "h2", text: h1[1] });
        i += 1;
        continue;
      }

      const todo = line.match(/^[-*]\s+\[([ xX])\]\s+(.*)$/);
      if (todo) {
        blocks.push({ id: uid("blk"), type: "todo", checked: todo[1].toLowerCase() === "x", text: todo[2] });
        i += 1;
        continue;
      }

      const bullet = line.match(/^[-*]\s+(.*)$/);
      if (bullet) {
        blocks.push({ id: uid("blk"), type: "bullet", text: bullet[1] });
        i += 1;
        continue;
      }

      const num = line.match(/^\d+\.\s+(.*)$/);
      if (num) {
        blocks.push({ id: uid("blk"), type: "numbered", text: num[1] });
        i += 1;
        continue;
      }

      const img = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      if (img) {
        blocks.push({ id: uid("blk"), type: "image", caption: img[1], url: img[2] });
        i += 1;
        continue;
      }

      const quote = line.match(/^>\s?(.*)$/);
      if (quote) {
        blocks.push({ id: uid("blk"), type: "quote", text: quote[1] });
        i += 1;
        continue;
      }

      const paraLines = [line];
      i += 1;
      while (
        i < lines.length &&
        lines[i].trim() !== "" &&
        !/^(#{1,3}\s|[-*]\s|\d+\.\s|>\s?|```|---+$|!\[)/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i]);
        i += 1;
      }
      blocks.push({ id: uid("blk"), type: "paragraph", text: paraLines.join("\n") });
    }

    return blocks.length ? blocks : [{ id: uid("blk"), type: "paragraph", text: "" }];
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.workspaces) && parsed.workspaces.length && Array.isArray(parsed.pages)) {
          return parsed;
        }
      }
    } catch (_) {
      // Fall back to seed data
    }
    return createSeedState();
  }

  let state = loadState();
  let filterMode = "all"; // all | pinned | archived
  let activeTagFilter = null;
  let saveTimer = null;
  let pendingImageBlockId = null;
  let lastDeletedPage = null;
  let searchSelectedIndex = 0;
  let dragPageId = null;
  let dragBlockId = null;

  // DOM refs
  const el = {
    appShell: document.getElementById("appShell"),
    sidebarBackdrop: document.getElementById("sidebarBackdrop"),
    sidebarToggleBtn: document.getElementById("sidebarToggleBtn"),
    workspaceSwitcherBtn: document.getElementById("workspaceSwitcherBtn"),
    activeWsBadge: document.getElementById("activeWsBadge"),
    activeWsName: document.getElementById("activeWsName"),
    activeWsCount: document.getElementById("activeWsCount"),
    openSearchBtn: document.getElementById("openSearchBtn"),
    newPageBtn: document.getElementById("newPageBtn"),
    openTemplatesBtn: document.getElementById("openTemplatesBtn"),
    tagFilterRow: document.getElementById("tagFilterRow"),
    pageList: document.getElementById("pageList"),
    sidebarEmpty: document.getElementById("sidebarEmpty"),
    importBtn: document.getElementById("importBtn"),
    exportWorkspaceBtn: document.getElementById("exportWorkspaceBtn"),
    manageWorkspacesFooterBtn: document.getElementById("manageWorkspacesFooterBtn"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    themeIconSun: document.getElementById("themeIconSun"),
    themeIconMoon: document.getElementById("themeIconMoon"),
    breadcrumbWs: document.getElementById("breadcrumbWs"),
    breadcrumbPage: document.getElementById("breadcrumbPage"),
    saveIndicator: document.getElementById("saveIndicator"),
    saveText: document.getElementById("saveText"),
    rawMdToggleBtn: document.getElementById("rawMdToggleBtn"),
    pinPageBtn: document.getElementById("pinPageBtn"),
    pageMenuBtn: document.getElementById("pageMenuBtn"),
    stage: document.getElementById("stage"),
    editorContent: document.getElementById("editorContent"),
    viewerContent: document.getElementById("viewerContent"),
    outlineRail: document.getElementById("outlineRail"),
    outlineList: document.getElementById("outlineList"),
    importFileInput: document.getElementById("importFileInput"),
    imageFileInput: document.getElementById("imageFileInput"),
    workspacesModal: document.getElementById("workspacesModal"),
    workspaceList: document.getElementById("workspaceList"),
    createWorkspaceForm: document.getElementById("createWorkspaceForm"),
    newWorkspaceNameInput: document.getElementById("newWorkspaceNameInput"),
    templatesModal: document.getElementById("templatesModal"),
    searchModal: document.getElementById("searchModal"),
    searchModalInput: document.getElementById("searchModalInput"),
    searchResults: document.getElementById("searchResults"),
    emojiPopover: document.getElementById("emojiPopover"),
    emojiGrid: document.getElementById("emojiGrid"),
    pageMenuPopover: document.getElementById("pageMenuPopover"),
    menuDuplicatePage: document.getElementById("menuDuplicatePage"),
    menuCopyMd: document.getElementById("menuCopyMd"),
    menuDownloadMd: document.getElementById("menuDownloadMd"),
    menuArchivePage: document.getElementById("menuArchivePage"),
    menuDeletePage: document.getElementById("menuDeletePage"),
    toastContainer: document.getElementById("toastContainer")
  };

  function getActiveWorkspace() {
    return state.workspaces.find((w) => w.id === state.activeWorkspaceId) || state.workspaces[0];
  }

  function getWorkspacePages(wsId = state.activeWorkspaceId) {
    return state.pages.filter((p) => p.workspaceId === wsId);
  }

  function getActivePage() {
    return state.pages.find((p) => p.id === state.activePageId && p.workspaceId === state.activeWorkspaceId) || null;
  }

  function ensureActivePage() {
    if (!getActivePage()) {
      const wsPages = getWorkspacePages().filter((p) => !p.archived);
      state.activePageId = wsPages[0]?.id || getWorkspacePages()[0]?.id || null;
    }
  }

  function persistState(touchPage = false) {
    if (touchPage) {
      const page = getActivePage();
      if (page) page.updatedAt = nowIso();
    }
    el.saveIndicator.classList.add("saving");
    el.saveText.textContent = "Saving…";
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        el.saveText.textContent = "Saved";
      } catch (_) {
        el.saveText.textContent = "Storage full";
        showToast("Browser storage is full. Try exporting your workspace.");
      }
      el.saveIndicator.classList.remove("saving");
    }, 180);
  }

  function showToast(message, actionLabel, onAction) {
    const toast = document.createElement("div");
    toast.className = "toast";
    const span = document.createElement("span");
    span.textContent = message;
    toast.appendChild(span);

    if (actionLabel && onAction) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "toast-action";
      btn.textContent = actionLabel;
      btn.addEventListener("click", () => {
        onAction();
        toast.remove();
      });
      toast.appendChild(btn);
    }

    el.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 200ms";
      setTimeout(() => toast.remove(), 220);
    }, actionLabel ? 5500 : 2800);
  }

  function autoResize(textarea) {
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.max(textarea.scrollHeight, 24)}px`;
  }

  function resizeAllTextareas(container) {
    container.querySelectorAll("textarea").forEach(autoResize);
  }

  function applyTheme(theme) {
    const resolved = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = resolved;
    el.themeIconSun.classList.toggle("hidden", resolved === "dark");
    el.themeIconMoon.classList.toggle("hidden", resolved !== "dark");
    localStorage.setItem(THEME_KEY, resolved);
  }

  function closePopovers() {
    el.emojiPopover.classList.add("hidden");
    el.pageMenuPopover.classList.add("hidden");
  }

  function closeAllModals() {
    el.workspacesModal.classList.add("hidden");
    el.templatesModal.classList.add("hidden");
    el.searchModal.classList.add("hidden");
    closePopovers();
  }

  function positionPopover(popover, anchor) {
    const rect = anchor.getBoundingClientRect();
    popover.classList.remove("hidden");
    const pw = popover.offsetWidth || 220;
    const ph = popover.offsetHeight || 160;
    let left = Math.min(rect.left, window.innerWidth - pw - 12);
    left = Math.max(12, left);
    let top = rect.bottom + 6;
    if (top + ph > window.innerHeight - 12) {
      top = Math.max(12, rect.top - ph - 6);
    }
    popover.style.left = `${left}px`;
    popover.style.top = `${top}px`;
  }

  function renderSidebar() {
    const ws = getActiveWorkspace();
    const wsPages = getWorkspacePages(ws.id);
    const nonArchivedCount = wsPages.filter((p) => !p.archived).length;

    el.activeWsBadge.textContent = (ws.name || "W").trim().charAt(0).toUpperCase();
    el.activeWsName.textContent = ws.name;
    el.activeWsCount.textContent = `${nonArchivedCount} ${nonArchivedCount === 1 ? "page" : "pages"}`;

    // Filter tabs state
    document.querySelectorAll(".filter-tab").forEach((btn) => {
      const isActive = btn.dataset.filter === filterMode;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    // Collect tags
    const tagsSet = new Set();
    wsPages.forEach((p) => {
      if (filterMode === "archived" ? p.archived : !p.archived) {
        (p.tags || []).forEach((t) => tagsSet.add(t));
      }
    });
    const tags = Array.from(tagsSet).sort();
    if (activeTagFilter && !tagsSet.has(activeTagFilter)) {
      activeTagFilter = null;
    }

    if (tags.length) {
      el.tagFilterRow.classList.remove("hidden");
      el.tagFilterRow.innerHTML = tags
        .map(
          (tag) =>
            `<button type="button" class="tag-filter-chip ${activeTagFilter === tag ? "active" : ""}" data-tag="${escapeHtml(tag)}">#${escapeHtml(tag)}</button>`
        )
        .join("");
    } else {
      el.tagFilterRow.classList.add("hidden");
      el.tagFilterRow.innerHTML = "";
    }

    // Filtered pages
    let filtered = wsPages.filter((p) => {
      if (filterMode === "archived") return p.archived;
      if (filterMode === "pinned") return !p.archived && p.pinned;
      return !p.archived;
    });
    if (activeTagFilter) {
      filtered = filtered.filter((p) => (p.tags || []).includes(activeTagFilter));
    }

    // Sort pinned first
    filtered.sort((a, b) => Number(b.pinned) - Number(a.pinned));

    el.pageList.innerHTML = "";
    if (!filtered.length) {
      el.sidebarEmpty.classList.remove("hidden");
      return;
    }
    el.sidebarEmpty.classList.add("hidden");

    for (const page of filtered) {
      const li = document.createElement("li");
      li.className = `page-item ${page.id === state.activePageId ? "active" : ""}`;
      li.draggable = true;
      li.dataset.pageId = page.id;

      const pinSvg = page.pinned
        ? `<span class="page-item-pin" title="Pinned"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg></span>`
        : "";

      li.innerHTML = `
        <span class="page-item-icon" aria-hidden="true">${escapeHtml(page.icon || "📄")}</span>
        <span class="page-item-title">${escapeHtml(page.title || "Untitled page")}</span>
        ${pinSvg}
        <span class="page-item-actions">
          <button type="button" class="mini-icon-btn" data-action="pin" title="${page.pinned ? "Unpin" : "Pin"}" aria-label="${page.pinned ? "Unpin page" : "Pin page"}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="${page.pinned ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>
          </button>
          <button type="button" class="mini-icon-btn danger" data-action="delete" title="Delete" aria-label="Delete page">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </span>
      `;

      li.addEventListener("click", (e) => {
        const actionBtn = e.target.closest("[data-action]");
        if (actionBtn) {
          e.stopPropagation();
          if (actionBtn.dataset.action === "pin") {
            togglePinPage(page.id);
          } else if (actionBtn.dataset.action === "delete") {
            deletePage(page.id);
          }
          return;
        }
        state.activePageId = page.id;
        state.rawMode = false;
        persistState();
        renderAll();
        if (window.innerWidth <= 768) {
          el.appShell.classList.add("sidebar-collapsed");
        }
      });

      // Drag and drop reordering
      li.addEventListener("dragstart", () => {
        dragPageId = page.id;
        li.style.opacity = "0.5";
      });
      li.addEventListener("dragend", () => {
        dragPageId = null;
        li.style.opacity = "";
        el.pageList.querySelectorAll(".drag-over").forEach((n) => n.classList.remove("drag-over"));
      });
      li.addEventListener("dragover", (e) => {
        if (!dragPageId || dragPageId === page.id) return;
        e.preventDefault();
        li.classList.add("drag-over");
      });
      li.addEventListener("dragleave", () => li.classList.remove("drag-over"));
      li.addEventListener("drop", (e) => {
        e.preventDefault();
        li.classList.remove("drag-over");
        if (!dragPageId || dragPageId === page.id) return;
        const fromIdx = state.pages.findIndex((p) => p.id === dragPageId);
        const toIdx = state.pages.findIndex((p) => p.id === page.id);
        if (fromIdx < 0 || toIdx < 0) return;
        const [moved] = state.pages.splice(fromIdx, 1);
        state.pages.splice(toIdx, 0, moved);
        persistState();
        renderSidebar();
      });

      el.pageList.appendChild(li);
    }
  }

  function renderTopbar() {
    const ws = getActiveWorkspace();
    const page = getActivePage();

    el.breadcrumbWs.textContent = ws.name;
    el.breadcrumbPage.textContent = page ? page.title || "Untitled page" : "No page selected";

    const mode = state.mode || "edit";
    el.stage.classList.remove("mode-edit", "mode-split", "mode-view");
    el.stage.classList.add(`mode-${mode}`);

    document.querySelectorAll(".mode-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === mode);
    });

    el.pinPageBtn.classList.toggle("active", Boolean(page?.pinned));
    el.pinPageBtn.disabled = !page;
    el.pageMenuBtn.disabled = !page;
    el.rawMdToggleBtn.disabled = !page || mode === "view";
    el.rawMdToggleBtn.classList.toggle("active", Boolean(state.rawMode && mode !== "view"));
    el.rawMdToggleBtn.style.background = state.rawMode && mode !== "view" ? "var(--accent-soft)" : "";
    el.rawMdToggleBtn.style.color = state.rawMode && mode !== "view" ? "var(--accent-text)" : "";
    el.rawMdToggleBtn.style.borderColor = state.rawMode && mode !== "view" ? "var(--accent)" : "";

    el.menuArchivePage.textContent = page?.archived ? "Restore from archive" : "Archive page";
  }

  function renderEmptyState(target) {
    target.innerHTML = `
      <div class="empty-state">
        <div style="font-size:38px; line-height:1;">🗂️</div>
        <h2>Your workspace is ready</h2>
        <p>Create a new page to start writing, organizing checklists, and switching effortlessly between editing and viewing.</p>
        <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
          <button type="button" class="btn-primary" id="emptyNewPageBtn">+ New page</button>
          <button type="button" class="btn-subtle" id="emptyTemplateBtn">Use a template</button>
        </div>
      </div>
    `;
    target.querySelector("#emptyNewPageBtn")?.addEventListener("click", () => addPage("blank"));
    target.querySelector("#emptyTemplateBtn")?.addEventListener("click", () => el.templatesModal.classList.remove("hidden"));
  }

  function renderEditor() {
    const page = getActivePage();
    if (!page) {
      renderEmptyState(el.editorContent);
      return;
    }

    const words = countWords(page);
    const readMin = Math.max(1, Math.ceil(words / 220));

    const headerHtml = `
      <div class="doc-header">
        <div class="doc-cover-accent"></div>
        <div class="doc-icon-row">
          <button type="button" id="docEmojiBtn" class="doc-emoji-btn" title="Change icon" aria-label="Change page icon">${escapeHtml(page.icon || "📄")}</button>
        </div>
        <textarea id="docTitleInput" class="doc-title-input" rows="1" placeholder="Untitled page" aria-label="Page title">${escapeHtml(page.title || "")}</textarea>
        <textarea id="docSubtitleInput" class="doc-subtitle-input" rows="1" placeholder="Add a short description or subtitle…" aria-label="Page subtitle">${escapeHtml(page.subtitle || "")}</textarea>
        <div class="tags-row" id="editorTagsRow">
          ${(page.tags || [])
            .map(
              (tag) =>
                `<span class="tag-pill">#${escapeHtml(tag)} <button type="button" class="tag-pill-remove" data-remove-tag="${escapeHtml(tag)}" aria-label="Remove tag ${escapeHtml(tag)}">×</button></span>`
            )
            .join("")}
          <input id="addTagInput" class="tag-input" type="text" placeholder="+ Add tag…" aria-label="Add tag" maxlength="24" />
        </div>
        <div class="doc-meta-bar">
          <span class="doc-meta-item" id="editorMetaWords">${words} words · ${readMin} min read</span>
          <span class="doc-meta-item">Updated ${formatRelativeDate(page.updatedAt)}</span>
          ${page.archived ? `<span class="tag-pill" style="color:var(--warning); border-color:var(--warning);">Archived</span>` : ""}
        </div>
      </div>
      <hr class="doc-divider-top" />
    `;

    if (state.rawMode) {
      el.editorContent.innerHTML = `
        ${headerHtml}
        <div class="raw-md-box">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <span style="font-size:12.5px; color:var(--text-muted);">Editing Markdown source — changes sync automatically to blocks &amp; View mode.</span>
            <button type="button" class="btn-subtle" id="backToBlocksBtn">Back to blocks</button>
          </div>
          <textarea id="rawMdTextarea" class="raw-md-textarea" aria-label="Markdown source editor" placeholder="# Write Markdown here…">${escapeHtml(
            blocksToMarkdown({ ...page, title: "", subtitle: "" })
          )}</textarea>
        </div>
      `;
      bindHeaderEvents(page);
      const rawTa = el.editorContent.querySelector("#rawMdTextarea");
      rawTa.addEventListener("input", () => {
        page.blocks = markdownToBlocks(rawTa.value);
        persistState(true);
        renderViewer();
        updateEditorWordCount(page);
      });
      el.editorContent.querySelector("#backToBlocksBtn").addEventListener("click", () => {
        state.rawMode = false;
        persistState();
        renderTopbar();
        renderEditor();
      });
      resizeAllTextareas(el.editorContent);
      return;
    }

    let numberCounter = 0;
    const blocksHtml = (page.blocks || [])
      .map((block, idx) => {
        if (block.type === "numbered") {
          numberCounter += 1;
        } else {
          numberCounter = 0;
        }
        return renderBlockEditorHtml(block, idx, numberCounter);
      })
      .join("");

    const addBarHtml = `
      <div class="add-block-bar">
        <div class="add-block-label">Add block</div>
        <div class="add-block-grid">
          ${BLOCK_TYPES.map(
            (bt) =>
              `<button type="button" class="add-block-chip" data-add-block="${bt.type}"><span style="font-family:var(--font-mono); font-size:11.5px; opacity:0.8;">${bt.icon}</span><span>${bt.label}</span></button>`
          ).join("")}
        </div>
        <div class="editor-hint">
          <span>Inline formatting:</span>
          <span><code>**bold**</code></span>
          <span><code>*italic*</code></span>
          <span><code>\`code\`</code></span>
          <span><code>[link](https://…)</code></span>
        </div>
      </div>
    `;

    el.editorContent.innerHTML = `${headerHtml}<div id="blocksList" class="blocks-list">${blocksHtml}</div>${addBarHtml}`;

    bindHeaderEvents(page);
    bindBlocksEvents(page);
    resizeAllTextareas(el.editorContent);
  }

  function renderBlockEditorHtml(block, idx, numberVal) {
    const controls = `
      <div class="block-controls">
        <button type="button" class="block-ctrl-btn" data-bact="up" title="Move up" aria-label="Move block up">↑</button>
        <button type="button" class="block-ctrl-btn" data-bact="down" title="Move down" aria-label="Move block down">↓</button>
        <button type="button" class="block-ctrl-btn danger" data-bact="delete" title="Delete block" aria-label="Delete block">×</button>
      </div>
    `;

    let inner = "";
    switch (block.type) {
      case "h2":
        inner = `<div class="block-h2"><textarea class="block-textarea" rows="1" data-bfield="text" placeholder="Heading">${escapeHtml(block.text || "")}</textarea></div>`;
        break;
      case "h3":
        inner = `<div class="block-h3"><textarea class="block-textarea" rows="1" data-bfield="text" placeholder="Subheading">${escapeHtml(block.text || "")}</textarea></div>`;
        break;
      case "todo":
        inner = `
          <div class="block-todo-wrap ${block.checked ? "checked" : ""}">
            <input type="checkbox" class="block-checkbox" data-bfield="checked" ${block.checked ? "checked" : ""} aria-label="Mark item complete" />
            <textarea class="block-textarea" rows="1" data-bfield="text" placeholder="To-do item…">${escapeHtml(block.text || "")}</textarea>
          </div>`;
        break;
      case "bullet":
        inner = `
          <div class="block-bullet-wrap">
            <span class="block-bullet-marker" aria-hidden="true">•</span>
            <textarea class="block-textarea" rows="1" data-bfield="text" placeholder="List item…">${escapeHtml(block.text || "")}</textarea>
          </div>`;
        break;
      case "numbered":
        inner = `
          <div class="block-bullet-wrap">
            <span class="block-numbered-marker" aria-hidden="true">${numberVal}.</span>
            <textarea class="block-textarea" rows="1" data-bfield="text" placeholder="Numbered item…">${escapeHtml(block.text || "")}</textarea>
          </div>`;
        break;
      case "quote":
        inner = `<div class="block-quote-wrap"><textarea class="block-textarea" rows="1" data-bfield="text" placeholder="Quote…">${escapeHtml(block.text || "")}</textarea></div>`;
        break;
      case "callout":
        inner = `
          <div class="block-callout-wrap">
            <input type="text" class="callout-icon-input" data-bfield="icon" value="${escapeHtml(block.icon || "💡")}" maxlength="4" aria-label="Callout icon" />
            <textarea class="block-textarea" rows="1" data-bfield="text" placeholder="Highlight an important note or tip…">${escapeHtml(block.text || "")}</textarea>
          </div>`;
        break;
      case "code":
        inner = `
          <div class="block-code-wrap">
            <div class="block-code-header">
              <select class="code-lang-select" data-bfield="lang" aria-label="Code language">
                ${CODE_LANGS.map((lang) => `<option value="${lang}" ${(block.lang || "text") === lang ? "selected" : ""}>${lang}</option>`).join("")}
              </select>
              <span style="font-size:11px;">Code block</span>
            </div>
            <textarea class="block-textarea" rows="3" data-bfield="text" placeholder="// Write or paste code here…">${escapeHtml(block.text || "")}</textarea>
          </div>`;
        break;
      case "image": {
        const safeImg = sanitizeUrl(block.url || "", true);
        inner = `
          <div class="block-image-editor">
            <div class="block-image-controls">
              <input type="url" class="inline-field" data-bfield="url" value="${escapeHtml(block.url || "")}" placeholder="Paste image URL (https://…)" aria-label="Image URL" />
              <button type="button" class="btn-subtle" data-bact="upload-img">Upload image</button>
            </div>
            <input type="text" class="inline-field" data-bfield="caption" value="${escapeHtml(block.caption || "")}" placeholder="Optional caption…" aria-label="Image caption" />
            ${safeImg ? `<img class="block-image-preview" src="${escapeHtml(safeImg)}" alt="${escapeHtml(block.caption || "Uploaded image")}" />` : ""}
          </div>`;
        break;
      }
      case "divider":
        inner = `<hr class="block-divider-line" />`;
        break;
      default:
        inner = `<textarea class="block-textarea" rows="1" data-bfield="text" placeholder="Start writing…">${escapeHtml(block.text || "")}</textarea>`;
        break;
    }

    return `
      <div class="block-row" data-block-id="${block.id}" data-block-index="${idx}" draggable="true">
        ${controls}
        <div class="block-content-wrap">${inner}</div>
      </div>
    `;
  }

  function updateEditorWordCount(page) {
    const meta = document.getElementById("editorMetaWords");
    if (!meta) return;
    const words = countWords(page);
    const readMin = Math.max(1, Math.ceil(words / 220));
    meta.textContent = `${words} words · ${readMin} min read`;
  }

  function bindHeaderEvents(page) {
    const emojiBtn = el.editorContent.querySelector("#docEmojiBtn");
    emojiBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      positionPopover(el.emojiPopover, emojiBtn);
    });

    const titleInput = el.editorContent.querySelector("#docTitleInput");
    titleInput?.addEventListener("input", () => {
      page.title = titleInput.value;
      autoResize(titleInput);
      el.breadcrumbPage.textContent = page.title || "Untitled page";
      const sideTitle = el.pageList.querySelector(`.page-item[data-page-id="${page.id}"] .page-item-title`);
      if (sideTitle) sideTitle.textContent = page.title || "Untitled page";
      persistState(true);
      renderViewer();
      updateEditorWordCount(page);
    });

    const subtitleInput = el.editorContent.querySelector("#docSubtitleInput");
    subtitleInput?.addEventListener("input", () => {
      page.subtitle = subtitleInput.value;
      autoResize(subtitleInput);
      persistState(true);
      renderViewer();
      updateEditorWordCount(page);
    });

    el.editorContent.querySelectorAll("[data-remove-tag]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = btn.dataset.removeTag;
        page.tags = (page.tags || []).filter((x) => x !== t);
        persistState(true);
        renderSidebar();
        renderEditor();
        renderViewer();
      });
    });

    const addTagInput = el.editorContent.querySelector("#addTagInput");
    addTagInput?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === ",") {
        e.preventDefault();
        const tag = addTagInput.value.trim().toLowerCase().replace(/^#+/, "").replace(/[^a-z0-9_-]/g, "");
        if (tag && !(page.tags || []).includes(tag)) {
          page.tags = [...(page.tags || []), tag];
          persistState(true);
          renderSidebar();
          renderEditor();
          renderViewer();
          setTimeout(() => document.getElementById("addTagInput")?.focus(), 0);
        } else {
          addTagInput.value = "";
        }
      }
    });
  }

  function bindBlocksEvents(page) {
    el.editorContent.querySelectorAll("[data-add-block]").forEach((btn) => {
      btn.addEventListener("click", () => {
        addBlock(btn.dataset.addBlock);
      });
    });

    el.editorContent.querySelectorAll(".block-row").forEach((row) => {
      const blockId = row.dataset.blockId;
      const block = page.blocks.find((b) => b.id === blockId);
      if (!block) return;

      row.querySelectorAll("[data-bact]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const act = btn.dataset.bact;
          if (act === "delete") deleteBlock(blockId);
          if (act === "up") moveBlock(blockId, -1);
          if (act === "down") moveBlock(blockId, 1);
          if (act === "upload-img") {
            pendingImageBlockId = blockId;
            el.imageFileInput.value = "";
            el.imageFileInput.click();
          }
        });
      });

      row.querySelectorAll("[data-bfield]").forEach((input) => {
        const field = input.dataset.bfield;
        const evt = input.type === "checkbox" || input.tagName === "SELECT" ? "change" : "input";

        input.addEventListener(evt, () => {
          if (field === "checked") {
            block.checked = input.checked;
            input.closest(".block-todo-wrap")?.classList.toggle("checked", block.checked);
          } else {
            block[field] = input.value;
            if (input.tagName === "TEXTAREA") autoResize(input);
          }
          persistState(true);
          renderViewer();
          updateEditorWordCount(page);
        });

        // Quick keyboard flow: Enter on list/todo adds another item of same type
        if (input.tagName === "TEXTAREA" && ["bullet", "numbered", "todo"].includes(block.type)) {
          input.addEventListener("keydown", (e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              addBlock(block.type, blockId);
            }
          });
        }

        if (field === "url") {
          input.addEventListener("blur", () => renderEditor());
        }
      });

      // Drag and drop blocks
      row.addEventListener("dragstart", (e) => {
        if (e.target.closest("input, textarea, select, button")) {
          e.preventDefault();
          return;
        }
        dragBlockId = blockId;
        row.style.opacity = "0.5";
      });
      row.addEventListener("dragend", () => {
        dragBlockId = null;
        row.style.opacity = "";
        el.editorContent.querySelectorAll(".drag-over").forEach((n) => n.classList.remove("drag-over"));
      });
      row.addEventListener("dragover", (e) => {
        if (!dragBlockId || dragBlockId === blockId) return;
        e.preventDefault();
        row.classList.add("drag-over");
      });
      row.addEventListener("dragleave", () => row.classList.remove("drag-over"));
      row.addEventListener("drop", (e) => {
        e.preventDefault();
        row.classList.remove("drag-over");
        if (!dragBlockId || dragBlockId === blockId) return;
        const fromIdx = page.blocks.findIndex((b) => b.id === dragBlockId);
        const toIdx = page.blocks.findIndex((b) => b.id === blockId);
        if (fromIdx < 0 || toIdx < 0) return;
        const [moved] = page.blocks.splice(fromIdx, 1);
        page.blocks.splice(toIdx, 0, moved);
        persistState(true);
        renderEditor();
        renderViewer();
      });
    });
  }

  function renderViewer() {
    const page = getActivePage();
    if (!page) {
      renderEmptyState(el.viewerContent);
      el.outlineRail.classList.remove("has-headings");
      el.outlineList.innerHTML = "";
      return;
    }

    const words = countWords(page);
    const readMin = Math.max(1, Math.ceil(words / 220));
    const headings = [];
    let numCounter = 0;

    const blocksHtml = (page.blocks || [])
      .map((block) => {
        if (block.type === "numbered") numCounter += 1;
        else numCounter = 0;

        switch (block.type) {
          case "h2": {
            const anchorId = `h-${block.id}`;
            if (block.text?.trim()) headings.push({ id: anchorId, text: block.text, level: 2 });
            return `<h2 id="${anchorId}" class="viewer-h2">${renderInlineMarkdown(block.text || "")}</h2>`;
          }
          case "h3": {
            const anchorId = `h-${block.id}`;
            if (block.text?.trim()) headings.push({ id: anchorId, text: block.text, level: 3 });
            return `<h3 id="${anchorId}" class="viewer-h3">${renderInlineMarkdown(block.text || "")}</h3>`;
          }
          case "todo":
            return `
              <label class="viewer-todo ${block.checked ? "checked" : ""}">
                <input type="checkbox" data-view-todo="${block.id}" ${block.checked ? "checked" : ""} />
                <span class="viewer-todo-text">${renderInlineMarkdown(block.text || "")}</span>
              </label>`;
          case "bullet":
            return `
              <div class="viewer-bullet">
                <span class="viewer-bullet-dot" aria-hidden="true">•</span>
                <span class="viewer-list-text">${renderInlineMarkdown(block.text || "")}</span>
              </div>`;
          case "numbered":
            return `
              <div class="viewer-bullet">
                <span class="viewer-bullet-num" aria-hidden="true">${numCounter}.</span>
                <span class="viewer-list-text">${renderInlineMarkdown(block.text || "")}</span>
              </div>`;
          case "quote":
            return `<blockquote class="viewer-quote">${renderInlineMarkdown(block.text || "")}</blockquote>`;
          case "callout":
            return `
              <div class="viewer-callout">
                <span class="viewer-callout-icon" aria-hidden="true">${escapeHtml(block.icon || "💡")}</span>
                <div class="viewer-callout-text">${renderInlineMarkdown(block.text || "")}</div>
              </div>`;
          case "code":
            return `
              <div class="viewer-code-card">
                <div class="viewer-code-head">
                  <span>${escapeHtml(block.lang || "text")}</span>
                  <button type="button" class="viewer-code-copy" data-copy-code="${block.id}">Copy</button>
                </div>
                <pre class="viewer-code-pre"><code>${escapeHtml(block.text || "")}</code></pre>
              </div>`;
          case "image": {
            const safeImg = sanitizeUrl(block.url || "", true);
            if (!safeImg) return "";
            return `
              <figure class="viewer-figure">
                <img src="${escapeHtml(safeImg)}" alt="${escapeHtml(block.caption || "Image")}" loading="lazy" />
                ${block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : ""}
              </figure>`;
          }
          case "divider":
            return `<hr class="viewer-divider" />`;
          default:
            if (!block.text?.trim()) return "";
            return `<p class="viewer-p">${renderInlineMarkdown(block.text)}</p>`;
        }
      })
      .join("");

    const hasContent = blocksHtml.trim().length > 0;

    el.viewerContent.innerHTML = `
      <header class="doc-header">
        <div class="doc-cover-accent"></div>
        <div class="doc-icon-row">
          <span class="doc-emoji-static" aria-hidden="true">${escapeHtml(page.icon || "📄")}</span>
        </div>
        <h1 class="doc-title-view">${escapeHtml(page.title || "Untitled page")}</h1>
        ${page.subtitle ? `<p class="doc-subtitle-view">${escapeHtml(page.subtitle)}</p>` : ""}
        ${
          (page.tags || []).length
            ? `<div class="tags-row">${page.tags.map((t) => `<span class="tag-pill">#${escapeHtml(t)}</span>`).join("")}</div>`
            : ""
        }
        <div class="doc-meta-bar">
          <span class="doc-meta-item">${words} words · ${readMin} min read</span>
          <span class="doc-meta-item">Updated ${formatRelativeDate(page.updatedAt)}</span>
          ${page.pinned ? `<span class="doc-meta-item" style="color:var(--accent-text);">Pinned</span>` : ""}
        </div>
      </header>
      <hr class="doc-divider-top" />
      <div class="viewer-body">
        ${
          hasContent
            ? blocksHtml
            : `<div class="viewer-empty-doc">This page has no content yet. Switch to <strong>Edit</strong> mode to start adding blocks.</div>`
        }
      </div>
    `;

    // Interactive checkboxes right inside View mode
    el.viewerContent.querySelectorAll("[data-view-todo]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const blk = page.blocks.find((b) => b.id === cb.dataset.viewTodo);
        if (!blk) return;
        blk.checked = cb.checked;
        cb.closest(".viewer-todo")?.classList.toggle("checked", blk.checked);
        persistState(true);
        if (state.mode === "split") renderEditor();
      });
    });

    // Copy buttons for code blocks
    el.viewerContent.querySelectorAll("[data-copy-code]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const blk = page.blocks.find((b) => b.id === btn.dataset.copyCode);
        if (!blk) return;
        try {
          await navigator.clipboard.writeText(blk.text || "");
          btn.textContent = "Copied!";
          setTimeout(() => (btn.textContent = "Copy"), 1600);
        } catch (_) {
          showToast("Could not access clipboard.");
        }
      });
    });

    // Table of contents outline
    if (headings.length >= 2) {
      el.outlineRail.classList.add("has-headings");
      el.outlineList.innerHTML = headings
        .map(
          (h) =>
            `<li><a class="outline-link level-${h.level}" href="#${h.id}" data-scroll-to="${h.id}">${escapeHtml(h.text)}</a></li>`
        )
        .join("");
      el.outlineList.querySelectorAll("[data-scroll-to]").forEach((link) => {
        link.addEventListener("click", (e) => {
          e.preventDefault();
          document.getElementById(link.dataset.scrollTo)?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
    } else {
      el.outlineRail.classList.remove("has-headings");
      el.outlineList.innerHTML = "";
    }
  }

  function renderAll() {
    ensureActivePage();
    renderSidebar();
    renderTopbar();
    renderEditor();
    renderViewer();
  }

  // Page & block mutations
  function addPage(templateKey = "blank") {
    const newPage = createPageFromTemplate(templateKey, state.activeWorkspaceId);
    state.pages.unshift(newPage);
    state.activePageId = newPage.id;
    state.rawMode = false;
    if (state.mode === "view") state.mode = "edit";
    if (filterMode === "archived") filterMode = "all";
    activeTagFilter = null;
    persistState();
    renderAll();
    closeAllModals();
    setTimeout(() => document.getElementById("docTitleInput")?.focus(), 20);
  }

  function duplicateActivePage() {
    const page = getActivePage();
    if (!page) return;
    const copy = JSON.parse(JSON.stringify(page));
    copy.id = uid("pg");
    copy.title = page.title ? `${page.title} (copy)` : "Untitled copy";
    copy.pinned = false;
    copy.createdAt = nowIso();
    copy.updatedAt = nowIso();
    copy.blocks = (copy.blocks || []).map((b) => ({ ...b, id: uid("blk") }));
    const idx = state.pages.findIndex((p) => p.id === page.id);
    state.pages.splice(idx + 1, 0, copy);
    state.activePageId = copy.id;
    persistState();
    renderAll();
    showToast("Page duplicated");
  }

  function togglePinPage(pageId) {
    const page = state.pages.find((p) => p.id === pageId);
    if (!page) return;
    page.pinned = !page.pinned;
    persistState();
    renderSidebar();
    renderTopbar();
    renderViewer();
  }

  function toggleArchiveActivePage() {
    const page = getActivePage();
    if (!page) return;
    page.archived = !page.archived;
    page.updatedAt = nowIso();
    persistState();
    renderAll();
    showToast(page.archived ? "Page moved to Archived" : "Page restored");
  }

  function deletePage(pageId) {
    const idx = state.pages.findIndex((p) => p.id === pageId);
    if (idx < 0) return;
    const [removed] = state.pages.splice(idx, 1);
    lastDeletedPage = { page: removed, index: idx };
    if (state.activePageId === pageId) {
      ensureActivePage();
    }
    persistState();
    renderAll();
    showToast(`Deleted "${removed.title || "Untitled page"}"`, "Undo", () => {
      if (!lastDeletedPage) return;
      state.pages.splice(lastDeletedPage.index, 0, lastDeletedPage.page);
      state.activePageId = lastDeletedPage.page.id;
      lastDeletedPage = null;
      persistState();
      renderAll();
    });
  }

  function addBlock(type, afterBlockId = null) {
    const page = getActivePage();
    if (!page) return;
    const newBlock = { id: uid("blk"), type, text: "" };
    if (type === "todo") newBlock.checked = false;
    if (type === "callout") newBlock.icon = "💡";
    if (type === "code") newBlock.lang = "javascript";
    if (type === "image") {
      newBlock.url = "";
      newBlock.caption = "";
    }

    if (afterBlockId) {
      const idx = page.blocks.findIndex((b) => b.id === afterBlockId);
      page.blocks.splice(idx + 1, 0, newBlock);
    } else {
      page.blocks.push(newBlock);
    }
    persistState(true);
    renderEditor();
    renderViewer();

    setTimeout(() => {
      const row = el.editorContent.querySelector(`.block-row[data-block-id="${newBlock.id}"]`);
      row?.querySelector("textarea, input[type='url']")?.focus();
    }, 10);
  }

  function deleteBlock(blockId) {
    const page = getActivePage();
    if (!page) return;
    page.blocks = page.blocks.filter((b) => b.id !== blockId);
    if (!page.blocks.length) {
      page.blocks.push({ id: uid("blk"), type: "paragraph", text: "" });
    }
    persistState(true);
    renderEditor();
    renderViewer();
  }

  function moveBlock(blockId, dir) {
    const page = getActivePage();
    if (!page) return;
    const idx = page.blocks.findIndex((b) => b.id === blockId);
    const next = idx + dir;
    if (idx < 0 || next < 0 || next >= page.blocks.length) return;
    const [blk] = page.blocks.splice(idx, 1);
    page.blocks.splice(next, 0, blk);
    persistState(true);
    renderEditor();
    renderViewer();
  }

  // Workspaces modal
  function renderWorkspacesModal() {
    el.workspaceList.innerHTML = state.workspaces
      .map((ws) => {
        const count = state.pages.filter((p) => p.workspaceId === ws.id && !p.archived).length;
        const isActive = ws.id === state.activeWorkspaceId;
        return `
          <div class="ws-row ${isActive ? "active" : ""}" data-ws-id="${ws.id}">
            <div class="ws-row-info" data-ws-select="${ws.id}">
              <span class="workspace-badge">${escapeHtml((ws.name || "W").charAt(0).toUpperCase())}</span>
              <div>
                <div class="ws-row-name">${escapeHtml(ws.name)}</div>
                <div class="ws-row-sub">${count} ${count === 1 ? "page" : "pages"}${isActive ? " · Active" : ""}</div>
              </div>
            </div>
            <div style="display:flex; gap:4px;">
              <button type="button" class="mini-icon-btn" data-ws-rename="${ws.id}" title="Rename workspace" aria-label="Rename workspace">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
              </button>
              ${
                state.workspaces.length > 1
                  ? `<button type="button" class="mini-icon-btn danger" data-ws-delete="${ws.id}" title="Delete workspace" aria-label="Delete workspace">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>
                    </button>`
                  : ""
              }
            </div>
          </div>`;
      })
      .join("");

    el.workspaceList.querySelectorAll("[data-ws-select]").forEach((node) => {
      node.addEventListener("click", () => {
        state.activeWorkspaceId = node.dataset.wsSelect;
        state.rawMode = false;
        activeTagFilter = null;
        ensureActivePage();
        persistState();
        renderAll();
        closeAllModals();
      });
    });

    el.workspaceList.querySelectorAll("[data-ws-rename]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ws = state.workspaces.find((w) => w.id === btn.dataset.wsRename);
        if (!ws) return;
        const nextName = prompt("Rename workspace:", ws.name);
        if (nextName && nextName.trim()) {
          ws.name = nextName.trim();
          persistState();
          renderWorkspacesModal();
          renderSidebar();
          renderTopbar();
        }
      });
    });

    el.workspaceList.querySelectorAll("[data-ws-delete]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const wsId = btn.dataset.wsDelete;
        const ws = state.workspaces.find((w) => w.id === wsId);
        if (!ws || state.workspaces.length <= 1) return;
        if (!confirm(`Delete workspace "${ws.name}" and all its pages?`)) return;
        state.workspaces = state.workspaces.filter((w) => w.id !== wsId);
        state.pages = state.pages.filter((p) => p.workspaceId !== wsId);
        if (state.activeWorkspaceId === wsId) {
          state.activeWorkspaceId = state.workspaces[0].id;
          ensureActivePage();
        }
        persistState();
        renderWorkspacesModal();
        renderAll();
        showToast(`Deleted workspace "${ws.name}"`);
      });
    });
  }

  // Search Modal
  function getSearchMatches(query) {
    const q = query.trim().toLowerCase();
    return state.pages
      .map((page) => {
        const ws = state.workspaces.find((w) => w.id === page.workspaceId);
        const bodyText = (page.blocks || []).map((b) => b.text || "").join(" ");
        const haystack = `${page.title || ""} ${page.subtitle || ""} ${(page.tags || []).join(" ")} ${bodyText}`.toLowerCase();
        if (q && !haystack.includes(q)) return null;
        return {
          page,
          wsName: ws?.name || "Workspace",
          snippet: page.subtitle || bodyText.slice(0, 90) || "Empty page"
        };
      })
      .filter(Boolean)
      .slice(0, 14);
  }

  function renderSearchResults() {
    const matches = getSearchMatches(el.searchModalInput.value);
    if (searchSelectedIndex >= matches.length) searchSelectedIndex = 0;

    if (!matches.length) {
      el.searchResults.innerHTML = `<div class="sidebar-empty">No matching pages found.</div>`;
      return;
    }

    el.searchResults.innerHTML = matches
      .map(
        (m, i) => `
        <button type="button" class="search-result-item ${i === searchSelectedIndex ? "selected" : ""}" data-search-page="${m.page.id}" data-search-ws="${m.page.workspaceId}">
          <div class="search-result-left">
            <span style="font-size:17px;">${escapeHtml(m.page.icon || "📄")}</span>
            <div style="min-width:0;">
              <div class="search-result-title">${escapeHtml(m.page.title || "Untitled page")}</div>
              <div class="search-result-snippet">${escapeHtml(m.snippet)}</div>
            </div>
          </div>
          <span class="search-result-ws">${escapeHtml(m.wsName)}</span>
        </button>`
      )
      .join("");

    el.searchResults.querySelectorAll("[data-search-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeWorkspaceId = btn.dataset.searchWs;
        state.activePageId = btn.dataset.searchPage;
        state.rawMode = false;
        persistState();
        renderAll();
        closeAllModals();
      });
    });
  }

  function openSearch() {
    closeAllModals();
    el.searchModal.classList.remove("hidden");
    el.searchModalInput.value = "";
    searchSelectedIndex = 0;
    renderSearchResults();
    setTimeout(() => el.searchModalInput.focus(), 10);
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function slugify(str) {
    return String(str || "page")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "page";
  }

  // Event bindings
  function initEvents() {
    // Emoji picker grid
    el.emojiGrid.innerHTML = ICONS.map(
      (ic) => `<button type="button" class="emoji-opt" data-emoji="${ic}" aria-label="Icon ${ic}">${ic}</button>`
    ).join("");
    el.emojiGrid.querySelectorAll("[data-emoji]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const page = getActivePage();
        if (!page) return;
        page.icon = btn.dataset.emoji;
        persistState(true);
        renderSidebar();
        renderEditor();
        renderViewer();
        el.emojiPopover.classList.add("hidden");
      });
    });

    // Sidebar toggle
    el.sidebarToggleBtn.addEventListener("click", () => {
      el.appShell.classList.toggle("sidebar-collapsed");
    });
    el.sidebarBackdrop.addEventListener("click", () => {
      el.appShell.classList.add("sidebar-collapsed");
    });

    // Mode buttons
    document.querySelectorAll(".mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mode = btn.dataset.mode;
        persistState();
        renderTopbar();
        renderViewer();
        if (state.mode !== "view") {
          setTimeout(() => resizeAllTextareas(el.editorContent), 10);
        }
      });
    });

    // Raw Markdown toggle
    el.rawMdToggleBtn.addEventListener("click", () => {
      if (!getActivePage() || state.mode === "view") return;
      state.rawMode = !state.rawMode;
      persistState();
      renderTopbar();
      renderEditor();
    });

    // Pin button in topbar
    el.pinPageBtn.addEventListener("click", () => {
      const page = getActivePage();
      if (page) togglePinPage(page.id);
    });

    // Page menu popover
    el.pageMenuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!getActivePage()) return;
      positionPopover(el.pageMenuPopover, el.pageMenuBtn);
    });

    el.menuDuplicatePage.addEventListener("click", () => {
      closePopovers();
      duplicateActivePage();
    });
    el.menuCopyMd.addEventListener("click", async () => {
      closePopovers();
      const page = getActivePage();
      if (!page) return;
      try {
        await navigator.clipboard.writeText(blocksToMarkdown(page));
        showToast("Copied page as Markdown");
      } catch (_) {
        showToast("Could not access clipboard");
      }
    });
    el.menuDownloadMd.addEventListener("click", () => {
      closePopovers();
      const page = getActivePage();
      if (!page) return;
      downloadFile(`${slugify(page.title)}.md`, blocksToMarkdown(page), "text/markdown;charset=utf-8");
      showToast("Downloaded Markdown file");
    });
    el.menuArchivePage.addEventListener("click", () => {
      closePopovers();
      toggleArchiveActivePage();
    });
    el.menuDeletePage.addEventListener("click", () => {
      closePopovers();
      const page = getActivePage();
      if (page) deletePage(page.id);
    });

    // Sidebar actions
    el.newPageBtn.addEventListener("click", () => addPage("blank"));
    el.openTemplatesBtn.addEventListener("click", () => {
      closeAllModals();
      el.templatesModal.classList.remove("hidden");
    });
    el.openSearchBtn.addEventListener("click", openSearch);

    document.querySelectorAll(".filter-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        filterMode = btn.dataset.filter;
        activeTagFilter = null;
        renderSidebar();
      });
    });

    el.tagFilterRow.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-tag]");
      if (!chip) return;
      const t = chip.dataset.tag;
      activeTagFilter = activeTagFilter === t ? null : t;
      renderSidebar();
    });

    // Workspace switcher modal
    const openWorkspacesModal = () => {
      closeAllModals();
      renderWorkspacesModal();
      el.workspacesModal.classList.remove("hidden");
      setTimeout(() => el.newWorkspaceNameInput.focus(), 20);
    };
    el.workspaceSwitcherBtn.addEventListener("click", openWorkspacesModal);
    el.manageWorkspacesFooterBtn.addEventListener("click", openWorkspacesModal);

    el.createWorkspaceForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = el.newWorkspaceNameInput.value.trim();
      if (!name) return;
      const newWs = { id: uid("ws"), name, createdAt: nowIso() };
      const welcomePage = createPageFromTemplate("blank", newWs.id);
      welcomePage.icon = "✨";
      welcomePage.title = `Welcome to ${name}`;
      welcomePage.subtitle = "Start adding notes, specs, and checklists to this workspace.";
      state.workspaces.push(newWs);
      state.pages.unshift(welcomePage);
      state.activeWorkspaceId = newWs.id;
      state.activePageId = welcomePage.id;
      state.rawMode = false;
      el.newWorkspaceNameInput.value = "";
      persistState();
      renderAll();
      closeAllModals();
      showToast(`Created workspace "${name}"`);
    });

    // Templates
    document.querySelectorAll("[data-template]").forEach((btn) => {
      btn.addEventListener("click", () => addPage(btn.dataset.template));
    });

    // Export / Import
    el.exportWorkspaceBtn.addEventListener("click", () => {
      downloadFile(
        `shinythunder-backup-${new Date().toISOString().slice(0, 10)}.json`,
        JSON.stringify(state, null, 2),
        "application/json"
      );
      showToast("Exported workspace backup (.json)");
    });

    el.importBtn.addEventListener("click", () => {
      el.importFileInput.value = "";
      el.importFileInput.click();
    });

    el.importFileInput.addEventListener("change", async () => {
      const file = el.importFileInput.files?.[0];
      if (!file) return;
      const text = await file.text();
      if (file.name.toLowerCase().endsWith(".json")) {
        try {
          const parsed = JSON.parse(text);
          if (!Array.isArray(parsed.workspaces) || !Array.isArray(parsed.pages)) {
            throw new Error("Invalid backup format");
          }
          state = parsed;
          ensureActivePage();
          persistState();
          renderAll();
          showToast("Workspace backup restored");
        } catch (_) {
          showToast("Invalid workspace JSON file");
        }
      } else {
        const title = file.name.replace(/\.(md|markdown|txt)$/i, "");
        const newPage = {
          id: uid("pg"),
          workspaceId: state.activeWorkspaceId,
          icon: "📥",
          title,
          subtitle: `Imported from ${file.name}`,
          tags: ["imported"],
          pinned: false,
          archived: false,
          createdAt: nowIso(),
          updatedAt: nowIso(),
          blocks: markdownToBlocks(text)
        };
        state.pages.unshift(newPage);
        state.activePageId = newPage.id;
        state.rawMode = false;
        persistState();
        renderAll();
        showToast(`Imported "${title}"`);
      }
    });

    // Image file upload inside editor
    el.imageFileInput.addEventListener("change", () => {
      const file = el.imageFileInput.files?.[0];
      const page = getActivePage();
      if (!file || !page || !pendingImageBlockId) return;
      const block = page.blocks.find((b) => b.id === pendingImageBlockId);
      pendingImageBlockId = null;
      if (!block) return;
      const reader = new FileReader();
      reader.onload = () => {
        block.url = String(reader.result || "");
        if (!block.caption) block.caption = file.name.replace(/\.[^.]+$/, "");
        persistState(true);
        renderEditor();
        renderViewer();
      };
      reader.readAsDataURL(file);
    });

    // Theme toggle
    el.themeToggleBtn.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
    });

    // Search input & keyboard nav
    el.searchModalInput.addEventListener("input", () => {
      searchSelectedIndex = 0;
      renderSearchResults();
    });
    el.searchModalInput.addEventListener("keydown", (e) => {
      const matches = getSearchMatches(el.searchModalInput.value);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        searchSelectedIndex = (searchSelectedIndex + 1) % Math.max(1, matches.length);
        renderSearchResults();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        searchSelectedIndex = (searchSelectedIndex - 1 + matches.length) % Math.max(1, matches.length);
        renderSearchResults();
      } else if (e.key === "Enter" && matches[searchSelectedIndex]) {
        e.preventDefault();
        const chosen = matches[searchSelectedIndex].page;
        state.activeWorkspaceId = chosen.workspaceId;
        state.activePageId = chosen.id;
        state.rawMode = false;
        persistState();
        renderAll();
        closeAllModals();
      }
    });

    // Modal close buttons & backdrop clicks
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById(btn.dataset.closeModal)?.classList.add("hidden");
      });
    });
    [el.workspacesModal, el.templatesModal, el.searchModal].forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.add("hidden");
      });
    });

    // Click outside popovers
    document.addEventListener("click", (e) => {
      if (!e.target.closest("#emojiPopover, #docEmojiBtn")) {
        el.emojiPopover.classList.add("hidden");
      }
      if (!e.target.closest("#pageMenuPopover, #pageMenuBtn")) {
        el.pageMenuPopover.classList.add("hidden");
      }
    });

    // Global shortcuts
    document.addEventListener("keydown", (e) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
      } else if (mod && e.key.toLowerCase() === "e") {
        e.preventDefault();
        state.mode = state.mode === "view" ? "edit" : "view";
        persistState();
        renderTopbar();
        renderViewer();
        if (state.mode !== "view") setTimeout(() => resizeAllTextareas(el.editorContent), 10);
      } else if (e.key === "Escape") {
        closeAllModals();
      }
    });

    // Responsive initial collapse on mobile
    if (window.innerWidth <= 768) {
      el.appShell.classList.add("sidebar-collapsed");
    }
  }

  // Initialize
  const savedTheme = localStorage.getItem(THEME_KEY) ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  applyTheme(savedTheme);
  initEvents();
  renderAll();
})();
