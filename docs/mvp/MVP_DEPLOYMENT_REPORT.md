# GARIMORA WEB — MVP DEPLOYMENT REPORT (ADDENDUM-01)

**PROJECT:** GARIMORA_WEB  
**PARENT_ORCHESTRATOR:** MASTER-WEB-MVP  
**ADDENDUM:** MASTER-WEB-MVP-ADDENDUM-01  
**DEPLOYMENT_TARGET:** Vercel Production (`https://garimora.vercel.app`)  
**EDGE_INFRASTRUCTURE:** Node.js Serverless runtime (Edge node `gru1::iad1`)  
**STATUS:** PENDING_OPERATOR_ENVIRONMENT_VARIABLES_ACTIVATION  

---

## 1. Estado da Infraestrutura de Deploy

- **Repositório Conectado:** `paul-92/site-de-afiliados`
- **Branch de Produção:** `main`
- **Provedor:** Vercel Inc.
- **Domínio Ativo:** `garimora.vercel.app`
- **Rotas Mapeadas no Build:** **32 rotas compiladas com Turbopack** (vitrine pública, páginas de produto, categorias, endpoints de telemetria e os 10 módulos do Business Cockpit).

---

## 2. Reconciliação das Variáveis de Produção na Vercel

O deploy definitivo requer as seguintes variáveis no escopo **Production**:

| Variável | Valor Esperado / Origem | Finalidade |
| :--- | :--- | :--- |
| **`DATABASE_URL`** | Connection string PgBouncer (porta 6543 com `sslmode=require`) | Acesso ao PostgreSQL Supabase em ambiente serverless. |
| **`GARIMORA_SITE_URL`** | `https://garimora.vercel.app` | Geração de URLs canônicas, sitemap.xml e robots.txt. |
| **`NEXT_PUBLIC_SUPABASE_URL`** | `https://jcdqejmvywiojrdurqiu.supabase.co` | Endpoint do Supabase Auth para autenticação SSR. |
| **`NEXT_PUBLIC_SUPABASE_ANON_KEY`** | Chave pública anônima do Supabase | Token do cliente Supabase para validação de sessões. |
| **`ADMIN_USER_IDS`** | UUIDs de administradores (separados por vírgula) | Allowlist de acesso ao Business Cockpit `/admin`. |

*Nota:* `NEXT_PUBLIC_SITE_URL` e `ADMIN_ACCESS_TOKEN` foram identificadas como não utilizadas pelo código-fonte e não devem ser configuradas.

---

## 3. Diagnóstico de Prontidão da Produção

| Componente | Estado Atual | Diagnóstico / Ação |
| :--- | :--- | :--- |
| **HTTP Edge Routing** | `200 OK` | Roteador e nó de borda respondendo normalmente sem falhas de gateway (502/504). |
| **Frontend Rendering** | Ativo | HTML da página inicial renderizado com layout responsivo. |
| **Catalog Resiliency** | `<CatalogUnavailable />` | Exibição de componente de indisponibilidade graciosa (*fail-closed*). |
| **Business Cockpit** | Pronto em Código | 10 módulos integrados no `/admin` com proteção Supabase Auth SSR. |
| **Database Connectivity** | Falha de Conexão | Banco Supabase pausado por inatividade e variável `DATABASE_URL` ausente no escopo Production da Vercel. |
| **Post-Deployment Verification** | Aguardando Ação | Aguardando execução do Runbook pelo operador humano para reativação do Supabase e cadastro de variáveis na Vercel. |
