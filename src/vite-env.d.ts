/// <reference types="vite/client" />

declare module "virtual:content-tree" {
    import type { LucideIcon } from "lucide-react";

    export interface ContentEntry {
        group: string;
        slug: string;
        content: string;
    }

    export const contentDocs: ContentEntry[];
    export const contentIcons: Record<string, LucideIcon>;
}
