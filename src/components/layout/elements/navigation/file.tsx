
import { Button } from "@/components/ui/button";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";
import { FileIcon, FileTextIcon, TriangleExclamationPointIcon } from "lucide-react";
import { DynamicIcon, dynamicIconImports, type IconName } from "lucide-react/dynamic";
import { useContent } from "@/context/content";
import type { FileNode } from "@/lib/tree";

function resolveLucideIconName(raw: string | undefined): IconName | null {
    
    const trimmed = (raw ?? "").trim();
    if (!trimmed) return null;

    const normalized = trimmed
        .replace(/Icon$/, "")
        .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
        .replace(/[\s_]+/g, "-")
        .toLowerCase();

    return normalized in dynamicIconImports ? (normalized as IconName) : null;
    
}

interface FileTreeItemProps {
    node: FileNode;
    onSelect?: (slug: string) => void;
}

export function FileTreeItem({ node, onSelect }: FileTreeItemProps) {
    
    const { slug: currentSlug, selectBySlug } = useContent();
    const isSelected = currentSlug === node.slug;
    const iconName = resolveLucideIconName(node.icon);

    const handleClick = () => {
        selectBySlug(node.slug);
        onSelect?.(node.slug);
    };

    return (
        <ContextMenu>
            
            <ContextMenuTrigger>
                <div>
                    <Button onClick={handleClick} variant={isSelected ? "secondary" : "ghost"} size="sm" className="w-full justify-start font-normal">
                        {iconName ? (
                            <DynamicIcon name={iconName} fallback={() => <FileIcon />} />
                        ) : (
                            <FileIcon />
                        )}
                        <span className="truncate">{node.name}</span>
                        {node.warning && <TriangleExclamationPointIcon className="ml-auto text-destructive" />}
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
