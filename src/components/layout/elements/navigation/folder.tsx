
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";
import { ChevronDownIcon, FolderIcon } from "lucide-react";
import { formatDisplayName } from "@/lib/tree";
import type { FolderNode } from "@/lib/tree";
import { FileTreeNode } from "./tree";

interface FolderTreeNodeProps {
    node: FolderNode;
    onSelect?: (slug: string) => void;
}

export function FolderTreeNode({ node, onSelect }: FolderTreeNodeProps) {
    
    const [open, setOpen] = useState(true);

    return (
        <ContextMenu>
            <Collapsible open={open} onOpenChange={setOpen}>
                
                <ContextMenuTrigger>
                    <div>
                        <CollapsibleTrigger render={ <Button variant="ghost" size="sm" className="w-full justify-start font-medium truncate aria-expanded:bg-transparent aria-expanded:hover:bg-muted" /> }>
                            <ChevronDownIcon />
                            <FolderIcon />
                            <span className="truncate">{formatDisplayName(node.name)}</span>
                        </CollapsibleTrigger>
                    </div>
                </ContextMenuTrigger>

                <CollapsibleContent>
                    <div className="ml-4 flex flex-col border-l border-border pl-4">
                        {node.children.map((child) => (
                            <FileTreeNode key={ child.type === "folder" ? child.path : child.slug } node={child} onSelect={onSelect} />
                        ))}
                    </div>
                </CollapsibleContent>

            </Collapsible>

            <ContextMenuContent>
                {open ? (
                        <ContextMenuItem className="cursor-pointer" disabled={!open} onClick={() => setOpen(false)}>
                            <FolderIcon />
                            <span>Close Folder</span>
                        </ContextMenuItem>
                    ) : (
                        <ContextMenuItem className="cursor-pointer" disabled={open} onClick={() => setOpen(true)}>
                        <FolderIcon />
                        <span>Open Folder</span>
                    </ContextMenuItem>
                    )
                }
            </ContextMenuContent>

        </ContextMenu>
    );
}
