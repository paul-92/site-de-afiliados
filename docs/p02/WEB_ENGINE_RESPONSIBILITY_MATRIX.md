# Garimora Web — Matriz de Responsabilidades Web e Engine

**Documento:** WEB_ENGINE_RESPONSIBILITY_MATRIX.md  
**Fase:** P02 — Recuperação Operacional, Correção Governada e Integração Estratégica  
**Data:** 29/11/2026  
**Status:** CONSOLIDADA E ALINHADA COM SE-P02/SE-P03  
**Decisões HUMAN Relacionadas:** H-03 (Opção A), ML-H01 (Opção C)  

---

## 1. Princípios de Separação de Fronteiras

A arquitetura geral do ecossistema Garimora estabelece **dois produtos de software totalmente independentes e desacoplados**, operando em repositórios, runtimes e bancos de dados distintos:

1. **Garimora Web:** Responsável pela experiência pública, catálogo editorial, vitrine para o consumidor, SEO, interfaces administrativas e a decisão soberana de publicação.
2. **Garimora Shopee Engine:** Responsável pela ingestão autorizada, normalização de feeds da Shopee, histórico de produtos e campanhas, inteligência analítica e modelos de Machine Learning.

### Regras Arquiteturais Invioláveis:
- **`SHARED_DATABASE_WRITES = FORBIDDEN`:** A Engine é terminantemente proibida de realizar consultas diretas de escrita no banco Supabase/PostgreSQL da Web.
- **`DIRECT_ENGINE_PUBLICATION = FORBIDDEN`:** A Engine não pode publicar produtos diretamente no ar nem alterar status para `ACTIVE`.
- **`ENGINE_SCORE ≠ PUBLICATION_APPROVAL`:** Um score elevado (ex: GPS 95/100, Tier A) gerado pela Engine não autoriza nem substitui o Publication Gate da Web.
- **`WEB_RUNS_WITHOUT_ENGINE`:** A Garimora Web não possui dependência síncrona da Engine para servir páginas já publicadas aos consumidores.

---

## 2. Matriz Comparativa de Responsabilidades

| Domínio de Atividade | Garimora Web | Garimora Shopee Engine | Observações de Fronteira |
| :--- | :--- | :--- | :--- |
| **Integração Shopee API** | Proibido (Zero clientes / Zero chamadas) | Exclusivo (GraphQL oficial, HMAC-SHA256) | A Web não conhece a API da Shopee. |
| **Coleta e Histórico de Feeds** | Não realiza | Exclusivo (Schema `shopee_raw`) | A Engine armazena snapshots e variações. |
| **Modelos de Machine Learning** | Proibido implementar | Exclusivo (FastAPI, scikit-learn, PyTorch) | A Web consome apenas scores via API REST. |
| **Regras de Elegibilidade (Gate)** | Publication Gate (9/9 critérios) | RuleBasedEligibilityEvaluator | Avaliações independentes em momentos distintos. |
| **Curadoria Editorial Humana** | Soberana (Título editorial, notas) | Sugestão automatizada de metadados | O tom editorial é governado na Web. |
| **Experiência do Consumidor** | Soberana (Next.js, SSR, CSS) | Não aplicável (sem UI de consumidor) | A Engine é uma API headless de backend. |
| **Redirecionamento Comercial** | `/go/[slug]` (Server-side redirect) | Não executa redirecionamento público | A Web mede o clique e executa o redirect. |
| **Telemetria de Consumo** | Coleta (`page_views`, `click_events`) | Consumo assíncrono para dataset de treino | A Web exporta eventos de telemetria. |
| **Banco de Dados** | PostgreSQL gerenciado (Supabase) | PostgreSQL 16 nativo (`shopee_core`) | Schemas e conexões 100% segregados. |
| **Autenticação Administrativa** | Supabase Auth + Server Allowlist | JWT interno entre serviços / API Key | Sem compartilhamento de sessões de usuário. |

---

## 3. Fluxo de Vida de uma Oportunidade Comercial

```mermaid
sequenceDiagram
    autonumber
    participant S as Shopee Affiliate API
    participant E as Shopee Engine
    participant ML as Engine ML / GPS
    participant W as Garimora Web API
    participant Adm as Admin Editorial
    participant G as Publication Gate
    participant U as Consumidor Final

    S->>E: Ingestão de feeds e ofertas
    E->>ML: Avalia elegibilidade técnica e calcula GPS
    ML-->>E: Produto qualificado (Tier A, Score 92.5)
    E->>W: POST /api/v1/recommendations/ingest (Status DRAFT)
    W-->>E: HTTP 201 Created (Produto em DRAFT)
    Adm->>W: Revisa dados, ajusta tom editorial e associa link
    Adm->>W: Dispara Preflight e Reconciliação
    W->>G: Avalia Publication Gate (9/9 critérios)
    alt Gate Reprovado
        G-->>Adm: Bloqueia transição (DRAFT mantido)
    else Gate Aprovado
        G-->>Adm: Transição autorizada para READY -> ACTIVE
        W->>U: Produto visível na Vitrine Pública
    end
```
