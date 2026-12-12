/// <reference types="vite/client" />

declare module "virtual:content-tree" {
    import type { LucideIcon } from "lucide-react";

    export interface ContentEntry {
        group: string;
        slug: string;
        name: string;
        icon: string;
        warning: boolean;
    }

    export const contentDocs: ContentEntry[];
    export const contentLoaders: Record<string, () => Promise<{ default: string }>>;
    export const contentIcons: Record<string, LucideIcon>;
}
