# Garimora Web — Plano de Garantia da Qualidade (QA)

**Documento:** QUALITY_ASSURANCE_PLAN.md  
**Fase:** P02 — Recuperação Operacional, Correção Governada e Integração Estratégica  
**Data:** 29/11/2026  
**Status:** CONSOLIDADO  
**Baseline Atual:** 23 suítes, 133 testes aprovados (100% PASS), 0 lint errors, 0 type errors  

---

## 1. Preservação do Baseline de Testes

A base de testes da Garimora Web foi integralmente executada e verificada durante o P02:
- **Test Runner:** Vitest v5.0.0 com ambiente isolado.
- **Resultados Observados:** 23 arquivos de teste executados, 133 testes individuais aprovados, 0 falhas, 0 testes ignorados.
- **Verificação Estática:**
  - `npm run lint` (`eslint . --max-warnings=0`): PASS (0 erros, 0 warnings).
  - `npm run type-check` (`tsc --noEmit`): PASS (0 erros de tipagem).
  - `npm run db:check` (`drizzle-kit check`): PASS ("Everything's fine").

---

## 2. Lacunas de Teste Identificadas e Plano de Expansão

Durante a auditoria P02, foram detectadas as seguintes lacunas conceituais e técnicas:

1. **Testes com Estados Impossíveis no Banco:**
   - O arquivo `tests/publication-gate-step0.test.ts` permitia que `reconciliationStatus` fosse `undefined` em um mock de produto legado. No banco real (PostgreSQL), a coluna é `NOT NULL DEFAULT 'INCONCLUSIVE'`.
   - **Correção de QA:** O mock deve ser ajustado para simular cenários estritamente válidos segundo o schema SQL.
2. **Ausência de Teste Ponta a Ponta do Fluxo Administrativo:**
   - Não existia teste automatizado cobrindo: `DRAFT` → inserção de link → preflight executado → persistência do resultado → transição para `READY` → transição para `ACTIVE`.
   - **Novo Teste de QA:** `tests/admin-reconciliation-flow.test.ts` será adicionado ao pacote corretivo local.
3. **Cenários Negativos e Bloqueios Mandatórios:**
   - Testar o bloqueio irrestrito caso o preflight retorne `MATERIAL_MISMATCH` ou `DESTINATION_UNAVAILABLE`.
   - Testar a rejeição de URLs que fujam da allowlist do marketplace parceiro (`safeAffiliateDestination`).

---

## 3. Matriz de Gates de Aceitação Local (QA Gates)

| Gate de QA | Comando / Verificação | Critério de Aceitação | Momento de Validação |
| :--- | :--- | :--- | :--- |
| **QG-LINT** | `npm run lint` | 0 erros, 0 avisos | Pré-implementação e pós-implementação |
| **QG-TYPE** | `npm run type-check` | TypeScript compila sem erros | Pré-implementação e pós-implementação |
| **QG-UNIT** | `npm test` | 100% de testes aprovados (mínimo 133 testes) | Após qualquer modificação local |
| **QG-BUILD** | `npm run build` | Next.js Turbopack build bem-sucedido | Antes da submissão do relatório |
| **QG-SCHEMA**| `npm run db:check` | Schema Drizzle sincronizado com migrations | Pré-commit |
| **QG-SECRET**| Varredura estática de segredos | 0 credenciais no working tree | Antes de qualquer staging |
