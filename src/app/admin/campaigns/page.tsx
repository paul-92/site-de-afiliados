import Link from "next/link";
import { getCampaignsModule } from "@/business-cockpit/service";

export default function CampaignsPage() {
  const mod = getCampaignsModule();

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-kicker">Business Cockpit — Módulo 7</p>
          <h2>Campanhas Comerciais & Sazonalidade</h2>
          <p>Gestão do ciclo de campanhas (DRAFT → PLANNED → APPROVED → ACTIVE → COMPLETED) e calendário promocional.</p>
        </div>
        <Link className="button" href="/admin/marketing">
          Marketing Intelligence
        </Link>
      </header>

      {/* PRÓXIMAS DATAS SAZONAIS */}
      <section aria-labelledby="calendario-sazonal">
        <div className="admin-section-heading">
          <div>
            <p className="admin-kicker">Calendário Comercial</p>
            <h3 id="calendario-sazonal">Datas Sazonais Relevantes</h3>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
          {mod.upcomingSeasonalEvents.map((evt) => (
            <div className="admin-panel" key={evt.name} style={{ padding: "1.25rem", borderLeft: "4px solid var(--green)" }}>
              <span style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: "bold" }}>{evt.date}</span>
              <h4 style={{ margin: "0.4rem 0" }}>{evt.name}</h4>
              <small style={{ color: "var(--muted)" }}>{evt.preparationStatus}</small>
            </div>
          ))}
        </div>
      </section>

      {/* CAMPANHAS PLANEJADAS & ATIVAS */}
      <section aria-labelledby="campanhas-ativas">
        <div className="admin-section-heading">
          <div>
            <p className="admin-kicker">Campanhas</p>
            <h3 id="campanhas-ativas">Campanhas Registradas</h3>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {mod.campaigns.map((camp) => (
            <div className="admin-panel" key={camp.id} style={{ padding: "1.25rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.5rem" }}>
                <div>
                  <h4 style={{ margin: "0 0 0.25rem", fontSize: "1.15rem" }}>{camp.title}</h4>
                  <small style={{ color: "var(--muted)" }}>
                    Sazonalidade: <strong>{camp.seasonalDate}</strong> | Meta: {(camp.targetCommissionInCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                  </small>
                </div>
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <span className={`badge badge-${camp.status === "ACTIVE" ? "active" : camp.status === "PLANNED" ? "ready" : "paused"}`}>
                    {camp.status}
                  </span>
                  {camp.pendingHumanApproval && (
                    <span className="badge badge-paused">Aprovação Humana Pendente</span>
                  )}
                </div>
              </div>
              <p style={{ margin: "0.75rem 0", fontSize: "0.9rem" }}>{camp.briefingSummary}</p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "0.5rem", borderTop: "1px solid var(--admin-border)", fontSize: "0.85rem", color: "var(--muted)" }}>
                <span>Resultados: {camp.results.status === "SYNC_PENDING" ? "Aguardando reconciliação da Engine" : "Disponíveis"}</span>
                <span>Produtos vinculados: {camp.recommendedProductIds.length}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
