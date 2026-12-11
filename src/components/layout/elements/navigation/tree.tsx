
import { cleanName, type TreeNode } from "@/lib/tree";
import { FolderTreeNode } from "./folder";
import { FileTreeItem } from "./file";

interface FileTreeNodeProps {
    node: TreeNode;
    openFolders: Set<string>;
    onToggleFolder: (path: string, open: boolean) => void;
    onSelect?: (slug: string) => void;
}

export function FileTreeNode({ node, openFolders, onToggleFolder, onSelect }: FileTreeNodeProps) {
    
    if (!cleanName(node.name)) return null;

    if (node.type === "folder") {
        if (node.children.length === 0) return null;
        return (
            <FolderTreeNode node={node} openFolders={openFolders} onToggleFolder={onToggleFolder} onSelect={onSelect} />
        );
    }

    return (
        <FileTreeItem node={node} onSelect={onSelect} />
    );
}
