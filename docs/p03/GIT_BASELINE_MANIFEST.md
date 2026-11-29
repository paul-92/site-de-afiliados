# Manifesto do Baseline Git e Histórico de Commits (P04)

**Documento:** `docs/p03/GIT_BASELINE_MANIFEST.md`  
**Data:** 29 de Novembro de 2026  
**Ciclo:** P04 — Consolidação de Engenharia e Versionamento  
**Repositório Remoto:** `https://github.com/paul-92/site-de-afiliados.git`  
**Branch de Trabalho:** `feature/spec-015-admin-cockpit-ux-ui`  
**Branch Consolidada:** `main`  
**HEAD de Referência Inicial:** `5f92236c80add33c6b56a1242465eae7bb6cd8a6`  
**HEAD Homologado Final:** `3bb2ae9427e1ec91f63fcb003a7d4a46aeeae4eb`  

---

## 1. Rastreabilidade dos Commits Autorizados (Decisão WEB-D09=A)

Em estrito cumprimento à Seção 28, as alterações foram divididas em commits atômicos e especializados:

### Commit 1: Blindagem de Segurança (.gitignore)
- **SHA:** `a75d51c`
- **Mensagem:** `chore(security): harden gitignore rules against sensitive files`
- **Arquivos Afetados:** `.gitignore` (+16, -1)
- **Objetivo:** Isolar definitivamente perfis de automação de navegador (`scratch/**`), relatórios locais (`*.xlsx`), dumps de banco (`*.dump`, `drizzle/postflight_g2b*.sql`) e chaves privadas (`*.key`, `*.pem`).

### Commit 2: Correções Funcionais do Catálogo e Preflight
- **SHA:** `78c5292`
- **Mensagem:** `fix(catalog): restore governed administration, identity reconciliation and preflight security`
- **Arquivos Afetados:**
  - `src/catalog/domain.ts`: Reativação governada `PAUSED -> READY` e bloqueio estrito de `PAUSED -> ACTIVE`.
  - `src/admin/actions.ts`: Ação de formulário com preflight automático e reconciliação.
  - `src/admin/product-form.tsx`: Inputs para `discoveryShopId`, `discoveryItemId`, `discoveryCanonicalUrl`.
  - `src/admin/repository.ts`: Métodos de reconciliação de links e leitura de `reconciledAt`.
  - `src/app/admin/products/[id]/page.tsx`: Badges visuais de reconciliação e botões de ação governados.
  - `src/lib/identity/preflight.ts`: Hardening contra SSRF, portas customizadas e timeouts.
  - `tests/publication-gate-step0.test.ts`: Testes de persistência e transição de produtos pausados.
  - `tests/destination-preflight.test.ts`: Testes de preflight com restrição de portas e redirecionamentos.
  - `tests/admin-reconciliation-flow.test.ts`: Nova suíte de testes de ponta a ponta do ciclo de vida e reconciliação.

### Commit 3: Documentação e Governança Canônica
- **SHA:** `3bb2ae9`
- **Mensagem:** `docs(governance): consolidate P02, P03 and P03-R1 specifications, runbooks and audit records`
- **Arquivos Afetados:** 48 arquivos em `docs/p02/`, `docs/p03/`, `docs/contracts/`, `README.md`, `.context/EXECUTION_STATE.md`, `AGENTS.md`, `CLAUDE.md`, `GARIMORA_AI_HANDOFF.txt`.

---

## 2. Inventário de Branches Remotas no GitHub

Todas as branches históricas foram preservadas sem qualquer operação destrutiva:

| Nome da Branch | Localização | Estado / SHA | Função no Projeto |
|---|---|---|---|
| `main` | Local & Remota | `3bb2ae9` | Branch principal consolidada e homologada para produção |
| `feature/spec-015-admin-cockpit-ux-ui` | Local & Remota | `3bb2ae9` | Branch de desenvolvimento do Cockpit e PLAN-020 |
| `feature/spec-012-runtime-timeout-correction` | Remota | Histórico preservado | Correção de timeout em banco serverless |
| `feature/spec-011-release-readiness` | Remota | Histórico preservado | Preparação do primeiro ciclo de release |
| `feature/spec-010-security-compliance` | Remota | Histórico preservado | Hardening de segurança e conformidade |
| `feature/spec-009-analytics` | Remota | Histórico preservado | Módulo analítico e telemetria |
| `feature/spec-008-seo-content` | Remota | Histórico preservado | Conteúdo canônico SEO |
| `feature/spec-007-public-frontend` | Remota | Histórico preservado | Vitrine pública e componentes UI |
| `feature/spec-005-affiliate-tracking` | Remota | Histórico preservado | Redirecionamento e tracking de afiliação |
| `feature/spec-004-product-catalog` | Remota | Histórico preservado | Domínio e Publication Gate original |
| `feature/spec-003-engineering-foundation` | Remota | `8bd702f` (Histórico) | Fundação inicial e branch padrão histórica |

---

## 3. Identidade Git Validada

- **Autor e Committer:** Paulo (`paulotrajano599@gmail.com`)
- **Assinatura / Configuração:** Nenhuma identidade foi inventada ou falsificada.
- **Transparência:** Histórico linear, sem force push, sem reescrita de commits ancestrais.
