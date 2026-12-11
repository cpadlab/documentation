import { useMemo } from "react";
import { contentDocs } from "virtual:content-tree";
import { buildFilteredTree, type TreeNode } from "@/lib/tree";
import { FileTreeNode } from "./tree";

interface NavigationProps {
    tree?: TreeNode[];
    openFolders: Set<string>;
    onToggleFolder: (path: string, open: boolean) => void;
    onSelect?: (slug: string) => void;
}

export const Navigation = ({ tree: providedTree, openFolders, onToggleFolder, onSelect }: NavigationProps) => {
    
    const defaultTree = useMemo(() => buildFilteredTree(contentDocs), []);
    const tree = providedTree ?? defaultTree;

    if (tree.length === 0) {
        return null;
    }

    return (
        <nav className="flex flex-col p-3" aria-label="File tree">
            {tree.map((node) => (
                <FileTreeNode key={node.type === "folder" ? node.path : node.slug} node={node} openFolders={openFolders} onToggleFolder={onToggleFolder} onSelect={onSelect} />
            ))}
        </nav>
    );
};