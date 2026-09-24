import { jsxLocPlugin } from "@builder.io/vite-plugin-jsx-loc";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "path";
import { defineConfig, type Plugin } from "vite";
import { vitePluginManusRuntime } from "vite-plugin-manus-runtime";


// Analytics (Umami): o script só entra no HTML quando VITE_ANALYTICS_ENDPOINT e
// VITE_ANALYTICS_WEBSITE_ID estão configurados. Sem eles, o navegador pedia o
// endereço literal "%VITE_ANALYTICS_ENDPOINT%/umami" e recebia erro em toda página.
function umamiAnalytics(): Plugin {
  let endpoint: string | undefined;
  let websiteId: string | undefined;
  return {
    name: "umami-analytics",
    configResolved(config) {
      endpoint = config.env.VITE_ANALYTICS_ENDPOINT;
      websiteId = config.env.VITE_ANALYTICS_WEBSITE_ID;
    },
    transformIndexHtml() {
      if (!endpoint || !websiteId) return [];
      return [
        {
          tag: "script",
          attrs: { defer: true, src: `${endpoint}/umami`, "data-website-id": websiteId },
          injectTo: "body",
        },
      ];
    },
  };
}

// jsxLocPlugin e vitePluginManusRuntime só servem para o editor visual do Manus.
// Com `apply: "serve"` eles rodam apenas no modo de desenvolvimento e não entram
// no site publicado (o runtime do Manus adicionava ~360 KB de script no HTML).
const plugins = [
  react(),
  tailwindcss(),
  umamiAnalytics(),
  { ...jsxLocPlugin(), apply: "serve" as const },
  { ...vitePluginManusRuntime(), apply: "serve" as const },
];

export default defineConfig({
  plugins,
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    },
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  publicDir: path.resolve(import.meta.dirname, "client", "public"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    host: true,
    allowedHosts: [
      ".manuspre.computer",
      ".manus.computer",
      ".manus-asia.computer",
      ".manuscomputer.ai",
      ".manusvm.computer",
      "localhost",
      "127.0.0.1",
    ],
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});
