/// <reference types="vite/client" />

declare module "virtual:content-tree" {
    
    export interface ContentEntry {
        group: string;
        slug: string;
        content: string;
    }

    export const contentDocs: ContentEntry[];
}