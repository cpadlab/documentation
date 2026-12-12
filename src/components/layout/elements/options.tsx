import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from "@/components/ui/context-menu";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useTheme } from "@/context/theme";
import { EllipsisVerticalIcon, MoonIcon, PanelLeftCloseIcon, PanelLeftOpenIcon, RotateCwIcon, SearchIcon, SunIcon } from "lucide-react";

interface OptionsProps {
    collapsed: boolean;
    onToggleSidebar: () => void;
    onOpenCommand: () => void;
}

function useOptionItems({ collapsed, onToggleSidebar, onOpenCommand }: OptionsProps) {
    
    const { resolvedTheme, toggleTheme } = useTheme();

    return {
        primary: [
            {
                key: "quick-open",
                label: "Quick Open",
                icon: <SearchIcon />,
                onSelect: onOpenCommand,
            },
            {
                key: "theme",
                label: resolvedTheme === "dark" ? "Light Theme" : "Dark Theme",
                icon: resolvedTheme === "dark" ? <SunIcon /> : <MoonIcon />,
                onSelect: toggleTheme,
            },
            {
                key: "reload",
                label: "Reload Page",
                icon: <RotateCwIcon />,
                onSelect: () => window.location.reload(),
            },
        ],
        sidebar: {
            key: "sidebar",
            label: collapsed ? "Open Left Bar" : "Close Left Bar",
            icon: collapsed ? <PanelLeftOpenIcon /> : <PanelLeftCloseIcon />,
            onSelect: onToggleSidebar,
        },
    };
}

export function OptionsDropdown(props: OptionsProps) {
    
    const { primary, sidebar } = useOptionItems(props);

    return (
        <div className="fixed top-8 right-8 z-40">
            <DropdownMenu>
                
                <DropdownMenuTrigger render={<Button variant="secondary" size="icon" aria-label="Menu"/> }>
                    <EllipsisVerticalIcon />
                </DropdownMenuTrigger>
                
                <DropdownMenuContent align="end">
                    {primary.map((item) => (
                        <DropdownMenuItem key={item.key} className="cursor-pointer" onClick={item.onSelect}>
                            {item.icon}
                            <span>{item.label}</span>
                        </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="cursor-pointer" onClick={sidebar.onSelect}>
                        {sidebar.icon}
                        <span>{sidebar.label}</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>

            </DropdownMenu>
        </div>
    );
}

interface OptionsContextMenuProps extends OptionsProps {
    id?: string;
    children: ReactNode;
    className?: string;
}

export function OptionsContextMenu({
    id,
    children,
    className,
    ...props
}: OptionsContextMenuProps) {
    
    const { primary, sidebar } = useOptionItems(props);

    return (
        <ContextMenu>

            <ContextMenuTrigger id={id} className={className}>{children}</ContextMenuTrigger>

            <ContextMenuContent>
                {primary.map((item) => (
                    <ContextMenuItem key={item.key} className="cursor-pointer" onClick={item.onSelect}>
                        {item.icon}
                        <span>{item.label}</span>
                    </ContextMenuItem>
                ))}
                <ContextMenuSeparator />
                <ContextMenuItem className="cursor-pointer" onClick={sidebar.onSelect}>
                    {sidebar.icon}
                    <span>{sidebar.label}</span>
                </ContextMenuItem>
            </ContextMenuContent>

        </ContextMenu>
    );
}
