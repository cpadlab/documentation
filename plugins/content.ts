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
                return `export const contentDocs = ${JSON.stringify(docs, null, 2)};`;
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