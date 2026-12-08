# Handoff — Lourenço Matalonga Projects Portfolio

## Status
- **Live URL:** https://lourenco-matalonga.github.io/
- **Repository:** `Lourenco-Matalonga/Lourenco-Matalonga.github.io`
- **Local Path:** `/home/lourencomata/projects/lourenco-matalonga.github.io`
- **Branch:** `main` (clean, all gates passing)

## Architecture & Visual System (v2 — Dark-First Craft)
- **Positioning:** Open-source builder showcase — free, useful tools built in the open (no freelance/client pitching; GitHub-first follow & feedback CTA).
- **Stack:** Astro 5 (`output: 'static'`), React 19 interactive islands (`client:visible`), Tailwind CSS v4, TypeScript (`strict`), MDX + Zod Content Collections, self-hosted **Geist + Geist Mono** variable fonts, `lucide-react` icons, Vitest + Testing Library.
- **Dark-First Design System:** Deep obsidian surfaces (`#06070A` canvas, `#0C0E14` surface, `#131620` chips), concentric rounded radii (`8/12/14/16/20/28px`), 1px specular top edges, pointer-tracked subtle spotlight sheen (`src/scripts/spotlight.ts`), and dark-by-default theme boot (`theme-v2` localStorage key, explicit Light mode toggle supported). Zero AI-slop gradients, zero purple blobs, zero italics, zero Unicode arrow fallbacks.
- **Floating Glass Header & Centered Hero + Live Launch Dock:** Immediate above-the-fold comprehension and 1-click launch tiles for `rhyzlo.com` and `tascasguide.github.io` on desktop and mobile.
- **Alternating Flagship Showcases with Dual-Mode Stage:**
  - Zero-JS CSS `:has()` segmented toggle (`Interactive demo` | `Live preview`) sharing a single grid cell (zero CLS) with real 1600px WebP screenshots (`public/screenshots/rhyzlo-live.webp`, `public/screenshots/tascasguide-live.webp`).
  - **Rhyzlo (`rhyzlo.mdx`, `RhyzloRiskModel.tsx`):** Obsidian `#081013` + `#28AAB8` teal bloom, interactive XRPL 0–100 radial risk gauge aligned to `0–30 / 31–60 / 61–100` thresholds across 3 clearly labelled illustrative archetypes, animated count-up + staggered on-chain signal checks, direct link to `https://rhyzlo.com/report`.
  - **TascasGuide (`tascasguide.mdx`, `TascasCardModel.tsx`, `AzulejoFrieze.astro`):** Mediated by a `#0A1030` cobalt-night stage with the live site's real white-rhombi-on-cobalt + gold-dot *azulejo* band so lamp-lit cream paper never touches obsidian. Cycles 6 real spots across Northern Portugal and flips to a deep cobalt-night constellation map plotting all **224 real spots** (`src/data/tascas-coords.ts`) with a gold pin drop, plus `Source` link to `https://github.com/TascasGuide/tascasguide.github.io`.
- **Story Pages (`/projects/[slug]`):** Centered hero with top aura, full-width live screenshot on a tinted night plinth, 36px metrics strip, sticky facts rail + clean prose, `"Try it"` interactive model shell, and spotlight Next Project card.
- **Social Preview:** Dark-first `public/og-image.png` (`1200×630`) rendered with self-hosted Geist & Geist Mono fonts.
- **Scaling:** Drop a new `.mdx` file into `src/content/projects/` matching `src/lib/schema.ts`; standard plates and `CatalogueTable.astro` activate automatically via `hasIndexOfWorks()`.

## Deployment & Portability
- **Primary Hosting (Free):** GitHub Pages via `.github/workflows/deploy.yml` (runs lint, typecheck, test, build, and deploys on every push to `main`).
- **CI:** `.github/workflows/ci.yml` runs verification + Docker build/smoke test on PRs and manual dispatch.
- **Portable Self-Hosting:** Multi-stage non-root `Dockerfile` (`node:24-alpine` → `nginxinc/nginx-unprivileged:1.28-alpine` on port 8080) + `docker-compose.yml` + `nginx.conf`.

## Verification Completed
- `pnpm lint` — exit 0
- `pnpm typecheck` — exit 0 (37 files, 0 errors/warnings)
- `pnpm test` — exit 0 (58/58 tests passing)
- `pnpm build` — exit 0 (4 pages + sitemap)
- Independent code/a11y/regression review by Claude Sonnet 5.5 (zero must-fix issues) + visual inspection across desktop, mobile, story pages, and dark OG preview.
