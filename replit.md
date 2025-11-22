# Hindsight Prophet

## Overview

Hindsight Prophet is an AI-powered oracle application that analyzes user ideas through four distinct AI perspectives (The Analyst, The Critic, The Innovator, and The Historian), then synthesizes their insights into a unified consensus and actionable nano-prompt. Built with React and Express, it provides an immersive, mystical interface for receiving AI-driven feedback on system designs, models, and ideas.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript, using Vite as the build tool and development server.

**UI Component Library**: Heavily relies on shadcn/ui components (Radix UI primitives) with custom styling. The design system uses Tailwind CSS with a custom theme featuring a dark, mystical aesthetic with gold accents.

**Styling Approach**: 
- Tailwind CSS v4 (using `@import "tailwindcss"` syntax)
- Custom CSS variables for theme colors including AI personality colors (cyan, magenta, lime, electric blue)
- Google Fonts integration (Cinzel for display, Space Mono for monospace)
- Custom animations using framer-motion for visual effects

**State Management**: 
- React Query (@tanstack/react-query) for server state management
- Local component state with React hooks for UI state
- Custom toast notification system

**Routing**: wouter (lightweight client-side routing)

**Key Design Patterns**:
- Component-based architecture with separation of concerns
- Custom hooks for reusable logic (use-mobile, use-toast)
- Form handling with React Hook Form and Zod validation
- Three-stage view state machine: input → processing → results

### Backend Architecture

**Framework**: Express.js with TypeScript running on Node.js

**Development vs Production**:
- Development mode uses Vite middleware for HMR and dev tooling
- Production mode serves pre-built static files from dist/public
- Separate entry points (index-dev.ts and index-prod.ts) handle environment-specific setup

**API Design**:
- RESTful endpoint `/api/prophecy` accepts user ideas and returns AI analysis
- Supports multiple AI providers through OpenAI-compatible interfaces
- Graceful degradation when AI integrations aren't configured

**Request Handling**:
- JSON body parsing with raw body preservation for webhook support
- Request/response logging middleware
- Error handling with appropriate HTTP status codes

### Data Storage

**Database**: PostgreSQL via Neon serverless driver with WebSocket support

**ORM**: Drizzle ORM with schema-first approach

**Schema Design**:
- `users` table: Basic user management (currently unused in main flow)
- `prophecies` table: Stores original ideas, AI responses (as JSONB), consensus, and nano-prompts
- Database migrations managed through drizzle-kit

**Data Flow**: 
- AI responses stored as structured JSONB containing persona, color, and suggestion
- Supports retrieval of recent prophecies with ordering

### AI Integration Architecture

**Multi-Provider Strategy**: Supports up to four AI providers through environment variable configuration:
- OpenAI
- Anthropic (via OpenAI-compatible endpoint)
- Google Gemini (via OpenAI-compatible endpoint)
- OpenRouter (fallback/primary option)

**Client Initialization**: Each provider conditionally initialized based on API key availability. All use OpenAI SDK with custom base URLs for compatibility.

**AI Workflow**:
1. User submits idea
2. Four AI personalities analyze the idea in parallel
3. Responses are collected and stored
4. A fifth AI call synthesizes consensus and generates nano-prompt
5. Results returned to client and stored in database

**Error Handling**: Graceful degradation if AI services unavailable, with user-facing error messages.

## External Dependencies

### AI Services
- **OpenAI**: Primary AI provider (optional, requires `AI_INTEGRATIONS_OPENAI_API_KEY`)
- **Anthropic**: Secondary AI provider (optional, requires `AI_INTEGRATIONS_ANTHROPIC_API_KEY`)
- **Google Gemini**: Tertiary AI provider (optional, requires `AI_INTEGRATIONS_GEMINI_API_KEY`)
- **OpenRouter**: Quaternary provider with access to multiple models (recommended, requires `AI_INTEGRATIONS_OPENROUTER_API_KEY`)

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