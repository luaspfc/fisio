/**
 * Configuração central de SEO por rota.
 *
 * Usada em dois lugares:
 * - no servidor (server/_core/seo.ts), para colocar title, description,
 *   canonical, robots, Open Graph e dados estruturados direto no HTML
 *   (o que robôs do Google, WhatsApp, Facebook etc. leem primeiro);
 * - no navegador (client/src/components/SeoManager.tsx), para atualizar
 *   essas tags quando o usuário navega entre páginas sem recarregar.
 *
 * Ao criar uma nova rota em client/src/App.tsx, adicione-a aqui também.
 * Rotas que não estiverem nesta lista respondem com status 404.
 */

export const SITE_NAME = "ConectaFisio";

/** Imagem padrão de compartilhamento (1200x630), em client/public. */
export const DEFAULT_OG_IMAGE = "/og-image.png";

/**
 * A busca e os perfis públicos ainda exibem dados fictícios (mock).
 * Enquanto for assim, essas páginas ficam com "noindex" para o Google
 * não indexar profissionais e avaliações que não existem.
 * Quando estiverem ligadas ao banco de dados real, mude para `true`.
 */
export const PUBLIC_DIRECTORY_INDEXABLE = false;

export type SeoMeta = {
  title: string;
  description: string;
  /** true = página pode aparecer no Google e entra no sitemap. */
  indexable: boolean;
  ogType?: "website" | "profile";
  /** Tipos de dados estruturados (JSON-LD) aplicáveis à página. */
  schema?: Array<"organization" | "website" | "webpage">;
};

export type SeoRoute = SeoMeta & {
  /** Padrão no mesmo formato do wouter, ex.: "/perfil/:id". */
  path: string;
};

const PRIVATE_DESCRIPTION =
  "Área restrita da plataforma ConectaFisio. Acesse com sua conta.";

export const SEO_ROUTES: SeoRoute[] = [
  {
    path: "/",
    title: "Fisioterapia domiciliar: fisioterapeuta em casa | ConectaFisio",
    description:
      "Encontre fisioterapeutas com CREFITO validado para atendimento em casa. Agende sessões, acompanhe sua evolução e tenha seu prontuário protegido pela LGPD.",
    indexable: true,
    schema: ["organization", "website", "webpage"],
  },
  {
    path: "/cadastro-fisioterapeuta",
    title: "Fisioterapeuta: atenda pacientes em casa | ConectaFisio",
    description:
      "Cadastre-se como fisioterapeuta, tenha seu CREFITO validado e organize agenda, deslocamentos e prontuários eletrônicos de pacientes domiciliares.",
    indexable: true,
    schema: ["webpage"],
  },
  {
    path: "/buscar",
    title: "Buscar fisioterapeuta domiciliar | ConectaFisio",
    description:
      "Busque fisioterapeutas por especialidade e cidade, compare valores e agende atendimento domiciliar com profissionais de CREFITO validado.",
    indexable: PUBLIC_DIRECTORY_INDEXABLE,
    schema: ["webpage"],
  },
  {
    path: "/perfil/:id",
    title: "Perfil do fisioterapeuta | ConectaFisio",
    description:
      "Veja especialidades, horários, valores e credenciais do fisioterapeuta e agende atendimento domiciliar pela ConectaFisio.",
    indexable: PUBLIC_DIRECTORY_INDEXABLE,
    ogType: "profile",
  },
  // Áreas privadas ou de uso pessoal: nunca devem aparecer no Google.
  { path: "/gerenciar-assinatura", title: "Gerenciar assinatura | ConectaFisio", description: PRIVATE_DESCRIPTION, indexable: false },
  { path: "/dashboard/fisioterapeuta", title: "Painel do fisioterapeuta | ConectaFisio", description: PRIVATE_DESCRIPTION, indexable: false },
  { path: "/dashboard/paciente", title: "Meus atendimentos | ConectaFisio", description: PRIVATE_DESCRIPTION, indexable: false },
  { path: "/dashboard/admin", title: "Painel administrativo | ConectaFisio", description: PRIVATE_DESCRIPTION, indexable: false },
  { path: "/agendar/:id", title: "Agendar atendimento | ConectaFisio", description: PRIVATE_DESCRIPTION, indexable: false },
  { path: "/prontuario/:id", title: "Prontuário | ConectaFisio", description: PRIVATE_DESCRIPTION, indexable: false },
  { path: "/avaliar/:id", title: "Avaliar atendimento | ConectaFisio", description: PRIVATE_DESCRIPTION, indexable: false },
  { path: "/sugestoes-clinicas/:id", title: "Suporte à decisão clínica | ConectaFisio", description: PRIVATE_DESCRIPTION, indexable: false },
];

export const NOT_FOUND_SEO: SeoMeta = {
  title: "Página não encontrada | ConectaFisio",
  description: "A página que você procura não existe ou foi removida.",
  indexable: false,
};

function patternToRegExp(pattern: string) {
  const escaped = pattern
    .split("/")
    .map(part =>
      part.startsWith(":") ? "[^/]+" : part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    )
    .join("/");
  return new RegExp(`^${escaped}$`);
}

const COMPILED_ROUTES = SEO_ROUTES.map(route => ({
  route,
  regex: patternToRegExp(route.path),
}));

/** Retorna a configuração de SEO da rota, ou `null` se ela não existir (404). */
export function matchSeoRoute(pathname: string): SeoRoute | null {
  const found = COMPILED_ROUTES.find(({ regex }) => regex.test(pathname));
  return found ? found.route : null;
}

/** Rotas fixas (sem parâmetros) que podem ser indexadas: entram no sitemap. */
export function getSitemapPaths(): string[] {
  return SEO_ROUTES.filter(r => r.indexable && !r.path.includes(":")).map(
    r => r.path
  );
}
