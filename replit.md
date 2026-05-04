# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## ImpactAlpha App (`artifacts/impact-alpha`)

Premium 4-page React + Vite app for evidence-based charitable giving.

### Design System
- **Theme**: Dark fintech — background `#060a06`, cards `#0a1209`
- **Primary accent**: Electric green `#22d07a` with glow effects
- **Gold accent**: `#f5c400` (good charities)
- **Red accent**: `#ff4553` (poor charities)
- **Fonts**: Syne (display/headers, font-display class), Inter (body)
- **Key CSS classes**: `ia-card`, `sroi-badge`, `sroi-badge-gold`, `sroi-badge-red`, `dot-grid`, `text-gradient-green`, `card-hover-green`

### Charity Data
- `src/data/charities.json` — 38 charities with `sroi_multiplier` field
- SROI multiplier = effectiveness vs. sector average (AMF=27x, Evidence Action=100x, SCI=80x)
- Sort default: by `sroi_multiplier` descending

### Key Pages
- `LandingPage.tsx` — Hero (animated count-up 1→100×), Dollar Race scrolling animation (shows 4 charities filling up), How It Works, Stats, Hall sections
- `CharityExplorer.tsx` — Dark card grid, SROI as multiplier badge, compare modal, sort by Impact Multiplier
- `DonationAllocator.tsx` — 2-step dark form, pie chart (Recharts), ImpactComparisonPanel, RandomCharityComparePanel
- `About.tsx` — Research sections, perception gap, methodology, FAQ
- `Navbar.tsx` — Glass-blur on scroll, green CTA button
- `Footer.tsx` — Dark theme, green brand accent
