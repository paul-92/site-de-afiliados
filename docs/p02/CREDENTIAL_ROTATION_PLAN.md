# Garimora Web — Plano Controlado de Rotação de Credenciais

**Documento:** CREDENTIAL_ROTATION_PLAN.md  
**Fase:** P02 — Recuperação Operacional, Correção Governada e Integração Estratégica  
**Data:** 29/11/2026  
**Status do Plano:** APROVADO EM CONCEITO (H-05=A) / EXECUÇÃO BLOQUEADA ATÉ AUTORIZAÇÃO ESPECÍFICA  
**Restrição Mandatória:** Proibido alterar credenciais, senhas, variáveis ou ambientes remotos nesta etapa.  

---

## 1. Identificação dos Recursos e Dependências

A infraestrutura da Garimora Web e os testes de desenvolvimento utilizam um conjunto de credenciais distribuídas entre provedores de infraestrutura e serviços autenticados:

| Recurso | Tipo de Credencial | Localização de Armazenamento | Consumidores |
| :--- | :--- | :--- | :--- |
| **Supabase PostgreSQL** | Senha do usuário do banco (`postgres`) / Connection String | `.env.local`, Vercel Environment Variables | `src/db/client.ts`, migrações Drizzle, lambdas Vercel |
| **Supabase Auth** | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `.env.local`, Vercel Environment Variables | Frontend público, SDK Supabase (`@supabase/ssr`) |
| **Supabase Auth Boundary** | `SUPABASE_SERVICE_ROLE_KEY` | `.env.local`, Vercel Environment Variables | `src/lib/admin-auth.ts`, boundary de validação de allowlist |
| **Vercel Platform** | Token de Deploy / Vercel CLI Access | Perfil local do desenvolvedor (`~/.vercel`), Vercel Dashboard | Pipelines de CI/CD, deploys de produção |
| **Sessão Shopee Afiliados** | Cookies/Sessão em `scratch/affiliate_session/` | Armazenamento local do navegador | **Desativar e Proibir Reutilização** |

---

## 2. Inventário de Consumidores e Impactos de Rotação

1. **Vercel Serverless Functions:** Consomem `DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Uma rotação sem sincronização causa falha imediata nas consultas de catálogo e no login administrativo.
2. **Ambiente de Desenvolvimento Local:** Desenvolvedores utilizam `.env.local` e `.env.development.local` para testes locais e migrações Drizzle.
3. **Admin Cockpit (`/admin`):** Depende diretamente da integridade de `SUPABASE_SERVICE_ROLE_KEY` e dos cookies de autenticação do Supabase.

---

## 3. Procedimento Seguro de Rotação em 8 Etapas (Ordem de Execução)

A execução deste procedimento **somente deverá ocorrer quando autorizada formalmente pelo HUMAN (Decisão D-04)**.

```mermaid
flowchart TD
    S1[1. Pré-checagem e Backup] --> S2[2. Rotação de Senha do Banco no Supabase]
    S2 --> S3[3. Atualização das Variáveis no Vercel Dashboard]
    S3 --> S4[4. Rotação da Anon Key e Service Role Key no Supabase]
    S4 --> S5[5. Atualização das Chaves de API na Vercel]
    S5 --> S6[6. Reduplicate Deploy Vercel Production]
    S6 --> S7[7. Verificação de Integridade Pós-Rotação]
    S7 --> S8[8. Atualização do .env.local Local e Revogação]
```

### Etapa 1: Pré-checagem e Ponto de Restauração
- Confirmar que o repositório local está com o working tree limpo.
- Registrar os IDs dos deployments e instâncias ativas para rastreabilidade.
- Proibição de registrar valores literais antigos ou novos.

### Etapa 2: Rotação da Senha do Banco de Dados (Supabase)
- Acessar o Dashboard do Supabase: *Project Settings → Database → Database Password*.
- Gerar nova senha criptograficamente segura via gerador seguro.
- Obter a nova Connection String com URI pooler (porta 6543 / PgBouncer transacional).

### Etapa 3: Atualização Coordenada na Vercel (Produção)
- Acessar o Vercel Dashboard: *Project Settings → Environment Variables*.
- Atualizar `DATABASE_URL` no ambiente `Production` e `Preview`.
- **Atenção:** Utilizar a URL do Connection Pooler para evitar exaustão de conexões serverless.

### Etapa 4: Rotação das Chaves de API (Supabase Auth)
- Acessar o Supabase: *Project Settings → API*.
- Executar a rotação controlada de chaves JWT (*Generate new JWT secret* ou rotação individual de chaves).
- Obter a nova `anon` key e a nova `service_role` key.

### Etapa 5: Atualização das Chaves de API na Vercel
- Atualizar `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` na Vercel.

### Etapa 6: Re-deploy Controlado na Vercel
- Disparar uma recompilação (*Redeploy without cache*) na Vercel para carregar as novas variáveis nos containers de produção.

### Etapa 7: Verificação Pós-Rotação (Somente Leitura)
- Acessar `https://garimora.vercel.app` e validar se a vitrine responde `200 OK`.
- Testar a autenticação no `/admin` com um usuário administrador cadastrado na allowlist.
- Executar testes unitários e de integração locais apontando para o ambiente de testes.

### Etapa 8: Atualização Local e Revogação
- Atualizar os arquivos locais `.env.local` de desenvolvimento com os novos valores.
- Revogar expressamente quaisquer tokens legados ou sessões expiradas.

---

## 4. Estratégia de Recuperação e Rollback

Caso ocorra falha de conexão na Etapa 7:
1. Reverter imediatamente a variável `DATABASE_URL` na Vercel para a connection string anterior (se ainda válida) ou restaurar a senha anterior no Supabase.
2. Inspecionar os logs do runtime na Vercel (*Runtime Logs*) para diagnosticar erros de handshake SSL, autenticação ou timeout.
3. Se a falha persistir, manter a aplicação em modo de fallback gracioso (`CatalogUnavailable`), que previne vazamento de stacktraces.
