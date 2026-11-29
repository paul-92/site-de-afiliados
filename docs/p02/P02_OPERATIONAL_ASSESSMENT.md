# Garimora Web — Avaliação Operacional de Produção (W1)

**Documento:** P02_OPERATIONAL_ASSESSMENT.md  
**Fase:** P02 — Recuperação Operacional, Correção Governada e Integração Estratégica  
**Data:** 29/11/2026  
**Status da Avaliação:** CONCLUÍDO (Somente Leitura / Não Invasivo)  
**Alvo de Produção:** `https://garimora.vercel.app` (Deployment Vercel Production)  

---

## 1. Sumário Executivo da Operação

A verificação pública e não invasiva da aplicação Garimora Web revelou um ambiente híbrido: a infraestrutura de borda (Vercel CDN, roteamento Next.js, segurança HTTP e páginas estáticas/legais) opera com **100% de disponibilidade e resposta HTTP 200 OK**. No entanto, a camada de dados em produção apresenta uma falha de conexão com o banco de dados remoto Supabase/PostgreSQL, acionando o componente de degradação graciosa (`<CatalogUnavailable />`) tanto na página inicial quanto nas páginas de categorias.

---

## 2. Matriz de Verificação de Endpoints Públicos

Todas as requisições foram efetuadas com cabeçalhos de somente leitura (métodos HEAD e GET) sem gerar impressões fictícias ou cliques comerciais no tracking.

| Endpoint / Rota | Método | Status HTTP | Tempo de Resposta | Diagnóstico Operacional |
| :--- | :--- | :--- | :--- | :--- |
| `https://garimora.vercel.app/` | HEAD / GET | `200 OK` | ~850ms | Borda ativa. Hero banner renderizado perfeitamente. Vitrine exibe container de fallback: *"Catálogo temporariamente indisponível"*. |
| `https://garimora.vercel.app/robots.txt` | HEAD | `200 OK` | ~210ms | Válido e acessível. Permite indexação de rotas públicas e bloqueia `/admin` e `/api`. |
| `https://garimora.vercel.app/sitemap.xml` | HEAD | `200 OK` | ~340ms | Válido. Formato XML correto contendo URLs canônicas institucionais. |
| `https://garimora.vercel.app/privacidade` | HEAD / GET | `200 OK` | ~320ms | Conteúdo institucional renderizado na íntegra. |
| `https://garimora.vercel.app/termos` | HEAD / GET | `200 OK` | ~310ms | Conteúdo institucional renderizado na íntegra. |
| `https://garimora.vercel.app/afiliados` | HEAD / GET | `200 OK` | ~315ms | Aviso de afiliados em conformidade e acessível. |
| `https://garimora.vercel.app/categoria/casa-utilidades` | HEAD / GET | `200 OK` | ~890ms | Rota existe e responde 200 OK, porém renderiza o fallback: *"Catálogo indisponível / Tente novamente em instantes"*. |
| `https://garimora.vercel.app/admin` | HEAD | `200 OK` | ~450ms | Boundary administrativo de autenticação ativo. |
| `https://garimora.vercel.app/login` | HEAD | `404 Not Found` | ~250ms | Rota inexistente (a autenticação administrativa é centralizada no boundary `/admin`). |

---

## 3. Investigação Aprofundada do Fallback do Catálogo

### 3.1 Mecanismo de Disparo
No arquivo `src/app/(public)/page.tsx` (linhas 13-42), a recuperação dos produtos ocorre dentro de um bloco protegido:

```typescript
try {
  data = await withPublicCatalogRepository(async (repository) => {
    const [allProducts, featured, under30, under50, newest, categories] = await Promise.all([
      searchPublicCatalog(repository, { limit: 24 }),
      searchPublicCatalog(repository, { featured: true, limit: 8 }),
      searchPublicCatalog(repository, { maxPrice: 30, limit: 8 }),
      searchPublicCatalog(repository, { maxPrice: 50, limit: 8 }),
      searchPublicCatalog(repository, { order: "NEWEST", limit: 8 }),
      listPublicCategories(repository),
    ]);
    const shopeeProducts = allProducts.filter((p) => p.marketplace.slug === "shopee");
    return { allProducts, featured, under30, under50, newest, categories, shopeeProducts };
  });
} catch {
  return (
    <>
      <HeroBanner ... />
      <CatalogUnavailable />
    </>
  );
}
```

Nas páginas de categorias (`src/catalog/public-pages.tsx`), o padrão é análogo:
```typescript
catch {
  return (
    <>
      <PageIntro eyebrow={eyebrow} title={title} description={description}/>
      <CatalogUnavailable/>
    </>
  );
}
```

### 3.2 Causa-Raiz Técnica em Produção
Em produção (`NODE_ENV === "production"`), a função `withPublicCatalogRepository` requer explicitamente uma conexão ativa com o PostgreSQL via `createDatabase()` (`src/db/client.ts`):
1. **Pausa por Inatividade do Supabase:** Instâncias no plano gratuito do Supabase entram automaticamente em estado de pausa (*compute pause*) após dias sem tráfego ativo de escrita ou conexão contínua. Ao receber requisições serverless da Vercel, o driver `postgres` esgota o tempo limite de conexão (`connect_timeout: 10s`) e aciona a cláusula `catch`.
2. **Connection Pooling vs Conexão Direta:** A Vercel executa lambdas efêmeras. Sem um pooler transacional (Supabase PgBouncer na porta 6543 / Supavisor), conexões diretas na porta 5432 podem sofrer restrições de IP ou exaustão de pool.
3. **Proteção de Integridade:** O design de fail-closed funcionou como planejado: nenhuma tela de erro não tratada (500) é exposta ao usuário; a UI degrada de forma segura e elegante.

---

## 4. Auditoria de Cabeçalhos e Segurança HTTP de Borda

A resposta do servidor Vercel apresenta um conjunto robusto de políticas de segurança ativas:
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` (HSTS habilitado com prazo de 2 anos).
- `Content-Security-Policy`: Restringe scripts inline estritos, fontes, imagens CDN e desabilita framing (`frame-ancestors 'none'`).
- `X-Frame-Options: DENY` (Proteção contra clickjacking).
- `X-Content-Type-Options: nosniff` (Proteção contra MIME sniffing).
- `Referrer-Policy: strict-origin-when-cross-origin`.
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`.

---

## 5. Limitações e Conformidade com as Restrições P02

- **Nenhuma Consulta de Escrita:** Nenhuma operação DDL/DML foi executada no banco de dados remoto.
- **Nenhum Clique Artificial:** Nenhum link de redirecionamento `/go/*` foi executado contra marketplaces reais.
- **Isolamento de Credenciais:** Nenhuma chave secreta ou variável remota da Vercel/Supabase foi exposta ou manipulada.
