# Documentation

Lightweight Markdown documentation platform built with **Vite**, **React**, **TypeScript**, **Tailwind CSS**, **shadcn/ui**, and **Typeset**.

Point `CONTENT_DIR` to any folder of `.md` files and the Vite plugin builds the navigation tree, resolves used Lucide icons, and splits each document into its own on-demand chunk.

## Features

- **Automatic file tree:** Scans `CONTENT_DIR` via `virtual:content-tree` and builds a collapsible folder/file sidebar.
- **Frontmatter metadata:** Supports `name`, `icon` (any Lucide icon name, falling back to a default file icon), and `warning: true`.
- **On-demand loading & Skeletons:** Only lightweight metadata is bundled upfront; Markdown content is lazy-loaded per document, cached in memory, and displays a skeleton while loading.
- **Typeset + GFM Markdown:** Renders headings, lists, task lists, blockquotes, code blocks, footnotes, and horizontally scrollable tables (`typeset-scroll`) via `react-markdown` and `remark-gfm`.
- **Cross-file navigation & clean URLs:** Path-based SPA routing (e.g. `/documentation/markdown-showcase`) and automatic resolution of relative/absolute `.md` links without page reloads.
- **Right-side Table of Contents:** Minimalist heading indicator on the right edge with active-section tracking and hover title menu.
- **Quick Open (`Ctrl+K` / `Cmd+K`):** Command palette (`cmdk`) to jump to any file by name or path.
- **Persistent Theme:** Light/Dark/System theme persisted in `localStorage`.

## Getting Started

```bash
npm install
cp .env.example .env
npm run dev
```

### Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `CONTENT_DIR` | `example` | Directory containing your `.md` documentation files (used at dev/build time) |
| `PORT` | `8080` | Host port exposed by `docker-compose.yml` |

### Scripts

- `npm run dev` — Start the Vite development server.
- `npm run build` — Type-check (`tsc -b`) and build production assets into `dist/`.
- `npm run lint` — Run `oxlint`.
- `npm run preview` — Preview the production build locally.

## Frontmatter Format

Every `.md` file must include a `name` property in its YAML frontmatter to appear in the navigation tree:

```markdown
---
name: Qdrant
icon: cpu
warning: true
---

Your Markdown content here.
```

- `name` (required): Display title in the sidebar and page header.
- `icon` (optional): Lucide icon name (e.g. `book-open`, `database`, `shield`). Only icons referenced in your docs are bundled.
- `warning` (optional): Set to `true` to show a warning indicator next to the file in the sidebar.

## Production with Docker Compose

Build and serve the static SPA with Nginx (`node:26-alpine` builder + `nginx:alpine` with SPA fallback):

```bash
CONTENT_DIR=example PORT=8080 docker compose up --build -d
```

## Project Structure

```text
├── example/                 # Sample Markdown documentation
├── plugins/content.ts       # Vite plugin for virtual:content-tree & lazy doc chunks
├── src/
│   ├── components/
│   │   ├── blocks/          # Render, TableOfContents, EmptyDocs
│   │   ├── layout/          # Resizable layout, navigation tree, options, Quick Open
│   │   └── ui/              # shadcn/ui primitives
│   ├── context/             # ContentProvider & ThemeProvider
│   ├── lib/                 # Tree builder & TOC heading utilities
│   └── styles/              # global.css & typeset.css
├── Dockerfile
├── docker-compose.yml
└── nginx.conf
```
