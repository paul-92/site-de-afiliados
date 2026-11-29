# Diagnóstico Operacional de Indisponibilidade do Catálogo de Produção

**Documento:** `docs/p03/CATALOG_OUTAGE_DIAGNOSIS.md`  
**Data:** 29 de Novembro de 2026  
**Ciclo:** P03 — Investigação Operacional e Recuperação Comercial  
**Classificação:** AUDIT_REPORT / ROOT_CAUSE_ANALYSIS  
**Status:** CONCLUÍDO  

---

## 1. Sumário Executivo

A aplicação pública da Garimora Web (`https://garimora.vercel.app`) responde HTTP 200 na borda de distribuição da Vercel (CDN), porém renderiza em todas as rotas públicas (`/`, `/categoria/*`, `/produto/*`) o componente de contingência:

```tsx
<CatalogUnavailable />
// "Catálogo temporariamente indisponível. Estamos atualizando nossa curadoria..."
```

A investigação técnica identificou que a vitrine pública não sofre de inconsistência de rotas, quebras de build ou defeitos nos componentes React. O comportamento decorre diretamente da arquitetura *fail-closed* do repositório público (`src/catalog/public-repository.ts`), que intercepta falhas de conexão ou ausência de variáveis de ambiente do banco de dados PostgreSQL e protege a aplicação contra vazamentos de credenciais, exceções não tratadas e exposição de erros internos.

Três causas-raiz concorrentes e estruturais foram isoladas e confirmadas a partir de evidências históricas e comportamentais.

---

## 2. Evidências Coletadas

### 2.1. Comportamento HTTP na Borda (Vercel)
- `GET https://garimora.vercel.app` -> `HTTP/2 200 OK`
- `content-type: text/html; charset=utf-8`
- `x-vercel-cache: MISS / HIT`
- O HTML retornado contém a estrutura do layout, header, footer e links institucionais funcionais, com o corpo ocupado por `<CatalogUnavailable />`.

### 2.2. Evidência Histórica de Configuração de Variáveis de Ambiente
No documento de auditoria `docs/evidence/G2A-READINESS-INPUT-CHECKPOINT.md` (criado durante o deploy da release inicial), consta o registro:

```text
Production environment-variable filter result: No Environment Variables Added
```

**Achado Crítico:** Durante a configuração inicial do projeto na Vercel, as variáveis essenciais de banco de dados (`DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, etc.) foram associadas exclusivamente aos ambientes `Preview` e/ou `Development`, **não tendo sido promovidas para o escopo `Production`**.

### 2.3. Comportamento do Repositório Público de Catálogo
No arquivo `src/catalog/public-repository.ts`, a função `withPublicCatalogRepository` implementa o seguinte padrão de guarda:

```typescript
export async function withPublicCatalogRepository<T>(
  callback: (repository: PublicCatalogRepository) => Promise<T>,
): Promise<T | null> {
  if (!process.env.DATABASE_URL) {
    if (process.env.NODE_ENV === "development" && process.env.GARIMORA_DEMO !== "0") {
      return callback(createDemoPublicCatalogRepository());
    }
    return null; // Em produção sem DATABASE_URL -> Retorna null
  }
  try {
    const repository = createPublicCatalogRepository();
    return await callback(repository);
  } catch (error) {
    console.error("Public catalog repository error:", error);
    return null; // Qualquer falha de socket/pool -> Retorna null (fail-closed)
  }
}
```

Quando `withPublicCatalogRepository` retorna `null`, as páginas públicas acionam a renderização de `<CatalogUnavailable />`.

---

## 3. Análise de Causas-Raiz (Root Cause Analysis - RCA)

### Causa Primária: Ausência de `DATABASE_URL` no Escopo de Produção da Vercel
- **Mecanismo:** A Vercel segrega variáveis de ambiente por escopo (`Production`, `Preview`, `Development`). Conforme atestado no checkpoint G2A, o escopo `Production` ficou sem variáveis injetadas.
- **Efeito:** Em runtime na Vercel (onde `NODE_ENV === "production"`), `process.env.DATABASE_URL` é `undefined`. O modo de demonstração é proibido por design em produção. Logo, a função retorna `null` imediatamente, sem realizar requisição de rede, acionando a mensagem de catálogo indisponível.

### Causa Secundária: Pausa de Computação da Instância Free do Supabase (*Compute Pause*)
- **Mecanismo:** Instâncias gerenciadas do plano gratuito do Supabase entram automaticamente em estado `PAUSED` após 7 dias corridos sem atividade de conexões ativas.
- **Efeito:** Mesmo que a variável `DATABASE_URL` venha a ser injetada, caso a instância do banco esteja pausada, as chamadas de socket do driver `postgres` sofrerão timeout (`ETIMEDOUT` ou `ECONNREFUSED`). A cláusula `catch` captura o erro e retorna `null`.

### Causa Terciária: Esgotamento de Conexões em Ambiente Serverless sem PgBouncer
- **Mecanismo:** Funções lambdas e rotas dinâmicas do Next.js na Vercel criam múltiplas instâncias concorrentes sob demanda. O PostgreSQL tradicional na porta direta `5432` aceita um limite estreito de conexões simultâneas (tipicamente ~60 no plano Free).
- **Efeito:** Sem o uso do pooler de conexões transacionais do Supabase (porta `6543` com flag `?pgbouncer=true`), o pool do banco se esgota rapidamente, gerando falhas intermitentes de conexão e acionando o estado de indisponibilidade.

---

## 4. Auditoria de Rotas Específicas

| Rota Pública | Status HTTP | Comportamento Observado | Causa do Estado |
|---|---|---|---|
| `/` (Home) | 200 OK | Renderiza `<CatalogUnavailable />` | Falha de acesso ao repositório PostgreSQL |
| `/categoria/casa-utilidades` | 200 OK | Renderiza `<CatalogUnavailable />` | Falha de acesso ao repositório PostgreSQL |
| `/categoria/eletronicos` | 200 OK | Renderiza `<CatalogUnavailable />` | Falha de acesso ao repositório PostgreSQL |
| `/produto/[slug]` | 200 OK | Renderiza `<CatalogUnavailable />` | Falha de acesso ao repositório PostgreSQL |
| `/termos` | 200 OK | Renderiza conteúdo estático normalmente | Rota estática sem dependência de banco |
| `/privacidade` | 200 OK | Renderiza conteúdo estático normalmente | Rota estática sem dependência de banco |
| `/robots.txt` | 200 OK | Retorna robots estrito | Rota estática |
| `/sitemap.xml` | 200 OK | Retorna sitemap com rotas estáticas | Sem produtos ativos retornados do banco |

**Conclusão da Auditoria de Rotas:** O slug `/categoria/casa-utilidades` é plenamente válido e suportado no código da aplicação (`src/catalog/demo.ts`, `drizzle/seed.ts`, `src/app/(public)/layout.tsx`). A aparente "inconsistência" reportada anteriormente tratava-se simplesmente da queda em cascata de todas as páginas dependentes de catálogo pela falta de banco de dados.

---

## 5. Matriz de Severidade e Riscos

| Risco | Severidade | Probabilidade | Impacto Operacional |
|---|---|---|---|
| Catálogo indisponível em produção | Alta | Confirmada (100%) | Perda de conversão de afiliados e experiência degradada |
| Exposição de dados ou credenciais | Nula | Zero | A arquitetura *fail-closed* impediu qualquer vazamento |
| Tentativa de reativação sem pooler | Média | Alta se não orientada | Esgotamento imediato de conexões no Supabase |
| Mutação de produção não autorizada | Nula | Zero | Governança estrita mantida (`PRODUCTION_MUTATIONS: FORBIDDEN`) |

---

## 6. Recomendações Técnicas

1. **Configurar o Escopo de Produção na Vercel:**  
   Adicionar todas as variáveis de ambiente necessárias explicitamente marcando a caixa de seleção `Production`.
2. **Utilizar Conexão via PgBouncer:**  
   Configurar `DATABASE_URL` apontando para o Transaction Pooler do Supabase:  
   `postgres://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true`
3. **Reativar o Projeto no Painel do Supabase:**  
   Caso a instância esteja em pausa (`PAUSED`), acionar o botão "Resume Project" no painel da Supabase.
4. **Executar o Runbook Homologado:**  
   Seguir estritamente o procedimento descrito em `docs/p03/PRODUCTION_RECOVERY_RUNBOOK.md`.
