import Link from "next/link";
import { getMarketingIntelligence } from "@/business-cockpit/service";

export default function MarketingIntelligencePage() {
  const mkt = getMarketingIntelligence();

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-kicker">Business Cockpit — Módulo 5</p>
          <h2>Marketing Intelligence</h2>
          <p>Estratégias de aquisição orgânica, briefings de conteúdo, segmentação de público e recomendações de SEO.</p>
        </div>
        <Link className="button" href="/admin/growth">
          Ver Funil de Growth
        </Link>
      </header>

      {/* SEGMENTAÇÃO DE PÚBLICO E CANAIS */}
      <section aria-labelledby="canais-audiencia">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1rem" }}>
          {/* Estratégias Orgânicas */}
          <div className="admin-panel" style={{ padding: "1.25rem" }}>
            <h4 style={{ margin: "0 0 0.75rem" }}>Canais & Estratégias Orgânicas</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {mkt.organicStrategies.map((strat, i) => (
                <div key={i} style={{ paddingBottom: "0.75rem", borderBottom: "1px solid var(--admin-border)" }}>
                  <strong>{strat.channel}</strong>
                  <p style={{ margin: "0.25rem 0", fontSize: "0.85rem", color: "var(--muted)" }}>{strat.objective}</p>
                  <ul style={{ paddingLeft: "1.25rem", margin: "0.5rem 0 0", fontSize: "0.85rem" }}>
                    {strat.recommendations.map((r, ri) => (
                      <li key={ri}>{r}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Segmentos de Público */}
          <div className="admin-panel" style={{ padding: "1.25rem" }}>
            <h4 style={{ margin: "0 0 0.75rem" }}>Segmentos de Compradores Alvo</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {mkt.targetAudiences.map((aud, i) => (
                <div key={i} style={{ padding: "0.75rem", background: "#fbfcfb", border: "1px solid var(--admin-border)", borderRadius: "8px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong>{aud.segment}</strong>
                    <span className="badge badge-ready">{aud.propensity === "HIGH" ? "Alta Propensão" : "Média"}</span>
                  </div>
                  <small style={{ color: "var(--muted)", display: "block", marginTop: "0.25rem" }}>
                    Categorias de interesse: {aud.interestCategories.join(", ")}
                  </small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BRIEFINGS E RECOMENDAÇÕES SEO */}
      <section aria-labelledby="briefings-seo">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1rem" }}>
          <div className="admin-panel" style={{ padding: "1.25rem" }}>
            <h4 style={{ margin: "0 0 0.75rem" }}>Recomendações de SEO Editorial</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {mkt.seoRecommendations.map((seo, i) => (
                <div key={i} style={{ padding: "0.5rem 0", borderBottom: "1px solid var(--admin-border)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <strong>{seo.topic}</strong>
                    <span className="badge badge-active">{seo.currentImpact}</span>
                  </div>
                  <p style={{ margin: "0.25rem 0 0", fontSize: "0.85rem", color: "var(--muted)" }}>{seo.suggestedAction}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-panel" style={{ padding: "1.25rem" }}>
            <h4 style={{ margin: "0 0 0.75rem" }}>Briefings de Conteúdo Comercial</h4>
            {mkt.briefs.map((brief) => (
              <div key={brief.id} style={{ padding: "0.75rem 0", borderBottom: "1px solid var(--admin-border)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong>{brief.title}</strong>
                  <span className="badge badge-ready">{brief.status}</span>
                </div>
                <small style={{ color: "var(--muted)", display: "block", marginTop: "0.25rem" }}>
                  Canal: {brief.channel} | Prazo: {brief.deadline}
                </small>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
