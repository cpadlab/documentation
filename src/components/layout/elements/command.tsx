import { useEffect, useMemo } from "react";
import { FileIcon } from "lucide-react";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { useContent } from "@/context/content";
import { extractFrontmatterName, formatDisplayName } from "@/lib/tree";

interface QuickOpenCommandProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function QuickOpenCommand({ open, onOpenChange }: QuickOpenCommandProps) {
    
    const { docs, slug: currentSlug, selectBySlug } = useContent();

    useEffect(() => {
        
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                onOpenChange(!open);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);

    }, [open, onOpenChange]);

    const items = useMemo(
        () =>
            docs
                .map((doc) => ({
                    slug: doc.slug,
                    name:
                        extractFrontmatterName(doc.content) ||
                        formatDisplayName(doc.slug.split("/").pop() ?? doc.slug),
                    group: doc.group,
                }))
                .filter((item) => Boolean(item.slug && item.name)),
        [docs],
    );

    const handleSelect = (targetSlug: string) => {
        selectBySlug(targetSlug);
        onOpenChange(false);
    };

    return (
        <CommandDialog open={open} onOpenChange={onOpenChange} title="Quick Open" description="Search and open a documentation file.">
            <Command>
                <CommandInput placeholder="Type a file name or path..." />
                <CommandList>
                    <CommandEmpty>No results found.</CommandEmpty>
                    <CommandGroup heading="Files">
                        {items.map((item) => (
                            <CommandItem key={item.slug} value={`${item.name} ${item.slug}`} onSelect={() => handleSelect(item.slug)} data-checked={currentSlug === item.slug}>
                                <FileIcon />
                                <span className="shrink-0">{item.name}</span>
                                <span className="truncate text-xs text-muted-foreground">
                                    {item.slug}
                                </span>
                            </CommandItem>
                        ))}
                    </CommandGroup>
                </CommandList>
            </Command>
        </CommandDialog>
    );
}
