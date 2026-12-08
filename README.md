# Working Models — Lourenço Matalonga

The projects portfolio of Lourenço Matalonga, live at
[lourenco-matalonga.github.io](https://lourenco-matalonga.github.io).

Each project is presented as an editorial "plate" in its own product colours, with a
direct link to the live product and a case study page.

## Stack

Astro 5 (static) · React 19 islands · Tailwind CSS v4 · MDX + Zod content collections ·
self-hosted Fraunces / Instrument Sans / Geist Mono · Vitest + Testing Library.

## Develop

```sh
pnpm install
pnpm dev          # http://localhost:4321
```

| Command          | What it does                                |
| ---------------- | ------------------------------------------- |
| `pnpm lint`      | ESLint (zero warnings) + Prettier check     |
| `pnpm typecheck` | `astro sync`, `astro check` and `tsc`       |
| `pnpm test`      | Unit tests, including content schema checks |
| `pnpm build`     | Static build into `dist/`                   |
| `pnpm format`    | Format everything with Prettier             |

## Adding a project

Create `src/content/projects/<slug>.mdx`. Frontmatter is validated against
`src/lib/schema.ts` at build time and in `pnpm test`. The `tier` decides placement:
`flagship` and `standard` projects get a full plate, and every project appears in the index.

## Deploy

- **GitHub Pages:** pushing to `main` runs `.github/workflows/deploy.yml`, which lints,
  typechecks, tests, builds and publishes `dist/`. Set _Settings → Pages → Source_ to
  _GitHub Actions_.
- **Container:** `docker compose up --build` serves the site from an unprivileged nginx on
  <http://localhost:8080>.
