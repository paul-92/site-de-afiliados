/**
 * GARIMORA BUSINESS COCKPIT — CONTRACTS & DOMAIN TYPES
 * Ref: GBIG-H01=B (Cockpit integrado à Garimora Web), GBIG-H02=B (Módulos analíticos na Engine)
 */

export type DataStatus =
  | "AVAILABLE"
  | "INSUFFICIENT_DATA"
  | "ZERO_VALUE"
  | "SYNC_PENDING"
  | "UNAVAILABLE";

export type CampaignStatus =
  | "DRAFT"
  | "PLANNED"
  | "APPROVED"
  | "ACTIVE"
  | "COMPLETED";

export interface MonthlyTargetConfig {
  readonly referenceTargetInCents: number; // Ex: 700000 (R$ 7.000,00)
  readonly currency: string;
  readonly isConfigurable: boolean;
  readonly lastUpdatedAt: string;
}

export interface ExecutiveKpis {
  readonly monthlyTarget: MonthlyTargetConfig;
  readonly estimatedCommissionInCents: number | null;
  readonly approvedCommissionInCents: number | null;
  readonly paidCommissionInCents: number | null;
  readonly targetAchievementPercentage: number | null;
  readonly monthlyProjectionInCents: number | null;
  readonly projectionStatus: DataStatus;
  readonly impressions: number;
  readonly clicks: number;
  readonly ctr: number;
  readonly conversions: number | null;
  readonly epcInCents: number | null; // Earnings per Click
  readonly financialDataStatus: DataStatus;
  readonly commercialFunnel: {
    readonly discoveryStage: { readonly label: string; readonly count: number };
    readonly clickStage: { readonly label: string; readonly count: number };
    readonly conversionStage: { readonly label: string; readonly count: number | null; readonly status: DataStatus };
  };
  readonly recommendedPriorities: readonly {
    readonly id: string;
    readonly title: string;
    readonly category: "CATALOG" | "CONVERSION" | "CAMPAIGN" | "COMPLIANCE";
    readonly impact: "HIGH" | "MEDIUM" | "LOW";
    readonly description: string;
    readonly actionHref: string;
  }[];
}

export interface ProductOpportunityItem {
  readonly externalItemId: string;
  readonly externalShopId: string;
  readonly title: string;
  readonly categorySlug: string;
  readonly suggestedPriceInCents: number;
  readonly estimatedCommissionRate: number;
  readonly gpsScore: number; // Garimora Product Score (0-100)
  readonly commercialClassification: "HERO" | "HIGH_CONVERSION" | "OPPORTUNITY" | "NICHE";
  readonly eligibility: boolean;
  readonly dataQualityScore: number; // 0-100
  readonly confidenceScore: number; // 0-100
  readonly trendIndicator: "RISING" | "STABLE" | "COOLING";
  readonly provenance: "SHOPEE_ENGINE_AI" | "EDITORIAL_DISCOVERY" | "COMMUNITY";
  readonly lastEvaluatedAt: string;
  readonly publicationApprovalStatus: "PENDING_EDITORIAL_REVIEW" | "APPROVED" | "REJECTED";
}

export interface ProductIntelligenceModule {
  readonly engineSyncStatus: DataStatus;
  readonly lastSyncAt: string | null;
  readonly totalOpportunitiesFound: number;
  readonly opportunities: readonly ProductOpportunityItem[];
}

export interface CommercialPlanScenario {
  readonly name: "PESSIMISTIC" | "BASE" | "OPTIMISTIC";
  readonly label: string;
  readonly projectedClicks: number;
  readonly projectedConversions: number;
  readonly estimatedRevenueInCents: number;
  readonly confidence: number;
}

export interface CommercialPlanningModule {
  readonly currentMonthTargetInCents: number;
  readonly weeklyTargetInCents: number;
  readonly activePlans: readonly {
    readonly id: string;
    readonly name: string;
    readonly period: string;
    readonly categoryFocus: string;
    readonly targetMixDescription: string;
    readonly status: "IN_PROGRESS" | "PLANNED" | "CONCLUDED";
  }[];
  readonly scenarios: readonly CommercialPlanScenario[];
  readonly recommendations: readonly string[];
  readonly engineSyncStatus: DataStatus;
}

export interface MarketingIntelligenceModule {
  readonly organicStrategies: readonly {
    readonly channel: string;
    readonly objective: string;
    readonly currentAudienceReach: number | null;
    readonly recommendations: readonly string[];
  }[];
  readonly targetAudiences: readonly {
    readonly segment: string;
    readonly interestCategories: readonly string[];
    readonly propensity: "HIGH" | "MEDIUM";
  }[];
  readonly seoRecommendations: readonly {
    readonly topic: string;
    readonly currentImpact: string;
    readonly suggestedAction: string;
  }[];
  readonly briefs: readonly {
    readonly id: string;
    readonly title: string;
    readonly channel: string;
    readonly deadline: string;
    readonly status: "DRAFT" | "READY" | "PUBLISHED";
  }[];
}

export interface GrowthModule {
  readonly funnelSteps: readonly {
    readonly stepName: string;
    readonly count: number | null;
    readonly conversionRateFromPrevious: number | null;
    readonly status: DataStatus;
  }[];
  readonly identifiedBottlenecks: readonly {
    readonly stage: string;
    readonly symptom: string;
    readonly hypothesis: string;
    readonly suggestedRemedy: string;
  }[];
  readonly channelPerformance: readonly {
    readonly channel: string;
    readonly trafficSharePercentage: number;
    readonly clickConversionRate: number;
  }[];
}

export interface CampaignItem {
  readonly id: string;
  readonly title: string;
  readonly seasonalDate: string; // Ex: "9.9 Super Shopping Day", "Black Friday"
  readonly startDate: string;
  readonly endDate: string;
  readonly status: CampaignStatus;
  readonly targetCommissionInCents: number;
  readonly recommendedProductIds: readonly string[];
  readonly briefingSummary: string;
  readonly pendingHumanApproval: boolean;
  readonly results: {
    readonly impressions: number | null;
    readonly clicks: number | null;
    readonly estimatedRevenueInCents: number | null;
    readonly status: DataStatus;
  };
}

export interface CampaignsModule {
  readonly campaigns: readonly CampaignItem[];
  readonly upcomingSeasonalEvents: readonly {
    readonly date: string;
    readonly name: string;
    readonly preparationStatus: string;
  }[];
}

export interface FinancialModule {
  readonly periodLabel: string;
  readonly estimatedCommissionInCents: number | null;
  readonly validatedCommissionInCents: number | null;
  readonly approvedCommissionInCents: number | null;
  readonly paidCommissionInCents: number | null;
  readonly cancellationsCount: number | null;
  readonly epcInCents: number | null;
  readonly dataStatus: DataStatus;
  readonly categoryBreakdown: readonly {
    readonly categoryName: string;
    readonly sharePercentage: number;
  }[];
}

export interface SpecialistOrSkillItem {
  readonly id: string;
  readonly name: string;
  readonly type: "SPECIALIST" | "PYTHON_SKILL" | "ENGINE_MODULE";
  readonly purpose: string;
  readonly requiredInputs: readonly string[];
  readonly producedArtifacts: readonly string[];
  readonly analysisHistoryCount: number;
  readonly lastExecutionAt: string | null;
  readonly runtimeStatus: "AVAILABLE_VIA_ENGINE" | "PLANNED" | "EXTERNAL_SCRIPT";
  readonly latestRecommendations: readonly string[];
  readonly pendingApprovalsCount: number;
}

export interface SpecialistsModule {
  readonly items: readonly SpecialistOrSkillItem[];
}

export interface OperationalSettingsModule {
  readonly monthlyTarget: MonthlyTargetConfig;
  readonly engineIntegration: {
    readonly strategy: "API_FIRST";
    readonly engineIndependence: boolean;
    readonly sharedDatabaseWritesAllowed: boolean;
    readonly directPublicationAllowed: boolean;
    readonly endpointConfigured: boolean;
    readonly status: DataStatus;
  };
  readonly privacyGovernance: {
    readonly strategy: "DEDICATED_CHANNEL";
    readonly contactAddress: "PENDING_HUMAN_DEFINITION";
    readonly complianceStatus: "GOVERNED_PLACEHOLDER";
  };
  readonly environment: {
    readonly nodeEnv: string;
    readonly databaseUrlConfigured: boolean;
    readonly supabaseAuthConfigured: boolean;
  };
}
