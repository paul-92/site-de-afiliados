# GARIMORA WEB -> GARIMORA SHOPEE ENGINE — AGENT HANDOFF (MASTER MVP)

**SOURCE_PROJECT:** GARIMORA_WEB (`paul-92/site-de-afiliados`)  
**TARGET_PROJECT:** GARIMORA_SHOPEE_ENGINE (`C:\Users\Samsung\Desktop\Projetos\garimora-shopee-engine`)  
**INTEGRATION_STRATEGY:** API_FIRST  
**INDEPENDENCE_REQUIREMENT:** ENGINE_INDEPENDENT = REQUIRED  
**STATUS:** CONTRACTS_FROZEN_READY_FOR_ENGINE_INTEGRATION  

---

## 1. Princípios de Governança da Integração

1. **Gravações Diretas Proibidas (`SHARED_DATABASE_WRITES = FORBIDDEN`):**  
   A Shopee Engine **NÃO POSSUI** permissão de conexão direta de escrita no banco de dados da Garimora Web. Toda e qualquer interação deve ocorrer estritamente via API REST autenticada.
2. **Publicação Direta Proibida (`DIRECT_ENGINE_PUBLICATION = FORBIDDEN`):**  
   A Engine não publica produtos diretamente na vitrine. Ela submete **Candidatos a Produto** (`DISCOVERED_CANDIDATE`). Apenas o fluxo governado da Web (com avaliação de Publication Gate e aprovação administrativa) pode converter um candidato em produto ativo (`ACTIVE`).
3. **Isolamento de Workspaces:**  
   O workspace da Engine é gerido pelo agente dedicado à Engine. O agente da Web opera exclusivamente em `site-de-afiliados`.

---

## 2. Contratos e DTOs Candidatos

### 2.1. Ingestão de Candidatos (`POST /api/engine/candidates`)
- **Autenticação:** Header `Authorization: Bearer <ENGINE_INGESTION_SECRET>`
- **Payload do Candidato (`DiscoveredProductCandidate`):**
  ```json
  {
    "marketplaceId": "shopee-br",
    "externalShopId": "382588497",
    "externalItemId": "21599226754",
    "title": "Trena Laser Digital Portátil 18m",
    "suggestedCategorySlug": "ferramentas-manutencao",
    "affiliateShortUrl": "https://s.shopee.com.br/5AsfHUu5pl",
    "referencePriceInCents": 4990,
    "originalPriceInCents": 8990,
    "rating": 4.8,
    "reviewCount": 1240,
    "salesCount": 3500,
    "imageUrl": "https://cf.shopee.com.br/file/br-11134207-7r98o-xxx",
    "specs": {
      "variant": "18m",
      "battery": "rechargeable"
    },
    "discoveredAt": "2026-11-29T22:00:00Z"
  }
  ```
- **Resposta da Web:**
  ```json
  {
    "status": "ACCEPTED",
    "candidateId": "cand_01j...",
    "preflightStatus": "EXACT_MATCH",
    "message": "Candidate submitted to publication queue."
  }
  ```

---

## 3. Telemetria e Feedback Bilateral

A Garimora Web expõe métricas de tração comercial para que a Engine possa calibrar seus algoritmos de mineração:
- **`GET /api/engine/telemetry/top-performers`**: Retorna os produtos com maior taxa de clique (CTR) e volume de tráfego, orientando a Engine a buscar produtos similares ou complementares.
- **`POST /api/engine/feedback/dead-links`**: Web notifica a Engine sobre produtos cujo link de afiliado retornou erro no Preflight periódico para que a Engine tente localizar novo vendedor ou desativar o tracking.
