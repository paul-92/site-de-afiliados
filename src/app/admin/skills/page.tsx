import Link from "next/link";
import { getSpecialistsModule } from "@/business-cockpit/service";

export default function SpecialistsSkillsPage() {
  const spec = getSpecialistsModule();

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-kicker">Business Cockpit — Módulo 9</p>
          <h2>Especialistas & Skills GBIG</h2>
          <p>Módulos analíticos Python, rotinas especializadas da Engine e histórico de relatórios técnicos.</p>
        </div>
        <Link className="button" href="/admin/settings">
          Configurações Operacionais
        </Link>
      </header>

      {/* AVISO DE RUNTIME */}
      <div className="admin-notice" style={{ padding: "1rem", background: "#f0f4f1", borderLeft: "4px solid var(--green)", borderRadius: "8px", margin: "0.5rem 0 1.5rem" }}>
        <strong>Transparência Operacional:</strong> Os especialistas e skills abaixo correspondem a módulos analíticos Python executados de forma desacoplada no ambiente da Garimora Shopee Engine. Esta área apresenta os relatórios técnicos e recomendações gerados; não há chatbot fictício operando sem runtime autorizado.
      </div>

      {/* LISTA DE ESPECIALISTAS E SKILLS */}
      <section aria-labelledby="lista-skills">
        <div className="admin-section-heading">
          <div>
            <p className="admin-kicker">Catálogo de Capacidades</p>
            <h3 id="lista-skills">Especialistas e Módulos Analíticos</h3>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {spec.items.map((item) => (
            <div className="admin-panel" key={item.id} style={{ padding: "1.25rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.5rem" }}>
                <div>
                  <h4 style={{ margin: "0 0 0.25rem", fontSize: "1.15rem" }}>{item.name}</h4>
                  <small style={{ color: "var(--muted)" }}>
                    Tipo: <strong>{item.type}</strong> | Runtime: <span className="badge badge-ready">{item.runtimeStatus}</span>
                  </small>
                </div>
                <div>
                  {item.pendingApprovalsCount > 0 ? (
                    <span className="badge badge-paused">{item.pendingApprovalsCount} aprovações pendentes</span>
                  ) : (
                    <span className="badge badge-active">Operacional</span>
                  )}
                </div>
              </div>

              <p style={{ margin: "0.75rem 0", fontSize: "0.9rem" }}>{item.purpose}</p>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1rem", margin: "0.75rem 0", fontSize: "0.85rem" }}>
                <div>
                  <strong style={{ color: "var(--muted)" }}>Dados de Entrada Necessários:</strong>
                  <ul style={{ paddingLeft: "1.25rem", margin: "0.25rem 0" }}>
                    {item.requiredInputs.map((input, idx) => (
                      <li key={idx}>{input}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <strong style={{ color: "var(--muted)" }}>Artefatos e Relatórios Produzidos:</strong>
                  <ul style={{ paddingLeft: "1.25rem", margin: "0.25rem 0" }}>
                    {item.producedArtifacts.map((art, idx) => (
                      <li key={idx}>{art}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div style={{ paddingTop: "0.5rem", borderTop: "1px solid var(--admin-border)", fontSize: "0.85rem", color: "var(--muted)" }}>
                <strong>Últimas Recomendações:</strong> {item.latestRecommendations.join("; ")}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
