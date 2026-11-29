# Garimora Web — Diagnóstico da Reconciliação de Identidade (W2-B)

**Documento:** IDENTITY_RECONCILIATION_ASSESSMENT.md  
**Fase:** P02 — Recuperação Operacional, Correção Governada e Integração Estratégica  
**Data:** 29/11/2026  
**Status:** DIAGNÓSTICO COMPLETO E EVIDENCIADO  
**Foco:** Inconsistência SPEC-019, Migration 0004 e Bloqueio do Publication Gate  

---

## 1. Causa-Raiz Técnica da Inconsistência SPEC-019

A SPEC-019 introduziu a especificação de *Two-Stage Product Identity & Affiliate Reconciliation*, cujo propósito era impedir a publicação de produtos cujo link de afiliado apontasse para itens adulterados, variantes divergentes ou lojas trocadas na Shopee.

Contudo, a auditoria aprofundada do código-fonte e das migrações revelou uma **desconexão de integração arquitetural fundamental** entre a camada de dados, as rotinas de domínio e as ações de interface administrativa:

### 1.1 A Definição do Banco (Migration 0004)
No arquivo `drizzle/0004_tough_lord_hawal.sql` (linha 6), a coluna foi criada com restrição estrita:
```sql
ALTER TABLE "affiliate_links" 
ADD COLUMN "reconciliation_status" "reconciliation_status" DEFAULT 'INCONCLUSIVE' NOT NULL;
```
Todo e qualquer link de afiliado inserido no banco de dados recebe obrigatoriamente o status `'INCONCLUSIVE'`, a menos que um valor alternativo seja expressamente gravado.

### 1.2 O Desacoplamento no Painel Administrativo
Ao analisar a criação de links no Admin Cockpit:
1. **Formulário:** Em `src/app/admin/products/[id]/page.tsx`, o formulário de inclusão de link envia apenas `marketplaceId` e `url`:
   ```html
   <form action={addAffiliateLinkAction} className="inline-form">
     <input type="hidden" name="productId" value={id}/>
     <select name="marketplaceId">...</select>
     <input type="url" name="url" required />
     <button>Adicionar link</button>
   </form>
   ```
2. **Ação Server-Side:** Em `src/admin/actions.ts` (linhas 52-56):
   ```typescript
   export async function addAffiliateLinkAction(data: FormData) {
     await requireAdminMutation();
     const productId = uuid(data.get("productId"), "Produto");
     await withAdminRepository((repo) => repo.addAffiliateLink({
       productId,
       marketplaceId: uuid(data.get("marketplaceId"), "Marketplace"),
       url: httpsUrl(data.get("url"), "Link")!,
     }));
     done(`/admin/products/${productId}`, "Link adicionado");
   }
   ```
3. **Repositório:** Em `src/admin/repository.ts` (linha 43):
   ```typescript
   addAffiliateLink(input: typeof affiliateLinks.$inferInsert) {
     return this.db.insert(affiliateLinks).values(input);
   }
   ```
**Diagnóstico:** As funções de preflight e reconciliação (`executeDestinationPreflight` e `evaluateIdentityReconciliation`) **NUNCA são invocadas** durante o cadastro do link nem por qualquer ação de atualização na interface administrativa. O link é gravado com `reconciliation_status = 'INCONCLUSIVE'` e todos os identificadores de destino (`destinationShopId`, `destinationItemId`, `destinationCanonicalUrl`) nulos.

### 1.3 O Bloqueio Fatal no Publication Gate
Quando o operador clica em *"Mover para READY"* ou *"Publicar"*, a ação `transitionProductAction` executa `assertTransition(from, to, candidate)` (`src/catalog/domain.ts`):

```typescript
for (const link of activeLinks) {
  const status = link.reconciliationStatus;
  if (status === "EXACT_MATCH" || status === "EQUIVALENT") {
    hasApprovedReconciliation = true;
  } else if (status === "INCONCLUSIVE") {
    if (!reasons.includes("reconciliation_inconclusive")) {
      reasons.push("reconciliation_inconclusive");
    }
  }
}
if (!hasApprovedReconciliation && reasons.length === 0) {
  reasons.push("reconciliation_inconclusive");
}
```

Como o link recém-criado possui status `'INCONCLUSIVE'`, o gate reprova o produto com a pendência:
`"reconciliation_inconclusive" ("Reconciliação inconclusiva (evidências insuficientes)")`.

O método `assertTransition` lança `PublicationGateError(["reconciliation_inconclusive"])`, abortando a transição.
**Resultado:** É fisicamente e logicamente impossível promover qualquer novo produto para `READY` ou `ACTIVE` através do fluxo administrativo existente.

---

## 2. Investigação dos Testes com Estados Impossíveis no Banco

O teste `tests/publication-gate-step0.test.ts` (linhas 152-175) apresentava o seguinte cenário:
```typescript
it("preserves backward compatibility for legacy candidates without two-stage telemetry", () => {
  const legacyCandidate: PublicationCandidate = {
    // ...
    affiliateLinks: [
      {
        active: true,
        url: "https://s.shopee.com.br/pilot",
        marketplaceId: "market-shopee",
        // reconciliationStatus omitido / undefined
      },
    ],
  };
  const result = evaluatePublicationGate(legacyCandidate);
  expect(result.passed).toBe(true);
});
```

### Análise da Falha Conceitual do Teste:
- O teste passa em memória porque o mock em JavaScript permite que `reconciliationStatus` seja `undefined`. Na lógica de `evaluatePublicationGate`:
  ```typescript
  else if (!status) {
    // ...
    hasApprovedReconciliation = true;
  }
  ```
- **Contradição com o Banco Real:** No PostgreSQL real, a coluna possui a restrição `NOT NULL DEFAULT 'INCONCLUSIVE'`. Nenhuma linha na tabela `affiliate_links` pode ter valor nulo para `reconciliation_status`.
- Portanto, o teste validava um **estado impossível no banco de produção**, gerando uma falsa sensação de compatibilidade retroativa para produtos legados que, no banco de dados real, receberam `'INCONCLUSIVE'` na migration 0004!

---

## 3. Diretrizes Obrigatórias de Solução Governada

1. **PROIBIDO Atribuição Arbitrária de EXACT_MATCH:** Não será concedido `EXACT_MATCH` automático a produtos sem evidência individual de preflight/reconciliação.
2. **PROIBIDO Enfraquecer o Publication Gate:** O Publication Gate continuará exigindo `EXACT_MATCH` ou `EQUIVALENT` comprovado.
3. **Integração Real no Admin Cockpit:**
   - Adicionar campos de descoberta (`discoveryShopId`, `discoveryItemId`, `discoveryCanonicalUrl`) na criação/edição do produto.
   - Criar uma Server Action administrativa para acionar `executeDestinationPreflight` e `evaluateIdentityReconciliation` mediante solicitação no formulário do link.
   - Atualizar a tabela `affiliate_links` com o resultado auditado do preflight (`reconciliation_status`, `destination_shop_id`, `destination_item_id`, `destination_canonical_url`, `reconciled_at`).
4. **Tratamento de Produtos Legados:** Produtos legados já publicados e ativos em produção permanecem imutáveis em produção até que uma janela específica de revalidação seja aberta com autorização HUMAN.
