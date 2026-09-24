import { NOT_FOUND_SEO, matchSeoRoute } from "@shared/seo";
import { useEffect } from "react";
import { useLocation } from "wouter";

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

/**
 * O servidor já entrega o HTML com as tags certas da primeira página.
 * Este componente só mantém as tags atualizadas quando o usuário navega
 * pelo site sem recarregar a página.
 */
export default function SeoManager() {
  const [location] = useLocation();

  useEffect(() => {
    const meta = matchSeoRoute(location) ?? NOT_FOUND_SEO;
    // Usa o mesmo domínio que o servidor informou (SITE_URL), se houver.
    const ogUrl = document.head.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    let origin = window.location.origin;
    try {
      if (ogUrl?.content) origin = new URL(ogUrl.content).origin;
    } catch {
      // mantém window.location.origin
    }
    const pageUrl = origin + location;

    document.title = meta.title;
    setMeta("name", "description", meta.description);
    setMeta("name", "robots", meta.indexable ? "index, follow, max-image-preview:large" : "noindex, follow");
    setMeta("property", "og:title", meta.title);
    setMeta("property", "og:description", meta.description);
    setMeta("property", "og:url", pageUrl);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (meta.indexable) {
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
      }
      canonical.href = pageUrl;
    } else {
      canonical?.remove();
    }
  }, [location]);

  return null;
}
