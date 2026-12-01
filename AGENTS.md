# Akira Cozer: Build Guidelines & Rules

## GUARDS
1. Work only in the existing Next.js app. No static prototypes, mock admins, or client-only state for server data.
2. No invented content: no sample products, images, copy, legal text, links or constants. Empty = hidden or neutral empty state. User-supplied design assets & commands take precedence.
3. No design-specific fallbacks in code. Missing required data = validation error (except user-supplied design static).
4. Use maintained libraries for auth, payments, sanitizing, uploads. Never hand-roll crypto or sessions.
5. Money = integer cents. Prices, stock, roles, ownership are checked on the server on every request.
6. Dev/test-only routes are excluded from production builds.
7. Report only measured results. Never defend warnings; list them. Never compare a value with itself.
8. Do exactly the listed scope. No extra features, pages, docs or screenshots. Don't re-read or re-verify earlier phases.
9. If a decision is missing, stop and ask in the report. Do not choose defaults.
10. Final report: max 15 lines, one line per numbered requirement as done / not done / changed. No logs or file contents.
11. Security defaults: Secure+HttpOnly cookies, rate limit every public POST, sanitize CSV cells (= + - @), check uploads by magic bytes, no 'unsafe-eval' in production CSP.
12. Tests: Chromium only unless told. Add only the tests listed. Never fake clocks or results without saying so.
13. Admin freeze rule: Do NOT modify admin code (`app/admin`, `Admin*` components, admin actions, validators). No schema or migration changes, no import scripts, no new file routes, no sample content outside the dev preview.

## Non-Negotiable Rules
1. **Match supplied design:** Extend tokens/components for missing pages; log in `DESIGN_NEEDED.md`.
2. **Zero preset/stock/generated pictures:** Seed & code must have 0 pictures. Images come only from admin upload.
3. **Zero hardcoded content:** All texts, links, prices, menus, and calibrator constants are admin-editable.
4. **Real routes & real auth:** No hash routes. Server source of truth for prices, stock, roles, download rights.
5. **Security first & WCAG 2.2 AA:** Baseline headers, rate limiting, lockout, mandatory admin TOTP, audit logs.
6. **No secrets in repo:** Use env vars (`.env.example`).
7. **Strict ownership:** Orders and downloads bound strictly to authenticated `userId`, never linked by email match.
8. **Small reviewable commits** with tests for every feature.

## Design & Typography Tokens
- **Display Type:** DM Serif Display (400 only, font-synthesis: none, never bold). Body: DM Sans.
- **Tokens:**
  `--ink: #111; --paper: #fff; --brand-red: #8f0f0f;`
  `--slide-bg-from` / `--slide-bg-to`: data-driven gradients registered via `@property`.
  `--slide-accent`: dynamic accent for parallelogram tiles and highlights.
  `--ease-out: cubic-bezier(0.22, 1, 0.36, 1); --dur-slide: 900ms; --dur-ui: 250ms;`

## Layout & Components
- **Layer stack:** z0 (hero ground/glow) < z1 (header bar) < z2 (subject cutout, pointer-events: none) < z3 (nav, copy, CTAs).
- **Responsive:** <1024px hamburger drawer; clamp hero title; buttons stack full-width at 390px; tiles scroll-snap.
- **Hero Slideshow:** 10s interval, pause on hover/focus/hidden tab/reduced-motion. 4 parallelogram tiles (slant ~20deg).
