# SPEC-018 — PRODUCTION RELEASE VALIDATION REPORT

**Feature:** SPEC-018 — Public Storefront UX/UI Redesign  
**Human Decision Gate:** G4 — PRODUCTION RELEASE AUTHORIZATION = HUMAN APPROVED  
**Status:** RELEASED / PRODUCTION VERIFIED  
**Final Production Status:** PASS  
**Timestamp:** 2026-09-20T18:50:09Z (UTC) / 15:50:09 (Horário Local)  

---

## 1. RELEASE CANDIDATE & DEPLOYMENT METADATA

- **Release Candidate SHA:** `d8a1388bfce85b3a22f81916fb4c056fb92c0b13` (`d8a1388`)
- **Commit Subject:** `feat(spec-018): public storefront marketplace redesign`
- **Branch:** `feature/spec-015-admin-cockpit-ux-ui`
- **Git Remote:** `origin/feature/spec-015-admin-cockpit-ux-ui` (materializado no GitHub)
- **Deployment ID:** `dpl_CBB1UZt8deXAw4jE7pD84UH8DxJy`
- **Deployment URL:** `https://garimora-r6rtgjmal-paulo-cesar3.vercel.app`
- **Production Alias:** `https://garimora.vercel.app`
- **Vercel Target:** `production`
- **Vercel State:** `● Ready`
- **Build Engine:** Turbopack (Next.js 16.3.5, Node.js 24)

---

## 2. AUDITORIA DE RECONCILIAÇÃO PRÉ-DEPLOY

| Item de Controle | Estado Observado | Status |
| :--- | :--- | :--- |
| **Current Branch** | `feature/spec-015-admin-cockpit-ux-ui` | **PASS** |
| **HEAD Identity** | `d8a1388bfce85b3a22f81916fb4c056fb92c0b13` | **PASS** |
| **Tracked Working Tree** | Clean (0 arquivos rastreados modificados) | **PASS** |
| **Remote Reconciliation** | Materializado via push no remote origin | **PASS** |
| **Código Não Autorizado** | Nenhum commit posterior entrou no candidato | **PASS** |
| **Isolamento de Handoff** | `GARIMORA_AI_HANDOFF.txt` permaneceu UNTRACKED | **PASS** |
| **Isolamento de Banco** | Zero alterações em Supabase, schema, RLS ou Auth | **PASS** |

---

## 3. VALIDAÇÃO REAL EM NAVEGADOR (MICROSOFT EDGE — PRODUCTION REAL)

### 3.1. Desktop Smoke Test (1440 x 900)

| Rota / Alvo | HTTP Status | Métrica / Elementos Observados | Resultado |
| :--- | :--- | :--- | :--- |
| **Home (`/`)** | 200 OK | Header verde `rgb(23, 107, 77)`, Subnav branco `rgb(255, 255, 255)`, Busca 840px, Hero banner ativo, Seção Achados da Shopee ativa, 3 cards de produto visíveis, Disclosure de afiliação presente no rodapé, `scrollWidth: 1440px` (Overflow: false) | **PASS** |
| **Produto Piloto #001 (`/produto/cortador...`)** | 200 OK | Título "Cortador e Ralador Multiuso para Cozinha", Imagem oficial CDN Shopee carregada com sucesso (`naturalWidth > 0`), painel de decisão ativo, bloco "Por que garimpamos" visível, zero overflow | **PASS** |
| **Categoria Cozinha (`/categoria/cozinha`)** | 200 OK | Título "Cozinha", 1 produto ativo (Produto Piloto #001), grid alinhado, zero overflow | **PASS** |
| **Achados (`/achados`)** | 200 OK | Título "Achados \| Garimora", estado gracioso sem quebras | **PASS** |
| **Até R$30 (`/ate-30`)** | 200 OK | Título "Até R$30 \| Garimora", estado vazio tratado com elegância | **PASS** |
| **Até R$50 (`/ate-50`)** | 200 OK | Título "Até R$50 \| Garimora", exibe o Produto Piloto #001 (R$ 31,99) | **PASS** |
| **Novidades (`/novidades`)** | 200 OK | Título "Novidades \| Garimora", exibe o Produto Piloto #001 | **PASS** |
| **Busca (`/buscar?q=cortador`)** | 200 OK | Título "Buscar \| Garimora", 1 produto retornado com sucesso | **PASS** |

---

### 3.2. Mobile Smoke Test (375 x 812)

| Alvo / Viewport | Métrica / Elemento Observado | Valor Medido | Requisito Esperado | Resultado |
| :--- | :--- | :--- | :--- | :--- |
| **Header Mobile** | Nome textual "Garimora" | `display: none` | Ocultado no smartphone | **PASS** |
| **Header Mobile** | Ícone Sacola (Home) | `display: flex` (24px) | Visível e clicável | **PASS** |
| **Header Mobile** | Ícone Carrinho | `display: none` | Ocultado no smartphone | **PASS** |
| **Header Mobile** | Tags Rápidas de Busca | `display: none` | Ocultadas no smartphone | **PASS** |
| **Header Mobile** | Largura da Barra de Busca | `322.2px` | Preenchimento total da tela | **PASS** |
| **Header Mobile** | Subnav de Categorias | Visível, rolagem por toque | Fundo branco limpo abaixo | **PASS** |
| **Home Mobile** | Overflow Horizontal | `scrollWidth: 375px` | `innerWidth: 375px` (Overflow: false) | **PASS** |
| **Produto Piloto Mobile**| Overflow Horizontal | `scrollWidth: 375px` | `innerWidth: 375px` (Overflow: false) | **PASS** |
| **Grid Mobile** | Disposição de Cards | 2 colunas fluidas | Sem corte ou distorção | **PASS** |

---

### 3.3. Testes Funcionais em Produção

1. **Formulário de Busca Interativo no Header**:
   - Digitado `"cortador"` no campo `#header-search-input` na Home e submetido via Enter;
   - Navegou automaticamente para `https://garimora.vercel.app/buscar?q=cortador`;
   - Resultado: 1 card retornado (*"Cortador e Ralador Multiuso para Cozinha"*).
2. **Navegação de Submenu Departamental**:
   - Clique em `"Achados da Shopee"` na subnav;
   - Rolagem suave até a âncora `#achados-shopee` com hash atualizado no navegador.
3. **Navegação para Página de Produto**:
   - Clique no card de produto na busca;
   - Carregamento instantâneo da página dedicada do Produto Piloto #001 com todos os blocos editoriais e de preço íntegros.
4. **Teste Controlado do Endpoint `/go`**:
   - Endpoint: `/go/cortador-fatiador-ralador-multiuso?source=prod_smoke`
   - Classificação: **`CONTROLLED OPERATIONAL TEST TRAFFIC`** (não comercial)
   - Resposta: Redirecionamento 307 com cabeçalho `Location` validado (`redirected: true`).

---

## 4. DEFEITOS & LIMITAÇÕES OBSERVADAS

- **Defeitos Críticos**: **0** (nenhum)
- **Erros Funcionais**: **0** (nenhum)
- **Regressões de SEO ou Redirecionamento**: **0** (nenhum)
- **Problemas de Responsividade / Overflow**: **0** (zero horizontal overflow em desktop e mobile)
- **Limitações Conhecidas Mantidas**:
  - Hotlink de imagem Shopee permanece risco conhecido documentado;
  - Atribuição financeira de afiliação permanece `NOT YET FINANCIALLY VERIFIED`;
  - Apenas o Produto Piloto #001 está ativo no catálogo (nenhum produto #002 cadastrado).

---

## 5. CAPTURAS DE TELA DE EVIDÊNCIA EM PRODUÇÃO

As capturas de tela executadas diretamente em `https://garimora.vercel.app` encontram-se arquivadas em:
- [01-prod-desktop-home-viewport.png](file:///c:/Users/Samsung/Desktop/Garimora/site-de-afiliados/docs/evidence/screenshots/production/01-prod-desktop-home-viewport.png)
- [01-prod-desktop-home-full.png](file:///c:/Users/Samsung/Desktop/Garimora/site-de-afiliados/docs/evidence/screenshots/production/01-prod-desktop-home-full.png)
- [02-prod-desktop-pilot-product.png](file:///c:/Users/Samsung/Desktop/Garimora/site-de-afiliados/docs/evidence/screenshots/production/02-prod-desktop-pilot-product.png)
- [03-prod-desktop-category-cozinha.png](file:///c:/Users/Samsung/Desktop/Garimora/site-de-afiliados/docs/evidence/screenshots/production/03-prod-desktop-category-cozinha.png)
- [04-prod-desktop-achados.png](file:///c:/Users/Samsung/Desktop/Garimora/site-de-afiliados/docs/evidence/screenshots/production/04-prod-desktop-achados.png)
- [05-prod-desktop-ate-30.png](file:///c:/Users/Samsung/Desktop/Garimora/site-de-afiliados/docs/evidence/screenshots/production/05-prod-desktop-ate-30.png)
- [06-prod-desktop-ate-50.png](file:///c:/Users/Samsung/Desktop/Garimora/site-de-afiliados/docs/evidence/screenshots/production/06-prod-desktop-ate-50.png)
- [07-prod-desktop-novidades.png](file:///c:/Users/Samsung/Desktop/Garimora/site-de-afiliados/docs/evidence/screenshots/production/07-prod-desktop-novidades.png)
- [08-prod-desktop-busca.png](file:///c:/Users/Samsung/Desktop/Garimora/site-de-afiliados/docs/evidence/screenshots/production/08-prod-desktop-busca.png)
- [09-prod-mobile-home-viewport.png](file:///c:/Users/Samsung/Desktop/Garimora/site-de-afiliados/docs/evidence/screenshots/production/09-prod-mobile-home-viewport.png)
- [09-prod-mobile-home-full.png](file:///c:/Users/Samsung/Desktop/Garimora/site-de-afiliados/docs/evidence/screenshots/production/09-prod-mobile-home-full.png)
- [10-prod-mobile-pilot-product.png](file:///c:/Users/Samsung/Desktop/Garimora/site-de-afiliados/docs/evidence/screenshots/production/10-prod-mobile-pilot-product.png)
- [11-prod-mobile-category.png](file:///c:/Users/Samsung/Desktop/Garimora/site-de-afiliados/docs/evidence/screenshots/production/11-prod-mobile-category.png)
- [12-prod-mobile-search.png](file:///c:/Users/Samsung/Desktop/Garimora/site-de-afiliados/docs/evidence/screenshots/production/12-prod-mobile-search.png)

---

## 6. CONCLUSÃO

O deploy do Release Candidate `d8a1388` em Produção (`https://garimora.vercel.app`) foi executado com rigor e validado com sucesso em navegador real.

**SPEC-018: STATUS = RELEASED / CLOSED.**
