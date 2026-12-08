# Handoff — Lourenço Matalonga Projects Portfolio

## Status
- **Live URL:** https://lourenco-matalonga.github.io/
- **Repository:** `Lourenco-Matalonga/Lourenco-Matalonga.github.io`
- **Local Path:** `/home/lourencomata/projects/lourenco-matalonga.github.io`
- **Branch:** `main` (clean, all gates passing)

## Architecture & Concept ("Working Models")
- **Stack:** Astro 5 (`output: 'static'`), React 19 interactive islands (`client:visible`), Tailwind CSS v4, TypeScript (`strict`), MDX + Zod Content Collections, Fontsource variable fonts (`Fraunces` incl. true italics, `Instrument Sans`, `Geist Mono`), Vitest + Testing Library.
- **Design System:** Neutral warm-paper host (`#F6F4EF` / `#16150F`) with dark mode (`#111110` / `#F2F0EA`), 150ms hairline accent bleed on project hover/focus, and inset framed project plates carrying each product's live visual DNA.
- **Above-the-fold Hero + Live Launch Rail:** Two-column hero with `LaunchRail.astro` giving immediate <5s comprehension and direct `rhyzlo.com ↗` / `tascasguide.github.io ↗` launch buttons on desktop and mobile.
- **Flagship Working Models:**
  - `src/components/models/RhyzloRiskModel.tsx`: Interactive XRPL risk-score gauge aligned to Rhyzlo's `0–30 / 31–60 / 61–100` thresholds with 3 clearly labelled illustrative archetypes, animated score + staggered signal checks, keyboard tablist, and link to `https://rhyzlo.com/report`.
  - `src/components/models/TascasCardModel.tsx`: Tactile Northern Portugal *tasca* card topped with the real cobalt/gold *azulejo* frieze (`AzulejoFrieze.astro`), cycling 6 geographically diverse real spots from `tascasguide.github.io`, flipping to a Northern Portugal SVG mini-map plotting all 222 real coordinates (`src/data/tascas-coords.ts`) with direct Google Maps links.
- **Scaling for Future Projects:** Drop a new `.mdx` file in `src/content/projects/` matching `src/lib/schema.ts`. Standard plates and the numbered Museum Catalogue (`CatalogueTable.astro`, with filter chips at 8+ projects) activate automatically via `hasIndexOfWorks()`.

## Deployment & Portability
- **Primary Hosting (Free):** GitHub Pages via `.github/workflows/deploy.yml` (runs lint, typecheck, test, build, and deploys on every push to `main`).
- **CI:** `.github/workflows/ci.yml` runs verification + Docker build/smoke test on PRs and manual dispatch.
- **Portable Self-Hosting:** Multi-stage non-root `Dockerfile` (`node:24-alpine` → `nginxinc/nginx-unprivileged:1.28-alpine` on port 8080) + `docker-compose.yml` + `nginx.conf`.

## Verification Completed
- `pnpm lint` — exit 0 (ESLint zero warnings + Prettier clean)
- `pnpm typecheck` — exit 0 (`astro sync && astro check && tsc --noEmit`, 34 files, 0 errors/warnings/hints)
- `pnpm test` — exit 0 (4 test files, 50/50 tests passing)
- `pnpm build` — exit 0 (4 pages + sitemap; `ModelSlot` bundle 9.31 kB gzip)
- Independent code/a11y/deploy review (Claude Sonnet 5.5) and visual craft/UX review (Claude Fable 5.2), with all findings resolved and visually verified via headless Chromium screenshots.
