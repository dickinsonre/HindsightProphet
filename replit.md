# Hindsight Prophet

## Overview

Hindsight Prophet is an AI-powered oracle application that analyzes user ideas through multiple AI perspectives (The Architect, The Historian, The Innovator, The Skeptic, and optionally The Regulator and The Operator), then synthesizes their insights into a unified consensus and implementation roadmap. Built with React and Express, it provides an immersive cyber-oracle interface for receiving evidence-based, multi-perspective AI analysis of system designs, models, and engineering ideas. The system exclusively uses Google Gemini 2.5 Pro via OpenRouter.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

- **Oracle Journey & Strategic Roadmap** (Feb 2026): Persistent session history powered by database. "Your Oracle Journey" panel on welcome screen shows numbered sessions with dates, topics, key recommendations, and expandable details with follow-up prompts. "View My Strategic Roadmap" aggregates all past implementation roadmaps into a unified exportable strategic plan. Past session context is automatically injected into new AI queries so personas can reference and build on previous advice. New `/api/journey` endpoint provides structured journey data and `/api/prophecy/:id` for individual session detail.
- **Comparison/Versus Mode** (Feb 2026): Side-by-side comparison mode for evaluating two options (e.g., SWMM vs InfoSWMM). Each persona provides structured Option A/B analysis with individual verdicts (A/B/DEPENDS). Results display in a side-by-side layout with animated verdict tally bar, color-coded verdict badges per persona, and a synthesized Final Verdict from The Prophet. Toggle between Standard Query and Comparison Mode via the input UI.
- **Model-Aware Mode** (Feb 2026): Users can paste .inp file headers or model summaries into a structured input panel. Auto-parses nodes, links, subcatchments, rain gages, outfalls, storage, pumps, calibration date, and software. Model context is appended to the Oracle query for infrastructure-specific advice. Button text changes to "Get Model-Specific Advice" when active.
- **Atmospheric UI Overhaul** (Feb 2026): Added animated constellation/network canvas background, floating crystal ball animation, typewriter tagline ("Hindsight is 20/20."), breathing persona icon animations, glowing CTA button, and detailed proof-point persona cards with analysis areas, perspective questions, and sample insights.
- **Oracle Performance Panel** (Feb 2026): Live stats dashboard showing response time, perspectives per query, word count, roadmap steps, live query count from DB (`/api/stats`), and domains covered.
- **Works With Your Toolkit** (Feb 2026): Section showing how the Oracle integrates with Model Explorer, Topo Network Wizard, SWMM5 Web Engine, and SingingPoreRain as connective tissue across the portfolio.
- **Embeddable Oracle API** (Feb 2026): Added `POST /api/oracle/ask` endpoint for cross-app integration, accepting question + app context. Also `GET /api/oracle/health` for status checks.
- **Confidence Levels & Citations** (Feb 2026): Each persona now returns a confidence level (HIGH/MEDIUM/LOW) and 3-5 source citations. Parsed from AI responses and displayed in the UI with expandable source lists.
- **History UI** (Feb 2026): Past queries stored in localStorage are now visible via a collapsible "Past Queries" panel on the welcome screen, with individual remove and clear-all actions.
- **Council Toggle** (Feb 2026): Standard (4 personas) vs Full Council (6 personas) toggle adds Regulator and Operator perspectives.
- **Implementation Roadmap** (Feb 2026): Renamed from "Nano Banana Prompt" to "Implementation Roadmap" across all files.
- **Visually Distinct Personas** (Feb 2026): Each persona has unique colors, fonts, and visual identity (Architect=steel/mono, Historian=amber/serif, Innovator=green/mono, Skeptic=red/bold).
- **Template Categories** (Feb 2026): Categorized prompt templates (Migration, Model Management, Technology, Infrastructure).
- **Share/Export** (Feb 2026): Copy full analysis, share with team, and copy roadmap functionality.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript, using Vite as the build tool and development server.

**UI Component Library**: Heavily relies on shadcn/ui components (Radix UI primitives) with custom styling. The design system uses Tailwind CSS with a custom theme featuring a dark cyber-oracle aesthetic with gold accents.

**Styling Approach**: 
- Tailwind CSS v4 (using `@import "tailwindcss"` syntax)
- Custom CSS variables for theme colors including AI personality colors (slate/cyan for Architect, amber for Historian, emerald/lime for Innovator, red for Skeptic, violet for Regulator, orange for Operator)
- Google Fonts integration (Cinzel for display, Space Mono for monospace)
- Custom animations using framer-motion for visual effects

**State Management**: 
- React Query (@tanstack/react-query) for server state management
- Local component state with React hooks for UI state
- localStorage for query history persistence
- Custom toast notification system

**Routing**: wouter (lightweight client-side routing)

**Key Design Patterns**:
- Component-based architecture with separation of concerns
- Custom hooks for reusable logic (use-mobile, use-toast)
- Form handling with React Hook Form and Zod validation
- Four-stage view state machine: welcome → input → processing → results

### Backend Architecture

**Framework**: Express.js with TypeScript running on Node.js

**Development vs Production**:
- Development mode uses Vite middleware for HMR and dev tooling
- Production mode serves pre-built static files from dist/public
- Separate entry points (index-dev.ts and index-prod.ts) handle environment-specific setup

**API Design**:
- `POST /api/prophecy` - Main UI endpoint for idea analysis
- `POST /api/oracle/ask` - Embeddable API endpoint accepting question + app context for cross-app integration
- `GET /api/oracle/health` - Health check and API documentation endpoint
- `GET /api/prophecies` - Retrieve recent prophecies
- Shared `runCouncil()` function used by both prophecy and oracle endpoints

**Request Handling**:
- JSON body parsing with raw body preservation for webhook support
- Request/response logging middleware
- Error handling with appropriate HTTP status codes

### Data Storage

**Database**: PostgreSQL via Neon serverless driver with WebSocket support

**ORM**: Drizzle ORM with schema-first approach

**Schema Design**:
- `users` table: Basic user management (currently unused in main flow)
- `prophecies` table: Stores original ideas, AI responses (as JSONB with confidence and sources), consensus, and implementation roadmaps
- Database migrations managed through drizzle-kit

**Data Flow**: 
- AI responses stored as structured JSONB containing persona, color, suggestion, confidence level, and source citations
- Supports retrieval of recent prophecies with ordering

### AI Integration Architecture

**Single Provider**: Google Gemini 2.5 Pro via OpenRouter exclusively

**Client**: OpenAI SDK with OpenRouter base URL (`AI_INTEGRATIONS_OPENROUTER_API_KEY`)

**AI Personas**:
- The Architect (standard) - Technical scalability and structural integrity
- The Historian (standard) - Historical patterns and lessons from failures
- The Innovator (standard) - Emerging tech and future-proof solutions
- The Skeptic (standard) - Cost-benefit analysis and hidden costs
- The Regulator (full council) - EPA compliance and regulatory frameworks
- The Operator (full council) - Field operations and maintenance reality

**AI Workflow**:
1. User submits idea (with optional app context for API calls)
2. 4 or 6 AI personas analyze the idea in parallel (4000 token limit each)
3. Each persona returns confidence level (HIGH/MEDIUM/LOW) and source citations
4. Responses parsed to extract confidence and sources from plain text format
5. Prophet synthesis call combines all perspectives (8000 token limit)
6. Results returned to client and stored in database

**Confidence & Citations**:
- Each persona includes `[CONFIDENCE: HIGH|MEDIUM|LOW]` at response start
- Each persona includes `SOURCES:` section with 3-5 references at response end
- `parseConfidenceAndSources()` extracts structured data from plain text

**Error Handling**: Graceful degradation if AI services unavailable, with user-facing error messages.

### Embeddable Oracle API

**Endpoint**: `POST /api/oracle/ask`

**Request Format**:
```json
{
  "question": "Which topology for flat terrain?",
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

**Response Format**: Structured JSON with perspectives (including confidence and sources), consensus, implementation roadmap, and metadata.

**Health Check**: `GET /api/oracle/health` returns status, available personas, and API documentation.

## External Dependencies

### AI Services
- **OpenRouter**: Primary and only AI provider, accessing Google Gemini 2.5 Pro (requires `AI_INTEGRATIONS_OPENROUTER_API_KEY`)

### Database
- **Neon Serverless PostgreSQL**: Managed PostgreSQL database with WebSocket support
- Connection via `DATABASE_URL` environment variable
- WebSocket constructor provided by `ws` package for serverless compatibility

### Third-Party UI Libraries
- **Radix UI**: Headless component primitives for accessible UI components
- **Lucide React**: Icon library
- **Framer Motion**: Animation library for UI transitions
- **Embla Carousel**: Carousel/slider functionality
- **cmdk**: Command palette component
- **Vaul**: Drawer/sheet component

### Development Tools
- **Replit Integrations**: Custom Vite plugins for development banner, cartographer, and runtime error overlay
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Production bundling for server code
- **Drizzle Kit**: Database schema management and migrations

### Session Management
- **connect-pg-simple**: PostgreSQL session store for Express sessions (configured but authentication not actively used in main flow)

### Meta/SEO
- Custom Vite plugin (`vite-plugin-meta-images`) for dynamically updating OpenGraph and Twitter meta tags with Replit deployment URLs
