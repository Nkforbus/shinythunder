# shinythunder

A calm, zero-dependency workspace where users can **add**, **edit**, and **view** documents, checklists, and notes directly in the browser.

## Features

- **Multiple workspaces & pages** — Create, switch, rename, and delete workspaces; add blank pages or start from templates (*Project brief*, *Task checklist*, *Meeting notes*).
- **Edit / Split / View modes** — Toggle between a focused block editor, side-by-side live split preview, and a clean reading view (`⌘E` / `Ctrl+E`).
- **Structured block editor** — Add, reorder (drag & drop or arrow buttons), and delete headings, paragraphs, interactive checklists, bullet/numbered lists, callouts, quotes, code blocks, images (URL or local upload), and dividers.
- **Markdown sync** — Edit inline formatting (`**bold**`, `*italic*`, `` `code` ``, `[link](url)`) or switch to the raw **Markdown** source editor.
- **Organization & search** — Pin pages, archive/restore, tag filtering, undo delete toast, and instant cross-workspace search (`⌘K` / `Ctrl+K`).
- **Import, export & persistence** — Auto-saves to `localStorage`; export/import full JSON backups or copy/download individual pages as `.md`.
- **Light & dark themes** — Responsive layout with a collapsible mobile sidebar and automatic heading outline in View mode.

## Run locally

Open [index.html](index.html) directly in a browser, or serve it locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.
