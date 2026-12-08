# lourenco-matalonga.github.io — Project Agent Rules

Inherits full global rules and quota pacing from `~/.config/agents/GLOBAL_RULES.md`.

## Project Operating Team (4-Role Frontier Setup)

When orchestrating in T3 Code (`delegate_task`):
- **Orchestrator**: `antigravity_2` + `gemini-4-neon` (`thought_level: "high"`, escalate to `"xhigh"` for hard/high-stakes work). Fallback: `claudeAgent` + `claude-fable-5-2`.
- **Builder**: `claudeAgent` + `claude-opus-5-5` (`effort: "medium"` for fast small tasks, `"high"` for feature builds, `"xhigh"`/`"max"` for hard implementation). Lighter routine work: `claude-sonnet-5-5`; Gemini fallback: `gemini-4-neon`/`gemini-4-carbon`.
- **Designer & Advisor**: `claudeAgent` + `claude-fable-5-2` (`effort: "high"` / `"xhigh"`). Owns ALL non-trivial UI/UX design, layout/visual craft, architecture decisions, and high-stakes escalation. Never let Neon improvise complex UI design alone.
- **Reviewer**: `claudeAgent` + `claude-sonnet-5-5` (`effort: "high"` standard, `"medium"` fast check), `claude-fable-5-2` (`effort: "xhigh"` deep audit), or cross-family `antigravity_2` + `gemini-4-carbon`/`gemini-4-neon`. Run an independent review on every meaningful slice before calling it done. Never auto-call Venice API (Venice is opt-in only for abliterated/uncensored models).
- **Scout / Mechanical**: `antigravity_2` + `gemini-4-hydrogen` or `claudeAgent` + `claude-haiku-5-5` (scouting/logs, renames, boilerplate, lint fixes).

*(In standalone CLI sessions without T3 delegation tools, apply the same quality bar, worktree discipline, and `handoff.md` practices directly.)*

## Delegation & Worktree Discipline

- Call `orchestrator_capabilities` once per thread before the first `delegate_task`. Always specify an explicit `target: { providerInstanceId, model, options? }`.
- **Verify Git + commit clean checkpoints before fanning out**: `isolation: "worktree"` starts from the parent commit (untracked/uncommitted files stay out). Commit `AGENTS.md`, `CLAUDE.md`, `handoff.md`, and prerequisites before launching worktree children.
- **Non-Git workspaces**: Initialize Git with an initial commit first (`git init -b main`) OR serialize all edits with a single writer in `isolation: "shared"`. Never run concurrent writers in `shared`.
- **Isolate concurrent or risky writers**: In Git repos, always pass `isolation: "worktree"` for 2+ parallel writers or risky/large builds. Never run `git worktree add` manually or ask a child to create a worktree.
- Read-only reviewers (Sonnet/Fable/Gemini), scouts, and advisors (Fable) stay in `isolation: "shared"` and do NOT spawn subagents, start the takeover loop, or edit `handoff.md`.
- Every child report starts with: **model used, why, and tokens/cost if visible**.

## Delivery Bar ("Boil the Ocean" / $100M Standard)

- **Living handoff**: Top-level orchestrators read `handoff.md` at session start, verify against actual code/tests, and update `handoff.md` at every milestone and before handing off. *(Distinct from Matt Pocock's `handoff` skill, which writes a temp session summary to `$TMPDIR`/`/tmp`.)*
- **Production-ready for real users**: End-to-end working features, clean/maintainable/optimized code, strong UX/reliability/performance/security — never a demo.
- **Outperform competition**: Research real best-in-class competitors in this product's category and match or exceed them on the dimensions that matter most to users while preserving unique strengths.
- **Authority**: Challenge weak existing patterns/rules, remove outdated/unused/low-value code, and refactor/optimize aggressively to raise quality.
- **Skills**: Use `finish-line` for project takeovers & `/goal` drives; use Matt Pocock's `grill-with-docs` or `wayfinder` whenever direction, architecture, priorities, or "done" needs clarity (`/mattpocock-skills:<name>` in Claude Code; direct name in Antigravity/OpenCode).
- **Loop per task**: Plan (Neon) → Design if UI/arch (Fable) → Build (Opus, in worktrees when parallel) → Review (Sonnet / Fable / Gemini cross-family) → Refine & verify until $100M bar is met. Escalate complex/high-stakes work to higher thinking/effort levels or Fable takeover.

## Engineering & Quality Gates

- Default stack: TypeScript (`strict`, ESM, Node 24+), `pnpm` (`pnpm-workspace.yaml` for `allowBuilds`), Fastify + zod, PostgreSQL 18 (`db/migrations` tracked in `schema_migrations`), multi-stage non-root Docker + `docker compose`, vitest (unit + real Postgres integration tests when touching SQL), GitHub Actions CI.
- Required before "done": run this repository's real lint, typecheck, test, build, and runtime smoke gates (default TS service: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, and `docker compose up --build`). Report exact commands run.
