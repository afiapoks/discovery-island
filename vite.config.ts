import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { guideApiPlugin } from "./server/vitePlugin.ts";

// guideApiPlugin only runs in local development (configureServer).
export default defineConfig({ plugins: [react(), guideApiPlugin()] });
