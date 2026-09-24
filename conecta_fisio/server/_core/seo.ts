import type { Express, Request } from "express";
import {
  DEFAULT_OG_IMAGE,
  NOT_FOUND_SEO,
  SITE_NAME,
  getSitemapPaths,
  matchSeoRoute,
  type SeoMeta,
} from "@shared/seo";

/**
 * Endereço público do site, ex.: https://www.seudominio.com.br
 * Configure SITE_URL no .env de produção para que canonical, sitemap e
 * Open Graph usem sempre o domínio principal (com HTTPS). Sem ela, o
 * endereço é deduzido da própria requisição.
 */
export function getSiteUrl(req: Request): string {
  const configured = process.env.SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  const forwardedProto = req.headers["x-forwarded-proto"];
  const proto =
    (Array.isArray(forwardedProto) ? forwardedProto[0] : forwardedProto)
      ?.split(",")[0]
      .trim() || req.protocol;
  return `${proto}://${req.get("host")}`;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildJsonLd(meta: SeoMeta, siteUrl: string, pageUrl: string) {
  const graph: Record<string, unknown>[] = [];
  const organizationId = `${siteUrl}/#organization`;
  const websiteId = `${siteUrl}/#website`;

  for (const type of meta.schema ?? []) {
    if (type === "organization") {
      graph.push({
        "@type": "Organization",
        "@id": organizationId,
        name: SITE_NAME,
        url: `${siteUrl}/`,
        logo: `${siteUrl}/icon-512.png`,
        description:
          "Plataforma que conecta pacientes a fisioterapeutas com CREFITO validado para atendimento domiciliar.",
      });
    }
    if (type === "website") {
      graph.push({
        "@type": "WebSite",
        "@id": websiteId,
        name: SITE_NAME,
        url: `${siteUrl}/`,
        inLanguage: "pt-BR",
        publisher: { "@id": organizationId },
      });
    }
    if (type === "webpage") {
      graph.push({
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: meta.title,
        description: meta.description,
        inLanguage: "pt-BR",
        isPartOf: { "@id": websiteId },
      });
    }
  }

  if (graph.length === 0) return "";
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
  // Evita que "</script>" dentro do JSON feche a tag antes da hora.
  return `<script type="application/ld+json">${json.replace(/</g, "\\u003c")}</script>`;
}

export function renderSeoHead(meta: SeoMeta, siteUrl: string, pathname: string) {
  const pageUrl = `${siteUrl}${pathname}`;
  const imageUrl = `${siteUrl}${DEFAULT_OG_IMAGE}`;
  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);

  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<meta name="robots" content="${meta.indexable ? "index, follow, max-image-preview:large" : "noindex, follow"}" />`,
  ];

  if (meta.indexable) {
    tags.push(`<link rel="canonical" href="${escapeHtml(pageUrl)}" />`);
  }

  tags.push(
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:locale" content="pt_BR" />`,
    `<meta property="og:type" content="${meta.ogType ?? "website"}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${escapeHtml(pageUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="ConectaFisio: fisioterapia domiciliar com profissionais validados" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`
  );

  const jsonLd = meta.indexable ? buildJsonLd(meta, siteUrl, pageUrl) : "";
  if (jsonLd) tags.push(jsonLd);

  return tags.join("\n    ");
}

const SEO_BLOCK = /<!--seo:start-->[\s\S]*?<!--seo:end-->/;

/**
 * Troca o bloco padrão de SEO do index.html pelas tags da página pedida
 * e informa o status HTTP correto (404 para rotas inexistentes).
 */
export function applySeoToHtml(template: string, req: Request) {
  // Dentro de app.use("*"), req.path vira "/"; por isso usamos a URL original.
  const rawPath = req.originalUrl.split("?")[0].split("#")[0] || "/";
  let pathname = rawPath;
  try {
    pathname = decodeURI(rawPath);
  } catch {
    // URL malformada (ex.: "/%E0"): segue sem decodificar e cai no 404.
  }
  const route = matchSeoRoute(pathname);
  const meta = route ?? NOT_FOUND_SEO;
  const status = route && pathname !== "/404" ? 200 : 404;
  const head = renderSeoHead(meta, getSiteUrl(req), pathname);

  return {
    status,
    indexable: meta.indexable,
    html: template.replace(SEO_BLOCK, head),
  };
}

/**
 * Rotas e regras que precisam existir antes do "fallback" da SPA:
 * robots.txt, sitemap.xml e redirecionamento de barra final.
 */
export function registerSeoRoutes(app: Express) {
  // /buscar/ -> /buscar (301). Evita duas URLs com o mesmo conteúdo.
  app.use((req, res, next) => {
    if (
      (req.method === "GET" || req.method === "HEAD") &&
      req.path.length > 1 &&
      req.path.endsWith("/") &&
      !req.path.startsWith("/api/")
    ) {
      const query = req.originalUrl.slice(req.path.length);
      res.redirect(301, req.path.replace(/\/+$/, "") + query);
      return;
    }
    next();
  });

  app.get("/robots.txt", (req, res) => {
    const siteUrl = getSiteUrl(req);
    res.type("text/plain").set("Cache-Control", "public, max-age=3600").send(
      [
        "User-agent: *",
        "Allow: /",
        // A API não tem conteúdo para buscadores.
        "Disallow: /api/",
        "",
        `Sitemap: ${siteUrl}/sitemap.xml`,
        "",
      ].join("\n")
    );
  });

  app.get("/sitemap.xml", (req, res) => {
    const siteUrl = getSiteUrl(req);
    const urls = getSitemapPaths()
      .map(path => `  <url>\n    <loc>${escapeHtml(siteUrl + path)}</loc>\n  </url>`)
      .join("\n");
    res
      .type("application/xml")
      .set("Cache-Control", "public, max-age=3600")
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
      );
  });
}
