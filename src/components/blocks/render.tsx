import type { ReactNode } from "react";
import { ExternalLinkIcon, LinkIcon } from "lucide-react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { EmptyDocs } from "./empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useContent } from "@/context/content";
import { createHeadingIdGenerator } from "@/lib/toc";
import { extractFrontmatterName, stripFrontmatter } from "@/lib/tree";

function RenderSkeleton() {
    return (
        <article className="mx-auto max-w-3xl space-y-6" aria-busy="true">
            <Skeleton className="h-9 w-56" />
            <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-11/12" />
                <Skeleton className="h-4 w-4/5" />
            </div>
            <Skeleton className="h-32 w-full rounded-xl" />
            <div className="space-y-3">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
            </div>
        </article>
    );
}

function extractNodeText(node: ReactNode): string {
    
    if (typeof node === "string" || typeof node === "number") return String(node);
    if (Array.isArray(node)) return node.map(extractNodeText).join("");

    if (node && typeof node === "object" && "props" in node) {
        const element = node as { props?: { children?: ReactNode } };
        return extractNodeText(element.props?.children);
    }

    return "";

}

function resolveDocHref(href: string | undefined, currentSlug: string, availableSlugs: Set<string>): string | null {

    if (!href) return null;

    const trimmed = href.trim();
    if (!trimmed || trimmed.startsWith("#") || /^(https?:|mailto:|tel:)/i.test(trimmed)) return null;

    const cleanTarget = decodeURIComponent(trimmed.split(/[?#]/)[0]).replace(/\.md$/i, "");

    let candidate: string;
    if (cleanTarget.startsWith("/")) {
        candidate = cleanTarget.replace(/^\/+|\/+$/g, "");
    } else {
        const baseParts = currentSlug.split("/").slice(0, -1);
        for (const part of cleanTarget.split("/")) {
            if (!part || part === ".") continue;
            if (part === "..") baseParts.pop();
            else baseParts.push(part);
        }
        candidate = baseParts.join("/");
    }

    return availableSlugs.has(candidate) ? candidate : null;

}

export function Render() {

    const { activeDoc, content, docs, loading, slug, selectBySlug } = useContent();

    if (!activeDoc) return <EmptyDocs />;
    if (loading) return <RenderSkeleton />;

    const title = extractFrontmatterName(content) || activeDoc.name;
    const body = stripFrontmatter(content);
    const availableSlugs = new Set(docs.map((doc) => doc.slug));
    const nextHeadingId = createHeadingIdGenerator();

    return (
        <article className="typeset mx-auto max-w-3xl">
            {title && <h1 id={nextHeadingId(title)}>{title}</h1>}
            {body && (
                <Markdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                        h1: ({ children, ...props }) => <h1 id={nextHeadingId(extractNodeText(children))} {...props}>{children}</h1>,
                        h2: ({ children, ...props }) => <h2 id={nextHeadingId(extractNodeText(children))} {...props}>{children}</h2>,
                        h3: ({ children, ...props }) => <h3 id={nextHeadingId(extractNodeText(children))} {...props}>{children}</h3>,
                        h4: ({ children, ...props }) => <h4 id={nextHeadingId(extractNodeText(children))} {...props}>{children}</h4>,
                        a: ({ href, children, ...props }) => {
                            
                            const targetSlug = resolveDocHref(href, slug, availableSlugs);

                            if (targetSlug) {
                                const targetUrl = `/${targetSlug.split("/").map((s) => encodeURIComponent(s)).join("/")}`;
                                return (
                                    <a {...props} href={targetUrl} onClick={(e) => { e.preventDefault(); selectBySlug(targetSlug); }}>
                                        {children}
                                        <LinkIcon className="ml-1 inline size-3.5 align-middle opacity-70" />
                                    </a>
                                );
                            }

                            const isExternal = Boolean(href && /^https?:\/\//i.test(href));

                            return (
                                <a {...props} href={href} target={isExternal ? "_blank" : undefined} rel={isExternal ? "noopener noreferrer" : undefined}>
                                    {children}
                                    {isExternal && <ExternalLinkIcon className="ml-1 inline size-3.5 align-middle opacity-70" />}
                                </a>
                            );

                        },
                        table: ({ children }) => (
                            <div className="typeset-scroll">
                                <table>{children}</table>
                            </div>
                        ),
                    }}
                >
                    {body}
                </Markdown>
            )}
        </article>
    );
}
