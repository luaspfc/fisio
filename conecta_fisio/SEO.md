# Auditoria de SEO — ConectaFisio

Data: setembro de 2026. Auditoria feita no código-fonte e testada localmente em
Chromium (desktop 1366px e celular Pixel 7). O domínio publicado não estava
acessível a partir do ambiente de teste. Por isso, os itens que dependem do
servidor real (DNS, certificado, Search Console) aparecem como **pendentes**.

## Como o site funciona (e por que isso importa para o Google)

O ConectaFisio é uma aplicação React de página única (SPA). O servidor sempre
entrega o mesmo `index.html` e o JavaScript monta a página no navegador. O
Google consegue renderizar JavaScript, mas faz isso numa segunda etapa, mais
lenta. WhatsApp, Facebook e LinkedIn **não** executam JavaScript. Por isso as
correções abaixo colocam título, descrição, canonical, robots e Open Graph
**direto no HTML enviado pelo servidor**, para cada página.

Páginas que existem hoje:

| URL | Tipo | Indexar? |
|---|---|---|
| `/` | Página inicial | Sim |
| `/cadastro-fisioterapeuta` | Cadastro de profissionais | Sim |
| `/buscar` | Busca de fisioterapeutas | **Ainda não** (dados fictícios) |
| `/perfil/:id` | Perfil do profissional | **Ainda não** (dados fictícios) |
| `/dashboard/*`, `/agendar/:id`, `/prontuario/:id`, `/avaliar/:id`, `/sugestoes-clinicas/:id`, `/gerenciar-assinatura` | Área logada | Nunca |

---

## Problemas encontrados, por prioridade

### 🔴 Crítico: impede rastreamento ou indexação

| # | Problema | Onde | Por que importa | Correção |
|---|---|---|---|---|
| C1 | A página inicial era o modelo de exemplo do Manus ("Example Page", um botão e um ícone girando) | `/` | A página mais importante não tinha conteúdo nenhum. O Google a trataria como conteúdo raso ou vazio | ✅ Nova home com H1, seções de conteúdo, especialidades, segurança/LGPD, área para fisioterapeutas e perguntas frequentes |
| C2 | Não existiam `robots.txt` nem `sitemap.xml`. Os dois endereços devolviam o HTML do site com status 200 | todo o site | O Google não recebia a lista de páginas importantes e lia HTML no lugar do robots.txt | ✅ `robots.txt` e `sitemap.xml` gerados pelo servidor, com o domínio de `SITE_URL` |
| C3 | Toda URL inexistente respondia **200** (soft 404) | ex.: `/qualquer-coisa` | O Google pode indexar infinitas páginas "Page Not Found" como se fossem conteúdo | ✅ Rotas desconhecidas agora respondem **404** de verdade, com `noindex` |
| C4 | Busca e perfis mostram profissionais, notas e avaliações **fictícios**, e qualquer `/perfil/N` mostra o mesmo "Dr. João Silva" | `/buscar`, `/perfil/:id` | Infinitas páginas duplicadas com dados falsos. Avaliações inventadas podem ser vistas como conteúdo enganoso, algo grave em saúde (YMYL) | ✅ `noindex` até os dados reais serem ligados. Basta mudar `PUBLIC_DIRECTORY_INDEXABLE` em `shared/seo.ts` |
| C5 | Áreas privadas (prontuário, painéis, agendamento) sem `noindex` | rotas logadas | O prontuário pode ser acessado por token público: URLs de dados de saúde **não** podem ir para o Google | ✅ `noindex` na meta tag e no cabeçalho HTTP `X-Robots-Tag` |

### 🟠 Alto: prejudica muito SEO, desempenho ou experiência

| # | Problema | Onde | Por que importa | Correção |
|---|---|---|---|---|
| A1 | Mesmo `<title>` em todas as páginas, sem meta description, canonical ou Open Graph | todas | Títulos iguais atrapalham o Google a entender cada página. Links compartilhados no WhatsApp apareciam sem imagem e sem descrição | ✅ Título, descrição, canonical, OG e Twitter Card próprios por página, injetados no servidor (`server/_core/seo.ts`) e atualizados na navegação (`SeoManager`) |
| A2 | `index.html` com **368 KB**: o plugin do editor visual do Manus embutia uma segunda cópia do React no início do `<body>` | todas | Atrasa a primeira exibição (LCP), principalmente no 4G | ✅ Plugin ativo só em desenvolvimento. HTML: 368 KB → **1,2 KB** |
| A3 | JavaScript principal de **1,5 MB** (442 KB comprimido): a home de exemplo carregava o renderizador de markdown (mermaid, shiki, katex) | todas | Muito JS para baixar e executar antes de mostrar o conteúdo, o que prejudica INP e LCP | ✅ Home nova e páginas carregadas sob demanda (`React.lazy`). JS inicial: **428 KB (131 KB comprimido)** |
| A4 | `lang="en"` num site em português | todas | Sinal de idioma errado para o Google e leitores de tela | ✅ `lang="pt-BR"` e `og:locale=pt_BR` |
| A5 | `maximum-scale=1` impedia o zoom no celular | todas | Falha de acessibilidade | ✅ Removido |
| A6 | Logo `/images/logo-conectafisio.png` não existe (imagem quebrada) | cadastro, agendar, avaliar | Imagem quebrada e requisição 404 em toda visita | ✅ Logo em HTML/SVG, que também é link para a home |
| A7 | Páginas públicas sem menu, sem rodapé e sem links entre si. Botões "Ver perfil", "Agendar" e "Voltar para Home" não levavam a lugar nenhum | busca, perfil, cadastro, 404 | Sem links internos, o Google não descobre as páginas e o usuário fica sem saída | ✅ Cabeçalho e rodapé com links reais. Botões viraram `<a href>` |
| A8 | Sem favicon | todas | O Google mostra um globo genérico ao lado do resultado | ✅ `favicon.ico`, `favicon.svg`, `apple-touch-icon.png` |
| A9 | Script de analytics com endereço literal `%VITE_ANALYTICS_ENDPOINT%/umami` quando a variável não está definida | todas | Requisição com erro e erro no console em cada página | ✅ Script só é incluído quando as variáveis existem. Com elas definidas, a tag gerada é idêntica à anterior |
| A10 | `jsxLocPlugin` adicionava 1.132 atributos `data-loc` com caminhos internos do código no site publicado | todas | Peso extra e exposição da estrutura interna | ✅ Só em desenvolvimento |

### 🟡 Médio: oportunidade relevante

| # | Problema | Onde | Correção |
|---|---|---|---|
| M1 | Sem dados estruturados | home | ✅ JSON-LD `Organization` + `WebSite` + `WebPage`. **Sem** `AggregateRating`/`Review`, porque as avaliações são fictícias e o Google não permite avaliações "autodeclaradas" da própria empresa |
| M2 | Páginas sem H1 (título principal em H2) e saltos de H1 para H3 | cadastro, agendar, avaliar, assinatura, busca | ✅ Um H1 por página e hierarquia H1 → H2 → H3 sem saltos (verificado em todas as páginas públicas) |
| M3 | URLs com e sem barra final (`/buscar` e `/buscar/`) respondiam iguais | todas | ✅ Redirecionamento 301 para a versão sem barra |
| M4 | Página 404 em inglês, com botão sem link | 404 | ✅ Em português, com links para a home e para a busca |
| M5 | Arquivos com hash (`/assets/*`) sem cache longo | todas | ✅ `Cache-Control: max-age=1 ano, immutable`. HTML com `no-cache` |
| M6 | Nginx do guia aceitava `https://www.` e `https://` sem redirecionar, sem HSTS e sem gzip para XML/SVG | servidor | ✅ `DEPLOY_GUIDE.md` atualizado. **Precisa ser aplicado no servidor** |
| M7 | Rótulos do formulário de busca sem ligação com os campos | busca | ✅ `htmlFor`/`id` |

### 🟢 Baixo: melhoria complementar

| # | Problema | Onde | Situação |
|---|---|---|---|
| B1 | Links "Termos de Uso" e "Política de Privacidade" apontam para `#` | cadastro, agendar | ⏳ Pendente: é preciso criar essas páginas (a LGPD exige a política de privacidade). O texto jurídico deve vir de vocês |
| B2 | Perfis sem foto: só a inicial do nome | perfil | ⏳ Quando houver fotos reais, usar WebP/AVIF, `width`/`height` definidos e `alt="Foto de [nome], fisioterapeuta"` |
| B3 | Títulos das seções do perfil são `div` (componente `CardTitle`) | perfil | ⏳ Ajustar quando o perfil for indexável |
| B4 | Imagens | todo o site | ✅ O site quase não usa imagens. As novas são leves: OG 37 KB, ícones de 3 a 14 KB |

---

## Resultados dos testes (depois das correções)

Build de produção servido localmente e aberto no Chromium, em desktop e celular:

| Página | Status | H1 | Hierarquia | Imagens sem alt / quebradas | Rolagem horizontal no celular | CLS |
|---|---|---|---|---|---|---|
| `/` | 200 | 1 | ok | 0 / 0 | não | 0 |
| `/cadastro-fisioterapeuta` | 200 | 1 | ok | 0 / 0 | não | 0 |
| `/buscar` | 200 (noindex) | 1 | ok | 0 / 0 | não | 0 |
| `/perfil/1` | 200 (noindex) | 1 | ok | 0 / 0 | não | 0 |
| `/nao-existe` | **404** | 1 | ok | 0 / 0 | não | 0 |

- Nenhum erro de JavaScript em nenhuma página, incluindo as 8 rotas privadas.
- Os 17 testes automáticos do projeto passam. `tsc` sem erros.
- O modo de desenvolvimento continua funcionando com o editor do Manus.

---

## O que vocês precisam fazer no servidor

1. **Definir `SITE_URL`** no `.env` de produção (ex.: `SITE_URL=https://conectafisio.com.br`), sem barra no final e na versão escolhida do domínio (com ou sem www).
2. **Aplicar a configuração do Nginx** do `DEPLOY_GUIDE.md`: redirecionamentos 301 de http→https e www→domínio principal, mais HSTS.
3. Rodar `pnpm build` e reiniciar o serviço.
4. Conferir no navegador: `https://SEU_DOMINIO/robots.txt` e `https://SEU_DOMINIO/sitemap.xml`.
5. **Google Search Console**:
   - adicionar a propriedade de **Domínio** (verificação por DNS);
   - enviar `sitemap.xml` em *Sitemaps*;
   - usar *Inspeção de URL → Testar URL publicada* na home e no cadastro para ver o HTML renderizado;
   - pedir indexação dessas duas URLs.
6. Validar a imagem de compartilhamento colando o link no WhatsApp e no [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/).
7. Validar os dados estruturados no [Teste de pesquisa aprimorada](https://search.google.com/test/rich-results) e no [Schema Markup Validator](https://validator.schema.org/).

## Quando a busca e os perfis tiverem dados reais

1. Mudar `PUBLIC_DIRECTORY_INDEXABLE` para `true` em `shared/seo.ts`.
2. Fazer `/perfil/:id` responder **404** quando o profissional não existir ou estiver inativo. Hoje qualquer ID mostra o mesmo perfil.
3. Trocar IDs numéricos por slugs legíveis, ex.: `/fisioterapeuta/maria-santos-sao-paulo`, e redirecionar com 301 as URLs antigas `/perfil/ID`.
4. Colocar no HTML do servidor o título e a descrição de cada perfil (nome, especialidade, cidade) e o JSON-LD `Physiotherapy` (ou `MedicalBusiness`) com `areaServed`.
5. Incluir os perfis ativos no `sitemap.xml`, gerado a partir do banco, com `lastmod` real.
6. Criar páginas por cidade e especialidade **só onde houver profissionais**, ex.: `/fisioterapia-domiciliar/sao-paulo` ou `/fisioterapia-respiratoria-domiciliar/campinas`. Páginas de cidade sem profissionais viram conteúdo raso.

---

## Google Search Console: o que analisar quando os dados estiverem disponíveis

Envie exportações (CSV) destes relatórios e eu faço a análise:

- **Indexação de páginas**: "Descoberta, mas não indexada" costuma indicar pouca autoridade ou links internos fracos. "Rastreada, mas não indexada" costuma indicar conteúdo raso ou duplicado (era o caso da home antiga). Confira também "Soft 404", "Página alternativa com tag canônica" e "Excluída pela tag noindex". Esta última é esperada para as páginas privadas.
- **Sitemaps**: status "Sucesso" e número de URLs descobertas.
- **Core Web Vitals / Experiência na página**: dados reais de usuários. Com o JS reduzido, o LCP e o INP devem melhorar.
- **Desempenho**: consultas com impressões; páginas com muitas impressões e CTR abaixo de ~2% (ajustar título e descrição); consultas nas posições 8 a 20 (as mais fáceis de subir com conteúdo e links internos).

---

## Estratégia de SEO off-page e backlinks

Nicho: saúde (fisioterapia domiciliar), um tema YMYL em que o Google exige
confiança e autoridade. Público: pacientes e famílias (principalmente de
idosos e pessoas no pós-operatório) e fisioterapeutas autônomos. Priorizem
**poucos links relevantes e legítimos**. Comprar links ou participar de
"redes de blogs" é arriscado e pode gerar penalização.

### 1. Base de confiança (primeiros 30 dias)
- **Perfil da Empresa no Google** (Google Meu Negócio), se houver endereço ou área de atendimento real. Use a categoria mais próxima ("Serviço de fisioterapia"/"Fisioterapeuta") e a área atendida.
- **Consistência de nome, site e contato** (NAP) em Instagram, LinkedIn, Facebook, YouTube e diretórios de empresas (Apontador, TeleListas, Reclame Aqui para reputação).
- **Página "Sobre" e página de responsável técnico** com o nome e o CREFITO de quem responde clinicamente pela plataforma (reforça o E-E-A-T).

### 2. Links do próprio ecossistema (os mais valiosos)
- **Fisioterapeutas cadastrados**: ofereçam um selo "Profissional verificado ConectaFisio" para o site ou Linktree de cada um, com link para o perfil. Cada profissional vira uma fonte de links locais e relevantes.
- **Faculdades de Fisioterapia**: parcerias de estágio, palestras sobre atendimento domiciliar ou vagas para recém-formados, com páginas de extensão e de carreira linkando para o cadastro.
- **CREFITOs regionais, associações e sociedades de especialidade** (ex.: ASSOBRAFIR, na área respiratória, e associações de fisioterapia neurofuncional): patrocínio de eventos, conteúdos técnicos e cursos. Esses são links de altíssima autoridade no nicho.

### 3. Parcerias locais e de indicação
- **Ortopedistas, clínicas de cirurgia, hospitais e home care**: material de alta para pacientes pós-cirúrgicos ("como continuar a reabilitação em casa") com link para a plataforma.
- **Casas de repouso, cuidadores de idosos, lojas de produtos ortopédicos e academias**: páginas de parceiros com link recíproco somente quando houver relação real.
- **Associações de pacientes** (Parkinson, AVC, doenças respiratórias): conteúdo educativo gratuito e revisado por fisioterapeutas.

### 4. Conteúdo que atrai links naturalmente (linkable assets)
- Guias revisados por fisioterapeutas (com nome e CREFITO do autor): "Adaptações em casa para prevenir quedas em idosos", "Exercícios pós-prótese de joelho: o que esperar em cada semana", "Checklist para escolher um fisioterapeuta domiciliar".
- **Dados próprios** (quando houver volume): "Quanto custa a fisioterapia domiciliar em [cidade]", a partir dos valores da plataforma. Jornalistas e blogs citam esse tipo de dado.
- Um blog/central de conteúdo no próprio site (ex.: `/conteudos/...`), com links internos para a busca e o cadastro.

### 5. Assessoria de imprensa digital
- Responder pedidos de jornalistas de saúde e envelhecimento com fisioterapeutas da plataforma como fontes.
- Pautas locais: "fisioterapia em casa cresce com o envelhecimento da população em [cidade]".

### 6. O que evitar
- Compra de links, trocas em massa, comentários em blogs e diretórios genéricos de baixa qualidade.
- Depoimentos ou avaliações inventadas, em qualquer lugar.
- Páginas de cidade copiadas trocando só o nome da cidade.

### Como medir
- Search Console → *Links*: domínios de referência novos por mês (meta inicial: 3 a 5 relevantes por mês, e não dezenas irrelevantes).
- Aumento de impressões para "fisioterapia domiciliar", "fisioterapeuta em casa" e "fisioterapeuta domiciliar + cidade".
- Cadastros de fisioterapeutas e agendamentos vindos de busca orgânica (Umami/Analytics).
