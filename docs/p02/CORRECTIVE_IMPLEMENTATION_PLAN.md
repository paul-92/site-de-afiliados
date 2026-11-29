# Garimora Web — Plano de Implementação Local Corretiva (PLAN-020)

**Documento:** CORRECTIVE_IMPLEMENTATION_PLAN.md  
**Referência:** PLAN-020 / Pacote Unificado de Implementação Local  
**Data:** 29/11/2026  
**Status:** PRONTO PARA APROVAÇÃO HUMAN (READY_FOR_LOCAL_IMPLEMENTATION_APPROVAL)  
**Regra Obrigatória:** Proibido alterar código funcional antes da aprovação formal do HUMAN (Decisão D-01).  

---

## 1. Visão Geral do Pacote Corretivo Local

Este plano estrutura as alterações pontuais e cirúrgicas que serão executadas no repositório local assim que a aprovação HUMAN for concedida. As modificações eliminam as inconsistências da SPEC-019, blindam o repositório contra acidentes de segurança, garantem a rastreabilidade do fluxo administrativo e preparam os testes de regressão.

---

## 2. Mapa de Alterações por Arquivo

| Arquivo Alvo | Natureza da Alteração | Descrição Cirúrgica |
| :--- | :--- | :--- |
| `.gitignore` | Segurança (W2-A) | Adicionar `scratch/`, `scratch/**`, `*.xlsx`, `drizzle/postflight_*.sql`, `*.dump`, `*.key`. |
| `src/admin/product-form.tsx` | Admin UI (W2-B/C) | Adicionar campos de texto para `discoveryShopId`, `discoveryItemId` e `discoveryCanonicalUrl`. |
| `src/admin/repository.ts` | Repositório (W2-B/C) | Expandir `createProduct` e `updateProduct` para suportar os campos `discovery*`; adicionar método `updateAffiliateLinkReconciliation`. |
| `src/admin/actions.ts` | Server Actions (W2-B/C) | Criar a Server Action `reconcileAffiliateLinkAction`, conectando `executeDestinationPreflight` e gravando o status auditado. |
| `src/app/admin/products/[id]/page.tsx` | Admin UI (W2-B/C) | Exibir badges de reconciliação em cada link (`StatusBadge`), motivos de divergência e botão para disparar o preflight. |
| `src/catalog/domain.ts` | Domínio / Publication Gate | Refinar a mensagem descritiva do Publication Gate e documentar a política de transições. |
| `tests/admin-reconciliation-flow.test.ts` | Testes / Qualidade | Nova suíte de testes ponta a ponta: DRAFT → link → preflight simulado → reconciliação → READY → ACTIVE. |
| `tests/publication-gate-step0.test.ts` | Testes / Qualidade | Reconciliar o teste de compatibilidade legada com a restrição `NOT NULL` do banco real. |
| `README.md` & `.context/` | Governança (W2-F) | Atualizar a documentação do projeto, trazendo o estado de SPEC-004 para o baseline real de SPEC-019/P02. |

---

## 3. Detalhamento Técnico das Modificações

### 3.1 Blindagem do `.gitignore`
Substituir o `.gitignore` enxuto por regras abrangentes:
```gitignore
node_modules/
.next/
coverage/
test-results/
.env
.env.local
.env*
*.log
*.tsbuildinfo
work/
outputs/
.vercel
scratch/
scratch/**
*.xlsx
drizzle/postflight_*.sql
*.dump
*.key
*.pem
```

### 3.2 Implementação da Ação de Reconciliação (`reconcileAffiliateLinkAction`)
Em `src/admin/actions.ts`:
```typescript
export async function reconcileAffiliateLinkAction(data: FormData) {
  await requireAdminMutation();
  const linkId = uuid(data.get("linkId"), "Link");
  const productId = uuid(data.get("productId"), "Produto");

  await withAdminRepository(async (repo) => {
    const product = await repo.product(productId);
    if (!product) throw new Error("PRODUCT_NOT_FOUND");
    const link = product.links.find((l) => l.id === linkId);
    if (!link) throw new Error("LINK_NOT_FOUND");

    const discoveredIdentity: DiscoveredProductIdentity = {
      marketplaceId: product.marketplaceId,
      shopId: product.discoveryShopId ?? "",
      itemId: product.discoveryItemId ?? "",
      title: product.title,
      canonicalUrl: product.discoveryCanonicalUrl,
    };

    const preflightResponse = await executeDestinationPreflight({
      affiliateUrl: link.url,
      linkOrigin: (link.linkOrigin as LinkOrigin) ?? "HUMAN_PROVIDED",
      discoveredIdentity,
    });

    await repo.updateAffiliateLinkReconciliation(linkId, {
      reconciliationStatus: preflightResponse.reconciliation.status,
      destinationShopId: preflightResponse.destinationShopId,
      destinationItemId: preflightResponse.destinationItemId,
      destinationCanonicalUrl: preflightResponse.destinationCanonicalUrl,
      reconciledAt: preflightResponse.reconciliation.reconciledAt,
    });
  });

  done(`/admin/products/${productId}`, "Reconciliação de identidade executada");
}
```

---

## 4. Estratégia de Verificação e Rollback Local

1. **Compilação e Verificação:** Execução de `npm run verify` (`lint`, `type-check`, `test`, `build`, `db:check`).
2. **Critério de Sucesso:** 100% dos testes aprovados, 0 erros no TypeScript, 0 warnings no ESLint.
3. **Plano de Rollback Local:** Caso ocorra qualquer inconsistência durante a implementação, os arquivos modificados serão restaurados para o HEAD `5f92236` via `git checkout -- <file>`.
