import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { contentTreePlugin } from "./plugins/content.ts";

export default defineConfig(({ mode }) => {
    
    const env = loadEnv(mode, process.cwd(), "");
    const contentDir = env.CONTENT_DIR || "example";

    return {
        plugins: [
            react(),
            tailwindcss(),
            contentTreePlugin(contentDir),
        ],
        resolve: {
            alias: {
                "@": path.resolve(import.meta.dirname, "./src"),
            },
        },
        build: {
            rolldownOptions: {
                output: {
                    manualChunks(id) {
                        if (!id.includes("node_modules")) return;
                        if (id.includes("/react-dom/") || id.includes("/react/") || id.includes("/scheduler/")) {
                            return "react";
                        }
                        if (id.includes("react-markdown") || id.includes("remark-") || id.includes("mdast") || id.includes("micromark") || id.includes("hast") || id.includes("unist") || id.includes("unified") || id.includes("vfile")) {
                            return "markdown";
                        }
                        if (id.includes("@base-ui/react") || id.includes("cmdk") || id.includes("react-resizable-panels")) {
                            return "ui";
                        }
                    },
                },
            },
        },
    };

});