import { FolderOpenIcon } from "lucide-react";

export function EmptyDocs() {

    return (
        <div className="mx-auto flex h-full max-w-md flex-col items-center justify-center gap-4 text-center">

            <div className="flex size-12 items-center justify-center rounded-2xl border border-border bg-muted/50 text-muted-foreground">
                <FolderOpenIcon className="size-6" />
            </div>

            <div className="space-y-1.5">
                <h2 className="text-lg font-semibold tracking-tight">No documentation files</h2>
                <p className="text-sm text-muted-foreground">
                    Add <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">md</code> files with a <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">name:</code> frontmatter property inside your <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">CONTENT_DIR</code> folder.
                </p>
            </div>

        </div>
    );

}
