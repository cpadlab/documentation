import { useRef, useState } from "react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "../ui/resizable"
import type { PanelImperativeHandle } from "react-resizable-panels";
import { Button } from "../ui/button";
import { PanelLeftOpenIcon, PanelRightOpenIcon } from "lucide-react";
import { Navigation } from "./elements/navigation/component";

const Layout = () => {

    const sidebarRef = useRef<PanelImperativeHandle | null>(null);

    const [ collapsed, setCollapsed ] = useState(false);

    const handleToggleSidebar = () => {
        const panel = sidebarRef.current;
        if (!panel) return;
        if (panel.isCollapsed()) {
            panel.expand();
        } else {
            panel.collapse();
        }
    };

    return (
        <div className="h-dvh w-screen overflow-hidden relative">

            <div className="fixed top-8 right-8">
                <Button variant="secondary" size="icon" onClick={handleToggleSidebar}>
                    {collapsed ? <PanelLeftOpenIcon /> : <PanelRightOpenIcon />}                    
                </Button>
            </div>
            
            <ResizablePanelGroup orientation="horizontal">

                <ResizablePanel panelRef={sidebarRef} defaultSize="20%" minSize="15%" maxSize="30%" collapsible collapsedSize="0%" onResize={(panelSize) => { setCollapsed(panelSize.asPercentage <= 1); }}>
                    <Navigation />
                </ResizablePanel>

                <ResizableHandle withHandle />

                <ResizablePanel defaultSize="78%" minSize="30%">
                    <div className="p-12">
                    </div>
                </ResizablePanel>

            </ResizablePanelGroup>

        </div>
    )
}

export default Layout