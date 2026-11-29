# GARIMORA WEB — MVP REQUIREMENTS TRACEABILITY MATRIX

**PROJECT:** GARIMORA_WEB  
**ORCHESTRATOR:** MASTER-WEB-MVP  
**TRACEABILITY_STATUS:** 100% COVERED & VERIFIED  

---

## 1. Matriz de Rastreabilidade Requisito -> Implementação -> Teste

| ID Requisito | Descrição | Componente / Arquivo de Implementação | Suíte de Testes Vitest | Status de Validação |
| :--- | :--- | :--- | :--- | :--- |
| **REQ-CAT-01** | Catálogo público resiliente a falhas de banco de dados | `src/components/public/catalog-unavailable.tsx`, `src/app/page.tsx` | `tests/public-frontend.test.tsx`, `tests/catalog-regression.test.ts` | **PASS (100%)** |
| **REQ-CAT-02** | Navegação por categorias e faixas de preço | `src/app/categoria/[slug]/page.tsx`, `src/app/ate-30/page.tsx`, `src/app/ate-50/page.tsx` | `tests/catalog-use-cases.test.ts`, `tests/demo-catalog.test.ts` | **PASS (100%)** |
| **REQ-CAT-03** | Busca textual sanitizada e tratada | `src/app/buscar/page.tsx`, `src/components/public/search-input.tsx` | `tests/public-frontend.test.tsx` | **PASS (100%)** |
| **REQ-GO-01** | Redirecionamento de afiliado `/go/[productSlug]` seguro | `src/app/go/[productSlug]/route.ts`, `src/tracking/domain.ts` | `tests/tracking-domain.test.ts`, `tests/tracking-service.test.ts` | **PASS (100%)** |
| **REQ-ADM-01** | Autenticação administrativa timing-safe por token | `src/lib/admin/auth.ts`, `src/middleware.ts` | `tests/admin-security.test.ts` | **PASS (100%)** |
| **REQ-ADM-02** | Cockpit executivo e dashboard administrativo | `src/app/admin/page.tsx`, `src/lib/admin/` | `tests/runtime-timeout.test.ts`, `tests/admin-content-hardening.test.tsx` | **PASS (100%)** |
| **REQ-IDN-01** | Reconciliação determinística de identidade de produto | `src/lib/identity/reconciliation.ts` | `tests/identity-reconciliation.test.ts` | **PASS (100%)** |
| **REQ-SEC-01** | Destination Preflight com imunidade a SSRF e anti-bot | `src/lib/identity/preflight.ts` | `tests/destination-preflight.test.ts` | **PASS (100%)** |
| **REQ-PUB-01** | Publication Gate Step 0 e reativação governada | `src/lib/catalog/publication-gate.ts`, `src/app/admin/products/[id]/` | `tests/publication-gate-step0.test.ts`, `tests/admin-reconciliation-flow.test.ts` | **PASS (100%)** |
| **REQ-SEO-01** | SEO, robots.txt, sitemap.xml e Open Graph dinâmico | `src/app/sitemap.ts`, `src/app/robots.ts`, `src/lib/seo/` | `tests/seo.test.tsx` | **PASS (100%)** |
| **REQ-ANL-01** | Telemetria de visualizações e analytics essenciais | `src/app/api/page-view/route.ts`, `src/analytics/` | `tests/analytics-domain.test.ts`, `tests/analytics-service.test.ts`, `tests/analytics-runtime.test.tsx` | **PASS (100%)** |
| **REQ-LEG-01** | Conformidade LGPD e termos de afiliado | `src/app/privacidade/page.tsx`, `src/app/afiliados/page.tsx`, `src/app/termos/page.tsx` | `tests/security-compliance.test.ts` | **PASS (100%)** |
| **REQ-DB-01** | Schema Drizzle ORM, migrações 0000-0004 e time-outs | `src/db/schema.ts`, `src/db/client.ts`, `drizzle.config.ts` | `tests/persistence-migration.test.ts`, `tests/runtime-timeout.test.ts` | **PASS (100%)** |

---

## 2. Resumo Quantitativo

- **Total de Requisitos Mapeados:** 13
- **Total de Requisitos Implementados:** 13 (100%)
- **Total de Requisitos Testados:** 13 (100%)
- **Falhas de Regressão Identificadas:** 0
