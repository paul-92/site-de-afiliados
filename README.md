# Garimora Web — Affiliate Hub

Modular affiliate-curation web platform with an approved engineering foundation, automated publication gate, multi-marketplace identity reconciliation, serverless analytics, and hardened administrative cockpit.

## Status da Aplicação (Ciclo P03 / SPEC-020)

- **Branch Atual:** `feature/spec-015-admin-cockpit-ux-ui`
- **Baseline de Referência:** `5f92236c80add33c6b56a1242465eae7bb6cd8a6`
- **Governança:** P02 concluído (19 documentos em `docs/p02/`), P03 em execução (SPEC-020-CORRECTIVE e PLAN-020).
- **Cobertura de Testes:** 24 suítes, 139 testes automatizados aprovados (Vitest).
- **Conformidade:** ESLint (zero warnings), TypeScript strict (zero errors), Drizzle Kit check aprovado, Next.js production build aprovado.

## Local Quality Gate

1. Copie `.env.example` para `.env.local` apenas quando uma conexão PostgreSQL local ou Supabase de desenvolvimento for necessária.
2. Execute `npm ci`.
3. Execute as validações de qualidade locais:
   - `npm test` — Executa as 24 suítes do Vitest (139 testes).
   - `npm run lint` — Valida ESLint com zero tolerância a warnings (`--max-warnings=0`).
   - `npm run type-check` — Executa checagem de tipos estrita do TypeScript (`tsc --noEmit`).
   - `npm run db:check` — Valida a integridade do schema Drizzle (`drizzle-kit check`).
   - `npm run build` — Compila a aplicação Next.js para produção.

A verificação de banco de dados e tipos é determinística e não requer banco ativo em runtime para lint e type-check. `npm run db:migrate` e `npm run db:seed` exigem `DATABASE_URL`; nenhuma migração de produção é autorizada sem validação e autorização humana expressa.

## Visual Review & Modo Demonstração

Execute `npm run dev` e acesse <http://localhost:3000>.

- Em ambiente de desenvolvimento (`NODE_ENV=development`), quando `DATABASE_URL` não estiver configurada, o Garimora serve automaticamente um catálogo fictício local de demonstração com 20 produtos pré-configurados.
- Defina `GARIMORA_DEMO=0` para testar deliberadamente o estado de catálogo indisponível (`<CatalogUnavailable />`).
- A fronteira DEMO é estritamente isolada em código: não opera em produção, utiliza assets gerados localmente e redireciona cliques comerciais no servidor para domínios reservados `.example`.
- Em ambiente de produção, uma conexão PostgreSQL válida via `DATABASE_URL` (com pooler na porta 6543) é obrigatória. Na ausência de banco ativo, o catálogo falha de forma segura e controlada (*fail-closed*).

## Fronteiras Arquiteturais e Módulos

- **Vitrine Pública (`/`, `/categoria/[slug]`, `/produto/[slug]`, `/buscar`, `/achados`, `/novidades`, `/ate-30`, `/ate-50`):**
  Consome o repositório público de catálogo. Exibe exclusivamente produtos com status `ACTIVE` que tenham passado com sucesso pelo Publication Gate. Suporta filtros por categoria, busca textual e segmentação comercial.
- **Painel Administrativo Cockpit (`/admin`, `/admin/products`, `/admin/marketplaces`, `/admin/taxonomy`, `/admin/analytics`):**
  Fronteira com autorização server-side segura (*deny-by-default*). Permite gestão de produtos, categorias, marketplaces, links de afiliados, reconciliação de identidade e telemetria analítica agregada.
- **Publication Gate & Ciclo de Vida (`src/catalog/domain.ts`):**
  O Publication Gate avalia conformidade editorial, precificação válida, integridade de categoria e reconciliação de identidade de destino (`EXACT_MATCH` obrigatório).
  Transições suportadas:
  - `DRAFT` -> `READY` (requer aprovação total no Publication Gate).
  - `READY` -> `ACTIVE` (publicação comercial na vitrine).
  - `ACTIVE` -> `PAUSED` (suspensão preventiva ou operacional).
  - `PAUSED` -> `READY` (reativação governada com revalidação estrita do Publication Gate, conforme decisão `WEB-D03=A`; transição direta `PAUSED -> ACTIVE` é proibida).
  - `DRAFT | READY | ACTIVE | PAUSED` -> `ARCHIVED` (arquivamento definitivo).
- **Reconciliação de Identidade e Preflight de Destino (`src/lib/identity/`):**
  Mecanismo anti-adulteração de links de afiliados. Valida paridade de `shopId`, `itemId` e títulos entre os dados de descoberta e a URL de destino antes de permitir a publicação.
- **Redirecionamento Afiliado (`/go/[productSlug]`):**
  Resolve o destino do marketplace no servidor, valida integridade, registra telemetria de tráfego com contexto de origem e nunca expõe URLs de destino em clientes públicos.

## Referências Documentais

- Documentos de Governança P02: `docs/p02/`
- Diagnósticos e Runbooks P03: `docs/p03/`
- Especificações: `docs/specs/`
- Planos de Implementação: `docs/plans/`
- Registros de Decisão de Arquitetura (ADRs): `docs/adr/`
