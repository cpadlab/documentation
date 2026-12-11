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
    };

});