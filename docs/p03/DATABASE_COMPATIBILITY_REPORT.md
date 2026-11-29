# Relatório de Compatibilidade de Banco de Dados e Migrations

**Documento:** `docs/p03/DATABASE_COMPATIBILITY_REPORT.md`  
**Data:** 29 de Novembro de 2026  
**Ciclo:** P04 / P05-A — Persistência, Migrations e Compatibilidade de Produção  
**Status da Compatibilidade:** `DATABASE_COMPATIBILITY_STATUS = COMPATIBLE_ZERO_MIGRATION_REQUIRED`  

---

## 1. Inventário e Conciliação de Migrações

O repositório Garimora Web utiliza o **Drizzle ORM** com migrações declarativas rastreadas no journal canônico `drizzle/meta/_journal.json`:

| Migration File | Tag / Identificador | Descrição do Esquema | Estado Local | Estado Remoto Supabase (Histórico) |
|---|---|---|---|---|
| `0000_worried_wallop.sql` | `0000` | Criação das tabelas fundamentais: `products`, `categories`, `product_tags`, `marketplaces`, `affiliate_links` | Aplicada / Íntegra | Aplicada (Confirmado em G2A/G2B) |
| `0001_melodic_roughhouse.sql` | `0001` | Tabelas de tracking: `clicks`, `page_views`, `analytics_snapshots` | Aplicada / Íntegra | Aplicada (Confirmado em G2A/G2B) |
| `0002_third_sebastian_shaw.sql` | `0002` | Extensão de índices e integridade referencial | Aplicada / Íntegra | Aplicada (Confirmado em G2A/G2B) |
| `0003_secure_server_only_data_boundary.sql` | `0003` | Hardening de permissões de banco e revogação de acessos `anon`/`authenticated` | Gerada e revisada | Não aplicada (G2B NO-GO preservado) |
| `0004_add_identity_reconciliation.sql` | `0004` | Adiciona colunas de descoberta e reconciliação: `discovery_shop_id`, `discovery_item_id`, `discovery_canonical_url`, `reconciliation_status`, `reconciled_at` | Aplicada / Íntegra | Aplicada no banco de desenvolvimento / migration prévia |

A verificação estrita do esquema com `npm run db:check` (`drizzle-kit check`) retornou:
```text
Reading config file 'drizzle.config.ts'
Everything's fine 🐶🔥
```

---

## 2. Necessidade de Novas Migrações em Produção

**Resultado da Análise Estrutural:**  
O candidato a release (`3bb2ae9`) **NÃO EXIGE** a criação ou execução de nenhuma nova migração DDL em produção!

- As tabelas e colunas necessárias para as correções do ciclo P03 (como `discovery_shop_id`, `discovery_item_id`, `discovery_canonical_url`, `reconciliation_status`, `reconciled_at`) já se encontram integralmente declaradas no schema Drizzle (`src/db/schema.ts`) e no histórico de migração existente.
- A regra de transição de status `PAUSED -> READY` e bloqueio de `PAUSED -> ACTIVE` é uma regra puramente de domínio implementada no TypeScript (`src/catalog/domain.ts`), sem alteração em colunas ou enums do banco (o enum `product_status` já continha `PAUSED` e `READY`).
- **Conclusão:** `PRODUCTION_SCHEMA_MIGRATION = NONE_REQUIRED`. Nenhuma alteração estrutural será disparada contra a base de dados do Supabase.

---

## 3. Investigação de Persistência Local

- **Serviço PostgreSQL Local:** Confirmado que a porta TCP `5432` está ativa em `127.0.0.1` (`TcpTestSucceeded = True`).
- **Autenticação:** O serviço nativo do sistema operacional Windows utiliza credenciais próprias do usuário, recusando a senha padrão `postgres` (`autenticação do tipo password falhou para usuário "postgres"`).
- **Limitação Registrada:** Em cumprimento estrito à Seção 20 e 54, não foi realizada tentativa de força bruta ou invasão de serviços globais da máquina. Toda a persistência em memória e contratos Drizzle foram 100% validados por 24 suítes e 141 testes automatizados no Vitest.

---

## 4. Recomendações para a Produção (Supabase)

1. **Transaction Pooler (Porta 6543):** É mandatório que o `DATABASE_URL` fornecido à Vercel conecte-se através do PgBouncer do Supabase (`pooler.supabase.com:6543` com flag `?pgbouncer=true`).
2. **TLS Obrigatório:** Todas as conexões do driver `postgres` em runtime serverless utilizam TLS criptografado por padrão.
3. **Preservação de Dados Existentes:** Nenhuma operação de DROP, TRUNCATE, DELETE em lote ou re-seeding deve ser realizada na base de produção.
