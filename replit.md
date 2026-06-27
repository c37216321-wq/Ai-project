# ProspectIQ AI

An Enterprise Multi-Agent B2B Customer Discovery Platform. Users define an Ideal Customer Profile (ICP) and 7 AI agents automatically discover, research, score, and recommend high-quality prospects.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/prospect-iq run dev` — run the frontend (port 20659)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `GEMINI_API_KEY` — Google Gemini for AI agents
- Required env: `TAVILY_API_KEY` — Tavily web search (reserved for future agent enhancement)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, shadcn/ui, Framer Motion, Recharts, Wouter
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- AI: Google Gemini (gemini-2.5-flash) via @google/genai
- Validation: Zod (zod/v4), drizzle-zod
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/db/src/schema/` — DB tables: campaigns, prospects, agent_runs, approvals
- `artifacts/api-server/src/routes/` — Express routes (campaigns, prospects, agents, approvals, analytics)
- `artifacts/api-server/src/lib/agents.ts` — Full 7-agent AI pipeline using Gemini
- `artifacts/prospect-iq/src/` — React frontend (pages, components)
- `lib/api-client-react/src/generated/` — Generated React Query hooks
- `lib/api-zod/src/generated/` — Generated Zod validators

## Architecture decisions

- Contract-first: OpenAPI spec gates codegen which gates both frontend hooks and backend Zod validators
- Agent pipeline runs async in background after campaign trigger — status updated via DB polling
- Each of 7 agents has its own Gemini call with a single responsibility and structured JSON output
- Prospects with ICP score ≥60 automatically generate approval queue items
- Dark theme is applied at the HTML element level in App.tsx for full coverage

## Product

- Landing page with platform overview
- Dashboard: campaign stats, top prospects, recent agent activity
- Campaign Builder: ICP form (industry, location, size, revenue, funding, persona, goal)
- Campaign Detail: prospect table, agent run timeline, re-run button
- Prospect List: scored, filterable by campaign/status/score
- Prospect Detail: full company intel, ICP match reasons, decision makers, approve/reject
- Agent Workflow: 7-agent pipeline visualization with live status
- Approval Queue: human review of high-scoring prospects
- Analytics: score distribution charts, industry breakdown, KPI overview

## Gotchas

- After changing openapi.yaml, always re-run codegen before touching frontend or backend
- Agent pipeline is fire-and-forget (async) — campaign status is polled via DB
- Body schema names must be entity-shaped (e.g. CampaignInput not CreateCampaignBody) to avoid Orval TS2308 collision
- Never use console.log in server code — use req.log or logger

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
