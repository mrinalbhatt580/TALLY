# Testing report

Run and paste results/screenshots here before submitting.

| Suite | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | passes |
| Lint | `npm run lint` | passes |
| Unit + component (Vitest) | `npm test` | 24 tests passing (query validation, sorting, pagination, authorization, session tokens, table, button) |
| End-to-end (Playwright) | `npm run e2e` | run locally and in CI; attach `playwright-report/` |

Manual checks on the deployed URL: sign in as each role, confirm the agent sees fewer tickets, test the assistant with a real API key, resize to 375px, tab through every page with the keyboard, and run Lighthouse.
