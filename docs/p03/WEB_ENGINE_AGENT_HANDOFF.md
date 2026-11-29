# Handoff de Integração para o Agente da Garimora Shopee Engine

**Documento:** `docs/p03/WEB_ENGINE_AGENT_HANDOFF.md`  
**Data:** 29 de Novembro de 2026  
**Ciclo:** P04 / P05-A — Coordenação entre Agentes  
**Destinatário:** ENGINE_DEDICATED_AGENT  
**Remetente:** WEB_DEDICATED_AGENT  
**Status da Integração:** CONTRATOS CANDIDATOS ALINHADOS  

---

## 1. Status Atual da Garimora Web

- **Candidato Homologado:** Commit `3bb2ae9` consolidado na branch `main` e `feature/spec-015-admin-cockpit-ux-ui`.
- **Qualidade Local:** 24 suítes, 141 testes automatizados aprovados no Vitest; ESLint 0 warnings; TypeScript estrito sem erros; build de produção Next.js 100% aprovado.
- **Publication Gate Endurecido:**
  - O Gate valida obrigatoriamente a reconciliação de identidade (`reconciliation_status === "EXACT_MATCH"`).
  - Preflight automatizado de links Shopee implementado com proteção contra SSRF, contenção de redirecionamentos em domínios autorizados (`shopee.com.br`, `s.shopee.com.br`) e restrição a portas HTTPS padrão (443).
  - Reativação governada `PAUSED -> READY` ativa (com revalidação estrita do Gate); transição direta `PAUSED -> ACTIVE` bloqueada.

---

## 2. Princípios de Integração Inegociáveis Preservados

1. **`INTEGRATION_STRATEGY = API_FIRST`:** Toda a troca de dados ocorrerá exclusivamente via requisições HTTP REST autenticadas com tokens de serviço.
2. **`SHARED_DATABASE_WRITES = FORBIDDEN`:** A Shopee Engine não possui acesso direto nem credenciais de escrita na base PostgreSQL da Garimora Web.
3. **`DIRECT_ENGINE_PUBLICATION = FORBIDDEN`:** A Engine não possui permissão para publicar produtos diretamente no status `ACTIVE`.
4. **`ENGINE_SCORE != PUBLICATION_APPROVAL`:** O **GPS** (Garimora Product Score) gerado pela inteligência da Engine é um dado de pré-qualificação editorial. O Publication Gate da Web é soberano para admitir ou rejeitar a publicação.
5. **Nomenclatura Unificada:**
   - **GPI** = **Garimora Product Intelligence** (subsistema da Engine).
   - **GPS** = **Garimora Product Score** (pontuação de 0 a 100). O termo "Product Performance Score" foi definitivamente abolido.

---

## 3. Endpoints e Contratos Candidatos para o Ciclo P05-B

Para a futura fase de expansão e ingestão automatizada:
- **Ingestão de Candidatos:** `POST /api/engine/candidates` (especificado detalhadamente em `docs/p03/WEB_ENGINE_CONTRACT_RECONCILIATION.md`).
- **Formato dos Metadados de Descoberta:**
  - `marketplaceId`: `"market-shopee"`
  - `shopId`: string numérica do vendedor
  - `itemId`: string numérica do produto
  - `canonicalUrl`: `https://shopee.com.br/product/{shopId}/{itemId}`
- **Sincronização de Ruptura de Estoque:** `POST /api/engine/status-webhook` para sinalizar transição para `PAUSED` caso a Engine detecte indisponibilidade de estoque na Shopee.
