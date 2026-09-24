import express, { type Express } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { createServer as createViteServer } from "vite";
import viteConfig from "../../vite.config";
import { applySeoToHtml } from "./seo";

export async function setupVite(app: Express, server: Server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );

      // always reload the index.html file from disk incase it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      const seo = applySeoToHtml(page, req);
      res.status(seo.status).set({ "Content-Type": "text/html" }).end(seo.html);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

export function serveStatic(app: Express) {
  const distPath =
    process.env.NODE_ENV === "development"
      ? path.resolve(import.meta.dirname, "../..", "dist", "public")
      : path.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }

  app.use(
    express.static(distPath, {
      // index.html é sempre montado abaixo, com as tags de SEO da página.
      index: false,
      setHeaders(res, filePath) {
        // Arquivos em /assets têm hash no nome: podem ficar em cache por 1 ano.
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        } else {
          res.setHeader("Cache-Control", "public, max-age=86400");
        }
      },
    })
  );

  const indexPath = path.resolve(distPath, "index.html");
  let template: string | undefined;

  // fall through to index.html if the file doesn't exist
  app.use("*", async (req, res, next) => {
    try {
      template ??= await fs.promises.readFile(indexPath, "utf-8");
      const seo = applySeoToHtml(template, req);
      res.status(seo.status).set({
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-cache",
      });
      if (!seo.indexable) res.set("X-Robots-Tag", "noindex");
      res.end(seo.html);
    } catch (e) {
      next(e);
    }
  });
}
