# Garimora Web — Matriz de Rastreabilidade de Requisitos (RTM)

**Documento:** REQUIREMENTS_TRACEABILITY_MATRIX.md  
**Fase:** P02 — Recuperação Operacional, Correção Governada e Integração Estratégica  
**Data:** 29/11/2026  
**Status:** CONSOLIDADA  

---

## 1. Matriz de Rastreabilidade Ponta a Ponta

| ID Requisito | Origem / Decisão HUMAN | Componente / Arquivos Afetados | Casos de Teste Associados | Status no P02 |
| :--- | :--- | :--- | :--- | :--- |
| **RF-01** (Descoberta) | H-01, SPEC-019, W2-B | `src/admin/product-form.tsx`, `src/admin/repository.ts` | `tests/admin-validation.test.ts` | `ESPECIFICADO (READY_APPROVAL)` |
| **RF-02** (Ação Preflight) | H-01, SPEC-019, W2-C | `src/admin/actions.ts` (`reconcileAffiliateLinkAction`) | `tests/destination-preflight.test.ts` | `ESPECIFICADO (READY_APPROVAL)` |
| **RF-03** (Persistência) | H-01, Migration 0004 | `src/admin/repository.ts` (`updateAffiliateLinkReconciliation`) | `tests/persistence-migration.test.ts` | `ESPECIFICADO (READY_APPROVAL)` |
| **RF-04** (Badge UI) | H-01, SPEC-015, W2-C | `src/app/admin/products/[id]/page.tsx`, `src/admin/components.tsx` | Visual / Component inspection | `ESPECIFICADO (READY_APPROVAL)` |
| **RF-05** (Desbloqueio Gate) | H-01, SPEC-019, W2-B | `src/catalog/domain.ts` (`evaluatePublicationGate`) | `tests/publication-gate-step0.test.ts` | `ESPECIFICADO (READY_APPROVAL)` |
| **RF-06** (Bloqueio Mismatch) | H-01, W2-B | `src/catalog/domain.ts` (`assertTransition`) | `tests/publication-gate-step0.test.ts` | `VERIFICADO / PASS` |
| **RF-07** (Navegação Resiliente) | H-01, W1, W2-D | `src/app/(public)/categoria/[slug]/page.tsx` | `tests/catalog-regression.test.ts` | `VERIFICADO / PASS` |
| **RF-08** (Canal Privacidade) | H-02 (Opção A), W2-E | `src/app/(public)/privacidade/page.tsx`, `docs/p02/` | Inspeção documental e de texto | `PENDING_HUMAN_DEFINITION` |
| **RNF-01** (Blindagem Git) | H-01, W2-A, P01 | `.gitignore` | Auditoria de working tree e status Git | `ESPECIFICADO (READY_APPROVAL)` |
| **RNF-02** (Timeout Preflight) | SPEC-012, SPEC-019 | `src/lib/identity/preflight.ts` | `tests/destination-preflight.test.ts` | `VERIFICADO / PASS` |
| **RNF-03** (Imutabilidade Prod) | Restrições Gerais P02 | Produção Supabase / Vercel | Logs de auditoria | `VERIFICADO / 0 MUTAÇÕES` |
| **RNF-04** (Qualidade 100%) | H-01, Baseline P01 | Suíte Vitest / Lint / TypeScript / Drizzle | `npm run verify` (23 suítes, 133 testes) | `VERIFICADO / PASS (100%)` |

---

## 2. Rastreabilidade com a Garimora Shopee Engine

| ID de Interface | Decisão HUMAN | Componente Web | Componente Engine | Status de Governança |
| :--- | :--- | :--- | :--- | :--- |
| **INT-01** (API REST Desacoplada) | H-03 (Opção A) | Client HTTP isolado (futuro) | FastAPI endpoints (`/api/v1/*`) | `CONTRATO PROPOSTO (DRAFT)` |
| **INT-02** (Fronteira do Gate) | H-03, ML-H01 | `evaluatePublicationGate` | `RuleBasedEligibilityEvaluator` + GPS | `CONSENSO (SCORE ≠ GATE)` |
| **INT-03** (Telemetria ML) | H-03, P02 | `src/tracking/domain.ts`, `click_events` | Schema `shopee_ml`, pipeline de treino | `ESPECIFICADO (TELEMETRY_SPEC)` |
| **INT-04** (Autenticação Shopee) | Seção 20 do P02 | Sem client Shopee (Web) | `ShopeeGraphQLAdapter` / HMAC-SHA256 | `DELEGADO À ENGINE` |
