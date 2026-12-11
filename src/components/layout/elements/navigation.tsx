import { useMemo } from "react";
import { contentDocs } from "virtual:content-tree";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { buildFilteredTree, cleanName, formatDisplayName, type TreeNode } from "@/lib/tree";
import { ChevronDownIcon } from "lucide-react";
import { useContent } from "@/context/content";

function FileTreeNode({ node, onSelect }: { node: TreeNode; onSelect?: (slug: string) => void; }) {

    const { slug: currentSlug, selectBySlug } = useContent();

    if (!cleanName(node.name)) return null;

    if (node.type === "folder") {
        
        if (node.children.length === 0) return null;

        return (
            <Collapsible defaultOpen>
                <CollapsibleTrigger render={<Button variant="ghost" size="sm" className="w-full justify-start font-medium truncate" />}>
                    <ChevronDownIcon />
                    <span>{formatDisplayName(node.name)}</span>
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <div className="ml-4 flex flex-col">
                        {node.children.map((child) => (
                            <FileTreeNode key={child.type === "folder" ? child.path : child.slug} node={child} onSelect={onSelect} />
                        ))}
                    </div>
                </CollapsibleContent>
            </Collapsible>
        );

    }

    const isSelected = currentSlug === node.slug;

    const handleClick = () => {
        selectBySlug(node.slug);
        onSelect?.(node.slug);
    };

    return (
        <Button onClick={handleClick} variant={isSelected ? "secondary" : "ghost"} size="sm" className="w-full justify-start font-normal">
            <span className="truncate">{node.name}</span>
        </Button>
    );

}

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