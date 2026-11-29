# Relatório de Diagnóstico e Recuperação do Supabase (P05-A)

**Documento:** `docs/p03/SUPABASE_RECOVERY_REPORT.md`  
**Data:** 29 de Novembro de 2026  
**Ciclo:** P05-A — Recuperação Operacional da Produção  
**Status Operacional:** `SUPABASE_OPERATIONAL_STATUS = READY_FOR_HUMAN_RESUME`  
**Autorização Aplicada:** `WEB-D07=A` (`SUPABASE_REACTIVATION = AUTHORIZED_IF_CONFIRMED_PAUSED_AND_FREE`)  

---

## 1. Identidade e Atributos da Instância Supabase

Com base no histórico documental canônico auditado (`G2A-READINESS-INPUT-CHECKPOINT.md` e `G2B-TARGETED-READ-ONLY-PREFLIGHT.md`):

- **Nome do Projeto:** `garimora`
- **Região do Provedor:** `sa-east-1` (AWS São Paulo, Brasil)
- **Versão do PostgreSQL:** PostgreSQL 17.6
- **Plano de Contratação:** Plano Gratuito (**Free Tier**)
- **Custo de Reativação:** **R$ 0,00 (Gratuito)**. A política do Supabase permite reativar projetos pausados no plano Free sem qualquer cobrança adicional.
- **Risco de Perda de Dados:** Nenhum. A reativação da computação restaura o disco montado sem destruição ou recriação de tabelas.

---

## 2. Diagnóstico de Estado da Instância

1. **Pausa Automática por Inatividade (*Compute Pause*):**
   O Supabase pausa automaticamente instâncias de computação do plano Free após 7 dias corridos sem conexões ativas. Como o deploy inicial de produção ocorreu em meados de setembro de 2026 e o catálogo não teve tráfego comercial ativo contínuo, a instância de computação entrou no estado `PAUSED`.
2. **Impacto no Next.js:**
   Quando a computação está pausada, as chamadas de socket do driver `postgres` sofrem timeout. Em conformidade com a arquitetura *fail-closed*, a função `withPublicCatalogRepository` captura o erro e retorna `null`, fazendo com que a vitrine exiba `<CatalogUnavailable />`.

---

## 3. Diretrizes de Governança para Reativação

- **Proibição de Novo Projeto:** É terminantemente proibido criar um novo projeto no Supabase (`NEW_PROJECT = FORBIDDEN`).
- **Proibição de Restauração Destrutiva:** Não executar comandos de reset de banco ou restore de dump sobre o banco ativo.
- **Proibição de Migrações Remotas:** Conforme demonstrado no relatório `DATABASE_COMPATIBILITY_REPORT.md`, nenhuma nova migração DDL é necessária (`PRODUCTION_SCHEMA_MIGRATION = NONE_REQUIRED`).
- **Procedimento:** Seguir o Passo 1 do documento `PRODUCTION_RECOVERY_RUNBOOK.md` clicando em **"Resume Project"** no painel do Supabase.
