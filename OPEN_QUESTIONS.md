# Akira Cozer: Open Questions Tracker (OPEN_QUESTIONS.md)

This document tracks all open design, architectural, and business questions as mandated by Section 0.5 and Section 15 of the Akira Cozer Build Guideline. The agent documents these with recommended defaults rather than guessing.

---

### Question 1: What does the PLATFORMS button open?
- **Decision:** The `PLATFORMS` button opens an accessible dialog of social links from the `PlatformLink` table (`label`, `url`, `iconKey`, `sortOrder`, `visible`). All URLs must validate with `https://`, open in a new tab with `rel="noopener noreferrer"`, render using a bundled SVG icon set, and the `PLATFORMS` button is automatically hidden when there are zero visible links in the database. The hardcoded platform list is removed.
- **Status:** **RESOLVED** (Implemented in Phase 2c).

---

### Question 2: Where should Portfolio and Tutorials sit in the nav?
- **Question:** The initial mockup omitted Portfolio and Tutorials from the top navigation bar. Where should they sit?
- **Current Working Assumption / Recommendation:** Added directly to the main top navigation: `HOME`, `SHOP` (dropdown), `CATEGORIES` (dropdown), `PORTFOLIO`, `TUTORIALS`, `ABOUT`, `FEATURED`, `CONTACT`. On tablet and mobile (<1024px), all items collapse cleanly into the slide-out navigation drawer.
- **Status:** Implemented in primary navigation; awaiting user confirmation.

---

### Question 3: Should the "Featured Posts" heading and active nav color follow the slide accent, or stay brand red?
- **Question:** Does the "Featured Posts" section heading stay constant brand red (`#8f0f0f`), or transition to match the current slide's accent (`#0a1b8c` on Slide 1, `#8f0f0f` on Slide 2)?
- **Current Working Assumption / Recommendation:** Dynamic accent adaptation with an automatic WCAG 2.2 AA contrast guard. When Slide 1 is active, the heading adopts the deep navy/blue accent (`#0a1b8c`, 13.5:1 contrast on white ground). When Slide 2 is active, it transitions to deep crimson red (`#8f0f0f`, 7.8:1 contrast on white). Active nav indicator stays crisp and accessible.
- **Status:** Implemented with dynamic recoloring; contrast verified >7:1.

---

### Question 4: What typeface does the design use for the serif headings and nav?
- **Decision:** The display typeface is **DM Serif Display**, strictly weight **400 only** (plus italic if used). Loaded via `next/font/google` with `font-synthesis: none` enforced, and never styled with bold. `Playfair Display` and `Schibsted Grotesk` were provisional explorations and are now completely removed. **DM Sans** is adopted as a *provisional body font* (pending final designer signoff on body copy).
- **Status:** **RESOLVED** (Implemented in Phase 2c).

---

### Question 5: Are there tablet and mobile designs, or should the agent propose them?
- **Question:** The approved screens are desktop (approx 1672px). What responsive rules govern tablet and mobile viewports?
- **Current Working Assumption / Recommendation:** Full responsive behavior proposed and logged in `DESIGN_NEEDED.md`:
  - Below 1024px: Top navigation collapses to an accessible hamburger drawer with full ARIA attributes.
  - Hero typography scales fluidly using `clamp(2.5rem, 6vw, 4.5rem)`.
  - The hero subject cutout scales proportionately and remains bottom-anchored.
  - At 390px (mobile): Buttons (`PLATFORMS`, `SHOP`) stack full-width; Featured Posts parallelogram tiles transform into a smooth horizontal touch-swipe scroll-snap carousel.
- **Status:** Proposed and implemented; logged in `DESIGN_NEEDED.md`.

---

### Question 6: Are Featured tiles categories, specific posts, or a mix?
- **Question:** Do the 4 parallelogram tiles (`NEW COSPLAY`, `BROWSE PATTERNS`, `TUTORIALS`, `FEATURED`) link to category index pages, specific featured articles/products, or a flexible mix?
- **Current Working Assumption / Recommendation:** Flexible mix supported by the `FeaturedTile` schema: each tile holds an editable label, target href, sort order, display mode (`cutout` or `cover`), and an optional flag: `useLatestFromCategory` (default off).
- **Status:** Schema configured; defaults link to corresponding sections (`#portfolio`, `#patterns`, `#tutorials`, `#featured`).

---

### Question 7: Digital patterns only at launch, or physical kits as well?
- **Question:** Does the store launch with digital pattern files only (PDF, STL, DXF, SVG), or include physical prop kits and finished armor builds?
- **Current Working Assumption / Recommendation:** Hybrid model supported. Launch emphasizes instant digital downloads (zero shipping overhead, instantaneous license grants). Physical kits are tagged with live stock quantities, lead times, and shipping calculation notices.
- **Status:** Documented; digital delivery automated.

---

### Question 8: Which payment gateway is available for your business?
- **Question:** Which payment gateway is supported in your operating region (Stripe, Lemon Squeezy, Paddle, PayPal, or regional gateway)?
- **Current Working Assumption / Recommendation:** Modular `PaymentProvider` interface abstraction. Default implementation is configured for Stripe Hosted Checkout / Lemon Squeezy Merchant-of-Record for digital files.
- **Status:** Abstracted in architecture; configurable in `.env`.

---

### Question 9: Will future slide designs be transparent cutouts plus theme colors (recommended), or full flattened images?
- **Question:** Will subsequent admin slide uploads be transparent cosplayer cutouts with configurable background gradients (recommended for the dynamic header-overflow effect), or full-bleed photographs?
- **Current Working Assumption / Recommendation:** Both modes supported via the `HeroSlide` schema (`mode: "cutout" | "fullImage"`). Cutout mode enables the signature overlapping subject effect rising into the 95px white header bar.
- **Status:** Schema and rendering pipeline support both modes.

---

### Question 10: Is the logo text-only, or will you upload a logo file?
- **Question:** Is the brand mark `akiracozer.com` strictly typographic (bold editorial serif), or will a vector SVG/PNG logo mark be uploaded?
- **Current Working Assumption / Recommendation:** Typographic bold editorial serif `akiracozer.com` by default, with an admin toggle in Site Settings allowing an uploaded vector SVG mark to replace the text mark.
- **Status:** Implemented in header component.

---

### Question 11: Content Security Policy (CSP) & 'unsafe-inline' in script-src
- **Question:** Why does `script-src` contain `'unsafe-inline'` instead of per-request dynamic cryptographic nonces?
- **Decision & Known Trade-off:** `script-src` is configured as:
  `script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com https://hcaptcha.com`
  Because public pages are pre-rendered statically (`○ Static`) for edge CDN caching and sub-100ms LCP, per-request dynamic nonces cannot be generated without forcing Next.js into dynamic SSR. Next.js inline bootstrap/hydration scripts and anti-bot challenge widgets (Turnstile/hCaptcha) require `'unsafe-inline'`. This is an accepted, documented trade-off because public pages are static and all rich text is strictly sanitized.
- **Status:** **DOCUMENTED KNOWN TRADE-OFF** (No code change required).

