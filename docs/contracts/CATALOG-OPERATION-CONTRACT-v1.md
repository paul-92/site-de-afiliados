# CATALOG OPERATION CONTRACT v1 (COC-v1)
## Standard Operating Procedure for Garimora Catalog Ingestion & Expansion

**Document Version:** 1.0.0  
**Status:** PROPOSED FOR HUMAN APPROVAL (G1)  
**Target Scope:** Catalog Ingestion & Maintenance (Products #002 through #010+)  
**Applies to:** Garimora Affiliate Storefront (`https://garimora.vercel.app`)

---

## 1. PURPOSE & PRINCIPLES

This contract establishes the formal, repeatable operational procedure to discover, qualify, author, preflight, publish, and validate affiliate products in Garimora without requiring an individual software specification (SPEC) for each new item.

### Guiding Principles:
1. **Quality Over Quantity:** Every item must meet strict visual, practical, and editorial criteria. An arbitrary target (e.g. 10 items) must never justify publishing substandard items.
2. **Honest Editorial Voice:** No manufactured social proof, fake reviews, artificial discounts, false urgency, or inflated claims.
3. **Curatorial Semantics:** In Garimora, `featured = true` and presence in "Achados da Shopee" denote editorial discovery and curation, **not** verified economic discounts.
4. **Zero Unverified Links:** No product may be activated without an authentic, human-generated affiliate link that has passed automated real-browser **Destination Preflight**.
5. **Strict Gatekeeping:** The 9/9 technical **Publication Gate** must pass unconditionally before any item transitions to `ACTIVE`.

---

## 2. END-TO-END INGESTION LIFECYCLE

```mermaid
flowchart TD
    A[1. Discovery & Curation] --> B[2. Candidate Qualification Table]
    B --> C[3. Editorial Authoring]
    C --> D[4. Human Handshake: AffiliateLink Request]
    D --> E[5. Destination Preflight: Real-Browser Check]
    E -->|Preflight PASS| F[6. Database Persistence: DRAFT]
    E -->|Preflight FAIL| X[STOP / Reject Candidate]
    F --> G[7. Publication Gate Evaluation: 9/9]
    G -->|9/9 PASS| H[8. Transition: DRAFT -> READY -> ACTIVE]
    G -->|Gate FAIL| Y[Quarantine in DRAFT]
    H --> I[9. Real-Browser Storefront Smoke: Desktop & Mobile]
    I --> J[10. Controlled Operational /go Test]
    J --> K[11. Batch Evidence Report & Handoff Update]
```

---

## 3. LIFECYCLE PHASES DETAIL

### Phase 1: Product Discovery & Selection
- **Categories Prioritized:** Cozinha, Organização, Casa & Utilidades, Ferramentas & Manutenção.
- **Price Range:** Focused primarily in the R$ 20 to R$ 60 bracket, ensuring suitable coverage for collections "Até R$30" and "Até R$50".
- **Product Criteria:**
  - High everyday utility and clear practical value.
  - Visually comprehensible in a 1:1 card layout.
  - Well-rated seller on marketplace (Shopee) with steady inventory.
  - High-resolution, clean product imagery accessible via HTTPS CDN.

### Phase 2: Candidate Qualification
- Every candidate is cataloged in a formal **Candidate Table**:
  - `Candidate ID`
  - `Marketplace` (Shopee)
  - `Public URL` (canonical product listing)
  - `Original Title`
  - `Proposed Category`
  - `Observed Price` (BRL)
  - `Image URL` (HTTPS verified)
  - `Editorial Fit Summary`
  - `Potential Risks` (e.g. dimensions, variant ambiguity)
  - `Operational Recommendation`: `ELIGIBLE` | `PENDING DATA` | `REJECTED`

### Phase 3: Editorial Authoring (Garimora Voice)
- **Slug:** Lowercase alphanumeric hyphenated (`/^[a-z0-9]+(?:-[a-z0-9]+)*$/`).
- **Title:** Clean, concise Portuguese (max ~60 chars), stripping marketplace keyword spam.
- **Short Description:** 1 to 2 clear sentences describing utility and daily use.
- **Editorial Note ("Por que garimpamos"):** Focused commentary on why the item was selected, its practical strengths, and tips for purchase.
- **Image Alt:** Descriptive, accessibility-compliant text.
- **Price Observation:** Numeric snapshot of observed price and timestamp.

### Phase 4: Human Handshake (Shopee Affiliate Link)
- The AI agent cannot generate authenticated affiliate links without access to the HUMAN's private Shopee Affiliate account.
- **Handshake Protocol:**
  1. AI supplies the verified public canonical Shopee URL.
  2. HUMAN generates the tracked short affiliate link (`https://s.shopee.com.br/...`) in their Shopee Affiliate portal.
  3. HUMAN provides the link to the AI for integration.

### Phase 5: Destination Preflight (Mandatory Real-Browser Validation)
- Before entering the database or changing status, the affiliate link must be checked in a real browser (Playwright Edge):
  - Follows HTTP redirects (301/302/307) from the short URL to the final marketplace URL.
  - Verifies HTTP 200 on the final landing page.
  - Inspects page content to confirm the destination page precisely matches the candidate product.
  - Ensures no redirect loops, region blocks, or expired item notices.

### Phase 6: Persistence & Publication Gate (9/9)
- Insert into database with status `DRAFT`.
- Insert `affiliate_links` record (`active: true`).
- Insert `price_observations` record (`amount`, `currency: 'BRL'`).
- Evaluate Publication Gate (`evaluatePublicationGate`):
  1. `slug`: valid regex format.
  2. `title`: non-empty.
  3. `shortDescription`: non-empty.
  4. `imageUrl`: valid HTTPS URL.
  5. `imageAlt`: non-empty.
  6. `categoryActive`: target category active in DB.
  7. `marketplaceActive`: marketplace active in DB.
  8. `lastVerifiedAt`: verified timestamp present.
  9. `affiliateLinks`: at least one active HTTPS link for the product's marketplace.
- **Gate Result:** Must be 9/9 PASS.

### Phase 7: State Transition
- Follow state machine: `DRAFT` -> `READY` -> `ACTIVE`.
- No direct bypassing of intermediate states.

### Phase 8: Post-Activation Real-Browser Validation
- Test in real browser on both Desktop (1440x900) and Mobile (375x812):
  - Home page (renders in product grid and appropriate collection/featured block).
  - Category page (e.g. `/categoria/organizacao`).
  - Search page (search for keyword returns the product).
  - Price collection (renders in `/ate-30` or `/ate-50` if price satisfies threshold).
  - Product page (`/produto/[slug]`).
  - Check image rendering, aspect ratio, no horizontal overflow.

### Phase 9: Controlled Operational /go Test
- Execute a single controlled request to `/go/[slug]?source=prod_smoke`.
- Verify 307 redirect to marketplace.
- Log event strictly as **`CONTROLLED OPERATIONAL TEST TRAFFIC`**.

### Phase 10: Rollback & Deactivation Strategy
- If a product exhibits issues post-activation:
  - Immediate deactivation: Transition `status` from `ACTIVE` to `PAUSED` (instantly hides from public storefront).
  - Link deactivation: Set `affiliate_links.active = false` (automatically filters item out of `listPublic`).
  - Quarantine: Investigate without deleting historical data.

---

## 4. STOP CONDITIONS

The agent must **STOP** immediately and report if:
1. Destination Preflight reveals a mismatch between affiliate link and product.
2. An affiliate link fails to resolve or redirects to a generic home page/login.
3. Image URL fails to load or violates HTTPS.
4. Publication Gate evaluates < 9/9.
5. Storefront encounters layout break, overflow, or runtime crash.
6. A software bug, schema limitation, or code change requirement is uncovered.
7. Any destructive or unauthorized database/git action would be required.

---

## 5. BATCH DISPATCH MODEL

Ingestion proceeds exclusively in human-authorized batches:
- **Batch A (3 products):** 1 Organização, 1 Casa & Utilidades, 1 Cozinha (+ activate missing categories in DB).
- **Batch B (3 products):** 1 Ferramentas & Manutenção, 1 Casa & Utilidades, 1 Organização (+ activate Ferramentas in DB).
- **Batch C (up to 3 products):** Tailored additions up to the 10-product initial ceiling.
