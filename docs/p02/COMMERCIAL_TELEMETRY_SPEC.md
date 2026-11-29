# Garimora Web — Especificação de Telemetria Comercial e Feedback para ML (W4)

**Documento:** COMMERCIAL_TELEMETRY_SPEC.md  
**Fase:** P02 — Recuperação Operacional, Correção Governada e Integração Estratégica  
**Data:** 29/11/2026  
**Status:** ESPECIFICADO / CONTRATO CANDIDATO  
**Objetivo:** Evolução das estruturas de telemetria para subsidiar modelos de Machine Learning sem ferir a privacidade.  

---

## 1. Auditoria das Estruturas Existentes na Garimora Web

O repositório atual possui duas tabelas de telemetria no PostgreSQL (`src/db/schema.ts`):
1. **`page_views`:**
   - Colunas: `id`, `pathname`, `source_page`, `page_type`, `is_crawler`, `created_at`.
   - Limitação: Não correlaciona quais produtos foram efetivamente visualizados na tela (*impressions*). Confunde o carregamento de página com a exposição real de um item.
2. **`click_events`:**
   - Colunas: `id`, `product_id`, `affiliate_link_id`, `source_page`, `created_at`.
   - Pontos Fortes: Registra o redirecionamento `/go/[slug]` de forma append-only, segura e sem armazenar cookies invasivos ou IPs.
   - Limitação: Não registra a posição no grid (slot), versão do ranking ou contexto experimental (A/B testing).

---

## 2. Nova Arquitetura de Eventos Proposta (Taxonomia Governança)

Para alimentar os modelos de ranking e previsão de conversão da Garimora Shopee Engine (especialmente o score GPS), propõe-se uma taxonomia de 4 eventos canônicos:

```mermaid
flowchart LR
    A[PRODUCT_IMPRESSION] -->|Scroll/Exposição| B[PRODUCT_CLICK]
    B -->|Redirecionamento /go/| C[AFFILIATE_REDIRECT]
    D[PRODUCT_RECOMMENDATION_EXPOSURE] -.->|Metadata de ML| A
```

### 2.1 Especificação Detalhada dos Eventos

#### 1. `PRODUCT_IMPRESSION`
- **Definição:** Disparado quando um card de produto entra na área visível (*viewport*) do usuário por no mínimo 1.000ms.
- **Campos Obrigatórios:**
  - `eventId`: UUIDv4
  - `productId`: ID do produto na Web
  - `slotPosition`: Posição ordinal no grid (1 a N)
  - `sectionId`: Ex: `hero_featured`, `achados_shopee`, `price_bucket_30`
  - `rankingVersion`: Ex: `rule_based_gps_v1` ou `editorial_curation`
  - `timestamp`: Timestamp ISO 8601 UTC

#### 2. `PRODUCT_CLICK`
- **Definição:** Disparado no momento em que o usuário clica no botão *"Ver na Shopee"* ou no card do produto.
- **Campos Obrigatórios:**
  - `eventId`: UUIDv4
  - `productId`: ID do produto
  - `slotPosition`: Posição do clique
  - `sourcePage`: `HOME`, `CATEGORY`, `PRODUCT`, `SEARCH`
  - `destinationDomain`: `shopee.com.br`

#### 3. `AFFILIATE_REDIRECT`
- **Definição:** Registrado no backend (`/go/[slug]/route.ts`) no momento em que a rota server-side gera o código HTTP 307 de redirecionamento.
- **Campos Obrigatórios:**
  - `eventId`: UUIDv4
  - `productId`: ID do produto
  - `affiliateLinkId`: ID do link utilizado
  - `reconciliationStatus`: Status do link no momento do clique (`EXACT_MATCH` / `EQUIVALENT`)
  - `timestamp`: UTC

#### 4. `PRODUCT_RECOMMENDATION_EXPOSURE`
- **Definição:** Metadados associados à exposição de uma lista sugerida por modelo de Machine Learning.
- **Campos Obrigatórios:**
  - `inferenceBatchId`: ID da predição fornecido pela Engine
  - `modelIdentifier`: Versão do modelo (ex: `xgb_ranker_v2_1`)
  - `featureSnapshotHash`: Hash dos dados provisórios usados na inferência

---

## 3. Minimização de Dados, Deduplicação e LGPD

1. **Zero Rastreamento Invasivo:** Não são gravados nomes, CPFs, e-mails, impressões digitais de navegador (*device fingerprinting*) ou cookies de sessão cruzada.
2. **Deduplicação e Janela de Agrupamento:** Cliques múltiplos em um mesmo produto vindos da mesma origem dentro de uma janela de 5 segundos são consolidados via debounce lógico.
3. **Retenção de Dados:** Eventos analíticos detalhados serão mantidos por 90 dias na Web. A consolidação estatística agregada é transferida periodicamente para a Engine e expurgada do banco transacional da Web.
