# Handoff — Lourenço Matalonga Projects Portfolio

## Status
- **Live URL:** https://lourenco-matalonga.github.io/
- **Repository:** `Lourenco-Matalonga/Lourenco-Matalonga.github.io`
- **Local Path:** `/home/lourencomata/projects/lourenco-matalonga.github.io`
- **Branch:** `main` (clean, all gates passing)

## Architecture & Visual System (v3 — Flat Open-Canvas Dark Minimalism)
- **Positioning:** Open-source builder showcase — free, useful tools built in the open (no freelance/client language; GitHub-first follow & feedback CTA).
- **Anti-Nesting Principle (Max Depth = 1):** Zero cards-inside-cards. Content sits directly on the open `#06070A` dark canvas separated by whitespace and single `1px` hairlines (`border-host-rule`). At most **one** clean `rounded-xl` bordered frame holds each project's interactive instrument or live screenshot.
- **Stack:** Astro 5 (`output: 'static'`), React 19 interactive islands (`client:visible`), Tailwind CSS v4, TypeScript (`strict`), MDX + Zod Content Collections, self-hosted **Geist + Geist Mono** variable fonts, `lucide-react` icons, Vitest + Testing Library.
- **Header & Hero:** Full-width sticky bar with single bottom hairline; left-aligned open-canvas hero with two hairline-separated quick-launch rows (`rhyzlo.com` and `tascasguide.github.io`) beside it on desktop.
- **Open-Canvas Project Showcases:**
  - Separated by single top hairlines; underline `Interactive demo | Live preview` tabs (zero-JS native radio `:has()` switching) sit directly above one `rounded-xl` artifact frame.
  - **Rhyzlo (`rhyzlo.mdx`, `RhyzloRiskModel.tsx`):** One flat obsidian `#081013` instrument panel divided only by hairlines (flush tabs with 2px accent underline, glowing 0–100 XRPL gauge on `0–30 / 31–60 / 61–100` thresholds, 4 signal rows + link to `rhyzlo.com/report`), paired with its 1600px live WebP screenshot.
  - **TascasGuide (`tascasguide.mdx`, `TascasCardModel.tsx`, `AzulejoFrieze.astro`):** One single frame crowned by the real cobalt/white/gold *azulejo* strip; warm paper front (6 real Northern Portugal spots) and deep cobalt-night constellation map back (all **224 real spots** from `tascas-coords.ts` with gold pin drop), paired with its 1600px live WebP screenshot and `Source` link (`TascasGuide/tascasguide.github.io`).
- **Story Pages & Open Footer:** Left-aligned story header, single bordered full-width live screenshot (`isolation: isolate`, `decoding="sync"`), open-canvas prose + interactive model + hairline Next Project row, and full-width open-canvas footer.
- **Remedy Atlas (`remedy-atlas.mdx`):** Flagship entry without an interactive model; 1600px live WebP screenshot only. The app is hosted on the owner's server, not on GitHub Pages; update `url` if it gets its own domain.
- **Scaling:** Drop a new `.mdx` file into `src/content/projects/` matching `src/lib/schema.ts`; `CatalogueTable.astro` activates automatically via `hasIndexOfWorks()`.

## Verification Completed
- `pnpm lint` — exit 0
- `pnpm typecheck` — exit 0 (36 files, 0 errors/warnings)
- `pnpm test` — exit 0 (**60/60 tests passing**, including anti-nesting regression tests inside both models)
- `pnpm build` — exit 0 (4 static pages + sitemap)
- Visual screenshot verification across desktop full-page, 390px mobile, and both story pages.
