import { describe, expect, it } from "vitest";
import { assertTransition, evaluatePublicationGate, PublicationGateError, type PublicationCandidate } from "@/catalog/domain";
import { executeDestinationPreflight } from "@/lib/identity/preflight";

describe("SPEC-020 Admin Reconciliation & Product Lifecycle Flow", () => {
  const discoveryData = {
    marketplaceId: "market-shopee",
    shopId: "382588497",
    itemId: "21599226754",
    title: "Trena Laser Digital Portátil 18m",
    canonicalUrl: "https://shopee.com.br/product/382588497/21599226754",
  };

  it("completes full end-to-end lifecycle: DRAFT -> link -> preflight -> EXACT_MATCH -> READY -> ACTIVE", async () => {
    // 1. DRAFT Candidate with discovery data
    const draftCandidate: PublicationCandidate = {
      slug: "trena-laser-digital-portatil-18m",
      title: "Trena Laser Digital Portátil 18m",
      shortDescription: "Medidor compacto de precisão para medição rápida.",
      imageUrl: "https://images.example/trena.jpg",
      imageAlt: "Trena laser digital portátil 18m",
      lastVerifiedAt: new Date("2026-09-22T01:25:13.000Z"),
      categoryActive: true,
      marketplaceActive: true,
      marketplaceId: "market-shopee",
      discoveryShopId: discoveryData.shopId,
      discoveryItemId: discoveryData.itemId,
      discoveryCanonicalUrl: discoveryData.canonicalUrl,
      affiliateLinks: [],
    };

    // Before link association: missing active affiliate link
    const initialGate = evaluatePublicationGate(draftCandidate);
    expect(initialGate.passed).toBe(false);
    expect(initialGate.reasons).toContain("missing_active_affiliate_link");
    expect(() => assertTransition("DRAFT", "READY", draftCandidate)).toThrow(PublicationGateError);

    // 2. Preflight executed against simulated Shopee destination
    const fakeFetch = async () =>
      new Response("OK", {
        status: 200,
        headers: { "content-type": "text/html" },
      });
    Object.defineProperty(fakeFetch, "url", { value: "https://shopee.com.br/product/382588497/21599226754" });

    const preflight = await executeDestinationPreflight(
      {
        affiliateUrl: "https://s.shopee.com.br/5AsfHUu5pl",
        linkOrigin: "HUMAN_PROVIDED",
        discoveredIdentity: discoveryData,
      },
      (async () => ({
        status: 200,
        url: "https://shopee.com.br/product/382588497/21599226754",
      })) as unknown as typeof fetch
    );

    expect(preflight.preflightPassed).toBe(true);
    expect(preflight.destinationShopId).toBe(discoveryData.shopId);
    expect(preflight.destinationItemId).toBe(discoveryData.itemId);
    expect(preflight.reconciliation.status).toBe("EXACT_MATCH");

    // 3. Link associated with reconciled EXACT_MATCH status
    const reconciledCandidate: PublicationCandidate = {
      ...draftCandidate,
      affiliateLinks: [
        {
          active: true,
          url: "https://s.shopee.com.br/5AsfHUu5pl",
          marketplaceId: "market-shopee",
          reconciliationStatus: preflight.reconciliation.status,
          destinationShopId: preflight.destinationShopId,
          destinationItemId: preflight.destinationItemId,
          destinationCanonicalUrl: preflight.destinationCanonicalUrl,
        },
      ],
    };

    // 4. Publication Gate passes
    const passedGate = evaluatePublicationGate(reconciledCandidate);
    expect(passedGate.passed).toBe(true);
    expect(passedGate.reasons).toHaveLength(0);

    // 5. Transitions DRAFT -> READY and READY -> ACTIVE
    expect(() => assertTransition("DRAFT", "READY", reconciledCandidate)).not.toThrow();
    expect(() => assertTransition("READY", "ACTIVE", reconciledCandidate)).not.toThrow();

    // 6. Transition ACTIVE -> PAUSED
    expect(() => assertTransition("ACTIVE", "PAUSED", reconciledCandidate)).not.toThrow();

    // 7. Transition PAUSED -> READY (WEB-D03=A)
    expect(() => assertTransition("PAUSED", "READY", reconciledCandidate)).not.toThrow();

    // 8. Direct transition PAUSED -> ACTIVE is forbidden
    expect(() => assertTransition("PAUSED", "ACTIVE", reconciledCandidate)).toThrow();
  });

  it("strictly halts lifecycle when preflight detects differing shop or item without title metadata (INCONCLUSIVE)", async () => {
    const divergentPreflight = await executeDestinationPreflight(
      {
        affiliateUrl: "https://s.shopee.com.br/mismatch",
        linkOrigin: "HUMAN_PROVIDED",
        discoveredIdentity: discoveryData,
      },
      (async () => ({
        status: 200,
        url: "https://shopee.com.br/product/999999/888888",
      })) as unknown as typeof fetch
    );

    expect(divergentPreflight.reconciliation.status).toBe("INCONCLUSIVE");

    const blockedCandidate: PublicationCandidate = {
      slug: "trena-laser-digital-portatil-18m",
      title: "Trena Laser Digital Portátil 18m",
      shortDescription: "Medidor compacto de precisão.",
      imageUrl: "https://images.example/trena.jpg",
      imageAlt: "Trena laser",
      lastVerifiedAt: new Date(),
      categoryActive: true,
      marketplaceActive: true,
      marketplaceId: "market-shopee",
      discoveryShopId: discoveryData.shopId,
      discoveryItemId: discoveryData.itemId,
      affiliateLinks: [
        {
          active: true,
          url: "https://s.shopee.com.br/mismatch",
          marketplaceId: "market-shopee",
          reconciliationStatus: divergentPreflight.reconciliation.status,
          destinationShopId: divergentPreflight.destinationShopId,
          destinationItemId: divergentPreflight.destinationItemId,
        },
      ],
    };

    const gate = evaluatePublicationGate(blockedCandidate);
    expect(gate.passed).toBe(false);
    expect(gate.reasons).toContain("reconciliation_inconclusive");
    expect(() => assertTransition("DRAFT", "READY", blockedCandidate)).toThrow(PublicationGateError);
  });

  it("strictly halts lifecycle when reconciliation detects MATERIAL_MISMATCH", () => {
    const mismatchCandidate: PublicationCandidate = {
      slug: "trena-laser-digital-portatil-18m",
      title: "Trena Laser Digital Portátil 18m",
      shortDescription: "Medidor compacto de precisão.",
      imageUrl: "https://images.example/trena.jpg",
      imageAlt: "Trena laser",
      lastVerifiedAt: new Date(),
      categoryActive: true,
      marketplaceActive: true,
      marketplaceId: "market-shopee",
      discoveryShopId: discoveryData.shopId,
      discoveryItemId: discoveryData.itemId,
      affiliateLinks: [
        {
          active: true,
          url: "https://s.shopee.com.br/mismatch",
          marketplaceId: "market-shopee",
          reconciliationStatus: "MATERIAL_MISMATCH",
          destinationShopId: "999999",
          destinationItemId: "888888",
        },
      ],
    };

    const gate = evaluatePublicationGate(mismatchCandidate);
    expect(gate.passed).toBe(false);
    expect(gate.reasons).toContain("reconciliation_material_mismatch");
    expect(() => assertTransition("DRAFT", "READY", mismatchCandidate)).toThrow(PublicationGateError);
  });

  it("strictly halts lifecycle when destination HTTP returns 404 or connection failure", async () => {
    const unavailablePreflight = await executeDestinationPreflight(
      {
        affiliateUrl: "https://s.shopee.com.br/deadlink",
        linkOrigin: "HUMAN_PROVIDED",
        discoveredIdentity: discoveryData,
      },
      (async () => ({
        status: 404,
        url: "https://shopee.com.br/deadlink",
      })) as unknown as typeof fetch
    );

    expect(unavailablePreflight.preflightPassed).toBe(false);
    expect(unavailablePreflight.reconciliation.status).toBe("DESTINATION_UNAVAILABLE");

    const unavailableCandidate: PublicationCandidate = {
      slug: "trena-laser-digital-portatil-18m",
      title: "Trena Laser Digital Portátil 18m",
      shortDescription: "Medidor compacto de precisão.",
      imageUrl: "https://images.example/trena.jpg",
      imageAlt: "Trena laser",
      lastVerifiedAt: new Date(),
      categoryActive: true,
      marketplaceActive: true,
      marketplaceId: "market-shopee",
      affiliateLinks: [
        {
          active: true,
          url: "https://s.shopee.com.br/deadlink",
          marketplaceId: "market-shopee",
          reconciliationStatus: "DESTINATION_UNAVAILABLE",
        },
      ],
    };

    const gate = evaluatePublicationGate(unavailableCandidate);
    expect(gate.passed).toBe(false);
    expect(gate.reasons).toContain("destination_unavailable");
    expect(() => assertTransition("DRAFT", "READY", unavailableCandidate)).toThrow(PublicationGateError);
  });
});
