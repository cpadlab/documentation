import { useEffect, useState } from "react";
import { cn } from "cn";
import type { TocHeading } from "@/lib/toc";

interface TableOfContentsProps {
    headings: TocHeading[];
}

function getBarWidthClass(level: number): string {
    switch (level) {
        case 1: return "w-5";
        case 2: return "w-4";
        case 3: return "w-3";
        default: return "w-2";
    }
}

function findScrollParent(el: HTMLElement | null): HTMLElement | null {
    let current = el?.parentElement ?? null;
    while (current) {
        const { overflowY } = window.getComputedStyle(current);
        if ((overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") && current.scrollHeight > current.clientHeight) {
            return current;
        }
        current = current.parentElement;
    }
    return null;
}

export function TableOfContents({ headings }: TableOfContentsProps) {

    const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");

    useEffect(() => {

        if (headings.length === 0) return;

        const getContainer = () => {
            const firstEl = document.getElementById(headings[0].id);
            return findScrollParent(firstEl) ?? document.getElementById("doc-scroll-container");
        };

        const updateActive = () => {
            const container = getContainer();
            if (!container) return;

            const atBottom = container.scrollTop + container.clientHeight >= container.scrollHeight - 4;
            if (atBottom) {
                setActiveId(headings[headings.length - 1].id);
                return;
            }

            const containerTop = container.getBoundingClientRect().top;
            let current = headings[0].id;

            for (const heading of headings) {
                const el = document.getElementById(heading.id);
                if (!el) continue;
                if (el.getBoundingClientRect().top - containerTop <= 120) {
                    current = heading.id;
                } else {
                    break;
                }
            }

            setActiveId(current);
        };

        const rafId = requestAnimationFrame(updateActive);
        window.addEventListener("scroll", updateActive, true);

        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener("scroll", updateActive, true);
        };

    }, [headings]);

    if (headings.length === 0) return null;

    const scrollToHeading = (id: string) => {
        const el = document.getElementById(id);
        if (!el) return;

        const container = findScrollParent(el);
        if (container) {
            const top = el.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop - 32;
            container.scrollTo({ top, behavior: "smooth" });
        } else {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
        }

        setActiveId(id);
    };

    return (
        <aside aria-label="Table of contents" className="group fixed top-1/2 right-8 z-30 hidden -translate-y-1/2 lg:flex items-center">

            <div className="pointer-events-none mr-3 w-56 rounded-2xl border border-border/60 bg-popover/95 p-2 text-popover-foreground opacity-0 shadow-xl backdrop-blur-sm transition-all duration-150 translate-x-1 group-hover:pointer-events-auto group-hover:translate-x-0 group-hover:opacity-100">
                <nav className="flex max-h-80 flex-col gap-0.5 overflow-y-auto pr-1">
                    {headings.map((heading) => {
                        const isActive = activeId === heading.id;
                        return (
                            <button key={heading.id} type="button" onClick={() => scrollToHeading(heading.id)} title={heading.text} className={cn("w-full shrink-0 truncate rounded-lg px-2.5 py-1.5 text-left text-xs leading-normal transition-colors hover:bg-muted hover:text-foreground cursor-pointer", heading.level === 2 && "pl-4", heading.level === 3 && "pl-5.5", heading.level >= 4 && "pl-7", isActive ? "font-medium text-foreground bg-muted/60" : "text-muted-foreground")}>
                                {heading.text}
                            </button>
                        );
                    })}
                </nav>
            </div>

            <div className="flex flex-col items-end gap-2 py-2 pl-2">
                {headings.map((heading) => {
                    const isActive = activeId === heading.id;
                    return (
                        <button key={heading.id} type="button" onClick={() => scrollToHeading(heading.id)} aria-label={heading.text} className={cn("h-0.5 rounded-full transition-all duration-150 cursor-pointer", getBarWidthClass(heading.level), isActive ? "bg-foreground" : "bg-muted-foreground/35 group-hover:bg-muted-foreground/60")} />
                    );
                })}
            </div>

        </aside>
    );
}
