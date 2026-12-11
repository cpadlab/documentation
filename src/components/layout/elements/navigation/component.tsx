import { useMemo } from "react";
import { contentDocs } from "virtual:content-tree";
import { buildFilteredTree } from "@/lib/tree";
import { FileTreeNode } from "./tree";


export const Navigation = ({ onSelect }: { onSelect?: (slug: string) => void; }) => {
    
    const tree = useMemo(() => buildFilteredTree(contentDocs), []);

    if (tree.length === 0) {
        return null;
    }

    return (
        <nav className="flex flex-col p-3" aria-label="File tree">
            {tree.map((node) => (
                <FileTreeNode key={node.type === "folder" ? node.path : node.slug} node={node} onSelect={onSelect} />
            ))}
        </nav>
    );
};