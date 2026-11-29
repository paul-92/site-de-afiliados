# Relatório de Configuração Sanitizada da Vercel (P05-A)

**Documento:** `docs/p03/VERCEL_CONFIGURATION_REPORT_SANITIZED.md`  
**Data:** 29 de Novembro de 2026  
**Ciclo:** P05-A — Recuperação Operacional da Produção  
**Status da Configuração:** `VERCEL_CONFIGURATION_STATUS = RUNBOOK_PREPARED`  
**Autorização Aplicada:** `WEB-D11=A` (`CONTROLLED_PRODUCTION_DEPLOYMENT = AUTHORIZED_AFTER_REQUIRED_GATES`)  

---

## 1. Identificação do Projeto na Vercel

Com base no arquivo `.vercel/project.json` do workspace:
- **Project Name:** `garimora`
- **Project ID:** `prj_ublshfLw4evG3jmc672KrOdJ6pie`
- **Team / Org ID:** `team_3rEk3ce9OWCFeDLMj449aEId`
- **Repositório Conectado:** `paul-92/site-de-afiliados`
- **URL Canônica de Produção:** `https://garimora.vercel.app`
- **Branch Anterior de Produção:** `feature/spec-003-engineering-foundation` (Commit `8bd702f`)
- **Nova Branch de Produção:** `main` (Commit `3bb2ae9`)

---

## 2. Matriz Sanitizada de Variáveis de Ambiente

Todas as variáveis exigidas pela aplicação em runtime estão mapeadas e sanitizadas abaixo:

| Variável | Escopo Obrigatório | Finalidade / Descrição | Sensibilidade |
|---|---|---|---|
| `DATABASE_URL` | **Production** | String de conexão do pooler transacional PgBouncer do Supabase (`pooler.supabase.com:6543/postgres?pgbouncer=true`) | **Segredo Alto** (Nunca expor em frontend ou logs) |
| `NEXT_PUBLIC_SUPABASE_URL` | **Production**, Preview | URL da API REST/Auth do projeto Supabase (`https://[PROJECT_REF].supabase.co`) | **Público por Design** (Consumido pelo browser) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Production**, Preview | Chave pública `anon` do Supabase para inicialização do client no navegador | **Público por Design** (Consumido pelo browser) |
| `GARIMORA_SITE_URL` | **Production** | Origem HTTPS canônica: `https://garimora.vercel.app` (utilizada na geração do `sitemap.xml`, `robots.txt` e metatags Open Graph) | **Configuração Pública** |
| `GARIMORA_DEMO` | **Production** | Definido como `0` para desativar explicitamente o catálogo fictício de desenvolvimento | **Operacional** |
| `ADMIN_USER_IDS` | **Production** | Lista de UUIDs de usuários autorizados no painel administrativo Cockpit (`/admin/*`) | **Sensível** (Fail-closed se ausente) |

---

## 3. Diretrizes de Injeção e Deploy

1. As variáveis acima devem ser inseridas no painel da Vercel marcando exclusivamente a caixa **Production**.
2. A branch de produção deve ser alternada de `feature/spec-003-engineering-foundation` para **`main`**.
3. O deploy do commit homologado `3bb2ae9` deve ser promovido via **Redeploy** limpo sem cache.
