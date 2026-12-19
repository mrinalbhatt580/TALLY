# Tally – AI-powered support dashboard

Tally gives support teams a clear view of their ticket queue, fast ticket search, and an AI assistant that answers questions about the tickets a person is allowed to see.

**Target users:** support agents (see their own tickets) and support leads/admins (see the whole team).
**Design documentation:** see [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)
**AI integration details:** see [docs/AI_INTEGRATION.md](docs/AI_INTEGRATION.md)

## Features
- Sign in with protected pages and protected API routes (signed, httpOnly session cookie)
- Role-based authorization enforced on the server: agents only receive tickets assigned to them
- Dashboard with queue figures and an accessible 14-day volume chart
- Tickets table with search, status/priority filters, sortable columns and pagination, plus loading, empty, validation and error states
- **AI assistant** with streaming responses (Anthropic Messages API), grounded in the viewer's tickets, with input validation, rate limiting and error handling
- Responsive layout (desktop, tablet, phone), keyboard navigation, skip link, reduced-motion support

## Tech stack
Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · shadcn/ui-style components (class-variance-authority, clsx, tailwind-merge, lucide-react) · Vitest + React Testing Library · Playwright · GitHub Actions

## Setup
```bash
npm install
cp .env.example .env.local     # then fill in the values
npm run dev                    # http://localhost:3000
```
Generate a secret with `openssl rand -base64 32`. Demo logins are `admin@tally.test` and `agent@tally.test`; their passwords are whatever you set in `DEMO_ADMIN_PASSWORD` and `DEMO_AGENT_PASSWORD`. Without `ANTHROPIC_API_KEY` everything works except the assistant, which shows a clear "not configured" message.

## Scripts
| Command | Purpose |
|---|---|
| `npm run lint` / `npm run typecheck` | Static checks |
| `npm test` | Unit and component tests (Vitest) |
| `npm run e2e` | End-to-end tests (Playwright; builds and starts the app, desktop and mobile) |
| `npm run build` | Production build |

## Architecture
```
src/
  app/
    login/                  public sign-in page
    (app)/                  authenticated shell: dashboard, tickets, assistant
    api/auth/{login,logout} session cookie issue/clear
    api/tickets             validated, authorized, paginated query
    api/chat                validated, rate-limited streaming proxy to the AI API
  components/               ui/ primitives + feature components
  lib/                      auth (Web Crypto HMAC), ticket query logic, data, rate limit
  middleware.ts             redirects/401s for unauthenticated requests
e2e/                        Playwright specs
```
Three layers check access: middleware (redirect/401), the `(app)` layout (redirect), and each route handler (401 + per-role data filtering). Query-string input is validated against allow-lists in `parseQuery`. Ticket data is a seeded in-memory dataset in `src/lib/data.ts`; swap `visibleTickets` for a database query to go to production data.

## Deployment (Vercel)
1. Push to GitHub and import the repo in Vercel (framework auto-detected).
2. Add the environment variables from `.env.example` in Project Settings → Environment Variables (never commit them).
3. Deploy, then sign in on the live URL and run through the checks in `docs/TESTING.md`.

CI (`.github/workflows/ci.yml`) runs lint, typecheck, unit tests and Playwright on every push and pull request.

## Known limitations
- Data and the rate limiter are in memory (single instance). Use a database and shared store for real deployments.
- Demo accounts only; there's no sign-up or password reset.
