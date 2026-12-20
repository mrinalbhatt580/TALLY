# Testing report

## Summary

| Suite | Command | Result |
|---|---|---|
| Type checking | `npm run typecheck` | Pass |
| Linting | `npm run lint` | No warnings or errors |
| Unit and component tests (Vitest + React Testing Library) | `npm test` | **24 / 24 passed** (4 files) |
| End-to-end tests (Playwright, desktop and mobile) | `npm run e2e` | **14 / 14 passed** after the fix below **[confirm]** (first run: 10 passed, 4 failed) |
| Production build | `npm run build` | Pass (12 pages generated, types and lint validated) |
| Continuous integration (GitHub Actions) | push to `main` | **[confirm: Pass / Fail]** |

## What is tested

### Unit tests: 20 tests
| File | Tests | What it proves |
|---|---|---|
| `src/lib/tickets.test.ts` | 15 | Default query values; 7 invalid inputs are rejected (bad status, priority, sort, direction, page, page size, non-integer page); pagination and totals; status and priority filters; case-insensitive search; sorting by priority; empty results; **agents only see their own tickets**; stats are scoped to the viewer |
| `src/lib/auth.test.ts` | 5 | Session tokens round-trip; a **tampered** token is rejected; **expired** and garbage tokens are rejected; correct credentials accepted; wrong password and unknown user rejected |

### Component tests: 4 tests
| File | Tests | What it proves |
|---|---|---|
| `src/components/tickets-table.test.tsx` | 2 | Renders one row per ticket with status and priority badges; exposes sort state with `aria-sort` and calls `onSort` when a header is clicked |
| `src/components/ui/button.test.tsx` | 2 | Click handler fires and the default type is `button`; disabled buttons don't fire |

### End-to-end tests: 7 workflows, each run on desktop (Chrome) and mobile (Pixel 7)
| Workflow | Checks |
|---|---|
| Protected pages | Visiting `/tickets` while signed out redirects to `/login?next=%2Ftickets` |
| Protected API | `GET /api/tickets` and `POST /api/chat` return **401** when signed out |
| Failed login | A wrong password shows "Email or password is incorrect." |
| Ticket management | Admin signs in, sees the table, goes to page 2, filters by status, searches for something that doesn't exist and sees the empty state, then clears filters |
| Authorization | An agent's API response contains **only** tickets assigned to that agent |
| AI assistant | With no AI key configured, the chat shows "The AI assistant isn't configured yet" |
| Sign out | Signing out returns to `/login` (using the menu button on mobile) |

## Results

### Static checks
![Typecheck and lint](screenshots/typecheck-lint.png)

### Unit and component tests
![Unit tests](screenshots/tests-unit.png)

### End-to-end tests
![E2E results](screenshots/tests-e2e.png)
![E2E HTML report](screenshots/tests-e2e-report.png)

### Production build
![Production build](screenshots/build.png)

### Continuous integration
![CI run](screenshots/ci-green.png)

## Bugs found and fixed

| # | Found by | Problem | Cause | Fix |
|---|---|---|---|---|
| 1 | Playwright (first run: 4 failures across 2 tests × 2 devices) | `getByRole('alert')` matched two elements, so the tests failed even though the correct error message was on screen | Next.js adds its own hidden `role="alert"` route announcer to every page. This was a **test** bug; the app was correct | Narrowed the locators with `.filter({ hasText: ... })` so they target only the app's error message |
| 2 | Code review | Test results could depend on the developer's local `.env.local` (real AI key, different passwords) | The test server inherited local environment values | Set `GEMINI_API_KEY` to an empty string in `playwright.config.ts`, so tests always run with known test credentials and no AI key **[confirm you applied this]** |
| 3 | Manual testing of the AI assistant | The assistant showed only "The AI service returned an error" | The server hid the upstream reason | Log the upstream status and body on the server, and return specific messages for invalid key, unavailable model and exhausted quota |
| 4 | Manual testing of the AI assistant | 404 and 400 errors from the AI provider | A retired default model, and a text-to-speech model selected by mistake | Moved the model name into the `GEMINI_MODEL` environment variable and switched to a supported chat model |

## Manual checks

- [ ] Signed in as admin and as agent; the agent sees fewer tickets than the admin
- [ ] Asked the assistant "Which urgent tickets are still open?" and compared the answer with the Tickets page filtered by Open and Urgent
- [ ] Resized the browser to about 375px wide; the menu button works and the table scrolls sideways inside its container
- [ ] Navigated every page using only the keyboard (Tab, Enter, Space); focus is always visible
- [ ] Tested the deployed site on a real phone
- [ ] Lighthouse scores on the deployed site: Performance **__**, Accessibility **__**, Best Practices **__**, SEO **__** *(note: SEO may score lower because the app sets `noindex`, as it is a private dashboard)*

## What is not covered

- No automated test calls the real Gemini API (it needs a key and has usage limits). The assistant was tested by hand, and its validation and error paths are covered by the end-to-end tests where possible.
- There are no automated accessibility or performance tests; these were checked manually.
- The API route handlers are covered through the Playwright tests rather than separate unit tests.
- Test data is a fixed, seeded in-memory dataset, so tests don't cover database behaviour.

## How to reproduce

```bash
npm install
npm run typecheck
npm run lint
npm test
npx playwright install chromium
npm run e2e          # builds and starts the app automatically
```


### Lighthouse (deployed site, login page)

| Device | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| Mobile | 100 | 100 | 100 | 60 |
| Desktop| 100 | 100 | 100 | 60 |

![Lighthouse mobile](screenshots/lighthouse-login-mobile.png)
![Lighthouse desktop](screenshots/lighthouse-login-desktop.png)

Only the public login page was audited, because the other pages sit behind authentication. Accessibility on the signed-in pages was checked manually (keyboard navigation, labels, focus styles).