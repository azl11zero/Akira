# Akira Cozer: Design Needed Tracker (DESIGN_NEEDED.md)

As required by **Rule 1** and **Section 2 (Issue 8)** of `AGENTS.md`, this document tracks every view, page, and breakpoint where formal design mockups were not provided in the original two desktop screenshots. For these areas, the agent has extended the approved design tokens, high-contrast typography, and parallelogram aesthetic without inventing ungrounded styles.

---

## 1. Missing Viewports (Responsive Specifications)

| Viewport | Missing Specification | Proposed & Implemented Design |
| --- | --- | --- |
| **Tablet (768px - 1024px)** | Header navigation, hero subject placement, tile layout | - Header collapses to hamburger drawer with ARIA dialog semantics.<br>- Search, account, and cart icons remain accessible in the top-right bar.<br>- Hero title font scales to `clamp(2.5rem, 5vw, 3.5rem)`.<br>- Subject cutout scales to 75% height and anchors bottom-right.<br>- Featured Posts tiles display as a 2x2 grid. |
| **Mobile (390px - 767px)** | Header bar, hero stacking, CTA buttons, parallelogram tiles | - Header height remains compact (75px-80px); logo text scales gracefully.<br>- Hero copy centers or left-aligns with clear contrast protection.<br>- CTA buttons (`PLATFORMS`, `SHOP`) expand to full width.<br>- Subject cutout stays in the background with subtle opacity or reduced scale behind content to preserve 4.5:1 text legibility.<br>- Featured Posts parallelogram tiles transition into a horizontal scroll-snap row with touch paging. |

---

## 2. Missing Pages & Extended Sections

| Section / Route | Scope & Purpose | Design Extension Applied |
| --- | --- | --- |
| **About Me** (`/about`) | Biography, convention awards, armorer craftsmanship philosophy, press features | Off-white paper background (`#fbfbfa`), editorial serif headers, timeline ledger with tabular figures, press quotes in high-contrast italic serif. |
| **Portfolio** (`/portfolio`, `/portfolio/[slug]`) | Finished master armor suits, props, convention competition showcases | Minimalist specimen gallery with filter pills (Armor, Helmets, Props). Detailed process notes, hours spent, materials used, and high-resolution lightbox views. |
| **Tutorials / Build Books** (`/tutorials`, `/tutorials/[slug]`) | Step-by-step master fabrication guides (foam beveling, heat forming, LED wiring) | Two-column workshop layout: sticky table of contents and required materials checklist on left; detailed numbered steps with callout warnings on right. Direct link to matching pattern file. |
| **Pattern Shop** (`/patterns`, `/patterns/[slug]`) | Digital vector blueprints (PDF, STL, DXF, SVG) & physical kits | Clean product specimen cards with true-scale 1:1 badge, density tolerances, format breakdown, and direct "Calibrate & Add to Cart" integration. |
| **Scale & Material Calibrator** | Interactive tool for scaling EVA foam/3D print patterns to customer body dimensions | Integrated teaser on Home and dedicated calibrator modal/section. Parallelogram input controls, verified physics formulas (density, time, sheet count), and live estimate updates. |
| **Contact & Commissions** (`/contact`) | Custom prop/armor commission intake and general inquiries | High-contrast form fields with clear borders, project scope selector (Full Armor, Helmet, Prop Weapon), budget range, deadline, and reference file attachment. |
| **Platforms Drawer** (`/platforms` or modal) | Verified social channels and marketplace links | Clean editorial drawer/modal listing verified Akira Cozer channels (Instagram, YouTube, TikTok, Patreon, Discord, Etsy) with quick external link indicators. |
| **Cart & Checkout** (`/cart`, `/checkout`) | Slide-out cart drawer, line items, coupon application, order total, hosted payment modal | 420px slide-out drawer on desktop, full-width on mobile. Itemized breakdown, file format tags, digital vs physical delivery indicators, instant subtotal calculation, secure checkout trigger. |
| **Customer Account** (`/account`) | Customer purchases, download grants with one-time expiring URLs, license keys | Clean tabular order history, download count remaining (e.g. 3 of 5 used), expiring link generator, printable invoice generator. |
| **Admin Panel** (`/admin`) | Full CMS: Hero slides editor, Featured tiles manager, products, orders, site settings, audit log | High-density administrative workspace: live preview pane next to slide/tile editors, KPI cards (Revenue, Orders, AOV, Conversion), order fulfillment toggles. |
| **Legal Pages** (`/terms`, `/privacy`, `/refunds`, `/license`) | Terms of service, digital pattern personal-use license, commercial prop license | Clean legal prose layout with clear clause numbering, table of contents, and plain-language license summary. |
