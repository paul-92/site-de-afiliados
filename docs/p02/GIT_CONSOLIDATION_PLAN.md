# Garimora Web — Plano Futuro de Consolidação Git (H-04=B)

**Documento:** GIT_CONSOLIDATION_PLAN.md  
**Fase:** P02 — Recuperação Operacional, Correção Governada e Integração Estratégica  
**Data:** 29/11/2026  
**Decisão Vinculada:** H-04 (Opção B) — `MAIN_BRANCH_CONSOLIDATION = DEFERRED_UNTIL_REMEDIATION`  
**Restrição Obrigatória:** Não executar commit, push, merge, checkout destrutivo ou alteração na branch `main` nesta etapa.  

---

## 1. Diagnóstico do Estado Git Atual

- **Branch Atual:** `feature/spec-015-admin-cockpit-ux-ui`
- **HEAD Atual:** `5f92236c80add33c6b56a1242465eae7bb6cd8a6` (`5f92236 feat: implement two-stage product identity reconciliation`)
- **Rastreabilidade Remota:** O commit `5f92236` está sincronizado com `origin/feature/spec-015-admin-cockpit-ux-ui`.
- **Arquivos Não Rastreados (*Untracked*):**
  - `AGENTS.md`, `CLAUDE.md` (configurações de workspace).
  - `GARIMORA_AFFILIATE_LINK_WORKLIST.xlsx`, `GARIMORA_AI_HANDOFF.txt` (dados e handoffs locais).
  - `docs/contracts/`, `docs/evidence/SPEC-018*`, `docs/p02/` (documentação de governança).
  - `drizzle/postflight_g2b*.sql` (scripts temporários locais de consulta).
  - `scratch/` (scripts descartáveis e perfis de navegador).

---

## 2. Princípios de Blindagem Pré-Commit

Antes de qualquer autorização futura de commit:
1. **Regra de Blindagem do `.gitignore`:** O `.gitignore` deve ser atualizado primeiro, garantindo que `scratch/`, `*.xlsx`, `.env*` e `postflight_*.sql` sejam ignorados de forma irrevogável.
2. **Proibição de `git add .`:** Commits futuros devem usar exclusivamente inclusão explícita por caminho (`git add <caminho_unitario>`).
3. **Scanner de Segredos Pré-Commit:** Executar varredura de strings para garantir que nenhum hash de credencial, token ou chave privada esteja presente no diff preparado (*staged*).

---

## 3. Estratégia de Consolidação Futura (Pós-Remediação)

Assim que as correções locais forem implementadas, validadas e auditadas com aprovação HUMAN, a consolidação na branch principal seguirá a seguinte rota governada:

```mermaid
sequenceDiagram
    autonumber
    participant Dev as Branch feature/spec-015
    participant Sec as Secret Scanner & QA Gate
    participant PR as Pull Request / Review
    participant Main as Branch main (Protegida)
    participant CI as GitHub Actions CI
    participant Prod as Vercel Production

    Dev->>Sec: Validação de 100% de testes e zero segredos
    Sec-->>Dev: QA Gate PASS
    Dev->>PR: Criação de Pull Request para a branch main
    PR->>CI: Execução de verify (lint, type-check, test, build, db:check)
    CI-->>PR: CI aprovado sem warnings
    PR->>Main: Merge com aprovação formal HUMAN
    Main->>Prod: Deploy automático e verificado em Produção
```

### Regras de Proteção de Branch (`main`):
- Exigir aprovação de Pull Request antes do merge.
- Exigir aprovação obrigatória do pipeline de CI (`npm run verify`).
- Proibir push direto (*force push*) na branch `main`.
- Estratégia de Rollback: Em caso de anomalia após merge, reverter via `git revert <merge_commit>` de forma limpa e rastreável.
