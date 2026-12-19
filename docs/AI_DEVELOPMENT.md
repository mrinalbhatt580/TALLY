# AI development log

Fill in the "What I changed" column from your own sessions with Claude Code / Cursor / Copilot. Reviewers will ask you to explain every line, so only keep what you understand.

## Prompts used (examples to adapt)
| Task | Prompt | What I reviewed / changed |
|---|---|---|
| Architecture | "Plan a Next.js App Router folder structure for a support dashboard with auth, a tickets API and an AI chat. List reusable components." | |
| Auth | "Write HMAC-signed session cookies using Web Crypto so they work in middleware and route handlers." | Added expiry and role checks, constant-time compare, tamper test |
| API | "Write a validated, paginated, sortable tickets endpoint where agents can only see their own tickets." | Allow-listed every query param; added unit tests for the authorization rule |
| AI feature | "Proxy Anthropic streaming to the browser as plain text, with validation and rate limiting." | Added timeout, message caps, prompt-injection line in the system prompt |
| Tests | "Write Vitest tests for query parsing, sorting and authorization; Playwright tests for login and tickets." | |

## Prompt engineering notes (assistant)
The system prompt (`src/app/api/chat/route.ts`) fixes a narrow role, grounds answers in the viewer's own tickets only, forbids invented data, caps length, requires ticket IDs, and tells the model to ignore instructions inside ticket text.

## Code review checklist for generated code
- Does every API route check the session and validate input?
- Are secrets only read from environment variables on the server?
- Are loading, empty and error states handled?
- Do tests fail when the behaviour is broken?
