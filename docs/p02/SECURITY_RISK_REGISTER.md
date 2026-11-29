# Garimora Web — Registro de Riscos de Segurança (W2-A)

**Documento:** SECURITY_RISK_REGISTER.md  
**Fase:** P02 — Recuperação Operacional, Correção Governada e Integração Estratégica  
**Data:** 29/11/2026  
**Status:** AUDITADO E SANITIZADO  
**Prioridade de Investigação:** Exposição Acidental de Arquivos Sensíveis (`scratch/affiliate_session/`)  

---

## 1. Inventário Sanitizado de Riscos e Exposição

Durante a inspeção técnica do estado do repositório Git, identificou-se a presença de arquivos sensíveis em estado não rastreado (*untracked*), criados durante sessões anteriores de exploração e teste.

### 1.1 Perfil de Navegador Local (`scratch/affiliate_session/`)
- **Natureza:** Diretório de dados de usuário (*User Data Directory*) derivado do Chromium / Microsoft Edge.
- **Artefatos Detectados:**
  - `Login Data`, `Login Data For Account` (estruturas SQLite de armazenamento de credenciais locais).
  - `Cookies`, `Network Action Predictor` (histórico de requisições, cabeçalhos de sessão).
  - `Preferences`, `Secure Preferences` (configurações do perfil).
  - `ShaderCache`, `GrShaderCache`, `DawnGraphiteCache` (caches de renderização).
- **Gravidade:** **CRÍTICA**.
- **Diagnóstico de Risco:** Caso um comando genérico de inclusão como `git add .` ou `git add scratch/` fosse executado por um operador ou agente desatento, cookies de autenticação da sessão do operador humano poderiam ter sido commitados e expostos publicamente no GitHub.
- **Mitigação Realizada no P02:**
  - Nenhuma leitura, impressão ou extração de valores foi realizada.
  - Proibição absoluta de exclusão destrutiva pelo agente (preservando evidências do operador).
  - Especificação imediata de atualização do `.gitignore` para bloquear incondicionalmente a pasta `scratch/` e suas derivações.

### 1.2 Scripts de Automação de Navegador em `scratch/`
- **Artefatos:** `open_auth_window.js`, `test_affiliate_login.js`, `test_affiliate_panel.js`, `check_session.js`, `test_stealth.js`.
- **Natureza:** Tentativas históricas de automatizar o login ou scraping no painel de afiliados da Shopee via Puppeteer/Playwright.
- **Diagnóstico de Risco:**
  - Violação potencial dos termos de serviço da plataforma parceira caso automações não autorizadas ou scraping sejam reutilizados.
  - Fragilidade operacional decorrente de anti-bot (*Cloudflare / Shopee Captcha*).
- **Diretriz Mandatória P02/H-03:** Proibição irrestrita de reaproveitamento de sessões de navegador autenticadas para automação comercial. A automação futura pertence exclusivamente à Garimora Shopee Engine via API oficial.

### 1.3 Planilhas e Documentos Operacionais (`GARIMORA_AFFILIATE_LINK_WORKLIST.xlsx`)
- **Natureza:** Planilha local com listas de produtos candidatos, links de afiliados brutos e metadados de triagem.
- **Risco:** Rastreamento inadvertido de dados operacionais brutos em branches públicas.
- **Ação:** Bloqueio no `.gitignore`.

### 1.4 Regras Atuais do `.gitignore` vs Lacunas Identificadas

O arquivo `.gitignore` atual continha apenas 13 linhas:
```gitignore
node_modules/
.next/
coverage/
test-results/
.env
.env.local
*.log
*.tsbuildinfo
work/
outputs/
.vercel
.env*
```

**Lacunas Críticas Detectadas no `.gitignore` Atual:**
1. Falta a regra `scratch/` (deixando dezenas de megabytes de perfis de navegador expostos a `git add`).
2. Falta a regra `*.xlsx` e planilhas de trabalho locais.
3. Falta a regra `*.sql` para scripts temporários de postflight (`drizzle/postflight_g2b*.sql`).
4. Falta proteção contra dumps, backups e chaves locais (`*.pem`, `*.key`, `*.dump`).

---

## 2. Matriz de Avaliação de Riscos (Sanitizada)

| ID do Risco | Componente | Severidade | Probabilidade | Impacto | Ação de Mitigação Obrigatória |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | `scratch/affiliate_session/` não ignorado no Git | **ALTA** | ALTA | CRÍTICO | Blindar `.gitignore` com regras para `scratch/`, `*/affiliate_session/`, proibindo `git add .`. |
| **SEC-02** | Scripts de automação de sessão de terceiros | **MÉDIA** | BAIXA | ALTO | Proibir execução de scripts de login/scraping; transferir integração para a Engine via API. |
| **SEC-03** | Credenciais históricas potencialmente expostas em sessões | **MÉDIA** | MÉDIA | ALTO | Elaboração de Plano de Rotação Controlada de Credenciais (CREDENTIAL_ROTATION_PLAN.md). |
| **SEC-04** | Exposição de dados de postflight SQL (`postflight_*.sql`) | **BAIXA** | MÉDIA | MÉDIO | Incluir scripts temporários de banco no `.gitignore`. |
| **SEC-05** | Ausência de canal empresarial de privacidade publicado | **MÉDIA** | ALTA | CONFORMIDADE | Manter pendência expressa e preparar o canal dedicado conforme H-02. |

---

## 3. Diretrizes de Blindagem e Manuseio de Código

1. **PROIBIDO `git add .`:** Todos os arquivos a serem versionados no futuro deverão ser adicionados explicitamente por caminho unitário via lista branca (*allowlist*).
2. **NÃO EXCLUIR ARQUIVOS LOCAIS:** Nenhum perfil, backup ou evidência em `scratch/` foi ou será deletado pelo agente automatizado.
3. **ZERO LOG DE SEGREDOS:** Nenhuma string sensível de `.env`, token de sessão ou hash privado é transferido para relatórios ou mensagens.
