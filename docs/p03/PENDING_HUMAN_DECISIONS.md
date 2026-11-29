# Registro de Intervenções e Decisões Humanas Pendentes (P05-A)

**Documento:** `docs/p03/PENDING_HUMAN_DECISIONS.md`  
**Data:** 29 de Novembro de 2026  
**Ciclo:** P05-A — Recuperação Operacional da Produção  
**Classificação:** GOVERNANCE_GATE / HUMAN_INTERVENTION  

---

## 1. Intervenção Mínima Necessária para Restauração Operacional

Em estrita conformidade com a Seção 55, a única intervenção física externa necessária para completar a recuperação operacional da vitrine pública em produção é detalhada a seguir:

### Intervenção H-REC-01: Execução do Runbook de Reativação e Variáveis de Produção

1. **Identificador:** `H-REC-01`
2. **Contexto:** A vitrine pública da Garimora Web (`https://garimora.vercel.app`) está funcional na borda (HTTP 200 OK), mas exibe o componente de contingência `<CatalogUnavailable />` devido à ausência da variável `DATABASE_URL` no escopo Production da Vercel e à provável pausa automática da instância do Supabase no plano Free.
3. **Evidência:** 
   - Resposta HTTP ao vivo: `<div class="empty" role="status"><h2>Catálogo temporariamente indisponível</h2>...</div>`.
   - Registro histórico `G2A-READINESS-INPUT-CHECKPOINT.md`: `Production environment-variable filter result: No Environment Variables Added`.
   - Código `src/catalog/public-repository.ts`: retorna `null` seguro (*fail-closed*) na ausência de conexão ativa em runtime de produção.
4. **Alternativas:**
   - **Alternativa A (Recomendada):** O operador humano acessa os dashboards do Supabase e da Vercel e segue os passos 1 a 4 do `PRODUCTION_RECOVERY_RUNBOOK.md` (clicar em *Resume Project* no Supabase, inserir as variáveis no escopo *Production* da Vercel, alterar a branch de produção para `main` e disparar o *Redeploy*).
   - **Alternativa B:** Fornecer um Personal Access Token da Vercel e as credenciais de banco para injeção via CLI remota pelo agente (não recomendado por concentrar credenciais em variáveis de ambiente locais).
   - **Alternativa C:** Manter a vitrine pública em estado de contingência `<CatalogUnavailable />` até a próxima janela planejada de release.
5. **Impactos Positivos da Alternativa A:**
   - Restauração imediata do catálogo comercial com os 4 produtos ativos históricos.
   - Custo zero (sem upgrade de plano ou contratação de serviços pagos).
   - Nenhuma exposição de senhas ou tokens no chat ou histórico Git.
   - Preservação integral da arquitetura aprovada.
6. **Impactos Negativos:**
   - Requer aproximadamente 5 minutos de ação manual do operador humano nos painéis web.
7. **Riscos:**
   - Erro de digitação na senha do PostgreSQL na URI de conexão (mitigado pelo passo a passo detalhado no runbook).
8. **Consequências Práticas:**
   - A vitrine pública volta a exibir produtos, preços, fotos e o botão de redirecionamento comercial para a Shopee.
   - O sitemap e SEO passam a indexar os produtos ativos.
9. **Recomendação:** Aprovar e executar a **Alternativa A** conforme detalhado em `docs/p03/PRODUCTION_RECOVERY_RUNBOOK.md`.
10. **Intervenção Mínima:** O operador humano precisa apenas:
   - Acessar `https://supabase.com/dashboard` e clicar em **Resume** no projeto `garimora`.
   - Acessar `https://vercel.com` -> projeto `garimora` -> Settings -> Environment Variables e adicionar `DATABASE_URL` (porta `6543`), `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `GARIMORA_SITE_URL` e `GARIMORA_DEMO=0` no escopo **Production**.
   - No painel da Vercel, em Settings -> Git, definir **Production Branch** como `main`, e disparar um **Redeploy** limpo do commit `3bb2ae9`.

---

## 2. Decisão Pendente de Privacidade (Preservada)

### Intervenção H-PRIV-01: Endereço Canônico do Canal de Privacidade (LGPD)

1. **Identificador:** `H-PRIV-01`
2. **Contexto:** A decisão `WEB-D02=B` definiu `PRIVACY_CONTACT_STRATEGY = DEDICATED_CHANNEL` e `PRIVACY_CONTACT_ADDRESS = PENDING_HUMAN_DEFINITION`.
3. **Evidência:** A política de privacidade em `/privacidade` preserva a sinalização de canal dedicado sem inventar e-mails fictícios ou dados de CNPJ não existentes.
4. **Situação:** Permanece formalmente como pendente até que o operador humano defina o e-mail canônico final de contato (ex.: `privacidade@garimora.com.br` ou e-mail pessoal dedicado). Não bloqueia a recuperação operacional atual.
