# Garimora — Documento de Interface e Contratos Candidatos (Web ↔ Engine)

**Documento:** WEB_ENGINE_INTEGRATION_DRAFT.md  
**Fase:** P02 — Recuperação Operacional, Correção Governada e Integração Estratégica  
**Data:** 29/11/2026  
**Status:** PROPOSTA DE CONTRATOS (DRAFT — NÃO CONGELADO UNILATERALMENTE)  
**Coordenação:** Alinhado com o agente responsável pela Garimora Shopee Engine (SE-P02 / SE-P03)  

---

## 1. Princípios Gerais dos Contratos de Integração

1. **API-First e Desacoplamento:** Toda comunicação entre a Web e a Engine ocorrerá via requisições HTTP REST com payload JSON, prefixo `/api/v1/`.
2. **Autenticação Segura:** Autenticação via `Bearer Token` estático pré-compartilhado em variável de ambiente (`GARIMORA_ENGINE_API_TOKEN`) ou mTLS em produção.
3. **Idempotência Obrigatória:** Operações de ingestão e telemetria devem suportar cabeçalho `Idempotency-Key` (UUIDv4) para prevenir duplicações causadas por retentativas de rede.
4. **Timeouts e Circuit Breaker:**
   - Timeout síncrono padrão: 5.000ms.
   - Degradação Graciosa: Em caso de indisponibilidade da Engine, a Web opera com dados locais em cache ou listas estáticas de curadoria, sem afetar a navegação do consumidor.
5. **Reconciliação da Assinatura Shopee:** Conforme registrado na Seção 20 do P02, a resolução definitiva sobre assinatura de autenticação (HMAC-SHA256 vs SHA256) pertence exclusivamente à Engine. A Web não implementa assinaturas Shopee.

---

## 2. Contratos Candidatos de Integração (DTOs)

### 2.1 Ingestão de Oportunidades Recomendadas (Engine → Web)
**Endpoint:** `POST /api/v1/editorial/ingest-opportunity` (na Web)  
**Responsabilidade:** Ingerir uma nova sugestão de produto qualificada pela Engine em estado inicial `DRAFT`.

```json
{
  "contractVersion": "1.0.0",
  "opportunityId": "opp_9823471029",
  "marketplaceSlug": "shopee",
  "discovery": {
    "shopId": "382588497",
    "itemId": "21599226754",
    "canonicalUrl": "https://shopee.com.br/product/382588497/21599226754",
    "rawTitle": "Trena Laser Digital Portatil 18m Precisao Fita Metrica Multifuncional",
    "observedPrice": 49.90,
    "currency": "BRL",
    "suggestedCategorySlug": "ferramentas-manutencao",
    "imageUrl": "https://down-br.img.susercontent.com/file/br-11134207-7r98o-lx289f8121.jpg"
  },
  "commercialIntelligence": {
    "gpsScore": 91.4,
    "commercialTier": "A",
    "rankingPosition": 3,
    "confidenceScore": 0.94,
    "modelIdentifier": "rule_based_gps_v1",
    "ruleSetVersion": "2026.11",
    "generatedAt": "2026-11-29T19:40:00Z",
    "eligibilityFlags": {
      "commissionEligible": true,
      "inStock": true,
      "sellerReliable": true,
      "priceCompliant": true
    }
  }
}
```

**Resposta da Web:**
- `HTTP 201 Created`: `{ "productId": "uuid...", "status": "DRAFT", "receivedAt": "..." }`
- `HTTP 409 Conflict`: Caso o par `(shopId, itemId)` já exista em `DRAFT`, `READY` ou `ACTIVE`.

---

### 2.2 Consulta de Ranking Comercial (Web → Engine)
**Endpoint:** `GET /api/v1/ranking/curated-feed?category=cozinha&tier=A&limit=10` (na Engine)  
**Responsabilidade:** Obter ordenação dinâmica sugerida por Machine Learning para alimentar vitrines inteligentes.

```json
{
  "contractVersion": "1.0.0",
  "timestamp": "2026-11-29T19:45:00Z",
  "category": "cozinha",
  "items": [
    {
      "shopId": "1236728588",
      "itemId": "58213481829",
      "gpsScore": 94.2,
      "tier": "A",
      "position": 1,
      "priceObserved": 24.50,
      "expectedConversionRate": 0.082
    }
  ]
}
```

---

### 2.3 Exportação de Telemetria de Consumo (Web → Engine)
**Endpoint:** `POST /api/v1/telemetry/events-batch` (na Engine)  
**Responsabilidade:** Fornecer eventos reais de engajamento do consumidor para alimentar o pipeline de retreinamento da Engine.

```json
{
  "contractVersion": "1.0.0",
  "batchId": "batch_77182930",
  "exportedAt": "2026-11-29T19:50:00Z",
  "events": [
    {
      "eventId": "evt_001",
      "eventType": "PRODUCT_CLICK",
      "productId": "cortador-fatiador-ralador-multiuso",
      "shopId": "382588497",
      "itemId": "21599226754",
      "sourcePage": "HOME",
      "slotPosition": 1,
      "modelIdentifier": "rule_based_gps_v1",
      "occurredAt": "2026-11-29T19:48:12Z"
    }
  ]
}
```

---

## 3. Gestão de Divergências e Próximos Passos

1. **Reconciliação Bipessoal:** Os esquemas acima representam o rascunho oficial da Garimora Web. Eles serão submetidos ao agente responsável pela Engine para validação antes de qualquer implementação em código.
2. **Compatibilidade de Tipos:** A tipagem TypeScript da Web (`DiscoveredProductIdentity`, `MonetizableDestinationIdentity`) mapeia-se de forma 1:1 com os esquemas Pydantic da Engine (`types.py`, `contracts.py`).
