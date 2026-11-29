# Garimora Web — Registro de Decisões HUMAN Pendentes

**Documento:** PENDING_HUMAN_DECISIONS.md  
**Fase:** P02 — Recuperação Operacional, Correção Governada e Integração Estratégica  
**Data:** 29/11/2026  
**Status:** ESTRUTURADO PARA SUBMISSÃO  

Em conformidade com a Seção 27 do documento de diretrizes P02, nenhuma decisão previamente aprovada foi reaberta. As 4 pendências materiais a seguir estão apresentadas no formato formal de governança, agrupadas com análise de impacto, riscos e recomendação técnica:

---

### Decisão D-01: Aprovação do Pacote Corretivo Local (Local Implementation Approval)
- **Contexto:** A auditoria P02 identificou o bloqueio sistemático do Publication Gate causado pelo desacoplamento de preflight e reconciliação no Admin Cockpit, além de lacunas de segurança no `.gitignore` (`scratch/`). O pacote corretivo foi formalizado em `CORRECTIVE_SPECIFICATION.md` e `CORRECTIVE_IMPLEMENTATION_PLAN.md`.
- **Alternativas:**
  - *Opção A (Recomendada):* Aprovar o Pacote Unificado de Implementação Local. Autoriza a edição cirúrgica e controlada dos arquivos locais especificados, mantendo zero mutações em produção e sem commits/pushes.
  - *Opção B:* Postergar a implementação e manter o repositório em modo somente leitura até a estabilização completa da Garimora Shopee Engine.
- **Impacto Positivo da Opção A:** Recupera a operacionalidade funcional da administração de produtos, blinda o Git contra vazamentos de sessões em `scratch/` e valida o fluxo ponta a ponta em testes.
- **Impacto Negativo da Opção A:** Nenhum detectado; o escopo é estritamente local e testado.
- **Riscos:** Risco nulo para produção (não haverá deploy ou migrations nesta etapa).
- **Recomendação Fundamentada:** **Aprovar Opção A**. Permite avançar no ambiente de desenvolvimento com governança rigorosa.
- **Momento Necessário:** Imediatamente após a conclusão do Gate P02.

---

### Decisão D-02: Definição do Endereço do Canal Dedicado de Privacidade
- **Contexto:** A decisão H-02 aprovou a estratégia de canal dedicado (`PRIVACY_CONTACT_STRATEGY = DEDICATED_CHANNEL`). O endereço físico ou eletrônico permanece formalmente como `PRIVACY_CONTACT_ADDRESS = PENDING_HUMAN_DEFINITION`.
- **Alternativas:**
  - *Opção A:* Definir um endereço corporativo de e-mail (ex: `privacidade@garimora.com.br` ou alias comercial de atendimento).
  - *Opção B (Recomendada nesta etapa):* Manter a pendência explícita na documentação institucional e nos relatórios de governança até o congelamento da identidade comercial formal da empresa.
- **Impacto da Opção B:** Mantém conformidade com a política anti-alucinação; não expõe e-mails que ainda não tenham sido configurados em servidores MX.
- **Recomendação Fundamentada:** **Manter Opção B temporariamente** e definir o endereço antes do primeiro release público com tráfego real.
- **Momento Necessário:** Antes da abertura pública da vitrine para consumidores externos.

---

### Decisão D-03: Regra de Domínio para Reativação de Produtos PAUSED
- **Contexto:** Em `src/catalog/domain.ts`, as transições permitidas são unidirecionais: `ACTIVE -> PAUSED` e `PAUSED -> ARCHIVED`. Não há caminho de retorno de `PAUSED` para `ACTIVE` ou `READY`.
- **Alternativas:**
  - *Opção A (Recomendada):* Permitir a reativação controlada `PAUSED -> READY`, exigindo reavaliação completa pelo Publication Gate (revalidação de link, estoque e preflight de preço) antes de retornar a `ACTIVE`.
  - *Opção B:* Manter o comportamento atual rígido: um produto pausado nunca pode ser reativado e deve ser arquivado definitivamente.
- **Impacto Positivo da Opção A:** Flexibilidade comercial para produtos que sofreram indisponibilidade temporária de estoque no marketplace parceiro e voltaram a ficar disponíveis.
- **Recomendação Fundamentada:** **Aprovar Opção A** com passagem obrigatória pelo Publication Gate.
- **Momento Necessário:** Junto com a aprovação do Pacote Corretivo Local.

---

### Decisão D-04: Autorização para Execução da Rotação Controlada de Credenciais
- **Contexto:** O plano passo a passo foi elaborado em `CREDENTIAL_ROTATION_PLAN.md` (H-05=A). A execução real afeta variáveis de produção na Vercel e senhas no Supabase.
- **Alternativas:**
  - *Opção A:* Manter a execução suspensa nesta etapa e agendar a rotação coordenada durante a janela de implantação da próxima release de produção.
  - *Opção B:* Executar a rotação imediatamente em sessão dedicada e acompanhada pelo operador humano.
- **Recomendação Fundamentada:** **Opção A**. Como as credenciais em `scratch/` são locais e o `.gitignore` será blindado, a rotação remota pode ser realizada de forma planejada sem gerar risco de instabilidade imediata.
- **Momento Necessário:** Antes do próximo deployment em produção com catálogo ativo.
