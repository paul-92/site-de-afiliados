# GARIMORA WEB — MVP SCOPE AND REQUIREMENTS

**PROJECT:** GARIMORA_WEB  
**ORCHESTRATOR:** MASTER-WEB-MVP  
**STRATEGY:** MVP_FIRST  
**RULE:** STRICT SCOPE DISCIPLINE — SECONDARY FEATURES DEFERRED  

---

## 1. Definição do MVP Comercial

O MVP da Garimora Web é a **menor versão comercial completa, segura, funcional, governada e integrada** da aplicação, capaz de operar como vitrine de achados da Shopee com links de afiliados monetizáveis, conformidade legal básica (LGPD/Termos), governança de links e integridade técnica serverless.

---

## 2. Escopo Incluído no MVP (In-Scope)

### 2.1. Experiência Pública e Catálogo Comercial
- **Página Inicial (`/`):** Vitrine com curadoria de achados, categorias em destaque, faixas de preço promocionais e estados resilientes de carregamento e fallback.
- **Páginas de Descoberta Vertical:**
  - `/achados`: Catálogo geral de produtos curados com filtros e ordenação.
  - `/novidades`: Produtos recentemente descobertos e ativados.
  - `/ate-30` e `/ate-50`: Faixas de preço acessíveis para conversão rápida.
- **Página de Categoria (`/categoria/[slug]`):** Listagem filtrada por taxonomia oficial com paginação e contadores.
- **Busca Textual (`/buscar?q=...`):** Busca por termo com sanitização de entrada e tratamento de resultados vazios.
- **Página de Detalhe do Produto (`/produto/[slug]`):** Apresentação detalhada com imagem do produto, especificações, selo de curadoria, preço de referência e CTA de redirecionamento monetizável.
- **Redirecionamento de Afiliado Seguro (`/go/[productSlug]`):**
  - Validação estrita do slug e integridade do link.
  - Registro determinístico do clique de afiliado (`affiliate_clicks`).
  - Redirecionamento HTTP 307 com cabeçalhos de segurança contra indexação indesejada (`X-Robots-Tag: noindex, nofollow`).

### 2.2. Governança e Administração
- **Painel Administrativo (`/admin`):**
  - Autenticação por token seguro (`ADMIN_ACCESS_TOKEN` via cookie HTTP-only `garimora_admin_token`).
  - Cockpit executivo com contadores de produtos ativos, categorias e métricas operacionais.
  - Gerenciamento de produtos (`/admin/products`, `/admin/products/[id]`, `/admin/products/new`).
  - Gerenciamento de taxonomia e marketplaces (`/admin/taxonomy`, `/admin/marketplaces`).
- **Publication Gate & Preflight:**
  - Validação de links contra fraude, deadlinks e páginas de anti-bot da Shopee.
  - Reconciliação determinística de Shop ID e Item ID (`EXACT_MATCH`, `EQUIVALENT`).
  - Reativação governada de produtos com auditoria e timestamps.

### 2.3. SEO e Transparência Legal
- **SEO Essencial:** Geração dinâmica de `sitemap.xml` e `robots.txt`, metadados Open Graph e Twitter Cards estruturados por produto e categoria.
- **Transparência e Compliance:**
  - `/afiliados`: Declaração pública de participação no programa de afiliados Shopee.
  - `/termos`: Termos de uso e diretrizes da plataforma.
  - `/privacidade`: Política de privacidade em conformidade com a LGPD (estratégia de canal dedicado preservada).

### 2.4. Telemetria e Analytics Comerciais Básicos
- **Rastreamento de Page Views (`/api/page-view`):** Coleta desidentificada de visualizações de página sem persistência de IP completo ou dados de identificação pessoal.
- **Rastreamento de Cliques de Afiliado:** Registro no banco relacional para cálculo de taxa de conversão (CTR) e produtos com maior tração.
- **Painel de Analytics (`/admin/analytics`):** Visualização consolidada de audiência e cliques.

---

## 3. Escopo Excluído e Postergado (Out-of-Scope / Deferred)

As seguintes iniciativas estão expressamente postergadas para fases posteriores (registradas em `POST_MVP_BACKLOG.md`):
- Monetização secundária via Google AdSense ou banners programáticos.
- Expansão para múltiplos marketplaces (Amazon, Mercado Livre, Magalu).
- Algoritmos de recomendação baseados em Machine Learning ou IA preditiva em tempo real.
- Sistema de login e contas de usuário final (favoritos, histórico de compras, alertas de preço).
- Motor de testes A/B automatizado na vitrine pública.
- Comentários ou avaliações de usuários gerados na plataforma.
- Painel financeiro com consolidação automática de comissões via scraping de relatórios Shopee.
