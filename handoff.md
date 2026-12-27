# Handoff — Lourenço Matalonga Projects Portfolio

## Status
- **Live URL:** https://lourenco-matalonga.github.io/
- **Repository:** `Lourenco-Matalonga/Lourenco-Matalonga.github.io`
- **Local Path:** `/home/ubuntu/Projects/Lourenco-Matalonga.github.io`
- **Projects:** five live flagships (Rhyzlo, TascasGuide, Matalonga Archive, ATLÂNTICO, Remedy Atlas) plus one open-source contribution (`portugalean`, shown in its own `#contributions` section).
- **Branches:** `main` is live at `1322c2e` (`audit-improvements` and `open-topics` merged and deployed). `add-portugalean` adds `portugalean` and is waiting for review/push.

## Architecture & Visual System (v3 — Flat Open-Canvas Dark Minimalism)
- **Positioning:** AI software engineer (owner-stated, 24 Dec 2026) showing open-source work — free, useful tools built in the open (no freelance/client language; GitHub-first follow & feedback CTA).
- **Anti-Nesting Principle (Max Depth = 1):** Zero cards-inside-cards. Content sits directly on the open `#06070A` dark canvas separated by whitespace and single `1px` hairlines (`border-host-rule`). At most **one** clean `rounded-xl` bordered frame holds each project's interactive instrument or live screenshot.
- **Stack:** Astro 5 (`output: 'static'`), React 19 interactive islands (`client:visible`), Tailwind CSS v4, TypeScript (`strict`), MDX + Zod Content Collections, self-hosted **Geist + Geist Mono** variable fonts, `lucide-react` icons, Vitest + Testing Library.
- **Header & Hero:** Full-width sticky bar with single bottom hairline; nav links to Projects, Contact (the footer's `#follow` section) and GitHub; left-aligned open-canvas hero with one hairline-separated quick-launch row per live flagship beside it on desktop. Names and taglines wrap, never truncate; only a short domain is shown.
- **Open-Canvas Project Showcases:**
  - Separated by single top hairlines; underline `Interactive demo | Live preview` tabs (zero-JS native radio `:has()` switching) sit directly above one `rounded-xl` artifact frame.
  - **Rhyzlo (`rhyzlo.mdx`, `RhyzloRiskModel.tsx`):** One flat obsidian `#081013` instrument panel divided only by hairlines (flush tabs with 2px accent underline, glowing 0–100 XRPL gauge on `0–30 / 31–60 / 61–100` thresholds, 4 signal rows + link to `rhyzlo.com/report`), paired with its 1600px live WebP screenshot.
  - **TascasGuide (`tascasguide.mdx`, `TascasCardModel.tsx`, `AzulejoFrieze.astro`):** One single frame crowned by the real cobalt/white/gold *azulejo* strip; warm paper front (6 real Northern Portugal spots) and deep cobalt-night constellation map back (all **224 real spots** from `tascas-coords.ts` with gold pin drop), paired with its 1600px live WebP screenshot and `Source` link (`TascasGuide/tascasguide.github.io`).
  - **Matalonga Archive (`matalonga-genealogy.mdx`, `LineageAstrolabeModel.tsx`)** and **ATLÂNTICO (`atlantico.mdx`, `AtlanticoArcadeModel.tsx`):** interactive model plus live screenshot, same frame rules.
- **Action labels:** `getPrimaryAction` in `src/lib/projects.ts` is the only place that decides them. A domain of up to 24 characters is named (`Visit rhyzlo.com`); a longer one, or a `domainLabel` that is not a domain, becomes a phrase such as `Open the live app`.
- **Images:** captures live in `src/assets/screenshots/` and go through Astro's `sharp` service, which reads the real dimensions and emits 480/800/1120px variants plus a 1200×630 JPEG social card per project. To refresh one, replace the file.
- **SEO:** JSON-LD from `src/lib/structured-data.ts`; sitemap `lastmod` from each project's `updated` date (`src/lib/sitemap.ts`), so set `updated` whenever a project's content changes.
- **Site social card:** `public/og-image.png` is rendered by hand from `scripts/og-image.html` and lists all five projects. Re-render it, and update `socialImage.alt`, when the line-up changes.
- **Story Pages & Open Footer:** Left-aligned story header, single bordered full-width live screenshot (`isolation: isolate`, `decoding="sync"`), open-canvas prose + interactive model + hairline Next Project row, and full-width open-canvas footer.
- **Remedy Atlas (`remedy-atlas.mdx`):** Flagship entry without an interactive model; 1280×853 live WebP screenshot only. The app is hosted on the owner's server, not on GitHub Pages; update `url` if it gets its own domain.
- **Scaling:** Drop a new `.mdx` file into `src/content/projects/` matching `src/lib/schema.ts`; `CatalogueTable.astro` activates automatically via `hasIndexOfWorks()`.

## Verification Completed (24 December 2026, `audit-improvements`)
- `pnpm lint`: exit 0
- `pnpm typecheck`: exit 0 (47 files, 0 errors, 0 warnings)
- `pnpm test`: exit 0 (**93/93 tests**, 9 files)
- `pnpm build`: exit 0 (**7 static pages** + sitemap)
- `docker build --target runtime .`: succeeds, including `sharp` on Alpine
- Headless Chromium: no horizontal overflow, clipped text or console errors on any page at 320, 360, 390, 768 and 1440px, measured with `overflow-x-clip` lifted.

## What the December 2026 audit pass changed
- Fixed the mobile overflow. The plate and story grids had no explicit mobile column, so a long button label widened the whole page; they now use `grid-cols-1`. The TascasGuide controls no longer clip at 320 and 360px.
- Short action labels, a launch rail that never truncates names, a Contact link, and copy that no longer counts or lists two projects.
- Structured data, per-project social cards, a new site card, sitemap dates, touch icon, web manifest and responsive screenshots.
- Split the dense story copy for Matalonga Archive and ATLÂNTICO. No facts changed.

## Open follow-ups
- **ATLÂNTICO test count:** the model footer says `181 tests`; the metrics and story say 714.
- **ATLÂNTICO screenshot** shows an older home page (`Scooter Porto`), not the current sandbox.
- **Remedy Atlas address:** `url` is a raw `sslip.io` IP host, which search engines now also see in the structured data. The owner decides on a domain; with one, set `domainLabel` to it and the button names it.
- **Remedy Atlas subtitle** is long for an eyebrow and wraps on phones.
- **Serif captions** in the Matalonga and ATLÂNTICO models use `font-serif`, which no loaded font provides, so each visitor sees their system serif.
- **Below 390px** the header has no room for Contact beside the name; the footer is still one scroll away.

## Open-topics pass (25 December 2026, `open-topics`)
- **ATLÂNTICO test count:** 714 is correct (`pnpm test` on `atlantico@e34233f`: 27 files, 714 tests). The demo footer's stale "181 tests" now says 714.
- **ATLÂNTICO capture:** re-captured at 1600×1000. The live app still names its first card "Scooter Porto"; the alt text now says so.
- **About section (`/#about`):** role, location and one paragraph, all taken from the owner's GitHub profile bio (AI engineer, Berlin, free open-source web tools). Also feeds `Person.description` and `homeLocation`.
- **Serif demo captions:** `--font-serif` is now an explicit system stack; no webfont is loaded.
- **Remedy Atlas:** subtitle shortened so it no longer wraps on phones. Its URL is still the `sslip.io` host: a real domain needs a DNS record only the owner can create, then `APP_HOST` in the app's `.env`.
- **LinkedIn:** the profile is behind LinkedIn's sign-in wall and could not be read; the owner's GitHub profile links to the same URL.

## Adding `portugalean` (27 December 2026, `add-portugalean`)
- **Dedicated `#contributions` section (`src/components/ContributionList.astro`):** Projects with a `creator` field are partitioned into `contributions` (`isContribution` / `hasContributions` in `src/lib/projects.ts`) and rendered in their own open-canvas `Open-source contributions` section between `#projects` and `#about` (with a `Contributions` nav link in `Header.astro` on `md+`). Your five own flagships stay cleanly separated, and `#index` remains hidden until you add non-flagship projects of your own.
- **Entry (`src/content/projects/portugalean.mdx`):** Backed by a 1600×1000 live capture and the live site's own ivory/charcoal/forest-green palette, with 7 merged PRs on `microchipgnu/portugalean` (`#31`, `#39`, `#44`, `#47`, `#72`, `#74`, `#84`): 199 candidate defect readings (50 + 49 + 50 + 50) against published DRE acts and 3 reference-parser / corpus-rule PRs (`#44`, `#72`, `#74`).
- **Honest contributor attribution:** Added optional `creator` field in `src/lib/schema.ts`. `src/lib/structured-data.ts` emits `author: { "@type": "Person", name: "Luís Freitas" }` + `contributor: { "@id": ".../#person" }`, and `/projects/portugalean/` shows `Created by: Luís Freitas` beside `Role: Contributor (7 merged PRs)` with its back link returning to `/#contributions`.
- **Bonus fix:** Fixed `CatalogueTable.astro` desktop column header alignment (fixed `9rem` Actions track instead of `auto`) so `STATUS` and `YEAR` align with rows whenever `#index` is active.
- **Verification:** `pnpm lint`, `pnpm typecheck`, `pnpm test` (**96/96 tests**, 9 files), `pnpm build` (**8 pages** + sitemap + 1200×630 JPEG card & responsive WebPs).
