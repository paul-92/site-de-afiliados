# GARIMORA WEB — CURRENT CHECKPOINT — MASTER MVP (ADDENDUM-01)

**PROJECT:** GARIMORA_WEB  
**PARENT_ORCHESTRATOR:** MASTER-WEB-MVP  
**ADDENDUM:** MASTER-WEB-MVP-ADDENDUM-01  
**STRATEGY:** MVP_FIRST  
**TIMESTAMP:** 2026-11-29T22:43:00Z  
**STATUS:** ENGINEERING_COMPLETE_BUSINESS_COCKPIT_READY  

---

## 1. Identificação do Checkpoint

- **Repositório:** `paul-92/site-de-afiliados` (`https://github.com/paul-92/site-de-afiliados.git`)
- **Workspace Local:** `C:\Users\Samsung\Desktop\Garimora\site-de-afiliados`
- **Branch Ativa:** `feature/spec-015-admin-cockpit-ux-ui`
- **Branch Canônica:** `main`
- **Produção URL:** `https://garimora.vercel.app`
- **Ambiente de Hospedagem:** Vercel (Edge Network `gru1::iad1`, Node.js Serverless runtime)
- **Ambiente de Banco de Dados:** Supabase PostgreSQL (`aws-0-sa-east-1`, `postgres.jcdqejmvywiojrdurqiu`)

---

## 2. Estado de Engenharia e Build

| Pipeline Step | Comando | Status | Detalhes |
| :--- | :--- | :--- | :--- |
| **Lint** | `npm run lint` | **PASS (0 warnings)** | ESLint 9 sem violações ou warnings |
| **Type Check** | `npm run type-check` | **PASS (0 errors)** | TypeScript 5.9 `tsc --noEmit` estrito em 100% dos arquivos |
| **Unit/Integration Tests** | `npx vitest run` | **PASS (157/157)** | **25 suítes de teste verdes**, 100% de aprovação (incluindo `tests/business-cockpit.test.ts`) |
| **Database Schema Check** | `npm run db:check` | **PASS** | Drizzle Kit Check: schema e migrations 0000-0004 alinhados |
| **Production Build** | `npm run build` | **PASS** | Next.js 16.3.5 Turbopack production build compilado com **32 rotas ativas** |

---

## 3. Reconciliação Definitiva de Variáveis de Ambiente

Conforme verificação direta do código-fonte em `src/`:

| Variável | Usada no Código? | Onde é Utilizada | Função e Obrigatoriedade |
| :--- | :--- | :--- | :--- |
| **`DATABASE_URL`** | **SIM** | `src/db/client.ts`, `src/catalog/drizzle-repository.ts` | **Obrigatória em Produção**. Connection string PgBouncer (porta 6543, `sslmode=require`). |
| **`NEXT_PUBLIC_SUPABASE_URL`** | **SIM** | `src/lib/admin-auth.ts` | **Obrigatória em Produção**. URL do projeto Supabase para autenticação SSR. |
| **`NEXT_PUBLIC_SUPABASE_ANON_KEY`** | **SIM** | `src/lib/admin-auth.ts` | **Obrigatória em Produção**. Chave pública anônima do Supabase Auth. |
| **`ADMIN_USER_IDS`** | **SIM** | `src/lib/admin-auth.ts` | **Obrigatória em Produção**. Lista delimitada por vírgula dos User IDs do Supabase autorizados no cockpit `/admin`. |
| **`GARIMORA_SITE_URL`** | **SIM** | `src/seo/config.ts` | **Obrigatória em Produção**. Origem canônica do site (`https://garimora.vercel.app`) para SEO e sitemap. |
| **`GARIMORA_DEMO`** | **SIM (Dev)** | `src/catalog/demo.ts` | **Opcional**. Usada apenas quando `NODE_ENV === "development"`. Sem efeito em produção. |
| **`NEXT_PUBLIC_SITE_URL`** | **NÃO** | *Não encontrada em `src/`* | **Desnecessária**. O código utiliza exclusivamente `GARIMORA_SITE_URL`. |
| **`ADMIN_ACCESS_TOKEN`** | **NÃO** | *Não encontrada em `src/`* | **Desnecessária**. A autenticação administrativa é realizada exclusivamente via Supabase Auth SSR com verificação de `ADMIN_USER_IDS`. |

---

## 4. Estrutura dos 10 Módulos do Garimora Business Cockpit

1. **Visão Executiva (`/admin`):** Meta de R$ 7.000 (configurável), comissões (estimada, aprovada, paga), funil comercial e prioridades recomendadas.
2. **Gestão de Produtos (`/admin/products`, `/admin/taxonomy`, `/admin/marketplaces`):** Catálogo, taxonomia, marketplaces e Publication Gate Step 0.
3. **Product Intelligence (`/admin/product-intelligence`):** Scoring GPS, oportunidades, proveniência e regra `ENGINE_SCORE != PUBLICATION_APPROVAL`.
4. **Planejamento Comercial (`/admin/planning`):** Metas semanais/mensais, planos comerciais e cenários de receita (Pessimista, Base, Otimista).
5. **Marketing Intelligence (`/admin/marketing`):** Canais orgânicos, segmentação de público e briefings de conteúdo.
6. **Growth (`/admin/growth`):** Funil de 4 etapas, hipóteses de gargalos e desempenho por canal.
7. **Campanhas (`/admin/campaigns`):** Calendário comercial, datas sazonais e ciclo `DRAFT -> PLANNED -> APPROVED -> ACTIVE -> COMPLETED`.
8. **Financeiro (`/admin/financial`):** Comissões validadas, cancelamentos, EPC e mix por categoria (reconciliação via Engine).
9. **Especialistas e Skills (`/admin/skills`):** Módulos analíticos Python da Engine, artefatos gerados e recomendações (sem chatbots fictícios).
10. **Configurações Operacionais (`/admin/settings`):** Parâmetros de meta, arquitetura API-First da Engine e canal de privacidade (`PENDING_HUMAN_DEFINITION`).

---

## 5. Estado da Produção e Ação Operacional Pendente

- **Produção Atual:** `https://garimora.vercel.app` responde `HTTP 200 OK` exibindo `<CatalogUnavailable />`.
- **Ação Humana Requerida:** Executar os 4 passos objetivos no Supabase Dashboard (retomar projeto pausado) e no Vercel Dashboard (cadastrar `DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `ADMIN_USER_IDS` e `GARIMORA_SITE_URL`).
