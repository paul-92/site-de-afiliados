import Link from "next/link";
import { getFinancialModule } from "@/business-cockpit/service";

export default function FinancialPage() {
  const fin = getFinancialModule();

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-kicker">Business Cockpit — Módulo 8</p>
          <h2>Financeiro & Comissões</h2>
          <p>Acompanhamento de conversões, comissões validadas, cancelamentos e EPC.</p>
        </div>
        <Link className="button" href="/admin/analytics">
          Ver Analytics de Cliques
        </Link>
      </header>

      {/* AVISO DE RECONCILIAÇÃO FINANCEIRA */}
      <div className="admin-notice" style={{ padding: "1rem", background: "#f0f4f1", borderLeft: "4px solid var(--green)", borderRadius: "8px", margin: "0.5rem 0 1.5rem" }}>
        <strong>Reconciliação Financeira:</strong> A apuração definitiva de comissões, validação de pedidos entregues e estornos por cancelamento são responsabilidades da Shopee Brasil, consolidadas pela Garimora Shopee Engine. Nenhum valor financeiro é inferido a partir de cliques simples.
      </div>

      {/* KPI GRID FINANCEIRO */}
      <section aria-labelledby="kpis-financeiros">
        <div className="admin-kpi-grid">
          <article className="admin-kpi admin-kpi-featured">
            <span className="admin-kpi-label">Comissão Estimada</span>
            <strong style={{ fontSize: "1.6rem" }}>
              {fin.estimatedCommissionInCents !== null
                ? (fin.estimatedCommissionInCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
                : "Aguardando"}
            </strong>
            <small>Aguardando relatório Shopee</small>
          </article>
          <article className="admin-kpi">
            <span className="admin-kpi-label">Comissão Aprovada</span>
            <strong style={{ fontSize: "1.6rem" }}>
              {fin.approvedCommissionInCents !== null
                ? (fin.approvedCommissionInCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
                : "Pendente"}
            </strong>
            <small>Validada após prazo de devolução</small>
          </article>
          <article className="admin-kpi">
            <span className="admin-kpi-label">Comissão Paga</span>
            <strong style={{ fontSize: "1.6rem" }}>
              {fin.paidCommissionInCents !== null
                ? (fin.paidCommissionInCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
                : "R$ 0,00"}
            </strong>
            <small>Repasses creditados</small>
          </article>
          <article className="admin-kpi">
            <span className="admin-kpi-label">EPC (Ganho por Clique)</span>
            <strong style={{ fontSize: "1.6rem" }}>
              {fin.epcInCents !== null
                ? (fin.epcInCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
                : "Sem dados"}
            </strong>
            <small>Earnings Per Click médio</small>
          </article>
        </div>
      </section>

      {/* DISTRIBUIÇÃO POR CATEGORIA */}
      <section aria-labelledby="distribuicao-categoria">
        <div className="admin-section-heading">
          <div>
            <p className="admin-kicker">Categorias</p>
            <h3 id="distribuicao-categoria">Distribuição Potencial de Receita por Categoria</h3>
          </div>
        </div>
        <div className="admin-panel" style={{ padding: "1.25rem" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--admin-border)", textAlign: "left" }}>
                <th style={{ padding: "0.6rem 0" }}>Categoria</th>
                <th style={{ padding: "0.6rem 0" }}>Participação Estimada no Mix</th>
                <th style={{ padding: "0.6rem 0" }}>Status da Reconciliação</th>
              </tr>
            </thead>
            <tbody>
              {fin.categoryBreakdown.map((cat) => (
                <tr key={cat.categoryName} style={{ borderBottom: "1px solid var(--admin-border)" }}>
                  <td style={{ padding: "0.6rem 0", fontWeight: "bold" }}>{cat.categoryName}</td>
                  <td style={{ padding: "0.6rem 0" }}>{cat.sharePercentage}%</td>
                  <td style={{ padding: "0.6rem 0", color: "var(--muted)" }}>Aguardando fechamento Engine</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
