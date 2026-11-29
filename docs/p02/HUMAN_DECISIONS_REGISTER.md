# Garimora Web — Registro de Decisões HUMAN (P02)

**Documento:** HUMAN_DECISIONS_REGISTER.md  
**Fase:** P02 — Recuperação Operacional, Correção Governada e Integração Estratégica  
**Data:** 29/11/2026  
**Status:** CONSOLIDADO E PRESERVADO  

---

## 1. Decisões HUMAN Aprovadas (H-01 a H-05)

### H-01 — Opção A: Ciclo Estruturado de Correção Técnica
- **Decisão:** Executar um ciclo estruturado de correção técnica cobrindo segurança, reconciliação de identidade, fluxo administrativo, navegação, privacidade, documentação e qualidade.
- **Escopo Autorizado:** Preparação da especificação corretiva (SPEC-020-CORRECTIVE / Revisão Governada) e plano de implementação local rastreável.
- **Restrição Estrita:** Não constitui autorização irrestrita para modificações funcionais em código ou alterações em produção nesta etapa.

### H-02 — Opção A: Canal Dedicado de Privacidade
- **Diretriz:** `PRIVACY_CONTACT_STRATEGY = DEDICATED_CHANNEL`
- **Endereço de Contato:** `PRIVACY_CONTACT_ADDRESS = PENDING_HUMAN_DEFINITION`
- **Regra de Execução:** Proibido inventar endereço de e-mail corporativo ou contato de DPO. A documentação institucional e as páginas legais devem ser preparadas preservando explicitamente o estado pendente até definição pelo operador humano.

### H-03 — Opção A: Garimora Shopee Engine Independente
- **Diretriz de Integração:** `INTEGRATION_STRATEGY = API_FIRST`
- **Independência Operacional:** `ENGINE_INDEPENDENCE = REQUIRED`
- **Fronteira de Dados:** `SHARED_DATABASE_WRITES = FORBIDDEN`
- **Fronteira Editorial:** `DIRECT_ENGINE_PUBLICATION = FORBIDDEN`
- **Divisão de Responsabilidades:**
  - A Engine é responsável pela inteligência de produtos, ingestão autorizada, histórico de feeds e modelos de Machine Learning.
  - A Garimora Web permanece soberana pela experiência do consumidor, SEO, curadoria editorial, vitrine e decisão final de publicação no Publication Gate (`ENGINE_SCORE ≠ PUBLICATION_APPROVAL`).

### H-04 — Opção B: Consolidação da Branch Principal Diferida
- **Diretriz:** `MAIN_BRANCH_CONSOLIDATION = DEFERRED_UNTIL_REMEDIATION`
- **Regra de Execução:** Não criar, promover, fazer merge ou alterar a branch `main` nesta etapa. A branch atual de trabalho (`feature/spec-015-admin-cockpit-ux-ui`) permanece o isolador até que todas as correções sejam aprovadas, implementadas localmente e auditadas.

### H-05 — Opção A: Rotação Controlada de Credenciais
- **Diretriz:** `CREDENTIAL_ROTATION_PLAN = APPROVED`
- **Execução Real:** `ACTUAL_CREDENTIAL_ROTATION = PENDING_SPECIFIC_AUTHORIZATION`
- **Regra de Execução:** Preparar o procedimento rigoroso de rotação passo a passo, inventariando dependências e consumidores sem modificar credenciais, variáveis de ambiente ou configurações remotas nesta etapa.

---

## 2. Decisões Históricas Preservadas da Garimora Web

| ID da Decisão | Contexto Original | Estado Atual | Preservação |
| :--- | :--- | :--- | :--- |
| **ADR-001** | Framework Next.js App Router | ATIVO | Preservado (Next.js 16.3.5 Server Components) |
| **ADR-002** | Banco de Dados PostgreSQL (Supabase) | ATIVO | Preservado (Isolamento via server-only boundary) |
| **ADR-003** | ORM Drizzle com migrations versionadas | ATIVO | Preservado (Drizzle Kit 0.31 / Drizzle ORM 0.45) |
| **ADR-004** | Autenticação Administrativa Supabase Auth | ATIVO | Preservado (Proteção por allowlist no servidor) |
| **ADR-005** | Redirecionamento Afiliado Server-Side `/go/[slug]` | ATIVO | Preservado (Telemetria sem expor destino no DOM) |
| **ADR-006** | Hospedagem Serverless na Vercel | ATIVO | Preservado (`garimora.vercel.app`) |
| **ADR-007** | Otimização de Imagens e CDN Remota | ATIVO | Preservado (HTTPS obrigatório, fallback gracioso) |
| **ADR-008** | Two-Stage Product Identity Reconciliation | ATIVO | Preservado e qualificado para correção governada |
| **DAG.md** | Congelamento de SPEC-013, SPEC-014 e SPEC-016 | ATIVO | Preservado (AdSense deferido; Growth/Automation reservados) |

---

## 3. Rastreabilidade com a Garimora Shopee Engine (SE-P01 a SE-P03)

As decisões aprovadas na Engine alinham-se 100% com as decisões da Web:
- Stack: Python 3.12 / FastAPI / PostgreSQL 16 nativo.
- Machine Learning Híbrido Evolutivo (Opção C): Elegibilidade estrita por regras + GPS heurístico, sem autopromoção de modelos.
- Contratos de Integração: API REST desacoplada, sem acesso direto ao banco Supabase da Web.
