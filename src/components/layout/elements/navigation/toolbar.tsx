import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { ChevronsDownUpIcon, ChevronsUpDownIcon, SearchIcon, XIcon } from "lucide-react";

interface ToolbarProps {
    search: string;
    onSearchChange: (value: string) => void;
    hasOpenFolders: boolean;
    hasFolders: boolean;
    onToggleAllFolders: () => void;
}

export const Toolbar = ({
    search,
    onSearchChange,
    hasOpenFolders,
    hasFolders,
    onToggleAllFolders,
}: ToolbarProps) => {
    return (
        <div className="flex items-center gap-1.5 p-8 pb-0">
            
            <InputGroup>
                <InputGroupInput value={search} onChange={(e) => onSearchChange(e.target.value)} placeholder="Search..." aria-label="Search navigation" />
                <InputGroupAddon>
                    <SearchIcon />
                </InputGroupAddon>
                {search && (
                    <InputGroupAddon align="inline-end">
                        <InputGroupButton size="icon-xs" aria-label="Clear search" onClick={() => onSearchChange("")}>
                            <XIcon />
                        </InputGroupButton>
                    </InputGroupAddon>
                )}
            </InputGroup>

            <Button variant="outline" size="icon" disabled={!hasFolders} onClick={onToggleAllFolders} aria-label={hasOpenFolders ? "Collapse All" : "Open All"} title={hasOpenFolders ? "Collapse All" : "Open All"}>
                {hasOpenFolders ? <ChevronsDownUpIcon /> : <ChevronsUpDownIcon />}
            </Button>

        </div>
    );
};
