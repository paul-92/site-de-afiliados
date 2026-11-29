# Runbook Operacional Consolidado de Recuperação da Produção (P05-A)

**Documento:** `docs/p03/PRODUCTION_RECOVERY_RUNBOOK.md`  
**Data:** 29 de Novembro de 2026  
**Ciclo:** P05-A — Recuperação Operacional da Produção  
**Classificação:** OPERATIONAL_RUNBOOK  
**Executor Autorizado:** OPERADOR HUMANO (HUMAN) com suporte do agente  
**Candidato a Release Homologado:** Commit `3bb2ae9` na branch `main` e `feature/spec-015-admin-cockpit-ux-ui`  
**Status do Procedimento:** PRONTO PARA EXECUÇÃO CONTROLADA  

---

## 1. Visão Geral e Alinhamento de Riscos

O diagnóstico em tempo real comprovou que a vitrine pública (`https://garimora.vercel.app`) exibe `<CatalogUnavailable />` devido à falta de injeção da variável `DATABASE_URL` no escopo **Production** da Vercel, somada à provável pausa automática da instância gratuita do Supabase por inatividade.

Este runbook orienta a intervenção mínima, não destrutiva e com custo zero para restaurar o catálogo comercial.

### Pré-requisitos
1. Acesso ao painel do **Supabase**: `https://supabase.com/dashboard/project/<PROJECT_ID>`.
2. Acesso ao painel da **Vercel**: `https://vercel.com/team_3rEk3ce9OWCFeDLMj449aEId/garimora`.
3. Repositório no GitHub já sincronizado: branch `main` no commit `3bb2ae9`.

---

## 2. Procedimento Operacional Passo a Passo

### Passo 1: Reativação da Instância Supabase (WEB-D07=A)

1. Acesse o dashboard do Supabase e localize o projeto `garimora` (região `sa-east-1` / São Paulo).
2. Verifique o banner de status da computação:
   - Se estiver **Paused** (plano Free): clique no botão **"Resume Project"** / **"Restore"**.
   - *Nota de Custo:* Esta operação é 100% gratuita no plano Free.
3. Aguarde de 2 a 5 minutos até que a barra de status mude para **Active** com luz verde.
4. Navegue até o **Table Editor** e confirme visualmente que as tabelas de catálogo contêm os dados existentes (os 4 produtos históricos). Não execute nenhuma alteração, DROP ou TRUNCATE.

---

### Passo 2: Obtenção da String de Conexão com Transaction Pooling (PgBouncer)

1. No Supabase, vá em **Project Settings** (ícone de engrenagem) -> **Database**.
2. Na seção **Connection string**, selecione a aba **URI** e escolha a opção **Transaction** (porta `6543`):
   ```text
   postgres://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-sa-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true
   ```
   > [!IMPORTANT]
   > O uso do pooler transacional (porta `6543`) com `?pgbouncer=true` é mandatório em ambiente serverless Next.js na Vercel para evitar o esgotamento de conexões (*socket exhaustion*).

---

### Passo 3: Configuração das Variáveis no Escopo Production da Vercel (WEB-D11=A)

1. Acesse o dashboard da Vercel no projeto `garimora`:  
   `https://vercel.com/team_3rEk3ce9OWCFeDLMj449aEId/garimora/settings/environment-variables`
2. Certifique-se de que cada uma das variáveis abaixo está configurada marcando explicitamente a caixa de seleção **Production**:

| Nome da Variável | Escopo Obrigatório | Valor / Formato |
|---|---|---|
| `DATABASE_URL` | **Production** | URI do Transaction Pooler do Supabase (porta `6543` com `?pgbouncer=true`) |
| `NEXT_PUBLIC_SUPABASE_URL` | **Production** | `https://[PROJECT_REF].supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Production** | Chave pública `anon` do projeto Supabase |
| `GARIMORA_SITE_URL` | **Production** | `https://garimora.vercel.app` (sem barra no final) |
| `GARIMORA_DEMO` | **Production** | `0` (desativa catálogo mock de desenvolvimento) |
| `ADMIN_USER_IDS` | **Production** | UUID(s) do(s) administrador(es) autorizados no Supabase Auth |

3. Salve as variáveis no painel da Vercel.

---

### Passo 4: Atualização da Branch de Produção e Deploy Controlado

1. No painel da Vercel, acesse **Settings** -> **Git**.
2. Na seção **Production Branch**, altere a branch de produção de `feature/spec-003-engineering-foundation` para **`main`**.
3. Salve a alteração.
4. Acesse a aba **Deployments** e clique em **Redeploy** no deployment da branch `main` (commit `3bb2ae9`), desmarcando "Use existing build cache" para garantir compilação limpa com as novas variáveis.
5. Aguarde o término do build (aproximadamente 1 minuto).

---

### Passo 5: Validação Pós-Deploy e Homologação Comercial

Após a conclusão do deployment, execute a validação no navegador ou via curl:

1. **Homepage (`https://garimora.vercel.app`):**
   - Confirmar que o aviso `<CatalogUnavailable />` foi substituído pela vitrine de produtos ativos.
2. **Navegação de Categorias:**
   - Acessar `/categoria/casa-utilidades` e confirmar a listagem normal dos itens.
3. **Página de Detalhes do Produto:**
   - Acessar `/produto/[slug]` de um dos itens ativos e verificar título, preço e fotos.
4. **Redirecionamento Comercial:**
   - Clicar no botão "Ir para a loja" e confirmar o redirecionamento seguro para a Shopee.
5. **Sitemap:**
   - Acessar `/sitemap.xml` e verificar se os produtos constam no arquivo.

---

## 3. Procedimento de Contingência e Rollback Imediato

Se a aplicação apresentar erros após a configuração:
1. **Falha de Senha do Banco:** Verifique se a senha contém caracteres especiais (como `#`, `@`, `%`) que necessitam de codificação percent-encoding na URI.
2. **Rollback Rápido:** Caso seja necessário retornar ao estado de contingência controlado sem expor mensagens de erro, remova a variável `DATABASE_URL` do escopo de produção na Vercel e dispare um novo redeploy. A aplicação retornará de imediato ao estado seguro *fail-closed* (`<CatalogUnavailable />`).
