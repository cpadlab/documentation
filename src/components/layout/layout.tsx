import { useMemo, useRef, useState } from "react";
import { contentDocs } from "virtual:content-tree";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "../ui/resizable";
import type { PanelImperativeHandle } from "react-resizable-panels";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from "../ui/context-menu";
import { ChevronsDownUpIcon, ChevronsUpDownIcon, PanelLeftCloseIcon, PanelLeftOpenIcon } from "lucide-react";
import { useContent } from "@/context/content";
import { extractHeadings } from "@/lib/toc";
import { buildFilteredTree, collectFolderPaths, extractFrontmatterName, filterTreeByQuery, stripFrontmatter } from "@/lib/tree";
import { Navigation } from "./elements/navigation/component";
import { Toolbar } from "./elements/navigation/toolbar";
import { OptionsContextMenu, OptionsDropdown } from "./elements/options";
import { QuickOpenCommand } from "./elements/command";
import { Render } from "../blocks/render";
import { TableOfContents } from "../blocks/toc";

const Layout = () => {

    const sidebarRef = useRef<PanelImperativeHandle | null>(null);

    const [collapsed, setCollapsed] = useState(false);
    const [commandOpen, setCommandOpen] = useState(false);
    const { content } = useContent();

    const headings = useMemo(() => extractHeadings(stripFrontmatter(content), extractFrontmatterName(content)), [content]);

    const [search, setSearch] = useState("");
    const tree = useMemo(() => buildFilteredTree(contentDocs), []);
    const filteredTree = useMemo(() => filterTreeByQuery(tree, search), [tree, search]);
    const allFolderPaths = useMemo(() => collectFolderPaths(tree), [tree]);
    const [openFolders, setOpenFolders] = useState<Set<string>>(() => new Set(allFolderPaths));
    const effectiveOpenFolders = useMemo(() => (!search.trim() ? openFolders : new Set(collectFolderPaths(filteredTree))), [search, filteredTree, openFolders]);

    const handleToggleAllFolders = () => {
        setOpenFolders(openFolders.size > 0 ? new Set() : new Set(allFolderPaths));
    };

    const handleToggleFolder = (path: string, open: boolean) => {
        setOpenFolders((prev) => {
            const next = new Set(prev);
            if (open) next.add(path);
            else next.delete(path);
            return next;
        });
    };

    const handleToggleSidebar = () => {
        
        const panel = sidebarRef.current;
        if (!panel) return;
        
        if (panel.isCollapsed()) panel.expand();
        else panel.collapse();

    };

    return (
        <div className="h-dvh w-screen overflow-hidden relative">

            <OptionsDropdown collapsed={collapsed} onToggleSidebar={handleToggleSidebar} onOpenCommand={() => setCommandOpen(true)} />
            <QuickOpenCommand open={commandOpen} onOpenChange={setCommandOpen} />
            
            <ResizablePanelGroup orientation="horizontal">

                <ResizablePanel panelRef={sidebarRef} defaultSize="20%" minSize="15%" maxSize="30%" collapsible collapsedSize="0%" onResize={(panelSize) => { setCollapsed(panelSize.asPercentage <= 1); }}>
                    <ContextMenu>

                        <ContextMenuTrigger className="block h-full w-full overflow-y-auto">
                            <Toolbar search={search} onSearchChange={setSearch} hasOpenFolders={openFolders.size > 0} hasFolders={allFolderPaths.length > 0} onToggleAllFolders={handleToggleAllFolders} />
                            <Navigation tree={filteredTree} openFolders={effectiveOpenFolders} onToggleFolder={handleToggleFolder} hasSearch={search.trim().length > 0} />
                        </ContextMenuTrigger>

                        <ContextMenuContent>
                            {openFolders.size > 0 ? (
                                <ContextMenuItem className="cursor-pointer" onClick={() => setOpenFolders(new Set())}>
                                    <ChevronsDownUpIcon />
                                    <span>Collapse All</span>
                                </ContextMenuItem>
                            ) : (
                                <ContextMenuItem disabled={allFolderPaths.length === 0} onClick={() => setOpenFolders(new Set(allFolderPaths))} className="cursor-pointer">
                                    <ChevronsUpDownIcon />
                                    <span>Open All</span>
                                </ContextMenuItem>
                            )}
                            <ContextMenuSeparator />
                            <ContextMenuItem className="cursor-pointer" onClick={handleToggleSidebar}>
                                {collapsed ? <PanelLeftOpenIcon /> : <PanelLeftCloseIcon />}
                                {collapsed ? "Open Left Bar" : "Close Left Bar"}
                            </ContextMenuItem>
                        </ContextMenuContent>
                        
                    </ContextMenu>
                </ResizablePanel>

                <ResizableHandle withHandle />

                <ResizablePanel defaultSize="78%" minSize="30%">
                    <OptionsContextMenu collapsed={collapsed} onToggleSidebar={handleToggleSidebar} onOpenCommand={() => setCommandOpen(true)} className="block h-full w-full overflow-y-auto p-12">
                        <Render />
                    </OptionsContextMenu>
                    <TableOfContents headings={headings} />
                </ResizablePanel>

            </ResizablePanelGroup>

        </div>
    );
};

export default Layout;
