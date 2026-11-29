import Link from "next/link";
import { getProductIntelligence } from "@/business-cockpit/service";

export default function ProductIntelligencePage() {
  const intel = getProductIntelligence();
  const isSyncPending = intel.engineSyncStatus === "SYNC_PENDING";

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-kicker">Business Cockpit — Módulo 3</p>
          <h2>Product Intelligence</h2>
          <p>Curadoria orientada a dados, scoring comercial (GPS), elegibilidade e proveniência.</p>
        </div>
        <Link className="button" href="/admin/products">
          Ver Catálogo de Produtos
        </Link>
      </header>

      {/* AVISO DE GOVERNANÇA EDITORIAL */}
      <div className="admin-notice" style={{ padding: "1rem", background: "#f0f4f1", borderLeft: "4px solid var(--green)", borderRadius: "8px", margin: "0.5rem 0 1.5rem" }}>
        <strong>Regra de Governança:</strong> <code>ENGINE_SCORE != PUBLICATION_APPROVAL</code>.
        Scores analíticos gerados pela Engine indicam potencial comercial, mas a publicação ativa na vitrine continua exigindo aprovação editorial humana e aprovação do Publication Gate.
      </div>

      {/* KPI GRID */}
      <section aria-labelledby="kpis-intelligence">
        <div className="admin-kpi-grid">
          <article className="admin-kpi admin-kpi-featured">
            <span className="admin-kpi-label">Oportunidades Mineradas</span>
            <strong>{intel.totalOpportunitiesFound}</strong>
            <small>Itens identificados pela Shopee Engine</small>
          </article>
          <article className="admin-kpi">
            <span className="admin-kpi-label">Status da Sincronização</span>
            <strong style={{ fontSize: "1.4rem" }}>{isSyncPending ? "Aguardando" : "Conectado"}</strong>
            <small>Comunicação API-First com Shopee Engine</small>
          </article>
          <article className="admin-kpi">
            <span className="admin-kpi-label">Última Sincronização</span>
            <strong style={{ fontSize: "1.2rem" }}>{intel.lastSyncAt ? intel.lastSyncAt : "Pendente"}</strong>
            <small>Atualização periódica de candidatos</small>
          </article>
          <article className="admin-kpi">
            <span className="admin-kpi-label">Critérios de Avaliação</span>
            <strong style={{ fontSize: "1.4rem" }}>GPS & Preflight</strong>
            <small>Qualidade, confiança e link verificado</small>
          </article>
        </div>
      </section>

      {/* LISTAGEM OU ESTADO DE AGUARDANDO ENGINE */}
      <section aria-labelledby="oportunidades-lista">
        <div className="admin-section-heading">
          <div>
            <p className="admin-kicker">Oportunidades</p>
            <h3 id="oportunidades-lista">Candidatos a Produto em Análise</h3>
          </div>
        </div>

        {intel.opportunities.length === 0 ? (
          <div className="admin-panel" style={{ padding: "2rem", textAlign: "center" }}>
            <p className="admin-kicker">Integração Bilateral</p>
            <h3>Aguardando sincronização com a Garimora Shopee Engine</h3>
            <p style={{ maxWidth: "600px", margin: "0.5rem auto 1.5rem", color: "var(--muted)" }}>
              A Garimora Web opera de forma independente. Quando a Engine estiver ativa e enviar lotes de candidatos via <code>POST /api/engine/candidates</code>, eles aparecerão aqui com pontuação GPS, classificação comercial e histórico de preflight.
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: "1rem" }}>
              <Link className="button" href="/admin/products/new">
                Cadastrar Produto Manualmente
              </Link>
              <Link className="button" href="/admin/settings" style={{ background: "#f5f5f5", color: "#333" }}>
                Ver Status dos Contratos
              </Link>
            </div>
          </div>
        ) : (
          <div className="admin-panel" style={{ padding: "1rem" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--admin-border)", textAlign: "left" }}>
                  <th>Produto</th>
                  <th>Categoria</th>
                  <th>Preço Sugerido</th>
                  <th>GPS Score</th>
                  <th>Classificação</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {intel.opportunities.map((item) => (
                  <tr key={item.externalItemId} style={{ borderBottom: "1px solid var(--admin-border)" }}>
                    <td>{item.title}</td>
                    <td>{item.categorySlug}</td>
                    <td>{(item.suggestedPriceInCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
                    <td><strong>{item.gpsScore}/100</strong></td>
                    <td><span className="badge badge-ready">{item.commercialClassification}</span></td>
                    <td><Link href={`/admin/products/new?shopee_id=${item.externalItemId}`}>Avaliar</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
