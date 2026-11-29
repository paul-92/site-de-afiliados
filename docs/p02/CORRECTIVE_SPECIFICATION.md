# Garimora Web — Especificação Corretiva Consolidada (SPEC-020-CORRECTIVE)

**Documento:** CORRECTIVE_SPECIFICATION.md  
**Referência de Governança:** SPEC-020-CORRECTIVE / Revisão Governada de P02  
**Data:** 29/11/2026  
**Status:** PROPOSTA PARA APROVAÇÃO HUMAN (G1)  
**Dependências:** SPEC-015 (Admin Cockpit), SPEC-019 (Two-Stage Identity), H-01 (Opção A)  

---

## 1. Problema e Evidências Técnicas

A Garimora Web implementou os componentes matemáticos e determinísticos de preflight de destino (`src/lib/identity/preflight.ts`) e reconciliação de identidade (`src/lib/identity/reconciliation.ts`) na SPEC-019. Entretanto, essa inteligência técnica ficou isolada em testes unitários e nunca foi conectada às ações de cadastro de produtos e links no painel administrativo. 

Concomitantemente, a coluna `reconciliation_status` possui valor padrão `'INCONCLUSIVE'`, o formulário de produtos não captura metadados de descoberta (`discoveryShopId`, `discoveryItemId`), a rota `/categoria/casa-utilidades` depende de resiliência e a política de `.gitignore` omite a pasta `scratch/`.

Esta especificação define o pacote corretivo formal para fechar essas lacunas sem alterar o design arquitetural e sem enfraquecer as barreiras de segurança.

---

## 2. Escopo Delimitado

### Dentro do Escopo (In-Scope):
1. **Blindagem do `.gitignore`:** Inclusão de `scratch/`, `scratch/**`, `*.xlsx`, dumps e scripts temporários de banco.
2. **Integração do Preflight no Admin:** Implementação da ação administrativa `reconcileAffiliateLinkAction` e enriquecimento de `addAffiliateLinkAction` com preflight opcional.
3. **Metadados de Descoberta no Produto:** Inclusão dos campos opcionais `discoveryShopId`, `discoveryItemId`, `discoveryCanonicalUrl` em `ProductForm` e nas mutações do repositório admin.
4. **Resiliência do Catálogo e Rota `/categoria/casa-utilidades`:** Garantia de que a rota funcione com fallbacks informativos e consistência de SEO.
5. **Correção dos Testes com Estados Impossíveis:** Atualização de `publication-gate-step0.test.ts` para testar cenários estritamente compatíveis com a restrição `NOT NULL` do banco real.
6. **Alinhamento Documental e Governança:** Atualização de `.context/EXECUTION_STATE.md`, `README.md` e registros de decisões.

### Fora do Escopo (Out-of-Scope):
- Alterações no banco de dados de produção ou execução de novas migrações remotas.
- Commit ou push para repositório remoto Git.
- Modificação no workspace da Garimora Shopee Engine.
- Ativação ou publicação real de produtos em produção.
- Execução de chamadas comerciais reais ou scraping em produção.

---

## 3. Requisitos Funcionais (RF)

- **RF-01 (Captura de Identidade de Descoberta):** O formulário de produto no Admin Cockpit deve permitir a inserção e edição de `discoveryShopId`, `discoveryItemId` e `discoveryCanonicalUrl`.
- **RF-02 (Ação de Preflight e Reconciliação):** O painel do produto deve disponibilizar um botão *"Executar Preflight / Reconciliação"* para cada link de afiliado cadastrado.
- **RF-03 (Persistência do Resultado de Reconciliação):** O resultado do preflight (`status`, `destinationShopId`, `destinationItemId`, `destinationCanonicalUrl`, `reconciledAt`) deve ser persistido atomicamente na tabela `affiliate_links`.
- **RF-04 (Exibição de Status na UI Admin):** O link de afiliado no Admin deve exibir um badge com o status de reconciliação (`EXACT_MATCH`, `EQUIVALENT`, `MATERIAL_MISMATCH`, `INCONCLUSIVE`, `DESTINATION_UNAVAILABLE`) e os motivos de divergência quando houver.
- **RF-05 (Desbloqueio Legítimo do Publication Gate):** Quando o preflight resultar em `EXACT_MATCH` ou `EQUIVALENT`, o Publication Gate deve avaliar a pendência `reconciliation_inconclusive` como superada, permitindo a transição para `READY` e `ACTIVE`.
- **RF-06 (Bloqueio em Divergência ou Falha):** Links com `MATERIAL_MISMATCH`, `INCONCLUSIVE` ou `DESTINATION_UNAVAILABLE` devem manter o produto estritamente bloqueado em `DRAFT`.
- **RF-07 (Navegação Resiliente em Categorias):** A rota `/categoria/[slug]` deve responder com metadados válidos de SEO mesmo na ausência transitória de conexão com o banco.
- **RF-08 (Canal Dedicado de Privacidade):** A documentação e o rodapé devem referenciar a estratégia de canal dedicado, mantendo a pendência `PRIVACY_CONTACT_ADDRESS = PENDING_HUMAN_DEFINITION` transparente.

---

## 4. Requisitos Não Funcionais (RNF)

- **RNF-01 (Segurança de Repositório):** Nenhuma informação confidencial, cookie ou perfil de navegador deve ser elegível para commit no Git (`.gitignore` reforçado).
- **RNF-02 (Desempenho do Preflight Admin):** A resolução do link no preflight não deve exceder o timeout de 10 segundos, retornando `DESTINATION_UNAVAILABLE` em caso de timeout.
- **RNF-03 (Imutabilidade em Produção):** Nenhuma alteração funcional será promovida a produção antes de validação completa em ambiente local.
- **RNF-04 (Cobertura e Regressão de Testes):** 100% dos testes existentes (133 testes) devem permanecer verdes, acompanhados de novas suítes cobrindo o fluxo integrado.

---

## 5. Classificação das Atividades de Execução

| Atividade | Classificação de Governança | Justificativa |
| :--- | :--- | :--- |
| **Auditoria Operacional e Segurança (W1, W2-A)** | `AUTHORIZED_READ_ONLY` | Concluído sem escrita ou efeitos colaterais. |
| **Elaboração da Documentação P02 (W2-F)** | `AUTHORIZED_DOCUMENTATION` | Criação de relatórios e especificações em `docs/p02/`. |
| **Pacote de Implementação Corretiva Local (W2-B, W2-C, W2-D)** | `READY_FOR_LOCAL_IMPLEMENTATION_APPROVAL` | Aguardando aprovação consolidada do HUMAN (Decisão D-01). |
| **Definição de Canal de Privacidade e Reativação PAUSED** | `REQUIRES_HUMAN_DECISION` | Decisões materiais pendentes (D-02 e D-03). |
| **Execução de Rotação de Credenciais / Migrações em Produção** | `REQUIRES_PRODUCTION_AUTHORIZATION` | Estritamente bloqueado no P02. |
