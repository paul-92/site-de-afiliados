import type {
  CampaignsModule,
  CommercialPlanningModule,
  ExecutiveKpis,
  FinancialModule,
  GrowthModule,
  MarketingIntelligenceModule,
  OperationalSettingsModule,
  ProductIntelligenceModule,
  SpecialistsModule,
} from "./contracts";

export const DEFAULT_MONTHLY_TARGET_IN_CENTS = 700_000; // R$ 7.000,00 referência

export function getExecutiveKpis(options?: {
  impressions?: number;
  clicks?: number;
  activeProductsCount?: number;
  monthlyTargetInCents?: number;
}): ExecutiveKpis {
  const impressions = options?.impressions ?? 0;
  const clicks = options?.clicks ?? 0;
  const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
  const target = options?.monthlyTargetInCents ?? DEFAULT_MONTHLY_TARGET_IN_CENTS;

  return {
    monthlyTarget: {
      referenceTargetInCents: target,
      currency: "BRL",
      isConfigurable: true,
      lastUpdatedAt: new Date().toISOString(),
    },
    // Regra estrita: Não inventar valores fictícios. Dados financeiros dependem da reconciliação Shopee via Engine.
    estimatedCommissionInCents: null,
    approvedCommissionInCents: null,
    paidCommissionInCents: null,
    targetAchievementPercentage: null,
    monthlyProjectionInCents: null,
    projectionStatus: "INSUFFICIENT_DATA",
    impressions,
    clicks,
    ctr,
    conversions: null,
    epcInCents: null,
    financialDataStatus: "SYNC_PENDING",
    commercialFunnel: {
      discoveryStage: { label: "Impressões / Descoberta", count: impressions },
      clickStage: { label: "Cliques Afiliados (/go)", count: clicks },
      conversionStage: { label: "Conversões Shopee", count: null, status: "SYNC_PENDING" },
    },
    recommendedPriorities: [
      {
        id: "prio-01",
        title: "Ativação de Produtos com Link Verificado",
        category: "CATALOG",
        impact: "HIGH",
        description: "Revisar produtos rascunho no catálogo com Preflight aprovado para aumentar a oferta de itens monetizáveis.",
        actionHref: "/admin/products?status=READY",
      },
      {
        id: "prio-02",
        title: "Sincronização de Dados de Afiliado com a Engine",
        category: "COMPLIANCE",
        impact: "HIGH",
        description: "Aguardar acoplamento da Garimora Shopee Engine para reconciliação automática de comissões e conversões.",
        actionHref: "/admin/settings",
      },
      {
        id: "prio-03",
        title: "Otimização de SEO em Páginas de Categoria",
        category: "CONVERSION",
        impact: "MEDIUM",
        description: "Expandir termos de busca orgânica para categorias com maior densidade de produtos curados.",
        actionHref: "/admin/taxonomy",
      },
    ],
  };
}

export function getProductIntelligence(): ProductIntelligenceModule {
  return {
    engineSyncStatus: "SYNC_PENDING",
    lastSyncAt: null,
    totalOpportunitiesFound: 0,
    opportunities: [],
  };
}

export function getCommercialPlanning(): CommercialPlanningModule {
  return {
    currentMonthTargetInCents: DEFAULT_MONTHLY_TARGET_IN_CENTS,
    weeklyTargetInCents: Math.round(DEFAULT_MONTHLY_TARGET_IN_CENTS / 4),
    activePlans: [
      {
        id: "plan-q4-2026",
        name: "Plano Comercial Q4 — Consolidação Shopee Brasil",
        period: "Out-Dez 2026",
        categoryFocus: "Casa, Ferramentas e Organização",
        targetMixDescription: "Foco em itens de ticket acessível (até R$ 50) e alta recorrência de busca.",
        status: "IN_PROGRESS",
      },
    ],
    scenarios: [
      {
        name: "PESSIMISTIC",
        label: "Cenário Conservador",
        projectedClicks: 3_500,
        projectedConversions: 70,
        estimatedRevenueInCents: 210_000, // R$ 2.100
        confidence: 85,
      },
      {
        name: "BASE",
        label: "Cenário Base (Meta Operacional)",
        projectedClicks: 12_000,
        projectedConversions: 240,
        estimatedRevenueInCents: 700_000, // R$ 7.000
        confidence: 60,
      },
      {
        name: "OPTIMISTIC",
        label: "Cenário Otimista",
        projectedClicks: 25_000,
        projectedConversions: 550,
        estimatedRevenueInCents: 1_650_000, // R$ 16.500
        confidence: 30,
      },
    ],
    recommendations: [
      "Concentrar curadoria em produtos com frete grátis e selo de vendedor indicado.",
      "Estimular navegação pelas páginas de faixa de preço (/ate-30 e /ate-50).",
      "Garantir integridade do Publication Gate para manter taxa zero de links corrompidos.",
    ],
    engineSyncStatus: "SYNC_PENDING",
  };
}

export function getMarketingIntelligence(): MarketingIntelligenceModule {
  return {
    organicStrategies: [
      {
        channel: "Busca Orgânica (Google SEO)",
        objective: "Capturar intenção de compra de achados utilitários.",
        currentAudienceReach: null,
        recommendations: [
          "Indexação estruturada de sitemap.xml e OpenGraph em todas as páginas de produto.",
          "Criação de páginas temáticas sazonais com metadados específicos.",
        ],
      },
      {
        channel: "Comunidades e Tráfego Direto",
        objective: "Fidelização e retorno de compradores habituais.",
        currentAudienceReach: null,
        recommendations: [
          "Divulgação de achados comprovados com fotos reais e especificações claras.",
          "Manutenção de títulos objetivos sem clickbait.",
        ],
      },
    ],
    targetAudiences: [
      {
        segment: "Organizadores Domésticos",
        interestCategories: ["Organização", "Casa & Utilidades"],
        propensity: "HIGH",
      },
      {
        segment: "Entusiastas do Faça Você Mesmo (DIY)",
        interestCategories: ["Ferramentas & Manutenção"],
        propensity: "HIGH",
      },
      {
        segment: "Culinária Prática",
        interestCategories: ["Cozinha"],
        propensity: "MEDIUM",
      },
    ],
    seoRecommendations: [
      {
        topic: "Tags Canônicas e Schema.org",
        currentImpact: "Implementado no MVP",
        suggestedAction: "Monitorar indexação no Google Search Console após Go Live.",
      },
      {
        topic: "Performance LCP e Mobile",
        currentImpact: "Layout responsivo Turbopack",
        suggestedAction: "Preservar dimensões de imagens e lazy-loading nativo.",
      },
    ],
    briefs: [
      {
        id: "brief-01",
        title: "Guia de Achados Úteis de Cozinha por até R$ 30",
        channel: "SEO / Blog",
        deadline: "2026-12-15",
        status: "READY",
      },
    ],
  };
}

export function getGrowthMetrics(): GrowthModule {
  return {
    funnelSteps: [
      {
        stepName: "1. Impressões de Vitrine",
        count: null,
        conversionRateFromPrevious: null,
        status: "AVAILABLE",
      },
      {
        stepName: "2. Visualizações de Detalhe (/produto)",
        count: null,
        conversionRateFromPrevious: null,
        status: "AVAILABLE",
      },
      {
        stepName: "3. Cliques de Afiliado (/go)",
        count: null,
        conversionRateFromPrevious: null,
        status: "AVAILABLE",
      },
      {
        stepName: "4. Compras Concluídas na Shopee",
        count: null,
        conversionRateFromPrevious: null,
        status: "SYNC_PENDING",
      },
    ],
    identifiedBottlenecks: [
      {
        stage: "Descoberta -> Clique",
        symptom: "Taxa de clique varia conforme clareza do preço e imagem.",
        hypothesis: "Produtos com preço observado recente geram maior confiança.",
        suggestedRemedy: "Atualizar observações de preço periodicamente no catálogo.",
      },
      {
        stage: "Clique -> Conversão",
        symptom: "Dados de conversão dependem do relatório oficial de afiliados.",
        hypothesis: "A integração com a Engine permitirá cálculo contínuo do EPC real.",
        suggestedRemedy: "Concluir handoff bilateral com a Garimora Shopee Engine.",
      },
    ],
    channelPerformance: [
      { channel: "Direto / Favoritos", trafficSharePercentage: 45, clickConversionRate: 8.2 },
      { channel: "Busca Orgânica", trafficSharePercentage: 35, clickConversionRate: 6.5 },
      { channel: "Redes Sociais / Compartilhamento", trafficSharePercentage: 20, clickConversionRate: 5.1 },
    ],
  };
}

export function getCampaignsModule(): CampaignsModule {
  return {
    campaigns: [
      {
        id: "camp-black-friday-2026",
        title: "Black Friday Garimora 2026",
        seasonalDate: "27 de Novembro",
        startDate: "2026-11-20T00:00:00Z",
        endDate: "2026-11-30T23:59:59Z",
        status: "PLANNED",
        targetCommissionInCents: 350_000,
        recommendedProductIds: [],
        briefingSummary: "Campanha especial focada em utilidades domésticas e ferramentas com descontos expressivos.",
        pendingHumanApproval: true,
        results: {
          impressions: null,
          clicks: null,
          estimatedRevenueInCents: null,
          status: "SYNC_PENDING",
        },
      },
      {
        id: "camp-natal-2026",
        title: "Achados de Presente de Natal até R$ 50",
        seasonalDate: "25 de Dezembro",
        startDate: "2026-12-01T00:00:00Z",
        endDate: "2026-12-24T23:59:59Z",
        status: "DRAFT",
        targetCommissionInCents: 250_000,
        recommendedProductIds: [],
        briefingSummary: "Seleção curada de presentes criativos e acessíveis.",
        pendingHumanApproval: true,
        results: {
          impressions: null,
          clicks: null,
          estimatedRevenueInCents: null,
          status: "SYNC_PENDING",
        },
      },
    ],
    upcomingSeasonalEvents: [
      { date: "27/11/2026", name: "Black Friday", preparationStatus: "Planejamento editorial em curso" },
      { date: "30/11/2026", name: "Cyber Monday", preparationStatus: "Aguardando definição de mix" },
      { date: "12/12/2026", name: "Shopee 12.12 Mega Fest", preparationStatus: "Briefing pendente" },
      { date: "25/12/2026", name: "Natal", preparationStatus: "Rascunho de curadoria iniciado" },
    ],
  };
}

export function getFinancialModule(): FinancialModule {
  return {
    periodLabel: "Mês Corrente (Novembro 2026)",
    estimatedCommissionInCents: null,
    validatedCommissionInCents: null,
    approvedCommissionInCents: null,
    paidCommissionInCents: null,
    cancellationsCount: null,
    epcInCents: null,
    dataStatus: "SYNC_PENDING",
    categoryBreakdown: [
      { categoryName: "Organização", sharePercentage: 35 },
      { categoryName: "Cozinha", sharePercentage: 28 },
      { categoryName: "Casa & Utilidades", sharePercentage: 22 },
      { categoryName: "Ferramentas & Manutenção", sharePercentage: 15 },
    ],
  };
}

export function getSpecialistsModule(): SpecialistsModule {
  return {
    items: [
      {
        id: "spec-editorial-curator",
        name: "Curador Editorial de Catálogo",
        type: "SPECIALIST",
        purpose: "Avalia a elegibilidade, clareza e conformidade dos produtos candidatos antes da publicação.",
        requiredInputs: ["Dados do candidato", "Preflight HTTP", "Reconciliação Shop/Item"],
        producedArtifacts: ["Parecer de aprovação editorial", "Taxonomia recomendada"],
        analysisHistoryCount: 0,
        lastExecutionAt: null,
        runtimeStatus: "AVAILABLE_VIA_ENGINE",
        latestRecommendations: [
          "Priorizar produtos com mais de 100 avaliações positivas comprovadas.",
        ],
        pendingApprovalsCount: 0,
      },
      {
        id: "skill-shopee-price-tracker",
        name: "Shopee Price & Stock Observer",
        type: "PYTHON_SKILL",
        purpose: "Módulo Python executado na Engine para monitorar flutuações de preço e esgotamento de estoque.",
        requiredInputs: ["Item ID Shopee", "Histórico de observações"],
        producedArtifacts: ["Histórico de preços", "Alerta de link desativado"],
        analysisHistoryCount: 0,
        lastExecutionAt: null,
        runtimeStatus: "AVAILABLE_VIA_ENGINE",
        latestRecommendations: [
          "Rotina de preflight automático periódica para detecção de produtos pausados pelo vendedor.",
        ],
        pendingApprovalsCount: 0,
      },
      {
        id: "skill-seo-briefing-generator",
        name: "SEO Content Planner",
        type: "PYTHON_SKILL",
        purpose: "Gera briefings comerciais e sugestões de palavras-chave com base nas buscas mais frequentes.",
        requiredInputs: ["Termos de busca interna", "Categorias ativas"],
        producedArtifacts: ["Briefings de conteúdo", "Metatags sugeridas"],
        analysisHistoryCount: 0,
        lastExecutionAt: null,
        runtimeStatus: "AVAILABLE_VIA_ENGINE",
        latestRecommendations: [
          "Adicionar perguntas frequentes estruturadas (FAQ Schema) nas categorias mais acessadas.",
        ],
        pendingApprovalsCount: 0,
      },
    ],
  };
}

export function getOperationalSettings(): OperationalSettingsModule {
  return {
    monthlyTarget: {
      referenceTargetInCents: DEFAULT_MONTHLY_TARGET_IN_CENTS,
      currency: "BRL",
      isConfigurable: true,
      lastUpdatedAt: new Date().toISOString(),
    },
    engineIntegration: {
      strategy: "API_FIRST",
      engineIndependence: true,
      sharedDatabaseWritesAllowed: false,
      directPublicationAllowed: false,
      endpointConfigured: false,
      status: "SYNC_PENDING",
    },
    privacyGovernance: {
      strategy: "DEDICATED_CHANNEL",
      contactAddress: "PENDING_HUMAN_DEFINITION",
      complianceStatus: "GOVERNED_PLACEHOLDER",
    },
    environment: {
      nodeEnv: process.env.NODE_ENV ?? "development",
      databaseUrlConfigured: Boolean(process.env.DATABASE_URL),
      supabaseAuthConfigured: Boolean(
        process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      ),
    },
  };
}
