import { describe, expect, it } from "vitest";
import {
  DEFAULT_MONTHLY_TARGET_IN_CENTS,
  getCampaignsModule,
  getCommercialPlanning,
  getExecutiveKpis,
  getFinancialModule,
  getGrowthMetrics,
  getMarketingIntelligence,
  getOperationalSettings,
  getProductIntelligence,
  getSpecialistsModule,
} from "@/business-cockpit/service";

describe("GBIG Business Cockpit Domain & Service Contracts", () => {
  describe("Executive KPIs", () => {
    it("uses default configurable monthly target of R$ 7.000 (700.000 cents)", () => {
      const kpis = getExecutiveKpis();
      expect(kpis.monthlyTarget.referenceTargetInCents).toBe(DEFAULT_MONTHLY_TARGET_IN_CENTS);
      expect(kpis.monthlyTarget.referenceTargetInCents).toBe(700_000);
      expect(kpis.monthlyTarget.isConfigurable).toBe(true);
    });

    it("does not hallucinate fake financial numbers when data is absent", () => {
      const kpis = getExecutiveKpis({ impressions: 1000, clicks: 50 });
      expect(kpis.estimatedCommissionInCents).toBeNull();
      expect(kpis.approvedCommissionInCents).toBeNull();
      expect(kpis.paidCommissionInCents).toBeNull();
      expect(kpis.targetAchievementPercentage).toBeNull();
      expect(kpis.monthlyProjectionInCents).toBeNull();
      expect(kpis.projectionStatus).toBe("INSUFFICIENT_DATA");
      expect(kpis.financialDataStatus).toBe("SYNC_PENDING");
    });

    it("calculates CTR accurately based on real impressions and clicks", () => {
      const kpis = getExecutiveKpis({ impressions: 2000, clicks: 100 });
      expect(kpis.impressions).toBe(2000);
      expect(kpis.clicks).toBe(100);
      expect(kpis.ctr).toBe(5.0);
    });

    it("handles zero impressions gracefully with 0% CTR", () => {
      const kpis = getExecutiveKpis({ impressions: 0, clicks: 0 });
      expect(kpis.ctr).toBe(0);
    });

    it("structures commercial funnel stages with explicit pending status on conversions", () => {
      const kpis = getExecutiveKpis({ impressions: 500, clicks: 25 });
      expect(kpis.commercialFunnel.discoveryStage.count).toBe(500);
      expect(kpis.commercialFunnel.clickStage.count).toBe(25);
      expect(kpis.commercialFunnel.conversionStage.count).toBeNull();
      expect(kpis.commercialFunnel.conversionStage.status).toBe("SYNC_PENDING");
    });

    it("provides actionable, category-specific recommended priorities", () => {
      const kpis = getExecutiveKpis();
      expect(kpis.recommendedPriorities.length).toBeGreaterThanOrEqual(3);
      for (const p of kpis.recommendedPriorities) {
        expect(p.actionHref.startsWith("/admin")).toBe(true);
        expect(["CATALOG", "CONVERSION", "CAMPAIGN", "COMPLIANCE"]).toContain(p.category);
      }
    });
  });

  describe("Product Intelligence", () => {
    it("reports sync pending status when Engine is not yet connected", () => {
      const intel = getProductIntelligence();
      expect(intel.engineSyncStatus).toBe("SYNC_PENDING");
      expect(intel.totalOpportunitiesFound).toBe(0);
      expect(Array.isArray(intel.opportunities)).toBe(true);
    });
  });

  describe("Commercial Planning", () => {
    it("provides weekly target based on monthly target", () => {
      const planning = getCommercialPlanning();
      expect(planning.currentMonthTargetInCents).toBe(700_000);
      expect(planning.weeklyTargetInCents).toBe(175_000);
      expect(planning.scenarios.length).toBe(3);
    });

    it("contains distinct scenarios: PESSIMISTIC, BASE, and OPTIMISTIC", () => {
      const planning = getCommercialPlanning();
      const names = planning.scenarios.map((s) => s.name);
      expect(names).toEqual(["PESSIMISTIC", "BASE", "OPTIMISTIC"]);
      const base = planning.scenarios.find((s) => s.name === "BASE")!;
      expect(base.estimatedRevenueInCents).toBe(700_000);
    });
  });

  describe("Marketing Intelligence & Growth", () => {
    it("outlines organic strategies and audience segments without auto-running external campaigns", () => {
      const mkt = getMarketingIntelligence();
      expect(mkt.organicStrategies.length).toBeGreaterThanOrEqual(2);
      expect(mkt.targetAudiences.length).toBeGreaterThanOrEqual(2);
      expect(mkt.seoRecommendations.length).toBeGreaterThanOrEqual(1);
    });

    it("maps growth funnel and identifies bottlenecks with remediation hypotheses", () => {
      const growth = getGrowthMetrics();
      expect(growth.funnelSteps.length).toBe(4);
      expect(growth.identifiedBottlenecks.length).toBeGreaterThanOrEqual(2);
      for (const b of growth.identifiedBottlenecks) {
        expect(b.suggestedRemedy.length).toBeGreaterThan(0);
      }
    });
  });

  describe("Campaigns & Financial", () => {
    it("structures seasonal events and candidate campaign lifecycle", () => {
      const camp = getCampaignsModule();
      expect(camp.upcomingSeasonalEvents.length).toBeGreaterThanOrEqual(3);
      expect(camp.campaigns.length).toBeGreaterThanOrEqual(1);
      for (const c of camp.campaigns) {
        expect(["DRAFT", "PLANNED", "APPROVED", "ACTIVE", "COMPLETED"]).toContain(c.status);
      }
    });

    it("maintains financial module with strict distinction between confirmed and pending data", () => {
      const fin = getFinancialModule();
      expect(fin.dataStatus).toBe("SYNC_PENDING");
      expect(fin.estimatedCommissionInCents).toBeNull();
      expect(fin.categoryBreakdown.length).toBeGreaterThanOrEqual(4);
    });
  });

  describe("Specialists & Operational Settings", () => {
    it("lists specialists as analytical Python modules and forbids fake chatbots", () => {
      const spec = getSpecialistsModule();
      expect(spec.items.length).toBeGreaterThanOrEqual(3);
      for (const s of spec.items) {
        expect(["SPECIALIST", "PYTHON_SKILL", "ENGINE_MODULE"]).toContain(s.type);
        expect(s.requiredInputs.length).toBeGreaterThan(0);
        expect(s.producedArtifacts.length).toBeGreaterThan(0);
      }
    });

    it("enforces strict governance constraints in operational settings", () => {
      const settings = getOperationalSettings();
      expect(settings.engineIntegration.strategy).toBe("API_FIRST");
      expect(settings.engineIntegration.engineIndependence).toBe(true);
      expect(settings.engineIntegration.sharedDatabaseWritesAllowed).toBe(false);
      expect(settings.engineIntegration.directPublicationAllowed).toBe(false);
      expect(settings.privacyGovernance.strategy).toBe("DEDICATED_CHANNEL");
      expect(settings.privacyGovernance.contactAddress).toBe("PENDING_HUMAN_DEFINITION");
    });
  });
});
