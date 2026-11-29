# GARIMORA WEB — MVP SCOPE AND REQUIREMENTS (ADDENDUM-01)

**PROJECT:** GARIMORA_WEB  
**PARENT_ORCHESTRATOR:** MASTER-WEB-MVP  
**ADDENDUM:** MASTER-WEB-MVP-ADDENDUM-01  
**STRATEGY:** MVP_FIRST  
**RULE:** STRICT SCOPE DISCIPLINE — SECONDARY FEATURES DEFERRED  

---

## 1. Definição do MVP Comercial

O MVP da Garimora Web é a **menor versão comercial completa, segura, funcional, governada e integrada** da aplicação, capaz de operar como vitrine de achados da Shopee com links de afiliados monetizáveis, conformidade legal básica (LGPD/Termos), governança de links, integridade técnica serverless e o **Garimora Business Cockpit** integrado na administração.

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

### 2.2. Garimora Business Cockpit (10 Módulos Integrados no `/admin`)
- **Módulo 1 — Visão Executiva (`/admin`):**
  - Meta mensal de comissões (referência inicial: R$ 7.000/mês, configurável).
  - Comissões estimadas, aprovadas e pagas (com distinção de pendência da Engine).
  - Atingimento de meta e projeção mensal condicionada a dados reais.
  - Funil comercial básico (Descoberta -> Visitas -> Cliques /go -> Conversões).
  - Prioridades recomendadas acionáveis e saúde operacional do catálogo.
- **Módulo 2 — Gestão de Produtos (`/admin/products`, `/admin/taxonomy`, `/admin/marketplaces`):**
  - Catálogo administrativo, filtros de status, edição, taxonomia e marketplaces.
  - Publication Gate Step 0 e reativação governada com preflight obrigatório.
- **Módulo 3 — Product Intelligence (`/admin/product-intelligence`):**
  - Oportunidades mineradas pela Engine, pontuação GPS (0-100), classificação comercial, elegibilidade, qualidade de dados e proveniência.
  - Regra de governança estrita: `ENGINE_SCORE != PUBLICATION_APPROVAL`.
- **Módulo 4 — Planejamento Comercial (`/admin/planning`):**
  - Metas mensais e semanais, planos comerciais em curso e cenários de receita (Pessimista, Base R$ 7.000, Otimista).
- **Módulo 5 — Marketing Intelligence (`/admin/marketing`):**
  - Estratégias orgânicas (Google SEO, Comunidades), segmentação de compradores e briefings de conteúdo comercial.
- **Módulo 6 — Growth & Funil (`/admin/growth`):**
  - Funil de 4 etapas, hipóteses de melhoria de gargalos e desempenho por canal de aquisição.
- **Módulo 7 — Campanhas Comerciais & Sazonalidade (`/admin/campaigns`):**
  - Calendário promocional (9.9, Black Friday, 11.11, Natal), campanhas planejadas e ciclo `DRAFT -> PLANNED -> APPROVED -> ACTIVE -> COMPLETED`.
- **Módulo 8 — Financeiro & Comissões (`/admin/financial`):**
  - Conversões, comissões validadas, cancelamentos, EPC e mix por categoria (reconciliação oficial atribuída à Engine).
- **Módulo 9 — Especialistas & Skills GBIG (`/admin/skills`):**
  - Catálogo de módulos analíticos Python da Engine (Curador Editorial, Observador de Preços, Planejador de Conteúdo) e relatórios produzidos (sem chatbots fictícios).
- **Módulo 10 — Configurações Operacionais (`/admin/settings`):**
  - Parâmetros de meta, princípios de integração da Engine (API-First, independência estrita, gravação direta proibida) e canal de privacidade (`PRIVACY_CONTACT = PENDING`).

### 2.3. Autenticação Administrativa e Segurança
- Autenticação por sessão de servidor via Supabase Auth SSR (`@supabase/ssr`) em `/admin-access-denied`.
- Autorização estrita baseada em allowlist de `ADMIN_USER_IDS`.
- Preflight com proteção per-hop contra SSRF e portas customizadas.

### 2.4. SEO, Compliance e Telemetria
- SEO essencial com geração dinâmica de `sitemap.xml`, `robots.txt` e metadados Open Graph.
- Páginas de transparência `/afiliados`, `/termos` e `/privacidade` (canal dedicado preservado).
- Telemetria de visualizações de página via `/api/page-view` e cliques afiliados sem persistência de PII.

---

## 3. Escopo Excluído e Postergado (Out-of-Scope / Deferred)

As seguintes iniciativas permanecem expressamente postergadas para o pós-MVP (`docs/mvp/POST_MVP_BACKLOG.md`):
- Chatbot multiagente conversacional no cockpit (substituído por apresentação de relatórios Python).
- Execução ou automação de campanhas de tráfego pago externas (Facebook/Google Ads).
- Plataforma avançada de testes A/B na vitrine pública.
- Monetização secundária via Google AdSense.
- Contas de usuários compradores e histórico de favoritos.
- Suporte a múltiplos marketplaces concorrentes (Amazon, Mercado Livre).
- Postagem automática em redes sociais sem aprovação humana.
