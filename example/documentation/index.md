---
name: Project Overview
icon: book-open
---

This is a **lightweight Markdown documentation rendering platform** built to turn a plain folder of `.md` files into a clean, fast, and navigable web app with minimal configuration.

> Point `CONTENT_DIR` in `.env` to any directory of Markdown files and the Vite plugin builds the entire navigation tree automatically.

---

## What This Project Does

- **Zero-config file tree:** Scans your `.md` files at build/dev time via `virtual:content-tree` and builds a nested folder/file sidebar.
- **Frontmatter properties:**
  - `name`: Display title in the sidebar and page header.
  - `icon`: Any Lucide icon name (falls back to a default file icon if omitted).
  - `warning: true`: Highlights items needing attention with a destructive indicator.
- **Clean SPA URLs:** Every document is addressable by its path (for example, `/documentation/markdown-showcase`) without full-page reloads.
- **Typeset + GFM Markdown:** Renders headings, lists, task lists, blockquotes, code blocks, footnotes, and responsive tables using `react-markdown`, `remark-gfm`, and `typeset.css`.
- **Quick navigation & theming:** Includes sidebar search, **Quick Open** (`Ctrl+K` / `Cmd+K`), context menus, and persistent Light/Dark theme support.

---

## Explore

- See every supported element in [Markdown Showcase](./markdown-showcase.md).
- Check out [Links & Portfolio](../cpadlab/links.md) and [Blog Posts](../cpadlab/blog-posts.md).
