import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

export interface ContentEntry {
    group: string;
    slug: string;
    content: string;
}

export function readContentTree(rootDir: string, currentDir = rootDir): ContentEntry[] {

    if (!fs.existsSync(currentDir)) {
        return [];
    }

    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    const files: ContentEntry[] = [];

    for (const entry of entries) {

        const fullPath = path.join(currentDir, entry.name);

        if (entry.isDirectory()) {
            files.push(...readContentTree(rootDir, fullPath));
            continue;
        }

        if (entry.isFile() && entry.name.endsWith(".md")) {

            const content = fs.readFileSync(fullPath, "utf-8");
            const relativePath = path.relative(rootDir, fullPath).split(path.sep).join("/");
            const slug = relativePath.replace(/\.md$/i, "");
            const parts = slug.split("/");
            const group = parts.length > 1 ? parts[0] : "default";

            files.push({
                group,
                slug,
                content,
            });

        }
    }

    return files.sort((a, b) => a.slug.localeCompare(b.slug));

}

function extractIconName(content: string): string {
    const frontmatterMatch = content.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/);
    if (!frontmatterMatch) return "";

    const iconMatch = frontmatterMatch[1].match(/^\s*icon\s*:\s*(.+?)\s*$/m);
    if (!iconMatch) return "";

    const raw = iconMatch[1].replace(/^["']|["']$/g, "").trim();
    if (!raw) return "";

    return raw
        .replace(/Icon$/, "")
        .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
        .replace(/[\s_]+/g, "-")
        .toLowerCase();
}

function resolveUsedIcons(docs: ContentEntry[]): string[] {
    const iconsDir = path.resolve(process.cwd(), "node_modules/lucide-react/dist/esm/icons");
    const unique = new Set<string>();

    for (const doc of docs) {
        const iconName = extractIconName(doc.content);
        if (!iconName) continue;
        if (fs.existsSync(path.join(iconsDir, `${iconName}.mjs`))) {
            unique.add(iconName);
        }
    }

    return [...unique].sort();
}

export function contentTreePlugin(envDir: string): Plugin {
  
    const virtualModuleId = "virtual:content-tree";
    const resolvedVirtualModuleId = "\0" + virtualModuleId;

    return {
        name: "content-tree-plugin",
        resolveId(id) {
            if (id === virtualModuleId) {
                return resolvedVirtualModuleId;
            }
        },
        load(id) {
            if (id === resolvedVirtualModuleId) {
                const targetDir = path.resolve(process.cwd(), envDir);
                const docs = readContentTree(targetDir);
                const usedIcons = resolveUsedIcons(docs);

                const iconImports = usedIcons
                    .map((name, i) => `import Icon${i} from "lucide-react/icons/${name}";`)
                    .join("\n");
                const iconMap = usedIcons
                    .map((name, i) => `  ${JSON.stringify(name)}: Icon${i}`)
                    .join(",\n");

                return [
                    iconImports,
                    `export const contentDocs = ${JSON.stringify(docs, null, 2)};`,
                    `export const contentIcons = {\n${iconMap}\n};`,
                ].filter(Boolean).join("\n\n");
            }
        },
        configureServer(server) {
            const targetDir = path.resolve(process.cwd(), envDir);
            server.watcher.add(targetDir);
            server.watcher.on("all", (_event, filePath) => {
                if (filePath.startsWith(targetDir) && filePath.endsWith(".md")) {
                    const mod = server.moduleGraph.getModuleById(resolvedVirtualModuleId);
                    if (mod) {
                        server.moduleGraph.invalidateModule(mod);
                    }
                }
            });
        },
    };
    
}