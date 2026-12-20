# Tally – AI-powered support dashboard

Tally gives support teams a clear view of their ticket queue, fast ticket search, and an AI assistant that answers questions about the tickets a person is allowed to see.

**Live demo:** https://tally-lilac-nine.vercel.app/
**Demo video:** https://www.youtube.com/watch?v=hqVo2jrV9pY
**Target users:** support agents (see their own tickets) and support leads/admins (see the whole team).

**Documentation:** [Design system](docs/DESIGN_SYSTEM.md) · [AI integration](docs/AI_INTEGRATION.md) · [AI development log](docs/AI_DEVELOPMENT.md) · [Testing report](docs/TESTING.md)

## Demo login

Use these accounts on the live demo to try both roles:

| Role | Email | Password | What you'll see |
|---|---|---|---|
| Admin | `admin@tally.test` | `AdminDemo2026` | All tickets in the team |
| Agent | `agent@tally.test` | `AgentDemo2026` | Only tickets assigned to that agent |

These are demo-only accounts with sample data. The passwords are not used anywhere else.

**Suggested tour:** sign in as the admin and open **Tickets** (try search, filters, sorting and pagination), then open **Assistant** and ask "Which urgent tickets are still open?". Sign out, sign in as the agent, and notice the shorter ticket list.

## Features
- Sign in with protected pages and protected API routes (signed, httpOnly session cookie)
- Role-based authorization enforced on the server: agents only receive tickets assigned to them
- Dashboard with queue figures and an accessible 14-day volume chart
- Tickets table with search, status/priority filters, sortable columns and pagination, plus loading, empty, validation and error states
- **AI assistant** with streaming responses (Google Gemini API), grounded in the viewer's own tickets, with input validation, rate limiting and error handling
- Responsive layout (desktop, tablet, phone), keyboard navigation, skip link, reduced-motion support

## Tech stack
Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · shadcn/ui-style components (class-variance-authority, clsx, tailwind-merge, lucide-react) · Vitest + React Testing Library · Playwright · GitHub Actions · Google Gemini API · Vercel

## Setup
Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local     # then fill in the values
npm run dev                    # http://localhost:3000
```

### Environment variables
| Variable | Purpose |
|---|---|
| `AUTH_SECRET` | Signs session cookies. Use 32+ random characters, e.g. `openssl rand -base64 32` |
| `DEMO_ADMIN_PASSWORD` | Password for `admin@tally.test` |
| `DEMO_AGENT_PASSWORD` | Password for `agent@tally.test` |
| `GEMINI_API_KEY` | Google Gemini API key for the assistant. A free key is available at https://aistudio.google.com/apikey |
| `GEMINI_MODEL` | Chat model to use, e.g. `gemini-3.5-flash-lite`. Model availability changes, so check Google AI Studio if you get a 404 |

When running locally, sign in with the two demo emails above and the passwords you set in `DEMO_ADMIN_PASSWORD` and `DEMO_AGENT_PASSWORD`. Without `GEMINI_API_KEY` everything works except the assistant, which shows a clear "not configured" message. Never commit `.env.local`.

## Scripts
| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run lint` / `npm run typecheck` | Static checks |
| `npm test` | Unit and component tests (Vitest + React Testing Library) |
| `npm run e2e` | End-to-end tests (Playwright; builds and starts the app, desktop and mobile). First run: `npx playwright install chromium` |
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
docs/                       design system, AI integration, AI development log, testing report
```
Three layers check access: middleware (redirect/401), the `(app)` layout (redirect), and each route handler (401 + per-role data filtering). Query-string input is validated against allow-lists in `parseQuery`. Ticket data is a seeded in-memory dataset in `src/lib/data.ts`; swap `visibleTickets` for a database query to go to production data.

## API reference
All `/api/tickets` and `/api/chat` routes require a signed-in session cookie and return `401` without one.

| Method and route | Purpose | Notes |
|---|---|---|
| `POST /api/auth/login` | Sign in | Body: `{ email, password }`. Sets an httpOnly session cookie. Errors: `400` missing fields, `401` wrong credentials, `429` too many attempts (10 per minute per IP) |
| `POST /api/auth/logout` | Sign out | Clears the cookie |
| `GET /api/tickets` | List tickets visible to the user | Admins see all tickets, agents only their own. Errors: `400` invalid parameter, `401`, `500` |
| `POST /api/chat` | AI assistant (streamed plain text) | Body: `{ messages: [{ role: "user" \| "assistant", content }] }`, 1 to 20 messages of up to 2000 characters, last one from the user. Errors: `400`, `401`, `429` (20 per minute per user), `502` AI service problem, `503` AI key not configured |

**`GET /api/tickets` parameters**

| Parameter | Values | Default |
|---|---|---|
| `q` | search text, up to 80 characters | empty |
| `status` | `all`, `open`, `pending`, `resolved` | `all` |
| `priority` | `all`, `low`, `normal`, `high`, `urgent` | `all` |
| `sort` | `createdAt`, `priority`, `status`, `customer` | `createdAt` |
| `dir` | `asc`, `desc` | `desc` |
| `page` | whole number, 1 to 1000 | `1` |
| `pageSize` | whole number, 1 to 50 | `10` |

Response: `{ items, total, page, pageSize, pageCount }`.

## Testing
- **Unit and component tests:** 24 tests (Vitest + React Testing Library)
- **End-to-end tests:** 7 workflows on desktop and mobile (Playwright)
- **CI:** GitHub Actions runs lint, typecheck, unit tests and Playwright on every push and pull request (`.github/workflows/ci.yml`)
- **Lighthouse:** audited on the deployed login page, desktop and mobile

Full results and screenshots are in the [testing report](docs/TESTING.md).

## Deployment (Vercel)
1. Push to GitHub and import the repo in Vercel (framework auto-detected).
2. In Project Settings → Environment Variables, add `AUTH_SECRET`, `DEMO_ADMIN_PASSWORD`, `DEMO_AGENT_PASSWORD`, `GEMINI_API_KEY` and `GEMINI_MODEL` (never commit these).
3. Deploy, then sign in on the live URL as both users and try the assistant.
4. After changing an environment variable, redeploy so the change takes effect.

## Known limitations
- Data and the rate limiter are in memory (single instance). Use a database and shared store for real deployments.
- Demo accounts only; there's no sign-up, password reset or password hashing.
- The assistant sees only the first 60 tickets a user can access.
- Free-tier AI quotas and model names are controlled by Google and can change.