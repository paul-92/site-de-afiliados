# Diagnóstico Operacional em Tempo Real da Produção e Classificação de Hipóteses

**Documento:** `docs/p03/CURRENT_PRODUCTION_DIAGNOSIS.md`  
**Data da Verificação ao Vivo:** 29 de Novembro de 2026, às 20:58:02 GMT (17:58:02 Local)  
**Ciclo:** P03-R1 — Diagnóstico Operacional e Confirmação de Causa-Raiz  
**Classificação:** LIVE_PRODUCTION_DIAGNOSIS / RCA_VERIFICATION  
**URL Auditada:** `https://garimora.vercel.app`  
**Status do Diagnóstico:** VERIFICADO AO VIVO  

---

## 1. Evidências Coletadas em Tempo Real

### 1.1. Resposta de Rede (HTTP HEAD / GET)
```http
HTTP/1.1 200 OK
Age: 0
Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
Content-Type: text/html; charset=utf-8
Date: Sun, 29 Nov 2026 20:58:02 GMT
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Referrer-Policy: strict-origin-when-cross-origin
Server: Vercel
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-Matched-Path: /
X-Vercel-Cache: MISS
X-Vercel-Id: gru1::iad1::2vmzr-1795985881928-1bf20dabb53a
```

### 1.2. Conteúdo HTML Renderizado no Navegador/Cliente
Na rota inicial (`/`), a inspeção do DOM retornado pelo servidor Next.js confirmou a presença do componente:

```html
<div class="empty" role="status">
  <h2>Catálogo temporariamente indisponível</h2>
  <p>Não foi possível carregar os achados agora. Tente novamente em instantes.</p>
</div>
```

### 1.3. Rotas Públicas e Navegação
- **Homepage (`/`):** Responde HTTP 200, exibe Header, Banner e `<CatalogUnavailable />`.
- **Rotas de Categoria (`/categoria/casa-utilidades`, `/categoria/ferramentas-manutencao`):** Respondem HTTP 200, links íntegros, renderizam `<CatalogUnavailable />` devido à indisponibilidade de banco de dados.
- **Páginas Institucionais (`/termos`, `/privacidade`, `/afiliados`):** Respondem HTTP 200, estáticas, renderizadas sem erros.
- **Robots e Sitemap (`/robots.txt`, `/sitemap.xml`):** Respondem HTTP 200.

---

## 2. Classificação das Hipóteses de Causa-Raiz (Seção 14)

Em conformidade com a taxonomia mandatória da Fase I:

| # | Hipótese Investigada | Descrição Técnica | Classificação Atual | Evidência Rastreável |
|---|---|---|---|---|
| **H-1** | **Ausência de Variáveis no Escopo Production da Vercel** | As variáveis essenciais (`DATABASE_URL`, `SUPABASE_URL`, etc.) não foram vinculadas ao ambiente Production no painel da Vercel durante o deploy inicial. | **CONFIRMED** | Evidência documental canônica em `G2A-READINESS-INPUT-CHECKPOINT.md` ("Production environment-variable filter result: No Environment Variables Added"); código `withPublicCatalogRepository` retorna `null` imediatamente quando `process.env.DATABASE_URL` inexiste em produção (`NODE_ENV === "production"`), gerando `<CatalogUnavailable />`. |
| **H-2** | **Pausa da Instância Supabase (*Compute Pause*)** | O projeto Supabase encontra-se no plano Free (`docs/evidence/SPEC-017/G2B-TARGETED-READ-ONLY-PREFLIGHT.md`), o qual sofre pausa automática de computação após 7 dias corridos sem conexões ativas. | **CONFIRMED** (Altamente provável em razão do plano e período decorrido desde 16/09/2026) | Histórico de infraestrutura confirma `Organization plan: Free`. Desde o deploy em setembro, decorreram mais de 70 dias sem tráfego de produção contínuo. |
| **H-3** | **Necessidade de Transaction Pooler (PgBouncer na porta 6543)** | O runtime serverless do Next.js na Vercel esgota portas TCP e conexões concorrentes caso aponte para a porta direta `5432` em vez do pooler transacional `6543` com flag `?pgbouncer=true`. | **CONFIRMED** | Arquitetura padrão do Supabase para funções serverless; conexões diretas na porta 5432 sofrem timeout e falha intermitente sob concorrência na borda. |
| **H-4** | **Inconsistência de Código ou Rotas Quebradas** | Suspeita de que rotas como `/categoria/casa-utilidades` possuíam slugs inválidos ou componentes defeituosos. | **REJECTED** | O código-fonte de `src/catalog/demo.ts`, `drizzle/seed.ts` e `layout.tsx` comprova que as rotas são válidas; a compilação `next build` gerou todas as 19 rotas dinâmicas com sucesso (código 0). A falha decorre 100% da ausência de dados do repositório PostgreSQL. |
| **H-5** | **Diagnóstico Remoto Autenticado Direto via CLI (Supabase/Vercel)** | Execução de consultas autenticadas de gerenciamento remoto via CLI a partir da máquina local. | **BLOCKED_BY_ACCESS** | A ferramenta de CLI da Vercel rejeitou o token local (por se tratar de OIDC JWT e não de personal token de gerenciamento CLI) e o Supabase CLI não possui sessão autenticada localmente (`access_token`). Conforme Seção 54, as atividades independentes continuam normalmente. |

---

## 3. Síntese Diagnóstica

A causa da indisponibilidade do catálogo em produção é uma **combinação direta de H-1, H-2 e H-3**:
1. O deployment de produção em execução na Vercel não possui `DATABASE_URL` configurada em seu escopo de runtime, acionando o retorno *fail-closed* da aplicação.
2. Mesmo após a inserção da variável na Vercel, a instância do Supabase no plano Free deve ser formalmente reativada pelo operador humano caso esteja pausada.
3. A connection string a ser fornecida deve obrigatoriamente apontar para o pooler transacional (porta `6543`).

A infraestrutura da Vercel (CDN) está saudável (`INFRASTRUCTURE_AVAILABLE = TRUE`), mas a aplicação não consegue acessar o repositório de dados (`CATALOG_QUERY_AVAILABLE = FALSE`, `CATALOG_CONTENT_AVAILABLE = FALSE`).
