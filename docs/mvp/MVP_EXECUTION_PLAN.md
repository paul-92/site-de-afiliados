# GARIMORA WEB — MVP EXECUTION PLAN (M01 a M05)

**PROJECT:** GARIMORA_WEB  
**ORCHESTRATOR:** MASTER-WEB-MVP  
**METHODOLOGY:** ITERATIVE & GOVERNED QUALITY GATES  

---

## 1. Visão Geral dos Marcos (Milestones)

```
[M01] Recuperação Operacional & Resolução de Pendências
         │
         ▼
[M02] Funcionalidades Comerciais Essenciais & Backlog Pós-MVP
         │
         ▼
[M03] Integração com Shopee Engine (API-First & Handoff Bilateral)
         │
         ▼
[M04] Homologação Integral do MVP (Regressão, Segurança & Build)
         │
         ▼
[M05] Prontidão para Go Live Definitivo (Runbook de Produção)
```

---

## 2. Detalhamento e Estado dos Marcos

### Marco M01 — Recuperação Operacional
- **Objetivo:** Resolver todas as pendências materiais de P03-R1, P04 e P05-A, garantir integridade dos testes e auditoria de segurança.
- **Ações Realizadas:**
  - Diagnóstico em tempo real da produção em `https://garimora.vercel.app` (isoladas causas-raiz H-1, H-2 e H-3).
  - Auditoria profunda de segredos em commits e working tree (`ZERO_SECRETS_FOUND`).
  - Implementação de validação per-hop de SSRF em `src/lib/identity/preflight.ts`.
  - Harmonização com contratos de mock e fetch nativo.
  - Sincronização e consolidação das branches `main` e `feature/spec-015-admin-cockpit-ux-ui`.
- **Status:** **CONCLUÍDO (PASS)**

### Marco M02 — Funcionalidades Comerciais Essenciais
- **Objetivo:** Garantir a prontidão operacional de todas as páginas públicas, governança de links, administração, SEO e telemetria essencial, postergando features secundárias.
- **Ações Realizadas:**
  - Validação das rotas `/`, `/achados`, `/novidades`, `/ate-30`, `/ate-50`, `/categoria/[slug]`, `/produto/[slug]`, `/buscar`.
  - Homologação de redirecionamento `/go/[productSlug]`.
  - Publication Gate Step 0 e reativação governada integrados ao cockpit administrativo.
  - Formalização do `POST_MVP_BACKLOG.md`.
- **Status:** **CONCLUÍDO (PASS)**

### Marco M03 — Integração com Garimora Shopee Engine
- **Objetivo:** Estabelecer arquitetura `API_FIRST` com independência estrita da Engine, formalizando DTOs candidatos e impedindo mutações diretas no banco.
- **Ações Realizadas:**
  - Manutenção do diretório `C:\Users\Samsung\Desktop\Projetos\garimora-shopee-engine` estritamente intocado.
  - Alinhamento de contratos em `docs/p03/WEB_ENGINE_CONTRACT_RECONCILIATION.md` e `docs/mvp/WEB_ENGINE_AGENT_HANDOFF.md`.
  - Formalização dos DTOs candidatos: `DiscoveredProductCandidate`, `CandidateProductBatch`.
  - Definição do endpoint de ingestão candidato: `POST /api/engine/candidates`.
- **Status:** **PRONTO PARA ACOPLAMENTO (READY_PENDING_EXTERNAL_DEPENDENCY)**

### Marco M04 — Homologação Integral do MVP
- **Objetivo:** Execução completa da esteira de validação técnica automatizada e análise estática.
- **Resultados:**
  - Lint: 0 erros, 0 warnings.
  - Type-check: 0 erros TypeScript.
  - Vitest: 24 arquivos de teste, 142 testes passando (100%).
  - Drizzle check: Schema íntegro com migrações 0000-0004.
  - Next.js Build: Sucesso compilando 25 rotas com Turbopack.
- **Status:** **CONCLUÍDO (PASS)**

### Marco M05 — Prontidão para Go Live Definitivo
- **Objetivo:** Fornecer ao operador humano os procedimentos determinísticos e seguros para a reativação da produção no Supabase e na Vercel.
- **Entregáveis:**
  - Runbook de recuperação de produção passo a passo (`docs/mvp/PRODUCTION_RECOVERY_RUNBOOK.md`).
  - Procedimentos de contingência e critérios de aceite formalizados.
- **Status:** **OPERACIONALMENTE PRONTO (READY_FOR_HUMAN_EXECUTION)**
