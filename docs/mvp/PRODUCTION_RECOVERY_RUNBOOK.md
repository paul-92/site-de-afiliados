# GARIMORA WEB — PRODUCTION RECOVERY RUNBOOK (ADDENDUM-01)

**PROJECT:** GARIMORA_WEB  
**PARENT_ORCHESTRATOR:** MASTER-WEB-MVP  
**ADDENDUM:** MASTER-WEB-MVP-ADDENDUM-01  
**PURPOSE:** STEP-BY-STEP RECOVERY PROCEDURES FOR SUPABASE & VERCEL  
**CLASSIFICATION:** OPERATIONAL / HUMAN EXECUTION  
**ENVIRONMENT:** PRODUCTION (`https://garimora.vercel.app`)  

---

## 1. Visão Geral da Indisponibilidade Atual

A produção da Garimora Web (`https://garimora.vercel.app`) responde atualmente com `HTTP 200 OK` exibindo o componente `<CatalogUnavailable />`. O diagnóstico técnico confirmou as seguintes causas-raiz:
1. **Pausa de Computação do Supabase:** O banco de dados PostgreSQL gratuito entrou em estado pausado por inatividade.
2. **Ausência de `DATABASE_URL` na Vercel:** O projeto Vercel de produção não possui a variável de ambiente `DATABASE_URL` configurada no escopo **Production**.
3. **Necessidade de Connection Pooling (PgBouncer):** Como a Vercel opera em ambiente serverless, conexões diretas na porta 5432 podem esgotar o pool de conexões do PostgreSQL; deve-se utilizar a porta 6543 (PgBouncer em modo transaction).

---

## 2. Fase 1: Reativação do Supabase

> **Executado pelo operador humano no navegador:**

1. Acesse o [Supabase Dashboard](https://supabase.com/dashboard).
2. Selecione o projeto `jcdqejmvywiojrdurqiu` (região `sa-east-1` / São Paulo).
3. Se o projeto estiver marcado como **Paused**:
   - Clique no botão verde **Restore project** ou **Resume project**.
   - Aguarde de 2 a 3 minutos até o status mudar para **Active** (indicador verde).
4. No menu lateral, navegue até **Project Settings** -> **Database**.
5. Na seção **Connection string**, selecione a aba **URI** e a opção **Transaction pooler** (PgBouncer, porta `6543`).
6. Copie a connection string. Ela terá o seguinte formato:
   ```text
   postgresql://postgres.[PROJECT_REF]:[YOUR-PASSWORD]@aws-0-sa-east-1.pooler.supabase.com:6543/postgres?sslmode=require
   ```
7. Substitua `[YOUR-PASSWORD]` pela senha real do banco definida na criação do projeto.

---

## 3. Fase 2: Configuração das Variáveis de Ambiente na Vercel

> **Executado pelo operador humano no painel da Vercel:**

1. Acesse o [Vercel Dashboard](https://vercel.com/dashboard) e selecione o projeto `site-de-afiliados` (ou `garimora`).
2. Vá em **Settings** -> **Environment Variables**.
3. Verifique e adicione as seguintes variáveis com o escopo **Production** (e opcionalmente Preview):
   - **`DATABASE_URL`**:
     - Valor: Connection string do Transaction Pooler obtida na Fase 1 (porta 6543 com `sslmode=require`).
     - Environments: Marcar **Production**.
   - **`GARIMORA_SITE_URL`**:
     - Valor: `https://garimora.vercel.app`
     - Environments: Marcar **Production**.
   - **`NEXT_PUBLIC_SUPABASE_URL`**:
     - Valor: `https://jcdqejmvywiojrdurqiu.supabase.co`
     - Environments: Marcar **Production**.
   - **`NEXT_PUBLIC_SUPABASE_ANON_KEY`**:
     - Valor: Chave `anon public` obtida em **Project Settings -> API** no Supabase.
     - Environments: Marcar **Production**.
   - **`ADMIN_USER_IDS`**:
     - Valor: UUID(s) dos usuários cadastrados no Supabase Auth com permissão administrativa (obtidos em **Authentication -> Users** no Supabase Dashboard).
     - Environments: Marcar **Production**.
4. Clique em **Save**.

---

## 4. Fase 3: Redeploy da Produção na Vercel

1. No menu superior da Vercel, acesse a aba **Deployments**.
2. Localize o deploy mais recente da branch `main` (ou clique nos três pontinhos `...` no canto superior direito do último deploy e selecione **Redeploy**).
3. Certifique-se de **desmarcar** a opção "Use existing build cache" para forçar a leitura das novas variáveis de ambiente.
4. Aguarde a finalização da compilação (geralmente cerca de 1 a 2 minutos).

---

## 5. Fase 4: Checklist de Verificação Pós-Recuperação

Execute a seguinte rotina de testes na URL pública `https://garimora.vercel.app`:

- [ ] **Home Page (`/`):** A vitrine carrega os produtos e categorias sem exibir o banner `<CatalogUnavailable />`?
- [ ] **Descoberta Vertical:** As páginas `/achados`, `/novidades`, `/ate-30` e `/ate-50` exibem cards de produtos funcionais?
- [ ] **Categorias (`/categoria/[slug]`):** Clicar em uma categoria lista os produtos correspondentes?
- [ ] **Detalhe do Produto (`/produto/[slug]`):** A página carrega a imagem, especificações e o botão de redirecionamento?
- [ ] **Redirecionamento de Afiliado (`/go/[slug]`):** Ao clicar no link de afiliado, ocorre o redirecionamento HTTP 307 para a Shopee com parâmetros de afiliado válidos?
- [ ] **Registro de Telemetria:** No painel administrativo `/admin/analytics`, os page views e cliques são computados?
- [ ] **Painel Administrativo (`/admin`):** O login com conta administrativa autorizada em `ADMIN_USER_IDS` funciona e exibe o Business Cockpit com a visão executiva e os 10 módulos?
- [ ] **Publication Gate:** O fluxo de edição/reativação em `/admin/products/[id]` executa o preflight e valida a reconciliação?
