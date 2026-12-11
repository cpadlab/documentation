
import { Button } from "@/components/ui/button";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";
import { FileTextIcon } from "lucide-react";
import { useContent } from "@/context/content";
import type { FileNode } from "@/lib/tree";

interface FileTreeItemProps {
    node: FileNode;
    onSelect?: (slug: string) => void;
}

export function FileTreeItem({ node, onSelect }: FileTreeItemProps) {
    
    const { slug: currentSlug, selectBySlug } = useContent();
    const isSelected = currentSlug === node.slug;

    const handleClick = () => {
        selectBySlug(node.slug);
        onSelect?.(node.slug);
    };

    return (
        <ContextMenu>
            
            <ContextMenuTrigger>
                <div>
                    <Button onClick={handleClick} variant={isSelected ? "secondary" : "ghost"} size="sm" className="w-full justify-start font-normal">
                        <span className="truncate">{node.name}</span>
                    </Button>
                </div>
            </ContextMenuTrigger>

            <ContextMenuContent>
                <ContextMenuItem className="cursor-pointer" onClick={handleClick}>
                    <FileTextIcon />
                    <span>Open File</span>
                </ContextMenuItem>
            </ContextMenuContent>

        </ContextMenu>
    );
}
