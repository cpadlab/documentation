
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";
import { ChevronDownIcon, FolderIcon } from "lucide-react";
import { formatDisplayName } from "@/lib/tree";
import type { FolderNode } from "@/lib/tree";
import { FileTreeNode } from "./tree";

interface FolderTreeNodeProps {
    node: FolderNode;
    openFolders: Set<string>;
    onToggleFolder: (path: string, open: boolean) => void;
    onSelect?: (slug: string) => void;
}

export function FolderTreeNode({ node, openFolders, onToggleFolder, onSelect }: FolderTreeNodeProps) {
    
    const open = openFolders.has(node.path);

    return (
        <ContextMenu>
            <Collapsible open={open} onOpenChange={(nextOpen) => onToggleFolder(node.path, nextOpen)}>
                
                <ContextMenuTrigger>
                    <div>
                        <CollapsibleTrigger render={ <Button variant="ghost" size="sm" className="w-full justify-start font-medium truncate aria-expanded:bg-transparent aria-expanded:hover:bg-muted" /> }>
                            <ChevronDownIcon className={cn("transition-transform duration-200", !open && "-rotate-90")} />
                            <FolderIcon />
                            <span className="truncate">{formatDisplayName(node.name)}</span>
                        </CollapsibleTrigger>
                    </div>
                </ContextMenuTrigger>

                <CollapsibleContent>
                    <div className="ml-4 flex flex-col border-l border-border pl-2">
                        {node.children.map((child) => (
                            <FileTreeNode key={ child.type === "folder" ? child.path : child.slug } node={child} openFolders={openFolders} onToggleFolder={onToggleFolder} onSelect={onSelect} />
                        ))}
                    </div>
                </CollapsibleContent>

            </Collapsible>

            <ContextMenuContent>
                {open ? (
                        <ContextMenuItem className="cursor-pointer" disabled={!open} onClick={() => onToggleFolder(node.path, false)}>
                            <FolderIcon />
                            <span>Close Folder</span>
                        </ContextMenuItem>
                    ) : (
                        <ContextMenuItem className="cursor-pointer" disabled={open} onClick={() => onToggleFolder(node.path, true)}>
                        <FolderIcon />
                        <span>Open Folder</span>
                    </ContextMenuItem>
                    )
                }
            </ContextMenuContent>

        </ContextMenu>
    );
}
