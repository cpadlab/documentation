import { useMemo } from "react";
import { contentDocs } from "virtual:content-tree";
import { buildFilteredTree, type TreeNode } from "@/lib/tree";
import { FileTreeNode } from "./tree";

interface NavigationProps {
    tree?: TreeNode[];
    openFolders: Set<string>;
    onToggleFolder: (path: string, open: boolean) => void;
    onSelect?: (slug: string) => void;
    hasSearch?: boolean;
}

export const Navigation = ({ tree: providedTree, openFolders, onToggleFolder, onSelect, hasSearch = false }: NavigationProps) => {
    
    const defaultTree = useMemo(() => buildFilteredTree(contentDocs), []);
    const tree = providedTree ?? defaultTree;

    if (tree.length === 0) {
        return (
            <p className="px-8 pt-4 text-sm text-muted-foreground">{hasSearch ? "No results found." : "No files available."}</p>
        );
    }

    return (
        <nav className="flex flex-col p-8 pt-2" aria-label="File tree">
            {tree.map((node) => (
                <FileTreeNode key={node.type === "folder" ? node.path : node.slug} node={node} openFolders={openFolders} onToggleFolder={onToggleFolder} onSelect={onSelect} />
            ))}
        </nav>
    );
};