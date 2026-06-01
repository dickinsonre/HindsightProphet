# Hindsight Prophet

> *"Hindsight is 20/20."*

**Hindsight Prophet** is an AI-powered oracle application that analyzes engineering ideas, system designs, and infrastructure questions through multiple expert AI perspectives — then synthesizes them into a unified consensus and actionable implementation roadmap. Built for engineers, planners, and decision-makers who need evidence-based, multi-angle insight before committing to a path.

Live app: [replit.com/@robertdickinson/HindsightProphet](https://replit.com/@robertdickinson/HindsightProphet)

---

## Table of Contents

- [Features](#features)
- [AI Council Personas](#ai-council-personas)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [API Reference](#api-reference)
- [Environment Variables](#environment-variables)
- [Getting Started](#getting-started)
- [Usage Modes](#usage-modes)
- [Embeddable Oracle API](#embeddable-oracle-api)
- [Database Schema](#database-schema)
- [UI / Design System](#ui--design-system)
- [Portfolio Integration](#portfolio-integration)
- [Recent Changes](#recent-changes)

---

## Features

- **Multi-Persona AI Analysis** — 4 standard or 6 full-council AI personas analyze every query in parallel, each from a distinct expert vantage point
- **Confidence Levels & Citations** — Each persona returns a `HIGH / MEDIUM / LOW` confidence rating and 3–5 source citations
- **Prophet Synthesis** — A final "The Prophet" call combines all persona outputs into a unified consensus with an implementation roadmap
- **Comparison / Versus Mode** — Evaluate two competing options (e.g., SWMM vs InfoSWMM) side-by-side with per-persona verdicts (A / B / DEPENDS) and a Final Verdict tally bar
- **Model-Aware Mode** — Paste an `.inp` file header or model summary; the app auto-parses nodes, links, subcatchments, rain gages, outfalls, storage units, pumps, calibration date, and software version, then injects that context into the Oracle query
- **Oracle Journey** — Persistent session history stored in the database. The welcome screen shows a numbered timeline of past sessions with dates, topics, key recommendations, and expandable follow-up prompts
- **Strategic Roadmap Aggregation** — "View My Strategic Roadmap" compiles all past implementation roadmaps into a single exportable strategic plan
- **Embeddable Oracle API** — A `POST /api/oracle/ask` endpoint lets any external app query the council programmatically
- **Oracle Performance Panel** — Live stats dashboard: response time, perspectives per query, word count, roadmap steps, live query count, and domains covered
- **Share / Export** — Copy full analysis, share with team, or copy just the roadmap
- **Atmospheric UI** — Animated constellation canvas background, floating crystal ball, typewriter tagline, breathing persona icons, and glowing CTAs

---

## AI Council Personas

| Persona | Mode | Focus Area | Visual Identity |
|---|---|---|---|
| **The Architect** | Standard | Technical scalability and structural integrity | Steel / Cyan / Monospace |
| **The Historian** | Standard | Historical patterns and lessons from past failures | Amber / Serif |
| **The Innovator** | Standard | Emerging technology and future-proof solutions | Emerald / Lime / Monospace |
| **The Skeptic** | Standard | Cost-benefit analysis and hidden risks | Red / Bold |
| **The Regulator** | Full Council | EPA compliance and regulatory frameworks | Violet |
| **The Operator** | Full Council | Field operations and maintenance reality | Orange |

The **Standard Council** runs 4 personas in parallel; toggling **Full Council** adds The Regulator and The Operator for a 6-persona analysis. Each persona is constrained to 4,000 tokens, and the Prophet synthesis call uses an 8,000-token limit.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend framework | React 18 + TypeScript |
| Build tool | Vite |
| UI components | shadcn/ui (Radix UI primitives) |
| Styling | Tailwind CSS v4 + CSS variables |
| Animations | Framer Motion |
| State / server state | React hooks + TanStack React Query |
| Routing | wouter |
| Forms / validation | React Hook Form + Zod |
| Backend framework | Express.js + TypeScript (Node.js) |
| AI provider | Google Gemini 2.5 Pro via OpenRouter |
| AI client | OpenAI SDK (pointed at OpenRouter base URL) |
| Database | Neon Serverless PostgreSQL (WebSocket) |
| ORM | Drizzle ORM + Drizzle Kit |
| Fonts | Google Fonts — Cinzel (display), Space Mono |
| Icons | Lucide React |

---

## Project Structure

```
HindsightProphet/
├── client/               # React frontend (Vite)
│   └── src/
│       ├── components/   # UI components (persona cards, oracle panel, etc.)
│       ├── hooks/        # Custom hooks (use-mobile, use-toast)
│       └── pages/        # Route pages
├── server/               # Express backend
│   ├── index-dev.ts      # Dev entry (Vite middleware + HMR)
│   ├── index-prod.ts     # Production entry (static file serving)
│   └── routes.ts         # API route handlers + runCouncil() logic
├── shared/               # Shared TypeScript types / schemas
├── attached_assets/      # Sample analysis assets
├── drizzle.config.ts     # Drizzle ORM configuration
├── vite.config.ts        # Vite build config
├── vite-plugin-meta-images.ts  # Custom plugin for OpenGraph meta tags
├── components.json       # shadcn/ui component registry
├── tsconfig.json
└── package.json
```

---

## API Reference

### `POST /api/prophecy`
Main UI endpoint. Submits an idea for full council analysis.

**Request body:**
```json
{
  "idea": "Should I migrate from SWMM5 to ICM SWMM for a combined sewer project?",
  "councilMode": "standard"
}
```

**Response:** Full structured analysis with persona responses, consensus, and implementation roadmap. Results are stored to the database.

---

### `POST /api/oracle/ask`
Embeddable API for cross-app integration.

**Request body:**
```json
{
  "question": "Which topology is best for flat terrain?",
  "context": {
    "app": "topo-wizard",
    "topology": "hexagonal",
    "nodes": 48,
    "betti_0": 1,
    "betti_1": 3
  },
  "councilMode": "standard"
}
```

**Response:** Structured JSON with `perspectives` (including `confidence` and `sources`), `consensus`, `implementationRoadmap`, and metadata.

---

### `GET /api/oracle/health`
Returns API status, available personas, and endpoint documentation.

---

### `GET /api/prophecies`
Retrieves recent prophecies stored in the database (ordered by date descending).

---

### `GET /api/journey`
Returns structured Oracle Journey data — all past sessions with dates, topics, and key recommendations.

---

### `GET /api/prophecy/:id`
Returns detail for a single session including the full implementation roadmap and follow-up prompts.

---

### `GET /api/stats`
Returns live performance stats: total query count, response time metrics, and domain coverage.

---

## Environment Variables

| Variable | Description |
|---|---|
| `AI_INTEGRATIONS_OPENROUTER_API_KEY` | OpenRouter API key for accessing Google Gemini 2.5 Pro |
| `DATABASE_URL` | Neon serverless PostgreSQL connection string (WebSocket-compatible) |

> **Note:** The application exclusively uses Google Gemini 2.5 Pro via OpenRouter. No other AI providers are configured.

---

## Getting Started

### Prerequisites
- Node.js 18+
- A [Neon](https://neon.tech) PostgreSQL database
- An [OpenRouter](https://openrouter.ai) API key with Gemini 2.5 Pro access

### Installation

```bash
# Clone the repository
git clone https://github.com/dickinsonre/HindsightProphet.git
cd HindsightProphet

# Install dependencies
npm install

# Set environment variables
export DATABASE_URL="your-neon-postgres-url"
export AI_INTEGRATIONS_OPENROUTER_API_KEY="your-openrouter-key"

# Run database migrations
npm run db:push

# Start development server
npm run dev
```

The app runs on `http://localhost:5000` by default (Vite dev server with Express API on the same port via Vite middleware).

### Production Build

```bash
npm run build
npm start
```

---

## Usage Modes

### Standard Query
Type any engineering question, design decision, or infrastructure problem. Select **Standard** (4 personas) or **Full Council** (6 personas) and click the oracle button to receive parallel multi-perspective analysis.

### Comparison / Versus Mode
Toggle **Comparison Mode** to evaluate two competing options. Each persona delivers a structured Option A vs. Option B analysis with a verdict badge. A synthesized **Final Verdict** tally bar shows the council's collective lean.

### Model-Aware Mode
Click the **Model Context** input panel and paste an SWMM5 `.inp` file header or a model summary. The app auto-parses:
- Node, link, and subcatchment counts
- Rain gages, outfalls, storage units, and pumps
- Calibration date and software version

Once active, the query button reads **"Get Model-Specific Advice"** and all persona prompts are augmented with the parsed model context.

### Prompt Templates
Pre-built templates organized by category:
- **Migration** — Transitioning between modeling platforms
- **Model Management** — Calibration, versioning, and QA/QC
- **Technology** — Tool selection and integration decisions
- **Infrastructure** — Design approaches and system resilience

---

## Embeddable Oracle API

Any app in the portfolio can call the Oracle council via the `/api/oracle/ask` endpoint without a browser UI. Use this to embed AI multi-perspective advice directly into other tools such as:

- **Model Explorer** — Get advice on model interpretation results
- **Topo Network Wizard** — Query optimal topology configuration
- **SWMM5 Web Engine** — Receive simulation-specific guidance
- **SingingPoreRain** — Connect rainfall analysis to advisory output

Pass optional `context` fields to give the personas structured metadata about the calling app and current state. The council responds with the same structured JSON as the main UI analysis.

---

## Database Schema

Managed via Drizzle ORM with Neon PostgreSQL.

### `prophecies`
| Column | Type | Description |
|---|---|---|
| `id` | serial PK | Auto-incrementing primary key |
| `idea` | text | The user's original query or idea |
| `responses` | jsonb | Array of persona responses with `confidence` and `sources` |
| `consensus` | text | Synthesized Prophet consensus text |
| `roadmap` | text | Implementation roadmap steps |
| `created_at` | timestamp | Query timestamp |

### `users`
| Column | Type | Description |
|---|---|---|
| `id` | serial PK | User ID |
| `username` | text | Username |
| `password` | text | Hashed password |

> Authentication is scaffolded but not actively used in the current main flow.

Run `npm run db:push` to apply schema changes via Drizzle Kit.

---

## UI / Design System

The interface uses a **dark cyber-oracle aesthetic** with:

- **Color palette** — Deep slate backgrounds, gold/amber accents, persona-specific accent colors
- **Typography** — Cinzel (display/headings), Space Mono (code/monospace), system sans-serif (body)
- **Animations** — Framer Motion for persona card entrance animations, crystal ball float, and typewriter tagline
- **Background** — Animated constellation/network canvas rendered via `<canvas>`
- **Persona cards** — Each card uses its persona's unique color, font weight, and border treatment for immediate visual distinction at a glance

The four-stage **view state machine** drives the main UX flow:
1. `welcome` — Oracle journey history + CTA
2. `input` — Query form (Standard / Comparison / Model-Aware)
3. `processing` — Animated loading state with persona progress indicators
4. `results` — Full council analysis with export controls

---

## Portfolio Integration

Hindsight Prophet acts as **connective tissue** across the water infrastructure modeling toolkit:

| App | Integration Point |
|---|---|
| Model Explorer | Paste model results → Oracle provides interpretation advice |
| Topo Network Wizard | Send topology config → Oracle evaluates design trade-offs |
| SWMM5 Web Engine | Attach simulation context → Personas give simulation-specific guidance |
| SingingPoreRain | Rainfall analysis context → Oracle advises on hydrologic implications |

---

## Recent Changes

| Date | Feature |
|---|---|
| Feb 2026 | **Oracle Journey & Strategic Roadmap** — Persistent session history with DB-backed journey panel and exportable aggregate roadmap |
| Feb 2026 | **Comparison / Versus Mode** — Side-by-side option analysis with verdict tally bar |
| Feb 2026 | **Model-Aware Mode** — `.inp` file header parsing; model context injected into all persona prompts |
| Feb 2026 | **Atmospheric UI Overhaul** — Constellation canvas, crystal ball animation, typewriter tagline, breathing persona icons |
| Feb 2026 | **Oracle Performance Panel** — Live stats (response time, word count, domains covered, query count) |
| Feb 2026 | **Confidence Levels & Citations** — `HIGH/MEDIUM/LOW` confidence and 3–5 sources per persona |
| Feb 2026 | **Embeddable Oracle API** — `/api/oracle/ask` and `/api/oracle/health` endpoints |
| Feb 2026 | **Council Toggle** — Standard (4 personas) vs Full Council (6 personas) |
| Feb 2026 | **Share / Export** — Copy analysis, copy roadmap, share with team |

---

## License

This project is part of the personal water infrastructure modeling toolkit by Robert Dickinson. See repository settings for license details.
