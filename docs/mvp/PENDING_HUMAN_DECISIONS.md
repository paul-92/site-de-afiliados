# GARIMORA WEB — PENDING HUMAN DECISIONS — MASTER MVP (ADDENDUM-01)

**PROJECT:** GARIMORA_WEB  
**PARENT_ORCHESTRATOR:** MASTER-WEB-MVP  
**ADDENDUM:** MASTER-WEB-MVP-ADDENDUM-01  
**FRAMEWORK:** HUMAN-GOVERNED ENGINEERING  

---

## 1. Decisões Pendentes de Ação Humana

As seguintes decisões dependem exclusivamente de intervenção ou definição humana e **NÃO** podem ser decididas autonomamente pelo agente de engenharia:

### PEND-01: Endereço do Canal Dedicado de Privacidade (H-02 / PRIVACY_CONTACT)
- **Contexto:** A decisão H-02 aprovou a estratégia de canal dedicado de privacidade (`PRIVACY_CONTACT_STRATEGY = DEDICATED_CHANNEL`), mantendo o endereço formal pendente (`PRIVACY_CONTACT_ADDRESS = PENDING_HUMAN_DEFINITION`).
- **Ação Humana Requerida:** O operador humano deve definir o endereço oficial de contato (ex: `privacidade@garimora.com.br` ou canal específico) e autorizar a substituição do placeholder na página `/privacidade` e nas configurações do cockpit `/admin/settings`.
- **Impacto no MVP:** Nulo. A página `/privacidade` está juridicamente funcional com a menção de conformidade com a LGPD e o direcionamento para o canal dedicado.

### PEND-02: Execução do Runbook de Recuperação de Produção (H-01 / WEB_D09 / WEB_D10)
- **Contexto:** As ferramentas autônomas de linha de comando não possuem tokens de gerenciamento de infraestrutura nem permissão para alterar bancos remotos diretamente (`PRODUCTION_MUTATIONS: FORBIDDEN`).
- **Ação Humana Requerida:** O operador humano deve acessar o Supabase Dashboard e o Vercel Dashboard para reativar o projeto pausado e cadastrar as variáveis de ambiente reconciled (`DATABASE_URL`, `GARIMORA_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `ADMIN_USER_IDS`), conforme detalhado em `docs/mvp/PRODUCTION_RECOVERY_RUNBOOK.md`.
- **Impacto no MVP:** É o único passo necessário para a transição de `<CatalogUnavailable />` para a vitrine comercial e o Business Cockpit ativos em produção.

### PEND-03: Definição da Política de Rotação de Credenciais em Produção (WEB_D11)
- **Contexto:** Foi elaborado o protocolo de rotação de credenciais (`CREDENTIAL_ROTATION_REPORT_SANITIZED.md`). A rotação das credenciais atuais foi postergada para depois da estabilização da produção.
- **Ação Humana Requerida:** Decidir o momento oportuno após o Go Live para executar a rotação das chaves do Supabase e da senha do banco.
- **Impacto no MVP:** Nenhum bloqueio para o lançamento.
