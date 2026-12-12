import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

export interface ContentEntry {
    group: string;
    slug: string;
    name: string;
    icon: string;
    warning: boolean;
}

interface ScannedDoc {
    entry: ContentEntry;
    filePath: string;
}

function extractFrontmatterValue(content: string, key: string): string {
    const frontmatterMatch = content.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/);
    if (!frontmatterMatch) return "";

    const match = frontmatterMatch[1].match(new RegExp(`^\\s*${key}\\s*:\\s*(.+?)\\s*$`, "m"));
    if (!match) return "";

    return match[1].replace(/^["']|["']$/g, "").trim();
}

function normalizeIconName(raw: string): string {
    if (!raw) return "";
    return raw.replace(/Icon$/, "").replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/[\s_]+/g, "-").toLowerCase();
}

function scanContentTree(rootDir: string, currentDir = rootDir): ScannedDoc[] {
    if (!fs.existsSync(currentDir)) return [];

    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    const files: ScannedDoc[] = [];

    for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name);

        if (entry.isDirectory()) {
            files.push(...scanContentTree(rootDir, fullPath));
            continue;
        }

        if (entry.isFile() && entry.name.endsWith(".md")) {
            const content = fs.readFileSync(fullPath, "utf-8");
            const relativePath = path.relative(rootDir, fullPath).split(path.sep).join("/");
            const slug = relativePath.replace(/\.md$/i, "");
            const parts = slug.split("/");
            const group = parts.length > 1 ? parts[0] : "default";

            files.push({
                entry: {
                    group,
                    slug,
                    name: extractFrontmatterValue(content, "name"),
                    icon: normalizeIconName(extractFrontmatterValue(content, "icon")),
                    warning: extractFrontmatterValue(content, "warning").toLowerCase() === "true",
                },
                filePath: fullPath,
            });
        }
    }

    return files.sort((a, b) => a.entry.slug.localeCompare(b.entry.slug));
}

function resolveUsedIcons(docs: ContentEntry[]): string[] {
    const iconsDir = path.resolve(process.cwd(), "node_modules/lucide-react/dist/esm/icons");
    const unique = new Set<string>();

    for (const doc of docs) {
        if (!doc.icon) continue;
        if (fs.existsSync(path.join(iconsDir, `${doc.icon}.mjs`))) {
            unique.add(doc.icon);
        }
    }

    return [...unique].sort();
}

export function contentTreePlugin(envDir: string): Plugin {
    const virtualModuleId = "virtual:content-tree";
    const resolvedVirtualModuleId = "\0" + virtualModuleId;
    const docPrefix = "virtual:content-doc/";
    const resolvedDocPrefix = "\0" + docPrefix;

    let slugToFile = new Map<string, string>();

    return {
        name: "content-tree-plugin",
        resolveId(id) {
            if (id === virtualModuleId) return resolvedVirtualModuleId;
            if (id.startsWith(docPrefix)) return "\0" + id;
        },
        load(id) {
            if (id === resolvedVirtualModuleId) {
                const targetDir = path.resolve(process.cwd(), envDir);
                const scanned = scanContentTree(targetDir);
                slugToFile = new Map(scanned.map((item) => [item.entry.slug, item.filePath]));

                const docs = scanned.map((item) => item.entry);
                const usedIcons = resolveUsedIcons(docs);

                const iconImports = usedIcons
                    .map((name, i) => `import Icon${i} from "lucide-react/icons/${name}";`)
                    .join("\n");
                const iconMap = usedIcons
                    .map((name, i) => `  ${JSON.stringify(name)}: Icon${i}`)
                    .join(",\n");
                const loaderMap = docs
                    .map((doc) => `  ${JSON.stringify(doc.slug)}: () => import(${JSON.stringify(docPrefix + doc.slug)})`)
                    .join(",\n");

                return [
                    iconImports,
                    `export const contentDocs = ${JSON.stringify(docs, null, 2)};`,
                    `export const contentLoaders = {\n${loaderMap}\n};`,
                    `export const contentIcons = {\n${iconMap}\n};`,
                ].filter(Boolean).join("\n\n");
            }

            if (id.startsWith(resolvedDocPrefix)) {
                const slug = id.slice(resolvedDocPrefix.length);
                const targetDir = path.resolve(process.cwd(), envDir);
                const filePath = slugToFile.get(slug) ?? path.join(targetDir, `${slug}.md`);

                if (!fs.existsSync(filePath)) return "export default \"\";";
                const content = fs.readFileSync(filePath, "utf-8");
                return `export default ${JSON.stringify(content)};`;
            }
        },
        configureServer(server) {
            const targetDir = path.resolve(process.cwd(), envDir);
            server.watcher.add(targetDir);
            server.watcher.on("all", (_event, filePath) => {
                if (filePath.startsWith(targetDir) && filePath.endsWith(".md")) {
                    const treeMod = server.moduleGraph.getModuleById(resolvedVirtualModuleId);
                    if (treeMod) server.moduleGraph.invalidateModule(treeMod);

                    const relativePath = path.relative(targetDir, filePath).split(path.sep).join("/");
                    const slug = relativePath.replace(/\.md$/i, "");
                    const docMod = server.moduleGraph.getModuleById(resolvedDocPrefix + slug);
                    if (docMod) server.moduleGraph.invalidateModule(docMod);
                }
            });
        },
    };
}
