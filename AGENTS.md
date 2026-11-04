# Akira Cozer: Antigravity Build Guideline (AGENTS.md)

This file contains Sections 1 to 3 of the Akira Cozer Build Guideline, serving as the governing workspace rules for all AI coding agents working on `akiracozer.com`.

---

## 1. Non-Negotiable Rules for the Agent

1. **Match the supplied design.** Do not restyle, add gradients or cards of its own, or swap fonts. Where no design exists (About, Portfolio, Tutorials, Contact, shop pages, account, admin), extend the same tokens and components, and list each such page in `DESIGN_NEEDED.md`.
2. **No generated, stock or preset pictures anywhere**: not in code, seed data, empty states, social cards or tests. Every image on the site comes from an admin upload. The anime character art in the mockup's Featured tiles must **not** ship.
3. **No hardcoded content.** Every text, image, link, color, menu item and price is editable in the admin. Code holds structure and neutral empty-state labels only.
4. **Real routes and real auth.** No hash routes for `/account` or `/admin`. The server is the source of truth for prices, stock, roles and download rights.
5. **Security first** (section 11) and **WCAG 2.2 AA** accessibility.
6. **No secrets in the repository.** Use environment variables and provide `.env.example`.
7. **Small, reviewable commits** with tests for every feature.

---

## 2. What the Two Screens Show (Design Intake)

Measurements are approximate, read from a 1672 px wide screenshot. The agent must verify them against the exported design file.

| Element | Specification |
| --- | --- |
| Header | White bar, about 95 px tall. Logo text `akiracozer.com` (bold serif, left). Nav: HOME (active, red), SHOP (dropdown), CATEGORIES (dropdown), ABOUT, FEATURED, CONTACT. Right side: search, account, cart with red count badge |
| Hero | About 507 px tall. Dark theme gradient. Left: huge white serif title AKIRA COZER, subtitle "Cosplay • Designing • Propmaking" with a thin line on each side, then two white rectangular buttons (PLATFORMS, SHOP) |
| Hero subject | Transparent cutout of the cosplayer on the right, bottom-anchored, and the head or prop **rises above the hero into the header bar** |
| Slide 1 theme | Navy to near-black ground with teal glow, blue accent |
| Slide 2 theme | Black to deep red ground, red accent |
| Featured Posts | Heading in dark red serif on the left, "View All" with arrow top right. Four **parallelogram tiles** (slant about 20 degrees), each with an uppercase label bottom-left and a white circular arrow button. Labels: NEW COSPLAY, BROWSE PATTERNS, TUTORIALS, FEATURED |
| Tile colors | Tiles take the slide's accent: blue on slide 1, red on slide 2 |

**Layer stack for the landing area** (header and hero share one stacking context):

```
z0  hero background (slide gradient or image)
z1  header bar (white)
z2  subject cutout (may overflow upward over the header bar)
z3  logo, nav, icons (always clickable) and hero copy + buttons
```

The subject layer must have `pointer-events: none` so it never blocks navigation.

### Design issues to fix while building

| # | Issue in the mockup | Fix |
| --- | --- | --- |
| 1 | The slider control at bottom-left of the hero is nearly invisible (dark on dark) | Redesign as a visible progress bar with dots and a pause/play button (section 4) |
| 2 | Slide 1's fourth tile has a different shape and rounded corners; TUTORIALS has a dark box behind its label | One tile component, one shape. Labels sit on a scrim only when an image exists |
| 3 | PLATFORMS and SHOP buttons differ in width and height | Same height and padding, defined hover, focus and pressed states |
| 4 | "PLATFORMS" is ambiguous | Treat as a link list to social/sales platforms (Instagram, TikTok, YouTube, and so on), editable in admin. Confirm in `OPEN_QUESTIONS.md` |
| 5 | Portfolio and Tutorials are missing from the nav | Add them, or group under a dropdown. Required sections: About Me, Portfolio, Tutorials, Patterns, Featured, Contact |
| 6 | Heading "FEATURED POSTS" stays red on the blue slide | Let it follow the slide accent, with an automatic contrast guard (falls back to dark ink if below 4.5:1 on white). Confirm with the designer |
| 7 | Tiles show copyrighted anime characters | Replace with admin-uploaded images only (section 5) |
| 8 | No tablet or mobile designs | Agent proposes responsive behavior (below), logged in `DESIGN_NEEDED.md` for your approval |

**Responsive behavior to propose:** below 1024 px the nav collapses to a hamburger drawer; the hero title shrinks with `clamp()`, the subject sits bottom-right behind the text at reduced scale; buttons stack full width at 390 px; Featured tiles become a horizontal scroll-snap row.

---

## 3. Design Tokens

The agent samples exact values from the design files. Indicative values (approximate):

```css
:root {
  --ink: #111;                 /* body text */
  --paper: #fff;               /* header and page ground */
  --brand-red: #8f0f0f;        /* headings, active nav, cart badge */
  --slide-bg-from: #0a1a4a;    /* set per slide */
  --slide-bg-to:   #120a35;
  --slide-accent:  #0a1b8c;    /* tiles, line accents; slide 2 is a deep red */
  --slide-on-accent: #fff;
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --dur-slide: 900ms;
  --dur-ui: 250ms;
}
@property --slide-bg-from { syntax: '<color>'; inherits: true; initial-value: #000; }
@property --slide-bg-to   { syntax: '<color>'; inherits: true; initial-value: #000; }
@property --slide-accent  { syntax: '<color>'; inherits: true; initial-value: #000; }
```

Registering the colors with `@property` lets the browser animate the gradient and tile colors smoothly when the slide changes (plain gradients cannot be transitioned).

**Typography:** the logo, hero title, nav, labels and section headings use a high-contrast serif that must be matched to the design file (do not guess; candidates include Playfair Display or Libre Caslon if the source is unknown). Body copy font is decided by the designer. Load fonts with `next/font`, with fallbacks.
