export interface TocHeading {
    id: string;
    text: string;
    level: number;
}

export function slugifyHeading(text: string): string {
    return text.toLowerCase().trim().replace(/[`*_~[\]()]/g, "").replace(/[^\p{L}\p{N}\s-]/gu, "").replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}

export function createHeadingIdGenerator() {
    
    const counts = new Map<string, number>();

    return (text: string): string => {
        const base = slugifyHeading(text) || "section";
        const count = counts.get(base) ?? 0;
        counts.set(base, count + 1);
        return count === 0 ? base : `${base}-${count}`;
    };

}

export function extractHeadings(markdown: string, title?: string): TocHeading[] {
    
    const nextId = createHeadingIdGenerator();
    const headings: TocHeading[] = [];

    if (title) {
        headings.push({ id: nextId(title), text: title, level: 1 });
    }

    let inCodeBlock = false;
    const lines = markdown.split(/\r?\n/);

    for (const line of lines) {
        if (/^\s*(```|~~~)/.test(line)) {
            inCodeBlock = !inCodeBlock;
            continue;
        }
        if (inCodeBlock) continue;

        const match = line.match(/^(#{1,4})\s+(.+?)\s*#*\s*$/);
        if (!match) continue;

        const level = match[1].length;
        const rawText = match[2].replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim();
        if (!rawText) continue;

        headings.push({ id: nextId(rawText), text: rawText, level });
    }

    return headings;

}
