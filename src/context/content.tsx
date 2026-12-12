import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { contentDocs, contentLoaders, type ContentEntry } from "virtual:content-tree";
import { buildFilteredTree, type TreeNode } from "@/lib/tree";

const DOC_PARAM = "doc";

interface ContentContextValue {
    docs: ContentEntry[];
    activeDoc: ContentEntry | undefined;
    slug: string;
    content: string;
    loading: boolean;
    selectBySlug: (slug: string) => void;
}

const ContentContext = createContext<ContentContextValue | null>(null);

function findFirstFileSlug(nodes: TreeNode[]): string {

    for (const node of nodes) {
        if (node.type === "file") return node.slug;
        if (node.type === "folder") {
            const found = findFirstFileSlug(node.children);
            if (found) return found;
        }
    }

    return "";

}

function getDefaultSlug(docs: ContentEntry[]): string {
    const tree = buildFilteredTree(docs);
    return findFirstFileSlug(tree) || docs[0]?.slug || "";
}

function resolveSlug(candidate: string, docs: ContentEntry[]): string {
    if (candidate && docs.some((doc) => doc.slug === candidate)) {
        return candidate;
    }
    return getDefaultSlug(docs);
}

function getSlugFromUrl(): string {
    if (typeof window === "undefined") return "";

    const base = import.meta.env.BASE_URL.replace(/\/+$/, "");
    let pathname = window.location.pathname;
    if (base && pathname.startsWith(base)) {
        pathname = pathname.slice(base.length);
    }

    const fromPath = decodeURIComponent(pathname.replace(/^\/+|\/+$/g, ""));
    if (fromPath) return fromPath;

    const params = new URLSearchParams(window.location.search);
    return params.get(DOC_PARAM) ?? "";
}

function setSlugInUrl(nextSlug: string, mode: "push" | "replace" = "push") {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    const base = import.meta.env.BASE_URL.replace(/\/+$/, "");

    const encodedPath = nextSlug.split("/").filter(Boolean).map((segment) => encodeURIComponent(segment)).join("/");

    url.pathname = encodedPath ? `${base}/${encodedPath}` : `${base}/`;
    url.searchParams.delete(DOC_PARAM);

    if (mode === "replace") {
        window.history.replaceState({}, "", url.toString());
    } else {
        window.history.pushState({}, "", url.toString());
    }
}

export function ContentProvider({ children }: { children: ReactNode }) {

    const [slug, setSlug] = useState<string>(() => resolveSlug(getSlugFromUrl(), contentDocs));
    const cacheRef = useRef<Map<string, string>>(new Map());
    const [loadedContent, setLoadedContent] = useState<{ slug: string; text: string }>(() => ({ slug: "", text: "" }));

    useEffect(() => {

        const resolved = resolveSlug(getSlugFromUrl(), contentDocs);

        if (resolved !== slug) {
            setSlug(resolved);
        }

        if (resolved && getSlugFromUrl() !== resolved) {
            setSlugInUrl(resolved, "replace");
        }

    }, [slug]);

    useEffect(() => {

        const handlePopState = () => {
            const resolved = resolveSlug(getSlugFromUrl(), contentDocs);
            setSlug(resolved);
        };

        window.addEventListener("popstate", handlePopState);
        return () => window.removeEventListener("popstate", handlePopState);

    }, []);

    const activeDoc = useMemo(() => {
        return contentDocs.find((doc) => doc.slug === slug) ?? contentDocs[0];
    }, [slug]);

    const activeSlug = activeDoc?.slug ?? "";

    useEffect(() => {

        if (!activeSlug) return;

        const cached = cacheRef.current.get(activeSlug);
        if (cached !== undefined) {
            setLoadedContent({ slug: activeSlug, text: cached });
            return;
        }

        const loader = contentLoaders[activeSlug];
        if (!loader) {
            setLoadedContent({ slug: activeSlug, text: "" });
            return;
        }

        let cancelled = false;
        loader().then((mod) => {
            const text = mod.default ?? "";
            cacheRef.current.set(activeSlug, text);
            if (!cancelled) {
                setLoadedContent({ slug: activeSlug, text });
            }
        });

        return () => {
            cancelled = true;
        };

    }, [activeSlug]);

    const selectBySlug = useCallback((nextSlug: string) => {
        const resolved = resolveSlug(nextSlug, contentDocs);
        setSlug(resolved);
        setSlugInUrl(resolved, "push");
    }, []);

    const loading = Boolean(activeSlug) && loadedContent.slug !== activeSlug;
    const content = loadedContent.slug === activeSlug ? loadedContent.text : "";

    const value = useMemo<ContentContextValue>(
        () => ({
            docs: contentDocs,
            activeDoc,
            slug: activeSlug,
            content,
            loading,
            selectBySlug,
        }),
        [activeDoc, activeSlug, content, loading, selectBySlug],
    );

    return (
        <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
    );
}

export function useContent() {

    const ctx = useContext(ContentContext);

    if (!ctx) {
        throw new Error("useContent must be used within a ContentProvider");
    }

    return ctx;

}
