import { ExternalLinkIcon, LinkIcon } from "lucide-react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useContent } from "@/context/content";
import { extractFrontmatterName, stripFrontmatter } from "@/lib/tree";

function resolveDocHref(
    href: string | undefined,
    currentSlug: string,
    availableSlugs: Set<string>,
): string | null {

    if (!href) return null;

    const trimmed = href.trim();
    if (
        !trimmed ||
        trimmed.startsWith("#") ||
        /^(https?:|mailto:|tel:)/i.test(trimmed)
    ) {
        return null;
    }

    const cleanTarget = decodeURIComponent(trimmed.split(/[?#]/)[0]).replace(/\.md$/i, "");

    let candidate: string;
    if (cleanTarget.startsWith("/")) {
        candidate = cleanTarget.replace(/^\/+|\/+$/g, "");
    } else {
        const baseParts = currentSlug.split("/").slice(0, -1);
        for (const part of cleanTarget.split("/")) {
            if (!part || part === ".") continue;
            if (part === "..") {
                baseParts.pop();
            } else {
                baseParts.push(part);
            }
        }
        candidate = baseParts.join("/");
    }

    return availableSlugs.has(candidate) ? candidate : null;
}

export function Render() {

    const { activeDoc, content, docs, slug, selectBySlug } = useContent();

    if (!activeDoc) {
        return null;
    }

    const title = extractFrontmatterName(content);
    const body = stripFrontmatter(content);
    const availableSlugs = new Set(docs.map((doc) => doc.slug));

    return (
        <article className="typeset mx-auto max-w-3xl">
            {title && <h1>{title}</h1>}
            {body && (
                <Markdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                        a: ({ href, children, ...props }) => {
                            
                            const targetSlug = resolveDocHref(
                                href,
                                slug,
                                availableSlugs,
                            );

                            if (targetSlug) {
                                const targetUrl = `/${targetSlug.split("/").map((s) => encodeURIComponent(s)).join("/")}`;
                                return (
                                    <a {...props} href={targetUrl} onClick={(e) => { e.preventDefault();selectBySlug(targetSlug);}}>
                                        {children}
                                        <LinkIcon className="ml-1 inline size-3.5 align-middle opacity-70" />
                                    </a>
                                );
                            }

                            const isExternal = Boolean(
                                href && /^https?:\/\//i.test(href),
                            );

                            return (
                                <a {...props} href={href} target={isExternal ? "_blank" : undefined} rel={isExternal ? "noopener noreferrer" : undefined}>
                                    {children}
                                    {isExternal && (
                                        <ExternalLinkIcon className="ml-1 inline size-3.5 align-middle opacity-70" />
                                    )}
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
