# Garimora Web — Avaliação de Privacidade e Conformidade (W2-E)

**Documento:** PRIVACY_COMPLIANCE_ASSESSMENT.md  
**Fase:** P02 — Recuperação Operacional, Correção Governada e Integração Estratégica  
**Data:** 29/11/2026  
**Status:** AUDITADO / CONFORMIDADE PARCIAL GOVERNADA  
**Alinhamento:** LGPD (Lei 13.709/2018), Decisão HUMAN H-02 (Opção A)  

---

## 1. Auditoria das Páginas Legais e Institucionais

Foram inspecionadas as rotas legais públicas da aplicação:
- `/privacidade` (`src/app/(public)/privacidade/page.tsx`)
- `/termos` (`src/app/(public)/termos/page.tsx`)
- `/afiliados` (`src/app/(public)/afiliados/page.tsx`)
- Conteúdo canônico em `src/legal/content.ts` (`LEGAL_VERSION = "2026-09-14"`)

### 1.1 Achados da Página de Privacidade
1. **Princípio Fundamental:** A declaração *"A Garimora adota o princípio de entender o desempenho, não identificar pessoas"* está refletida fielmente na arquitetura técnica.
2. **Minimização de Dados (LGPD Art. 6º, III):**
   - Não são coletados: IP persistente, fingerprint do dispositivo, cookies de terceiros, identificadores biométricos ou histórico cross-site.
   - `page_views`: Registra agregadamente `pathname`, `sourcePage`, `isCrawler` e timestamp. Retenção configurada para 90 dias.
   - `click_events`: Registra o redirecionamento com `productId`, `marketplaceId`, `sourcePage` e timestamp. Não armazena perfil do usuário.
3. **Canal de Contato e DPO (LGPD Art. 41):**
   - O texto atual declara: *"O canal empresarial para solicitações de privacidade será configurado antes da publicação em produção. Não declaramos DPO, empresa, endereço ou contato ainda inexistentes."*
   - **Diagnóstico:** Em conformidade com a política anti-alucinação, o projeto **não inventou** CNPJ, endereço físico ou e-mail fictício.
   - **Decisão H-02:** Aprovou `PRIVACY_CONTACT_STRATEGY = DEDICATED_CHANNEL`, mantendo `PRIVACY_CONTACT_ADDRESS = PENDING_HUMAN_DEFINITION` até definição pelo operador humano.

### 1.2 Transparência de Afiliados (Art. 37 do CDC e Diretrizes Conar)
A transparência comercial está presente em múltiplos níveis:
- **Rodapé Global:** *"Alguns links da Garimora são links de afiliado. Podemos receber uma comissão quando uma compra é realizada por meio deles, sem custo adicional para você."*
- **Página de Afiliados dedicada (`/afiliados`):** Explica a relação comercial com clareza.
- **Divulgação de Preço Observado (`PriceDisclosure`):** Esclarece que os preços exibidos são referências históricas e que a transação final ocorre no marketplace parceiro.

---

## 2. Impacto de Privacidade na Futura Integração com a Engine

A integração entre Garimora Web e Garimora Shopee Engine deve preservar rigorosamente a privacidade:
1. **Proibição de Trânsito de PII:** A telemetria enviada da Web para a Engine para fins de treinamento de Machine Learning deve conter apenas identificadores pseudoanonimizados ou agregados (`productId`, `slotPosition`, `sourceCategory`, `timestamp`, `eventType`).
2. **Sem Sincronização de Perfis:** Nenhuma informação de identidade civil ou credencial de compradores será compartilhada, pois a Garimora Web não processa checkout nem cadastra compradores.
3. **Segregação de Logs:** Logs de servidor na Vercel e na Engine devem continuar mascarando strings de conexão, tokens e IPs de origem.
