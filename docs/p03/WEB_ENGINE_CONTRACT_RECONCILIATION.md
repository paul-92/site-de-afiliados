# Conciliação de Contratos e Arquitetura de Integração Web-Engine

**Documento:** `docs/p03/WEB_ENGINE_CONTRACT_RECONCILIATION.md`  
**Data:** 29 de Novembro de 2026  
**Ciclo:** P03 — Integração Estratégica e Rastreabilidade  
**Classificação:** INTEGRATION_CONTRACT / ARCHITECTURE_STANDARD  
**Projetos Envolvidos:**  
- **Garimora Web:** `paul-92/site-de-afiliados` (Responsável pelo catálogo, experiência do consumidor e governança comercial)  
- **Garimora Shopee Engine:** `garimora-shopee-engine` (Responsável pela inteligência de produtos, mineração e integração Shopee)  
**Status:** CONCILIADO E ALINHADO  

---

## 1. Princípios Arquiteturais Inegociáveis

Em cumprimento estrito às decisões **H-03**, **H-01** e às diretrizes de governança do ecossistema Garimora:

1. **Independência Estrita de Workspaces (`ENGINE_INDEPENDENCE = REQUIRED`):**  
   Os repositórios são totalmente desacoplados. Não há dependências diretas de código (`monorepo`), imports cruzados ou build acoplado.
2. **Proibição de Escrita Compartilhada no Banco (`SHARED_DATABASE_WRITES = FORBIDDEN`):**  
   A Garimora Shopee Engine está terminantemente proibida de possuir credenciais de escrita ou executar queries DDL/DML diretamente na base de dados PostgreSQL da Garimora Web. Toda a comunicação ocorre estritamente via API REST autenticada (*API-first*).
3. **Proibição de Publicação Direta pela Engine (`DIRECT_ENGINE_PUBLICATION = FORBIDDEN`):**  
   A Engine não possui autoridade para promover produtos diretamente ao status `ACTIVE`.
4. **Soberania do Publication Gate (`ENGINE_SCORE ≠ PUBLICATION_APPROVAL`):**  
   O score analítico gerado pela Engine é um dado consultivo e de pré-qualificação. A aprovação para publicação cabe exclusivamente ao **Publication Gate** da Garimora Web, com validação de reconciliação de identidade (`EXACT_MATCH`), integridade editorial e verificação de regras comerciais.

---

## 2. Padronização Terminológica Unificada

Para eliminar ambiguidades conceituais e inconsistências documentais, consolida-se a seguinte nomenclatura padrão:

| Sigla / Termo | Nome Canônico | Descrição Funcional | Termo Proibido / Obsoleto |
|---|---|---|---|
| **GPI** | **Garimora Product Intelligence** | O subsistema inteligente e conjunto de algoritmos de extração e análise da Shopee Engine | "Garimora Price Index", "Product Indicator" |
| **GPS** | **Garimora Product Score** | A pontuação ponderada (0.00 a 100.00) calculada pela Engine considerando relevância, avaliação de compradores, velocidade de vendas e desconto real | "Product Performance Score", "Shop Score" |
| **Preflight** | **Destination Preflight** | Verificação automatizada de rede e metadados executada pela Web antes de admitir um link afiliado | "Link Check", "URL Validation" |
| **Reconciliation** | **Identity Reconciliation** | Validação de consistência criptográfica/estrutural entre o produto descoberto (`shopId`/`itemId`) e o link afiliado final | "ID Sync", "Affiliate Mapping" |

---

## 3. Taxonomia do Ciclo de Vida e Eventos Integrados

O ciclo de vida dos produtos e a sequência de eventos entre Engine e Web seguem a seguinte máquina de estados formal:

```mermaid
stateDiagram-v2
    [*] --> CATALOG_DISCOVERY: Engine detecta produto na Shopee
    CATALOG_DISCOVERY --> CURATION_CANDIDATE: Engine calcula GPS (GPI Score)
    CURATION_CANDIDATE --> DRAFT: Web recebe payload via API Ingestion
    DRAFT --> PREFLIGHT_VERIFIED: Web executa Preflight do link de afiliado
    PREFLIGHT_VERIFIED --> READY: Publication Gate aprova (EXACT_MATCH)
    READY --> ACTIVE: Web publica produto no catálogo comercial
    ACTIVE --> PAUSED: Suspensão preventiva (estoque/preço/revisão)
    PAUSED --> READY: Reativação com revalidação estrita do Gate (WEB-D03=A)
    ACTIVE --> ARCHIVED: Arquivamento definitivo
    PAUSED --> ARCHIVED: Arquivamento definitivo
    DRAFT --> ARCHIVED: Rejeição ou descarte editorial
```

### Definição dos Eventos de Integração:

1. `CATALOG_DISCOVERY`: Disparado internamente pela Engine quando um item relevante é minerado nas APIs ou scrapers autorizados da Shopee.
2. `CURATION_CANDIDATE`: Payload formatado pela Engine e transmitido à Web via endpoint `POST /api/engine/candidates` contendo dados de descoberta, métricas e GPS.
3. `DRAFT`: O produto é registrado no catálogo da Web em estado inicial não público, aguardando complementação editorial e link afiliado.
4. `PREFLIGHT_VERIFIED`: O link de afiliado fornecido é verificado via HTTP HEAD/GET seguro e seus identificadores (`shopId`, `itemId`) são extraídos e comparados.
5. `PUBLICATION_APPROVED`: O Publication Gate valida que todas as condições foram atendidas (`title`, `price`, `category`, `reconciliation_status = EXACT_MATCH`). O produto transita para `READY`.
6. `PRODUCT_PUBLISHED`: O produto é ativado comercialmente e transita para `ACTIVE`, tornando-se visível na vitrine pública e no sitemap.
7. `PRODUCT_PAUSED`: Transição para `PAUSED` decorrente de sinalização de ruptura de estoque ou intervenção de compliance.
8. `PRODUCT_ARCHIVED`: Estado terminal de ciclo de vida.

---

## 4. Especificação de Contratos de Dados (DTOs Candidatos)

### 4.1. Payload de Ingestão de Candidatos (`POST /api/engine/candidates`)

Enviado pela Shopee Engine para sugerir produtos pré-qualificados para a curadoria da Garimora Web:

```json
{
  "contractVersion": "1.0.0",
  "source": "garimora-shopee-engine",
  "timestamp": "2026-11-29T20:30:00Z",
  "candidate": {
    "discoveryData": {
      "marketplaceId": "market-shopee",
      "shopId": "382588497",
      "itemId": "21599226754",
      "canonicalUrl": "https://shopee.com.br/product/382588497/21599226754"
    },
    "productInfo": {
      "suggestedTitle": "Trena Laser Digital Portátil 18m com Display LCD",
      "suggestedDescription": "Trena digital compacta e de alta precisão para medição rápida de ambientes e distâncias.",
      "suggestedCategorySlug": "ferramentas-construcao",
      "rawPriceCents": 5490,
      "originalPriceCents": 8990,
      "currency": "BRL",
      "images": [
        "https://down-br.img.susercontent.com/file/br-11134207-7r98o-luk26q3z..."
      ]
    },
    "intelligenceMetrics": {
      "garimoraProductScore": 92.5,
      "salesVelocity30d": 1420,
      "ratingAverage": 4.85,
      "ratingCount": 380,
      "sellerReputationScore": 98.0,
      "calculatedDiscountPercent": 39
    }
  }
}
```

### 4.2. Resposta de Confirmação da Garimora Web (`HTTP 201 Created`)

```json
{
  "status": "ACCEPTED",
  "candidateId": "cand_7f9c21b8",
  "targetProductId": "prod_d9a8e2",
  "currentStatus": "DRAFT",
  "message": "Candidate successfully ingested into Web curation backlog. Awaiting affiliate link assignment and Publication Gate evaluation.",
  "ingestedAt": "2026-11-29T20:30:01Z"
}
```

---

## 5. Matriz de Responsabilidades Web vs. Engine

| Atividade / Capacidade | Responsável Primário | Responsável Secundário | Restrição Crítica |
|---|---|---|---|
| Mineração de ofertas e catálogo Shopee | **Shopee Engine** | Nenhum | Web não realiza scraping direto da Shopee |
| Cálculo do GPS (Garimora Product Score) | **Shopee Engine** | Nenhum | Algoritmo proprietário da Engine |
| Geração e encurtamento de links afiliados | **Shopee Engine** | Operador Humano | Devem conter tags oficiais de afiliado Shopee |
| Preflight de Destino e Reconciliação | **Garimora Web** | Nenhum | Web valida de forma soberana e independente |
| Avaliação do Publication Gate | **Garimora Web** | Nenhum | Exclusivo da Web; Engine não interfere |
| Exibição pública e vitrine SEO | **Garimora Web** | Nenhum | Servido via Next.js na Vercel |
| Redirecionamento comercial seguro (`/go/*`) | **Garimora Web** | Nenhum | Protege as credenciais e destinos de afiliação |
| Telemetria de cliques e conversões locais | **Garimora Web** | Shopee Engine (leitura agregada) | Respeita LGPD e minimização de dados |

---

## 6. Próximos Passos de Integração

1. Validação dos DTOs candidatos em conjunto com a equipe/agente responsável pela Garimora Shopee Engine.
2. Implementação dos endpoints mockados de ingestão na branch de desenvolvimento assim que autorizada a janela de integração.
3. Criação de testes de contrato de integração utilizando os schemas TypeScript definidos.
