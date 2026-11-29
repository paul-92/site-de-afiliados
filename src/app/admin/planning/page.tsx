import Link from "next/link";
import { getCommercialPlanning } from "@/business-cockpit/service";

export default function CommercialPlanningPage() {
  const planning = getCommercialPlanning();

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-kicker">Business Cockpit — Módulo 4</p>
          <h2>Planejamento Comercial</h2>
          <p>Definição de metas, mix de produtos, cenários de receita e planos de ação.</p>
        </div>
        <Link className="button" href="/admin/campaigns">
          Ver Campanhas
        </Link>
      </header>

      {/* KPI GRID */}
      <section aria-labelledby="metas-planejamento">
        <div className="admin-kpi-grid">
          <article className="admin-kpi admin-kpi-featured">
            <span className="admin-kpi-label">Meta Mensal Alvo</span>
            <strong>
              {(planning.currentMonthTargetInCents / 100).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </strong>
            <small>Meta inicial de referência configurável</small>
          </article>
          <article className="admin-kpi">
            <span className="admin-kpi-label">Meta Semanal Estimada</span>
            <strong>
              {(planning.weeklyTargetInCents / 100).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </strong>
            <small>Distribuição operacional semanal</small>
          </article>
          <article className="admin-kpi">
            <span className="admin-kpi-label">Planos Ativos</span>
            <strong>{planning.activePlans.length}</strong>
            <small>Planos comerciais em andamento</small>
          </article>
          <article className="admin-kpi">
            <span className="admin-kpi-label">Status da Engine GBIG</span>
            <strong style={{ fontSize: "1.4rem" }}>Aguardando</strong>
            <small>Cálculos analíticos providos pela Engine</small>
          </article>
        </div>
      </section>

      {/* CENÁRIOS DE RECEITA */}
      <section aria-labelledby="cenarios-receita">
        <div className="admin-section-heading">
          <div>
            <p className="admin-kicker">Simulações</p>
            <h3 id="cenarios-receita">Cenários de Receita e Conversão</h3>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1rem" }}>
          {planning.scenarios.map((scenario) => (
            <div className="admin-panel" key={scenario.name} style={{ padding: "1.25rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <h4 style={{ margin: 0 }}>{scenario.label}</h4>
                <span className="badge badge-ready">{scenario.confidence}% confiança</span>
              </div>
              <p style={{ fontSize: "1.8rem", fontWeight: "bold", margin: "0.5rem 0", color: "var(--green)" }}>
                {(scenario.estimatedRevenueInCents / 100).toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </p>
              <ul style={{ listStyle: "none", padding: 0, margin: "0.75rem 0 0", color: "var(--muted)", fontSize: "0.85rem" }}>
                <li>Cliques projetados: <strong>{scenario.projectedClicks.toLocaleString("pt-BR")}</strong></li>
                <li>Conversões estimadas: <strong>{scenario.projectedConversions.toLocaleString("pt-BR")}</strong></li>
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* PLANOS ATIVOS E RECOMENDAÇÕES */}
      <section aria-labelledby="planos-acoes">
        <div className="admin-section-heading">
          <div>
            <p className="admin-kicker">Execução</p>
            <h3 id="planos-acoes">Planos em Curso & Recomendações GBIG</h3>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1rem" }}>
          <div className="admin-panel" style={{ padding: "1.25rem" }}>
            <h4 style={{ margin: "0 0 0.75rem" }}>Planos Comerciais</h4>
            {planning.activePlans.map((plan) => (
              <div key={plan.id} style={{ padding: "0.75rem 0", borderBottom: "1px solid var(--admin-border)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong>{plan.name}</strong>
                  <span className="badge badge-active">{plan.status}</span>
                </div>
                <small style={{ color: "var(--muted)", display: "block", marginTop: "0.25rem" }}>
                  Período: {plan.period} | Foco: {plan.categoryFocus}
                </small>
                <p style={{ margin: "0.5rem 0 0", fontSize: "0.85rem" }}>{plan.targetMixDescription}</p>
              </div>
            ))}
          </div>

          <div className="admin-panel" style={{ padding: "1.25rem" }}>
            <h4 style={{ margin: "0 0 0.75rem" }}>Recomendações de Ação</h4>
            <ul style={{ paddingLeft: "1.25rem", margin: 0, display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {planning.recommendations.map((rec, i) => (
                <li key={i} style={{ fontSize: "0.9rem" }}>{rec}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
