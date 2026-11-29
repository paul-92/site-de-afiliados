import Link from "next/link";
import { withAdminRepository } from "@/admin/repository";
import { getExecutiveKpis } from "@/business-cockpit/service";

const metrics = [
  { key: "products", label: "Produtos", detail: "Itens cadastrados no catálogo", tone: "orange" },
  { key: "activeProducts", label: "Publicados", detail: "Produtos ativos na vitrine", tone: "green" },
  { key: "activeCategories", label: "Categorias ativas", detail: "Estruturas disponíveis", tone: "mint" },
  { key: "activeMarketplaces", label: "Marketplaces ativos", detail: "Canais de oferta disponíveis", tone: "cream" },
] as const;

export default async function AdminPage() {
  const health = await withAdminRepository((repo) => repo.dashboard());
  const empty = health.products === 0;
  const executive = getExecutiveKpis({
    activeProductsCount: health.activeProducts,
  });

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-kicker">Garimora Business Cockpit</p>
          <h2>Visão Executiva & Operacional</h2>
          <p>Acompanhamento de metas comerciais, comissões, funil e saúde do catálogo.</p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link className="button" href="/admin/planning">
            Planejamento Comercial
          </Link>
          <Link className="button" href="/admin/products/new">
            Cadastrar Produto
          </Link>
        </div>
      </header>

      {/* 1. SEÇÃO EXECUTIVA: METAS E COMISSÕES */}
      <section aria-labelledby="metas-comissoes">
        <div className="admin-section-heading">
          <div>
            <p className="admin-kicker">Comissões & Metas</p>
            <h3 id="metas-comissoes">Metas Comerciais e Performance Financeira</h3>
          </div>
          <Link href="/admin/financial">
            Ver detalhes financeiros <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="admin-kpi-grid">
          <article className="admin-kpi admin-kpi-featured">
            <span className="admin-kpi-label">Meta Mensal de Referência</span>
            <strong>
              {(executive.monthlyTarget.referenceTargetInCents / 100).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </strong>
            <small>Meta inicial de referência (configurável)</small>
          </article>

          <article className="admin-kpi">
            <span className="admin-kpi-label">Comissão Estimada</span>
            <strong>
              {executive.estimatedCommissionInCents !== null
                ? (executive.estimatedCommissionInCents / 100).toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })
                : "Aguardando"}
            </strong>
            <small>Aguardando reconciliação da Shopee Engine</small>
          </article>

          <article className="admin-kpi">
            <span className="admin-kpi-label">Comissão Aprovada</span>
            <strong>
              {executive.approvedCommissionInCents !== null
                ? (executive.approvedCommissionInCents / 100).toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })
                : "Pendente"}
            </strong>
            <small>Validada pela Shopee Brasil</small>
          </article>

          <article className="admin-kpi">
            <span className="admin-kpi-label">Atingimento da Meta</span>
            <strong>
              {executive.targetAchievementPercentage !== null
                ? `${executive.targetAchievementPercentage.toFixed(1)}%`
                : "Sem dados"}
            </strong>
            <small>Dados financeiros ainda não vinculados</small>
          </article>
        </div>
      </section>

      {/* 2. SEÇÃO DE FUNIL E PRIORIDADES */}
      <section aria-labelledby="funil-prioridades">
        <div className="admin-section-heading">
          <div>
            <p className="admin-kicker">Jornada Comercial</p>
            <h3 id="funil-prioridades">Funil Comercial & Prioridades Recomendadas</h3>
          </div>
          <Link href="/admin/growth">
            Analisar funil completo <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1rem" }}>
          {/* Cartão do Funil */}
          <div className="admin-panel" style={{ padding: "1.25rem" }}>
            <h4 style={{ margin: "0 0 0.75rem", fontSize: "1.1rem" }}>Etapas do Funil</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "0.5rem 0", borderBottom: "1px solid var(--admin-border)" }}>
                <span>1. {executive.commercialFunnel.discoveryStage.label}</span>
                <strong>{executive.commercialFunnel.discoveryStage.count.toLocaleString("pt-BR")}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "0.5rem 0", borderBottom: "1px solid var(--admin-border)" }}>
                <span>2. {executive.commercialFunnel.clickStage.label}</span>
                <strong>{executive.commercialFunnel.clickStage.count.toLocaleString("pt-BR")}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "0.5rem 0" }}>
                <span>3. {executive.commercialFunnel.conversionStage.label}</span>
                <span style={{ color: "var(--muted)", fontStyle: "italic" }}>Aguardando sincronização Engine</span>
              </div>
            </div>
          </div>

          {/* Cartão de Prioridades */}
          <div className="admin-panel" style={{ padding: "1.25rem" }}>
            <h4 style={{ margin: "0 0 0.75rem", fontSize: "1.1rem" }}>Prioridades Recomendadas</h4>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {executive.recommendedPriorities.map((prio) => (
                <li key={prio.id} style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Link href={prio.actionHref} style={{ fontWeight: "bold", color: "var(--green)" }}>
                      {prio.title}
                    </Link>
                    <span className={`badge badge-${prio.impact === "HIGH" ? "paused" : "ready"}`}>
                      {prio.impact === "HIGH" ? "Alta" : "Média"}
                    </span>
                  </div>
                  <small style={{ color: "var(--muted)" }}>{prio.description}</small>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. SEÇÃO CATÁLOGO EM NÚMEROS (PRESERVADA) */}
      <section aria-labelledby="catalogo-agora">
        <div className="admin-section-heading">
          <div>
            <p className="admin-kicker">Catálogo</p>
            <h3 id="catalogo-agora">Estrutura em Números</h3>
          </div>
          <Link href="/admin/products">
            Ver todos os produtos <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="admin-kpi-grid">
          {metrics.map((item) => (
            <article className={`admin-kpi admin-kpi-${item.tone}`} key={item.key}>
              <span className="admin-kpi-label">{item.label}</span>
              <strong>{health[item.key].toLocaleString("pt-BR")}</strong>
              <small>{item.detail}</small>
            </article>
          ))}
        </div>
      </section>

      {/* 4. ZERO STATE (PRESERVADO) */}
      {empty ? (
        <section className="admin-zero-state" aria-labelledby="catalogo-vazio">
          <span className="admin-zero-mark" aria-hidden="true">
            +
          </span>
          <div>
            <p className="admin-kicker">Primeiro passo</p>
            <h3 id="catalogo-vazio">O catálogo ainda está vazio</h3>
            <p>Cadastre o primeiro produto como rascunho. A publicação continuará condicionada ao Publication Gate.</p>
          </div>
          <Link className="button" href="/admin/products/new">
            Criar primeiro produto
          </Link>
        </section>
      ) : null}

      {/* 5. ACESSOS RÁPIDOS EXPANDIDOS */}
      <section className="admin-operations" aria-labelledby="operacoes-rapidas">
        <div>
          <p className="admin-kicker">Módulos do Business Cockpit</p>
          <h3 id="operacoes-rapidas">Navegação e Acessos Rápidos</h3>
          <p>Acesse as rotinas de gestão, inteligência de produto e governança operacional.</p>
        </div>
        <div className="admin-operation-links">
          <Link href="/admin/product-intelligence">
            <span>Inteligência de Catálogo</span>
            <strong>Product Intelligence</strong>
            <i aria-hidden="true">→</i>
          </Link>
          <Link href="/admin/campaigns">
            <span>Sazonalidade</span>
            <strong>Campanhas Comerciais</strong>
            <i aria-hidden="true">→</i>
          </Link>
          <Link href="/admin/skills">
            <span>GBIG Engine</span>
            <strong>Especialistas & Skills</strong>
            <i aria-hidden="true">→</i>
          </Link>
        </div>
      </section>
    </div>
  );
}
