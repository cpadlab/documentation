# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-12

### Added

- **Automatic Content Tree (`plugins/content.ts`):** Vite plugin (`virtual:content-tree`) that scans `CONTENT_DIR` for `.md` files, extracts frontmatter metadata (`name`, `icon`, `warning`), bundles only referenced Lucide icons, and splits each document into an on-demand lazy chunk.
- **Markdown Renderer (`src/components/blocks/render.tsx`):** Renders GFM Markdown (`react-markdown` + `remark-gfm`) styled with Typeset (`src/styles/typeset.css`), horizontal table scrolling (`typeset-scroll`), cross-file SPA links, external link indicators, and an article loading skeleton (`src/components/ui/skeleton.tsx`).
- **Empty State (`src/components/blocks/empty.tsx`):** Dedicated empty-state component (`EmptyDocs`) when no Markdown files are available.
- **Table of Contents (`src/components/blocks/toc.tsx`):** Minimalist right-side heading indicator with active-section scroll tracking and hover title menu.
- **Navigation & Search (`src/components/layout/elements/navigation/`):** Resizable sidebar with folder/file tree, search toolbar (`InputGroup`), global collapse/expand all, folder/panel context menus, and warning indicators.
- **Quick Open (`src/components/layout/elements/command.tsx`):** Lazy-loaded `CommandDialog` (`cmdk`) with `Ctrl+K` / `Cmd+K` shortcut to jump to any file.
- **Theme & Options (`src/context/theme.tsx`, `src/components/layout/elements/options.tsx`):** Persistent Light/Dark/System theme (`localStorage`) and shared top-right dropdown and right-panel context menu.
- **Path-based SPA Routing (`src/context/content.tsx`):** Clean URL routing (`/group/path/doc`) with browser history support and in-memory document caching.
- **Production Docker Setup:** Multi-stage `Dockerfile` (`node:26-alpine` + `nginx:alpine`), `nginx.conf` with SPA fallback, `docker-compose.yml` with `CONTENT_DIR` and `PORT`, `.dockerignore`, and `.env.example`.
