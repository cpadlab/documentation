import type { ContentEntry } from "virtual:content-tree";

export interface FileNode {
    type: "file";
    name: string;
    slug: string;
    group: string;
}

export interface FolderNode {
    type: "folder";
    name: string;
    path: string;
    children: TreeNode[];
}

export type TreeNode = FolderNode | FileNode;

export function cleanName(value: string | undefined): string {
    return (value ?? "").trim();
}

export function extractFrontmatterName(content: string | undefined): string {
    
    if (!content) return "";

    const frontmatterMatch = content.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/);
    if (!frontmatterMatch) return "";

    const frontmatterBlock = frontmatterMatch[1];
    const nameMatch = frontmatterBlock.match(/^\s*name\s*:\s*(.+?)\s*$/m);
    if (!nameMatch) return "";

    return nameMatch[1].replace(/^["']|["']$/g, "").trim();

}

export function buildFilteredTree(docs: ContentEntry[]): TreeNode[] {

    const root: FolderNode = {
        type: "folder",
        name: "",
        path: "",
        children: [],
    };

    for (const doc of docs) {

        const cleanSlug = cleanName(doc.slug);
        const propertyName = extractFrontmatterName(doc.content);

        if (!cleanSlug || !propertyName) continue;

        const segments = cleanSlug.split("/").map((seg) => cleanName(seg)).filter(Boolean);

        if (segments.length === 0) continue;

        let currentFolder = root;
        let currentPath = "";

        for (let i = 0; i < segments.length - 1; i++) {
            
            const folderName = segments[i];
            currentPath = currentPath ? `${currentPath}/${folderName}` : folderName;

            let nextFolder = currentFolder.children.find(
                (child): child is FolderNode => child.type === "folder" && child.path === currentPath,
            );

            if (!nextFolder) {
                nextFolder = {
                    type: "folder",
                    name: folderName,
                    path: currentPath,
                    children: [],
                };
                currentFolder.children.push(nextFolder);
            }
        
            currentFolder = nextFolder;

        }

        currentFolder.children.push({
            type: "file",
            name: propertyName,
            slug: cleanSlug,
            group: cleanName(doc.group),
        });

    }

    function pruneEmpty(nodes: TreeNode[]): TreeNode[] {
        
        const result: TreeNode[] = [];

        for (const node of nodes) {
            
            const name = cleanName(node.name);
            if (!name) continue;

            if (node.type === "folder") {
                
                const validChildren = pruneEmpty(node.children);
                if (validChildren.length === 0) continue;
                result.push({
                    ...node,
                    name,
                    children: validChildren,
                });

            } else {
                result.push({
                    ...node,
                    name,
                });
            }
        }

        return result;

    }

    return pruneEmpty(root.children);

}

export function formatDisplayName(value: string): string {
    return value
        .replace(/[-_]+/g, " ")
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

export function collectFolderPaths(nodes: TreeNode[]): string[] {
    
    const paths: string[] = [];

    for (const node of nodes) {
        if (node.type === "folder") {
            paths.push(node.path, ...collectFolderPaths(node.children));
        }
    }

    return paths;
    
}

export function filterTreeByQuery(nodes: TreeNode[], query: string): TreeNode[] {

    const normalized = query.trim().toLowerCase();
    if (!normalized) return nodes;

    const result: TreeNode[] = [];

    for (const node of nodes) {
        if (node.type === "folder") {
            
            const folderMatches = formatDisplayName(node.name).toLowerCase().includes(normalized);
            const filteredChildren = folderMatches ? node.children : filterTreeByQuery(node.children, normalized);

            if (filteredChildren.length > 0) {
                result.push({
                    ...node,
                    children: filteredChildren,
                });
            }

        } else {
            const matches = node.name.toLowerCase().includes(normalized) || node.slug.toLowerCase().includes(normalized);
            if (matches) {
                result.push(node);
            }
        }
    }

    return result;

}