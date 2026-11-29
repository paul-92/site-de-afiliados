# Relatório Sanitizado do Plano e Status de Rotação de Credenciais

**Documento:** `docs/p03/CREDENTIAL_ROTATION_REPORT_SANITIZED.md`  
**Data:** 29 de Novembro de 2026  
**Ciclo:** P05-A — Segurança e Governança de Credenciais  
**Status da Rotação:** `CREDENTIAL_ROTATION_STATUS = CONTROLLED_WINDOW_PREPARED`  
**Decisão Aplicada:** `WEB-D08=A` (`CREDENTIAL_ROTATION = AUTHORIZED_WITH_CONTROLLED_RECOVERY_WINDOW`)  

---

## 1. Classificação das Credenciais do Ecossistema

Em cumprimento à Seção 39, todas as credenciais do projeto Garimora Web foram inventariadas e classificadas:

| Identificador / Tipo | Classificação | Estado Atual | Ação na Janela de Recuperação |
|---|---|---|---|
| **Senha do Usuário `postgres` (Supabase)** | **Privilegiada / Operacional** | Não exposta em repositório público; mantida de forma segura no Supabase. | Se necessário redefinir, utilizar **Reset Database Password** no Supabase e atualizar `DATABASE_URL` na Vercel. |
| **Supabase `anon` Key** | **Pública por Design** | Utilizada no frontend para chamadas de Auth públicas. | Preservar a chave pública canônica do projeto. |
| **Supabase `service_role` Key** | **Altamente Privilegiada** | **PROIBIDA no código da Web**. A aplicação consome conexão direta via pooler PostgreSQL e não utiliza o client com service role. | Manter ausente de todas as configurações da Vercel. |
| **Tokens Pessoais de CLI (Vercel/Supabase)** | **Administrativa** | Não configurados no workspace local. Acesso gerenciado diretamente pelo operador humano nos respectivos dashboards. | Não armazenar em disco nem versionar em repositório. |
| **Chaves de Afiliado Shopee API** | **Comercial Externa** | Não aplicáveis nesta etapa (`PROIBIÇÃO DE CHAMADAS REAIS À API SHOPEE`). | Integração gerenciada futuramente de forma independente pela Shopee Engine via API-first. |

---

## 2. Protocolo de Rotação Segura

Caso o operador humano opte por redefinir a senha do banco PostgreSQL no Supabase durante a janela de recuperação:
1. No dashboard do Supabase, acesse **Project Settings** -> **Database** -> **Database password** -> **Reset database password**.
2. Gere uma nova senha forte (evite caracteres reservados sem percent-encoding na URI).
3. Atualize imediatamente a variável `DATABASE_URL` no escopo **Production** da Vercel com a nova URI do Transaction Pooler (porta 6543).
4. Dispare um novo **Redeploy** na Vercel para propagar a nova string aos lambdas serverless.
5. Em nenhum momento digite ou compartilhe a nova senha no chat ou em arquivos rastreados pelo Git.
