# GARIMORA WEB -> GARIMORA SHOPEE ENGINE — AGENT HANDOFF (ADDENDUM-01)

**SOURCE_PROJECT:** GARIMORA_WEB (`paul-92/site-de-afiliados`)  
**TARGET_PROJECT:** GARIMORA_SHOPEE_ENGINE (`C:\Users\Samsung\Desktop\Projetos\garimora-shopee-engine`)  
**PARENT_ORCHESTRATOR:** MASTER-WEB-MVP  
**ADDENDUM:** MASTER-WEB-MVP-ADDENDUM-01  
**INTEGRATION_STRATEGY:** API_FIRST  
**INDEPENDENCE_REQUIREMENT:** ENGINE_INDEPENDENT = REQUIRED  
**STATUS:** GBIG_CONTRACTS_ALIGNED_READY_FOR_BILATERAL_SYNC  

---

## 1. Princípios de Governança e Decisões HUMAN (GBIG-H01 / GBIG-H02)

1. **GBIG-H01=B (Business Cockpit Integrado à Web):**  
   O Garimora Business Cockpit foi implementado diretamente dentro da aplicação Web em `/admin`, preservando a identidade visual, componentes, autenticação Supabase e sem criar uma terceira aplicação.
2. **GBIG-H02=B (Módulos Analíticos na Engine):**  
   Todas as skills especializadas e o processamento analítico pesado (IA/ML, cálculos de GPS, scraping e monitoramento de preços Shopee) rodam em Python na Engine. A Web é exclusivamente responsável pela apresentação, governança editorial e acionamento de fluxos.
3. **Gravações Diretas Proibidas (`SHARED_DATABASE_WRITES = FORBIDDEN`):**  
   A Engine **NÃO POSSUI** acesso de escrita direta ao banco de dados relacional da Web. Toda comunicação deve ser realizada via endpoints REST autenticados.
4. **Publicação Direta Proibida (`DIRECT_ENGINE_PUBLICATION = FORBIDDEN`):**  
   A Engine submete candidatos (`DiscoveredProductCandidate`). Apenas o fluxo governado pelo operador humano e pelo Publication Gate Step 0 pode ativar produtos na vitrine (`ENGINE_SCORE != PUBLICATION_APPROVAL`).
5. **Resiliência a Falhas da Engine:**  
   A indisponibilidade temporária da Engine **NUNCA** pode derrubar a vitrine pública (`/`, `/achados`, `/categoria/*`, `/produto/*`), os redirecionamentos `/go/*` ou a administração editorial básica da Web.

---

## 2. Contratos e DTOs Bilaterais

### 2.1. Ingestão de Candidatos (`POST /api/engine/candidates`)
- **Autenticação:** Header `Authorization: Bearer <ENGINE_INGESTION_SECRET>`
- **Payload (`DiscoveredProductCandidate`):**
  ```json
  {
    "marketplaceId": "shopee-br",
    "externalShopId": "382588497",
    "externalItemId": "21599226754",
    "title": "Trena Laser Digital Portátil 18m",
    "suggestedCategorySlug": "ferramentas-manutencao",
    "affiliateShortUrl": "https://s.shopee.com.br/5AsfHUu5pl",
    "referencePriceInCents": 4990,
    "gpsScore": 88,
    "commercialClassification": "HIGH_CONVERSION",
    "specs": { "variant": "18m", "battery": "rechargeable" },
    "discoveredAt": "2026-11-29T22:00:00Z"
  }
  ```

### 2.2. Reconciliação Financeira de Comissões (`POST /api/engine/financial/sync`)
- **Payload (`FinancialReconciliationBatch`):**
  ```json
  {
    "period": "2026-11",
    "estimatedCommissionInCents": 350000,
    "validatedCommissionInCents": 280000,
    "approvedCommissionInCents": 210000,
    "paidCommissionInCents": 150000,
    "cancellationsCount": 12,
    "calculatedEpcInCents": 45,
    "generatedAt": "2026-11-29T22:00:00Z"
  }
  ```

### 2.3. Handoff de Campanhas e Sazonalidade (`POST /api/engine/campaigns/sync`)
- **Ciclo de Estados Candidatos:** `DRAFT -> PLANNED -> APPROVED -> ACTIVE -> COMPLETED`
- A Engine recomenda produtos com maior GPS para as datas sazonais (9.9, Black Friday, 11.11, Natal). A aprovação comercial de veiculação é reservada ao operador humano.

### 2.4. Telemetria Web -> Engine (`GET /api/engine/telemetry/traction`)
- A Web expõe dados desidentificados de cliques (`affiliate_clicks`) e produtos com maior tração por categoria para retroalimentar os algoritmos de mineração da Engine.
