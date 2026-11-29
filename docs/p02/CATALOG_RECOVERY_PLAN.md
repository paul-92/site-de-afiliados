# Garimora Web — Plano de Recuperação Comercial do Catálogo (W3)

**Documento:** CATALOG_RECOVERY_PLAN.md  
**Fase:** P02 — Recuperação Operacional, Correção Governada e Integração Estratégica  
**Data:** 29/11/2026  
**Status:** ESTRATÉGIA CONSOLIDADA  
**Princípio Maior:** Qualidade, elegibilidade e segurança antes de volume numérico (`COC-v1`).  

---

## 1. Reconciliação do Estado Histórico do Catálogo

A auditoria dos documentos `GARIMORA_AI_HANDOFF.txt`, `GARIMORA_AFFILIATE_LINK_WORKLIST.xlsx` e das evidências de migração estabelece a seguinte distinção formal entre produtos e listas:

```mermaid
flowchart TD
    subgraph ATIVOS_HISTORICOS [4 Produtos ACTIVE Preservados]
        P1[Pilot #001: Cortador Ralador Multiuso]
        P2[CAND-A1: Suportes Adesivos Vassoura]
        P3[CAND-A3: Dispenser Detergente 2 em 1]
        P4[CAND-B1: Trena Laser Digital 18m]
    end

    subgraph BLOQUEADOS_DRAFT [6 Candidatos Bloqueados da Lista 1]
        B1[CAND-A2: Luminaria Led - MATERIAL_MISMATCH]
        B2[CAND-B2: Fita Dupla Face Nano Gel - EQUIVALENT]
        B3[CAND-B3: Kit 6 Organizador Cabos - INCONCLUSIVE]
        B4[CAND-C1: Papa Bolinhas Eletrico - EQUIVALENT]
        B5[CAND-C2: Mini Seladora Portatil - INCONCLUSIVE]
        B6[CAND-C3: Pulverizador Spray Azeite - INCONCLUSIVE]
    end

    subgraph DISCOVERY_V2 [6 Candidatos de Discovery v2]
        D1[Candidatos da 2ª lista em triagem na planilha/scratch]
    end
```

### 1.1 Os 4 Produtos ACTIVE Históricos
- Status em Produção: Gravados no banco de dados na migração anterior e preservados como imutáveis.
- Compatibilidade: Resolvidos historicamente como `EXACT_MATCH` no preflight e aprovados no Publication Gate.
- Ação no P02: Preservação total sem mutação.

### 1.2 Os 6 Candidatos Bloqueados da Lista 1 (Preservados em DRAFT)
- **CAND-A2-CASA:** Reconciliação auditada como `MATERIAL_MISMATCH` (diferença entre barra slim de alumínio e arandela de madeira). Permanece estritamente **rejeitado**.
- **CAND-B2-CASA (Fita Nano Gel):** Reconciliação auditada como `EQUIVALENT` (especificações e dimensões idênticas). Elegível para promoção futura após implementação local da ação de preflight.
- **CAND-B3-ORG (Organizador de Cabos):** Reconciliação auditada como `INCONCLUSIVE` (ambiguidade na contagem do kit: "Kit 6" vs unitário). Permanece bloqueado até esclarecimento editorial.
- **CAND-C1-UTIL (Papa Bolinhas):** Reconciliação auditada como `EQUIVALENT` (mesma funcionalidade e especificação USB). Elegível para promoção futura.
- **CAND-C2-UTIL & CAND-C3-COZ:** Reconciliação auditada como `INCONCLUSIVE` (falta de evidência de estabilidade em múltiplas chamadas). Permanecem bloqueados.

---

## 2. Estratégia de Expansão Controlada para 10 Produtos

O objetivo comercial de atingir um catálogo de 10 produtos ativos na vitrine é subordinado à regra de ouro do `CATALOG-OPERATION-CONTRACT-v1 (COC-v1)`:
> **"A meta de 10 itens nunca deve justificar a publicação de itens com links adulterados, divergentes ou de baixa qualidade."**

### 2.1 Roteiro de Ativação Qualificada (Após Aprovação do Pacote Corretivo)
1. **Passo 1 (Correção Local):** Implementar o pacote de correção local (PLAN-020) no Admin Cockpit.
2. **Passo 2 (Re-avaliação dos Candidatos Elegíveis):**
   - Executar a ação de preflight e reconciliação governada para os candidatos com alta confiança: `CAND-B2-CASA` e `CAND-C1-UTIL`.
   - Se o preflight confirmar `EQUIVALENT` ou `EXACT_MATCH`, promover para `READY` e em seguida `ACTIVE`.
   - O catálogo ativo passará de 4 para 6 produtos com integridade 100% auditada.
3. **Passo 3 (Seleção de 4 Novos Candidatos da Lista Discovery v2):**
   - Submeter 4 itens selecionados da segunda lista ao crivo do COC-v1.
   - Gerar links de afiliados limpos com o operador humano (Handshake).
   - Executar preflight e reconciliação.
   - Promover apenas os aprovados com nota máxima, atingindo a meta de 10 produtos sem comprometer a confiança do consumidor.
