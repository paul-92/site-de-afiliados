# Runbook Operacional de Recuperação do Catálogo de Produção

**Documento:** `docs/p03/PRODUCTION_RECOVERY_RUNBOOK.md`  
**Data:** 29 de Novembro de 2026  
**Ciclo:** P03 — Preparação da Recuperação Comercial  
**Classificação:** OPERATIONAL_RUNBOOK  
**Executor Autorizado:** OPERADOR HUMANO (HUMAN)  
**Status:** PRONTO PARA EXECUÇÃO CONTROLADA  

---

## 1. Visão Geral e Pré-Requisitos

Este runbook orienta a reativação controlada e segura do catálogo comercial da Garimora Web em produção.

> [!IMPORTANT]
> **Restrição de Governança:**  
> Agentes autônomos de IA estão terminantemente proibidos de realizar mutações remotas (`PRODUCTION_MUTATIONS: FORBIDDEN`). Este runbook deve ser executado exclusivamente por um operador humano com credenciais de acesso válidas ao painel da **Vercel** e do **Supabase**.

### Pré-requisitos
- Acesso administrativo ao dashboard do Supabase (`https://supabase.com/dashboard`).
- Acesso administrativo ao projeto `garimora` no dashboard da Vercel (`https://vercel.com`).
- Credenciais válidas da base de dados PostgreSQL (host, usuário, senha, pooler port `6543`).

---

## 2. Procedimento Passo a Passo

### Passo 1: Verificar e Reativar a Instância Supabase

1. Acesse o painel do Supabase: `https://supabase.com/dashboard/project/<PROJECT_ID>`.
2. Verifique o status da instância de computação no topo da página:
   - Se o status for **Active**: avance diretamente para o Passo 2.
   - Se o status for **Paused** (típico de inatividade de 7 dias no plano Free): clique no botão **"Resume Project"** / **"Restore"**.
3. Aguarde de 2 a 5 minutos até que a barra de status retorne para **Active** com luz verde.
4. Navegue até o **SQL Editor** ou **Table Editor** e confirme que as tabelas existem:
   - `products` (deve conter os 4 produtos ativos históricos)
   - `categories`
   - `affiliate_links`
   - `marketplaces`
   - `reconciliation_audit_logs`

---

### Passo 2: Obter a String de Conexão com Transaction Pooling (PgBouncer)

1. No painel do Supabase, acesse **Project Settings** (ícone de engrenagem) -> **Database**.
2. Na seção **Connection string**, selecione a aba **URI** e o modo **Transaction** (porta `6543`):
   ```text
   postgres://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true
   ```
   > [!WARNING]
   > Não utilize a conexão Session direta (porta `5432`) em funções serverless da Vercel. O uso da porta `5432` causará esgotamento de conexões rapidamente (*socket exhaustion*). Utilize sempre a porta `6543` com o parâmetro `?pgbouncer=true`.

---

### Passo 3: Configurar Variáveis de Ambiente no Escopo de Produção da Vercel

1. Acesse o dashboard da Vercel: `https://vercel.com/<TEAM_OR_USER>/site-de-afiliados/settings/environment-variables`.
2. Verifique a lista de variáveis cadastradas.
3. Para cada variável listada abaixo, certifique-se de que a caixa de seleção **Production** está explicitamente marcada:

| Variável | Valor Recomendado / Descrição | Escopos Obrigatórios |
|---|---|---|
| `DATABASE_URL` | String de conexão do Supabase Pooler (porta 6543 com `?pgbouncer=true`) | **Production**, Preview, Development |
| `SUPABASE_URL` | `https://[PROJECT_REF].supabase.co` | **Production**, Preview, Development |
| `SUPABASE_ANON_KEY` | Chave pública `anon` do Supabase | **Production**, Preview, Development |
| `GARIMORA_SITE_URL` | `https://garimora.vercel.app` (URL de produção sem barra final) | **Production** |
| `GARIMORA_DEMO` | `0` (desativa catálogo mock em runtime) | **Production** |
| `CRON_SECRET` | Chave secreta de autorização das rotas CRON | **Production** |
| `ADMIN_SECRET` | Chave secreta de autorização administrativa | **Production** |

4. Salve as alterações clicando em **Save**.

---

### Passo 4: Promover Novo Deploy ou Redeploy na Vercel

Como as variáveis de ambiente em Next.js e Vercel são injetadas em tempo de inicialização dos lambdas:

1. Acesse a aba **Deployments** no projeto da Vercel.
2. No deployment atual de produção, clique no menu de opções (`...`) e selecione **Redeploy**.
3. Confirme o redeploy desmarcando a opção "Use existing build cache" para garantir compilação limpa com as novas variáveis.
4. Aguarde a finalização da compilação e publicação (aproximadamente 1 a 2 minutos).

---

### Passo 5: Validação Pós-Deploy (Smoke Testing)

Execute as seguintes verificações imediatas no navegador ou via curl:

1. **Página Inicial (`https://garimora.vercel.app`):**
   - Confirmar que o componente `<CatalogUnavailable />` desapareceu.
   - Confirmar que a grade de produtos ativos é renderizada com cards, fotos e preços.
2. **Navegação por Categoria (`https://garimora.vercel.app/categoria/casa-utilidades`):**
   - Confirmar que os produtos da categoria são listados sem erros.
3. **Página de Detalhes (`https://garimora.vercel.app/produto/[slug]`):**
   - Acessar o produto ativo de teste.
   - Confirmar carregamento de título, descrição, galeria e botão de redirecionamento.
4. **Redirecionamento de Afiliado (`https://garimora.vercel.app/go/[productSlug]`):**
   - Clicar no botão "Ir para a loja".
   - Confirmar redirecionamento HTTP 307 seguro para o link de afiliado oficial.
5. **Sitemap (`https://garimora.vercel.app/sitemap.xml`):**
   - Confirmar que os slugs dos produtos ativos constam no XML retornado.

---

## 3. Procedimento de Contingência e Rollback

Caso ocorra qualquer comportamento anômalo após a configuração:

1. Se houver erro 500 no Next.js:
   - Verifique os logs em tempo real na Vercel: **Runtime Logs**.
   - Confirme se a senha informada no `DATABASE_URL` não contém caracteres especiais não codificados em formato percent-encoding (ex.: `#`, `@`, `!`).
2. Se as conexões falharem:
   - Confirme no Supabase se o Pooler está configurado no modo **Transaction**.
3. Rollback imediato:
   - Se necessário restaurar a vitrine ao estado controlado de contingência, remova temporariamente a variável `DATABASE_URL` do escopo de produção na Vercel e execute novo Redeploy. A aplicação voltará instantaneamente a exibir `<CatalogUnavailable />` de forma segura.
