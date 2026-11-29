import Link from "next/link";
import { getOperationalSettings } from "@/business-cockpit/service";

export default function OperationalSettingsPage() {
  const settings = getOperationalSettings();

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-kicker">Business Cockpit — Módulo 10</p>
          <h2>Configurações Operacionais & Governança</h2>
          <p>Parâmetros do cockpit, arquitetura de integração da Engine, governança de privacidade e ambiente.</p>
        </div>
        <Link className="button" href="/admin">
          Voltar ao Cockpit
        </Link>
      </header>

      {/* METAS COMERCIAIS */}
      <section aria-labelledby="config-metas">
        <div className="admin-section-heading">
          <div>
            <p className="admin-kicker">Parâmetros Comerciais</p>
            <h3 id="config-metas">Metas de Referência</h3>
          </div>
        </div>
        <div className="admin-panel" style={{ padding: "1.25rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <strong>Meta Mensal de Comissões</strong>
              <p style={{ margin: "0.25rem 0", color: "var(--muted)", fontSize: "0.85rem" }}>
                Valor de referência utilizado nas projeções e cálculos de atingimento no cockpit executivo.
              </p>
            </div>
            <div style={{ textAlign: "right" }}>
              <strong style={{ fontSize: "1.4rem", color: "var(--green)" }}>
                {(settings.monthlyTarget.referenceTargetInCents / 100).toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </strong>
              <small style={{ display: "block", color: "var(--muted)" }}>Configurável via GBIG</small>
            </div>
          </div>
        </div>
      </section>

      {/* INTEGRAÇÃO COM SHOPEE ENGINE */}
      <section aria-labelledby="config-engine">
        <div className="admin-section-heading">
          <div>
            <p className="admin-kicker">Arquitetura de Integração</p>
            <h3 id="config-engine">Garimora Shopee Engine (API-First)</h3>
          </div>
        </div>
        <div className="admin-panel" style={{ padding: "1.25rem" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
            <tbody>
              <tr style={{ borderBottom: "1px solid var(--admin-border)" }}>
                <td style={{ padding: "0.6rem 0", fontWeight: "bold" }}>Estratégia de Integração</td>
                <td style={{ padding: "0.6rem 0" }}>
                  <span className="badge badge-active">{settings.engineIntegration.strategy}</span>
                </td>
                <td style={{ padding: "0.6rem 0", color: "var(--muted)" }}>Comunicação via backend autenticado</td>
              </tr>
              <tr style={{ borderBottom: "1px solid var(--admin-border)" }}>
                <td style={{ padding: "0.6rem 0", fontWeight: "bold" }}>Independência Operacional</td>
                <td style={{ padding: "0.6rem 0" }}>
                  <span className="badge badge-active">OBRIGATÓRIA</span>
                </td>
                <td style={{ padding: "0.6rem 0", color: "var(--muted)" }}>A Web opera de forma autônoma e completa</td>
              </tr>
              <tr style={{ borderBottom: "1px solid var(--admin-border)" }}>
                <td style={{ padding: "0.6rem 0", fontWeight: "bold" }}>Escrita Direta no Banco da Web</td>
                <td style={{ padding: "0.6rem 0" }}>
                  <span className="badge badge-paused">PROIBIDA</span>
                </td>
                <td style={{ padding: "0.6rem 0", color: "var(--muted)" }}>SHARED_DATABASE_WRITES = FORBIDDEN</td>
              </tr>
              <tr style={{ borderBottom: "1px solid var(--admin-border)" }}>
                <td style={{ padding: "0.6rem 0", fontWeight: "bold" }}>Publicação Direta de Produtos</td>
                <td style={{ padding: "0.6rem 0" }}>
                  <span className="badge badge-paused">PROIBIDA</span>
                </td>
                <td style={{ padding: "0.6rem 0", color: "var(--muted)" }}>Exige aprovação do Publication Gate</td>
              </tr>
              <tr>
                <td style={{ padding: "0.6rem 0", fontWeight: "bold" }}>Status da Conexão</td>
                <td style={{ padding: "0.6rem 0" }}>
                  <span className="badge badge-ready">{settings.engineIntegration.status}</span>
                </td>
                <td style={{ padding: "0.6rem 0", color: "var(--muted)" }}>Aguardando endpoint remoto ativo</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* GOVERNANÇA DE PRIVACIDADE */}
      <section aria-labelledby="config-privacidade">
        <div className="admin-section-heading">
          <div>
            <p className="admin-kicker">Compliance LGPD</p>
            <h3 id="config-privacidade">Canal Dedicado de Privacidade (H-02)</h3>
          </div>
        </div>
        <div className="admin-panel" style={{ padding: "1.25rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <strong>Estratégia Adotada:</strong> <code>DEDICATED_CHANNEL</code>
              <p style={{ margin: "0.25rem 0", color: "var(--muted)", fontSize: "0.85rem" }}>
                Endereço de contato: <span className="badge badge-paused">{settings.privacyGovernance.contactAddress}</span>
              </p>
              <small style={{ color: "var(--muted)" }}>
                Conforme decisão HUMAN H-02, nenhum endereço de e-mail institucional fictício é inventado. A pendência permanece rastreável até definição formal.
              </small>
            </div>
            <Link className="button" href="/privacidade" style={{ background: "#f5f5f5", color: "#333" }}>
              Ver Página Pública
            </Link>
          </div>
        </div>
      </section>

      {/* AMBIENTE TÉCNICO */}
      <section aria-labelledby="config-ambiente">
        <div className="admin-section-heading">
          <div>
            <p className="admin-kicker">Infraestrutura</p>
            <h3 id="config-ambiente">Diagnóstico do Ambiente</h3>
          </div>
        </div>
        <div className="admin-panel" style={{ padding: "1.25rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
            <div>
              <small style={{ color: "var(--muted)" }}>Ambiente Node</small>
              <p style={{ margin: "0.25rem 0", fontWeight: "bold" }}>{settings.environment.nodeEnv}</p>
            </div>
            <div>
              <small style={{ color: "var(--muted)" }}>PostgreSQL (DATABASE_URL)</small>
              <p style={{ margin: "0.25rem 0" }}>
                <span className={`badge badge-${settings.environment.databaseUrlConfigured ? "active" : "paused"}`}>
                  {settings.environment.databaseUrlConfigured ? "Configurada" : "Pendente em Produção"}
                </span>
              </p>
            </div>
            <div>
              <small style={{ color: "var(--muted)" }}>Supabase Auth SSR</small>
              <p style={{ margin: "0.25rem 0" }}>
                <span className={`badge badge-${settings.environment.supabaseAuthConfigured ? "active" : "paused"}`}>
                  {settings.environment.supabaseAuthConfigured ? "Configurado" : "Pendente em Produção"}
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
