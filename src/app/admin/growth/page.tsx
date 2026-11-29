import Link from "next/link";
import { getGrowthMetrics } from "@/business-cockpit/service";

export default function GrowthPage() {
  const growth = getGrowthMetrics();

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-kicker">Business Cockpit — Módulo 6</p>
          <h2>Growth & Funil Comercial</h2>
          <p>Mapeamento de etapas do funil, identificação de gargalos e oportunidades de tração.</p>
        </div>
        <Link className="button" href="/admin/analytics">
          Ver Analytics
        </Link>
      </header>

      {/* FUNIL COMERCIAL */}
      <section aria-labelledby="funil-growth">
        <div className="admin-section-heading">
          <div>
            <p className="admin-kicker">Estrutura do Funil</p>
            <h3 id="funil-growth">Etapas e Indicadores de Conversão</h3>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
          {growth.funnelSteps.map((step, idx) => (
            <div className="admin-panel" key={step.stepName} style={{ padding: "1.25rem", borderTop: "4px solid var(--green)" }}>
              <span style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: "bold" }}>ETAPA {idx + 1}</span>
              <h4 style={{ margin: "0.5rem 0", fontSize: "1rem" }}>{step.stepName}</h4>
              <p style={{ fontSize: "1.4rem", fontWeight: "bold", margin: "0.5rem 0" }}>
                {step.count !== null ? step.count.toLocaleString("pt-BR") : "Aguardando"}
              </p>
              <small style={{ color: "var(--muted)" }}>
                {step.status === "SYNC_PENDING" ? "Reconciliação Shopee pendente" : "Registrado localmente"}
              </small>
            </div>
          ))}
        </div>
      </section>

      {/* GARGALOS E DESEMPENHO POR CANAL */}
      <section aria-labelledby="gargalos-canais">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1rem" }}>
          <div className="admin-panel" style={{ padding: "1.25rem" }}>
            <h4 style={{ margin: "0 0 0.75rem" }}>Gargalos Identificados & Hipóteses</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {growth.identifiedBottlenecks.map((b, i) => (
                <div key={i} style={{ paddingBottom: "0.75rem", borderBottom: "1px solid var(--admin-border)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong style={{ color: "var(--admin-orange)" }}>{b.stage}</strong>
                    <span className="badge badge-paused">Gargalo</span>
                  </div>
                  <p style={{ margin: "0.25rem 0", fontSize: "0.85rem" }}><strong>Sintoma:</strong> {b.symptom}</p>
                  <p style={{ margin: "0.25rem 0", fontSize: "0.85rem", color: "var(--muted)" }}><strong>Hipótese:</strong> {b.hypothesis}</p>
                  <p style={{ margin: "0.25rem 0", fontSize: "0.85rem", color: "var(--green)" }}><strong>Ação:</strong> {b.suggestedRemedy}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-panel" style={{ padding: "1.25rem" }}>
            <h4 style={{ margin: "0 0 0.75rem" }}>Desempenho por Canal de Aquisição</h4>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--admin-border)", textAlign: "left" }}>
                  <th style={{ padding: "0.5rem 0" }}>Canal</th>
                  <th style={{ padding: "0.5rem 0" }}>% Tráfego</th>
                  <th style={{ padding: "0.5rem 0" }}>Taxa de Clique</th>
                </tr>
              </thead>
              <tbody>
                {growth.channelPerformance.map((c) => (
                  <tr key={c.channel} style={{ borderBottom: "1px solid var(--admin-border)" }}>
                    <td style={{ padding: "0.5rem 0" }}>{c.channel}</td>
                    <td style={{ padding: "0.5rem 0" }}>{c.trafficSharePercentage}%</td>
                    <td style={{ padding: "0.5rem 0", fontWeight: "bold", color: "var(--green)" }}>{c.clickConversionRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
