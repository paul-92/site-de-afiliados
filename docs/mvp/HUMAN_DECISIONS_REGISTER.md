# GARIMORA WEB — HUMAN DECISIONS REGISTER — MASTER MVP

**PROJECT:** GARIMORA_WEB  
**GOVERNANCE_FRAMEWORK:** HUMAN-GOVERNED ENGINEERING  
**LAST_REVIEW:** COMPLETED & PRESERVED  

---

## 1. Decisões Estratégicas Globais (H-01 a H-05)

| Decisão | Opção | Resumo do Mandato | Status |
| :--- | :--- | :--- | :--- |
| **H-01** | **Opção A** | Execução de ciclo estruturado de correção técnica (segurança, reconciliação de identidade, governança administrativa, qualidade e documentação). Mutações em produção proibidas sem autorização. | **APPROVED & PRESERVED** |
| **H-02** | **Opção A** | Adoção de canal dedicado de privacidade (`PRIVACY_CONTACT_STRATEGY = DEDICATED_CHANNEL`). Endereço pendente de definição humana (`PRIVACY_CONTACT_ADDRESS = PENDING_HUMAN_DEFINITION`). Proibido inventar dados de contato. | **APPROVED & PRESERVED** |
| **H-03** | **Opção A** | Independência estrita da Garimora Shopee Engine (`ENGINE_INDEPENDENCE = REQUIRED`). Arquitetura `API_FIRST`. Gravações diretas no banco de dados da Web proibidas para a Engine (`SHARED_DATABASE_WRITES = FORBIDDEN`). Publicação direta proibida (`DIRECT_ENGINE_PUBLICATION = FORBIDDEN`). | **APPROVED & PRESERVED** |
| **H-04** | **Opção A** | Respeito estrito aos limites operacionais de recursos gratuitos (`PAID_RESOURCES: FORBIDDEN`). Nenhuma alteração paga sem aprovação expressa. | **APPROVED & PRESERVED** |
| **H-05** | **Opção A** | Governança estrita do catálogo. Publicação de novos produtos bloqueada até validação final (`NEW_PRODUCT_PUBLICATION: FORBIDDEN`). Reativação governada condicionada ao Publication Gate e Preflight. | **APPROVED & PRESERVED** |

---

## 2. Decisões Web Específicas (WEB_D01 a WEB_D11)

| Decisão | Tema | Diretriz Operacional | Status |
| :--- | :--- | :--- | :--- |
| **WEB_D01** | Reconciliação de Identidade | Implementação do avaliador determinístico `evaluateIdentityReconciliation` (EXACT_MATCH, EQUIVALENT, MISMATCH, DESTINATION_UNAVAILABLE, INCONCLUSIVE). | **IMPLEMENTED** |
| **WEB_D02** | Destination Preflight | Verificação sintática, checagem de hostname Shopee (`isAllowedMarketplaceUrl`), resolução per-hop com imunidade a SSRF e portas restritas a 443. | **IMPLEMENTED** |
| **WEB_D03** | Painel Administrativo | Exigência de autenticação `ADMIN_ACCESS_TOKEN` via cookie `garimora_admin_token` e timing-safe comparison (`timingSafeEqual`). | **IMPLEMENTED** |
| **WEB_D04** | Publication Gate | Step 0 (verificação de link existente e reconciliação) obrigatório antes de permitir ativação comercial de produto. | **IMPLEMENTED** |
| **WEB_D05** | Reativação Governada | Atualização de `link_status`, `reconciliation_status`, e timestamps de auditoria na reativação de produtos inativos. | **IMPLEMENTED** |
| **WEB_D06** | Fail-Closed Catalog | Em caso de falha de conexão com banco de dados em produção, exibir `<CatalogUnavailable />` amigável sem expor stack traces ou derrubar a aplicação com 500. | **IMPLEMENTED** |
| **WEB_D07** | Hardening de Segredos | `.gitignore` enrijecido contra dumps `.sql`, arquivos de ambiente `.env*`, chaves privadas e logs. Remoção de segredos de relatórios públicos. | **IMPLEMENTED** |
| **WEB_D08** | Git Baseline | Preservação das 10 branches remotas históricas. Consolidação da branch canônica `main` e sincronização contínua com a branch de trabalho. | **IMPLEMENTED** |
| **WEB_D09** | Supabase Recovery Protocol | Reativação da instância pausada via Dashboard pelo operador humano, adotando connection string PgBouncer (porta 6543) com `sslmode=require`. | **SPECIFIED** |
| **WEB_D10** | Vercel Environment Configuration | Configuração de `DATABASE_URL` no escopo Production da Vercel pelo operador humano. | **SPECIFIED** |
| **WEB_D11** | Protocolo de Rotação de Credenciais | Rotação coordenada de `ADMIN_ACCESS_TOKEN`, `DATABASE_URL` e `NEXT_PUBLIC_SITE_URL` apenas após estabilização do deploy. | **SPECIFIED** |
