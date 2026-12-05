# Roadmap

Snapshot updated on 2026-11-30 (aligned with `docs/PROJECT.md` and `docs/DECISIONS.md`).

## Delivered

- **Phase 0 (Base & `v1.0.0` Polish):** Pure battle math in `engine/`, coverage floor (`>= 95%` lines), `oxlint`, Dependabot, Top Counters Web Worker, `Charge Move 2` support for Poke Genie CSV imports, Playwright smoke test in CI, tagged `v1.0.0`.
- **Phase 1 (Ecosystem Monorepo):** `hiagoyanes/raid-lab` `pnpm` workspaces (`@raid-lab/{data,engine,i18n,ui}`), Astro 6 + React 19 Islands (`apps/web`), Home Hub + `/pt/raids` & `/en/raids`, official `pt-BR` move names from PokeMiners APK (`moves-pt.json`), legacy `/#s=` link preservation, Cloudflare Pages `_headers`, and bilingual sitemap.
- **Phase 2 (Database & Core Tools):** 1,754 static Zero-JS Pokédex species pages per language (`/dex/[id]`, 3,508 total) with 100% IV CP tables, weaknesses, movepools, and 1-click raid links; searchable `/dex`, `/moves`, `/types`; `@raid-lab/engine` modules for PvP Stat Product ranking (`pvpRank.ts`), Power-Up Stardust/Candy/XL calculator (`powerUp.ts`), official `pt-BR`/`en` Search Strings (`searchStrings.ts`), and client-side Canvas `IV Vision` bar reader (`/tools`).
- **Phase 3 (Live Events & Max Lab):** Bilingual `/events` renders a validated ScrapedDuck snapshot, a curated official fallback, and a raid rotation that expires after 48 hours. Bilingual `/max` compares phase damage and estimates a deterministic solo battle with three Pokémon, switching, Max Guard, and Max Spirit. The [Phase 3 CI run](https://github.com/hiagoyanes/raid-lab/actions/runs/46311624431) and the scheduled event snapshot refresh ([PR #7](https://github.com/hiagoyanes/raid-lab/pull/7)) passed Playwright and were merged.
- **Phase 4 (Guides, Newsletter & Engineering Showcase):** Bilingual `/engineering` explains the architecture and verification path. Bilingual `/guides` renders MDX prose and engine examples at build time. A weekly workflow generates an event digest as a draft PR for editorial review. The [Phase 4 CI run](https://github.com/hiagoyanes/raid-lab/actions/runs/46311929127) and the first weekly digest draft ([PR #8](https://github.com/hiagoyanes/raid-lab/pull/8)) passed Playwright and were merged.
- **Governance & Hardening (Master Guide v2.1.1):** Unified authority contract (`AGENTS.md`), `PROJECT.md`, `DECISIONS.md`, `PROGRESS.md`, `CHANGELOG.md`, mechanical fitness functions (`scripts/check-architecture.mjs`), mathematical/oracle invariants (`invariants.test.ts`), Write-Audit-Publish ETL checks (`build-data.mjs --dry-run`), JSON-LD structured data, automated WCAG 2.2 AA scanning (`@axe-core/playwright`) & `320px` reflow verification.

## Ongoing Maintenance

- **Phase 3 maintenance:** Recheck historical Max Battle boss presets when encounters recur. The solo scenario uses explicit assumptions and does not model group battles.
- **Phase 4 maintenance:** Review the weekly digest draft PR generated every Monday after refreshing the event snapshot.

## Upcoming Phases (Strategic Pivot — 100% Static / Zero-Backend `P1` Tactical Planner)

- **Phase R0 (Governance Hygiene & 5-Pillar Tactical Navigation):**
  - Align `docs/PROJECT.md`, `docs/DECISIONS.md` (ADRs 007–009), and roadmap with the Blue Ocean positioning (*Tactical Raid & Max Battle Investment Planner — 100% Web, Zero Login, Zero Overlay, PT-BR/EN*).
  - Consolidate `PortalHeader.astro` into 5 tactical pillars (`This Week`, `Raids`, `Max Battles`, `Tools`, and zero-JS `Database` menu) while keeping all existing SEO routes alive.
- **Phase R1 (Mathematical Truth v2 — Calibrated `eDPS` + Seeded Monte Carlo):**
  - Fix ally-only Mega/Primal boost (remove false self-boost), add Boss STAB, apply expected death energy loss, and introduce calibrated `eDPS` (embedding 2.5s average swap/relobby downtime per life) as the default ranking metric.
  - Replace flat Party Power multipliers with the 18-fast-move party charge model (2–4 players free) and surface automatic **"Moveset shifted by Party Power!"** badges.
  - Add a pure deterministic seeded Monte Carlo discrete simulator (`mulberry32`) in a Web Worker (heterogeneous 6-Pokémon teams, boss energy, Shadow Enrage / 8 Gems, Super Mega shields, win probability, P10–P90 remaining time, and Estimator) plus an inline **"Calculation assumptions"** drawer.
- **Phase R2 (Authentic Visual Identity, Official Type Icons & Pokédex Redesign):**
  - Replace hand-drawn glyphs in `TypeIcon.tsx` with faithful vector versions of the 18 official Pokémon GO type emblems calibrated for WCAG 2.2 AA contrast.
  - Regenerate local sprites at `160×160` WebP with `sharp().trim()` and integrate HD Official Artwork (PokeAPI CDN with instant local fallback) for hero showcases.
  - Redesign `/dex/[id]` in a 2-column PokémonDB/Official Pokédex layout adapted for Pokémon GO (top form/Mega tabs, large artwork, compact 18-type defense matrix, clean evolution chain) and make Raid filters sticky on mobile.
- **Phase R3 (Shareable Lobby Planner & 30-Second Battle Protocol):**
  - Real-group planner (2–4 trainers with custom levels/teams, Mega/Primal lobby boost, Friendship, Weather, Party Power 2–4) with shareable `#s=` URL and client-side Canvas PNG card for WhatsApp/Discord.
  - Visual **"30-Second Battle Protocol"** card at the top of special bosses (Super Mega gray-shield bug/revive rule, Shadow Enrage 8-Gem rule, Max Battle 3s swap rule).
- **Phase R4 (Investment ROI Planner & Zero-Friction Box):**
  - Lightweight `localStorage` Pokébox (2-click add, Poke Genie CSV import, accountless JSON/link export) + 1-click Pokémon GO Search String generator (`@1...,@2...` or species list).
  - Meta Coverage Index and marginal ROI simulator comparing Lv. 30 → 40 vs. Lv. 40 → 50 per Stardust, Candy XL, and Elite TM spent.
- **Phase R5 (Max Battle Tactical Studio — Dmax / Gmax):**
  - Visual 3-slot rotation builder by role (**0.5s Meter Charger / Tank → Support Guard/Spirit → Max Phase Attacker**) explaining the 3-second swap window and ~6-minute enrage.
  - Automatic Dmax → Gmax future-proofing powercreep alerts and total cost calculator (Max Particles + Candy + Candy XL + Stardust).
- **Phase R6 (Actionable Weekly Digest Portal & Offline Field PWA):**
  - Upgrade `weekly-digest.yml` to publish an actionable bilingual **"This Week's Plan"** view (Free vs. Premium Pass verdicts, best Raid Hour Mega for Candy XL, and 1-click weekly counter Search String).
  - Installable offline-first Field PWA Service Worker caching the app shell, engine, and local sprites.

## Deferred Phases (Requires Backend — Escalates to `P2`)

- **Phase 9 (Optional Accounts, Cloud Sync & Community Forum — deferred):** Opt-in OAuth (Google/Discord), versioned cloud team sync, and moderated forum with server-side row-level authorization (`D6.02`) and full LGPD inventory (`D6.08`). Deferred while the zero-cost static architecture delivers the core player value.

## Phase 3 Sources

- [ScrapedDuck](https://github.com/bigfoott/ScrapedDuck) republishes [Leek Duck](https://leekduck.com/) event and raid data. Refresh at build-maintenance time only. Keep the last valid snapshot when a feed is unavailable; link to the original rotation when it is stale.
- [Max Battle Tests](https://github.com/MocTalox/Max-Battle-Tests#max-battles-boss-stats-values) provides measured boss HP and effective defense CPM. [The community configuration history](https://docs.google.com/spreadsheets/d/1gz_e_8JUyOmt3M6wZvTvw5__lhGNdYhnAR3wtdbpTyg/edit) tracks encounter versions. The [official Max Battles guide](https://scopelyexplore.helpshift.com/hc/en/5-pokemon-go/faq/1214-max-battles-and-catching-max-pokemon/) documents the three-turn phase. The selected bosses are historical presets.
