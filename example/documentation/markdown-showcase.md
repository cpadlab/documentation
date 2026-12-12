---
name: Markdown Showcase
icon: sparkles
warning: true
---

This page demonstrates **everything** supported by this documentation platform: standard Markdown, GitHub Flavored Markdown (`remark-gfm`), **Typeset** typography, and internal/external link handling.

---

## Headings

# Heading 1
## Heading 2
### Heading 3
#### Heading 4
##### Heading 5
###### Heading 6

---

## Text Formatting

Regular paragraph text with **bold**, *italic*, ***bold and italic***, ~~strikethrough~~, and `inline code`.

You can also combine `inline-code` inside **bold** or *italic* text, or link directly to [Project Overview](./index.md).

---

## Blockquotes

> A simple blockquote for callouts, notes, or important context.

> Nested blockquotes work too:
>
> > Keep your documentation close to your code and versioned in Git.

---

## Lists & Task Lists

### Unordered List

- First item
- Second item
  - Nested bullet A
  - Nested bullet B
- Third item

### Ordered List

1. Point `CONTENT_DIR` to your Markdown folder.
2. Add frontmatter (`name`, `icon`, `warning`).
3. Run `npm run dev` to preview live.

### Task List (GFM)

- [x] File-tree sidebar with search and collapsible folders
- [x] Path-based routing and cross-file links
- [x] Persistent Light/Dark theme switcher
- [x] Quick Open command palette (`Ctrl+K` / `Cmd+K`)
- [ ] Add custom MDX/interactive widgets if needed

---

## Code Blocks

### TypeScript

```ts
export interface FileNode {
  type: "file";
  name: string;
  slug: string;
  icon: string;
  warning: boolean;
}
```

### CSS

```css
.typeset {
  --typeset-size: 1em;
  --typeset-leading: 1.75;
  --typeset-flow: 1.25em;
}
```

### Shell

```bash
npm run dev
npm run build && npm run lint
```

---

## Tables (GFM)

Tables are automatically wrapped in `.typeset-scroll` so wide content scrolls horizontally without breaking the layout:

| Feature | Implementation | Location | Shortcut / Trigger |
| --- | --- | --- | --- |
| Quick Open | `CommandDialog` + `cmdk` | `elements/command.tsx` | `Ctrl+K` / `Cmd+K` |
| Theme Context | `localStorage` + `.dark` | `context/theme.tsx` | Top-right menu |
| Markdown Render | `react-markdown` + `remark-gfm` | `blocks/render.tsx` | Automatic |
| Tree Builder | Frontmatter + Vite plugin | `lib/tree.ts` | Build / HMR |

---

## Links & References

- **Internal relative link:** [Project Overview](./index.md)
- **Internal absolute link:** [CPadLab Links](/cpadlab/links)
- **External link:** [GitHub @cpadlab](https://github.com/cpadlab/)
- **Autolink:** https://cpadlab.github.io/

---

## Footnotes (GFM)

Here is a sentence with a footnote reference[^1] and another one[^typeset].

[^1]: Footnotes are parsed automatically by `remark-gfm`.
[^typeset]: Styled cleanly by `src/styles/typeset.css`.
