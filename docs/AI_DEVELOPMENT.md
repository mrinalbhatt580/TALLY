# Building Tally with an AI pair-programmer

*A log of what I asked, what the AI built, where it was wrong, and what I decided myself.*

> **Before submitting:** this is based on the project's real history. Edit it until it matches what *you* did, and delete anything untrue. Items marked **[confirm]** need your check. Sections titled "sharper prompt" are written as what I would ask **now**, not what I actually typed, and they are labelled that way on purpose.

---

## At a glance

| | |
|---|---|
| **Project** | Tally, an AI-powered support-ticket dashboard |
| **Build assistant** | Claude (chat): planning, code generation, debugging, Git help |
| **In-app AI** | Google Gemini API (the streaming ticket assistant) |
| **Editor / runtime** | VS Code, Node.js, Git, GitHub, GitHub Actions |
| **Checks I ran myself** | typecheck, lint, 24 unit/component tests, production build, 14 Playwright tests **[confirm final result]** |
| **Rule I followed** | The AI writes a draft. Nothing ships until I have run it and can explain it. |

---

## The story in six phases

### Phase 1: The brief
I gave the AI the whole assignment and told it to use **only** the technologies named in it. The brief didn't say what the app should be about, so the AI proposed a subject: a support-ticket dashboard. It covered every requirement naturally: login, tables, charts, roles and a good place for AI chat.

### Phase 2: The first draft
The AI generated the full project: Next.js pages, an auth system using signed cookies, a validated tickets API, a streaming chat route, tests, a CI workflow and docs.
**What I learned:** it was built in a separate environment, so it could run unit tests but not the browser tests or a full build. That gap came back later.

### Phase 3: The money problem
The first AI feature called a paid API. I don't have credit for that, so I asked for an alternative. The AI listed free-tier options, and we swapped the provider by changing **one file**. The chat page, validation, rate limiting and tests stayed untouched. That was a good sign the architecture was separated properly.

### Phase 4: The model-name saga
Three errors in a row, each teaching something different:

| Error | What it meant | Lesson |
|---|---|---|
| "The AI service returned an error" (no detail) | The server hid the real reason | Log upstream errors on the server, show friendly messages to users |
| 400 *Multiturn chat is not enabled* | I had picked a **text-to-speech** model from the list | Model names containing `tts`, `image`, `live` or `audio` aren't for chat |
| 404 *no longer available to new users* | The AI's default model had been **retired** | AI knowledge goes stale; read the provider's own error message and keep the model in an environment variable |

The fix for the last one came from Google's error text itself, which named the replacement model. After that, the assistant answered a real question about urgent tickets.

### Phase 5: Git drama
My push was rejected because I had edited the README on GitHub while also editing it locally. I hit a rebase conflict, resolved it by keeping both changes, and finished with `git rebase --continue`. Along the way I learned what Vim's `:wq` is for.

### Phase 6: Red to green
The first Playwright run: **10 passed, 4 failed**. Rather than assume the app was broken, I read the failure. Both error messages **were** on the page, but Next.js adds its own hidden `role="alert"` element, so the test's locator matched two things. The app was right and the test was wrong. After narrowing the locators the run went green **[confirm]**.

---

## Prompt gallery

For each key moment: what I actually asked, how it went, and a **sharper prompt** I would write now.

### 1. The big brief
**What I asked:** pasted the full assignment, said to read it carefully, use only the listed technologies, and build it in one go.
**How it went:** produced a complete, working skeleton. But it couldn't run everything, and I had to discover that myself.
**Sharper prompt (what I'd write now):**
> Act as a senior frontend engineer. Build the project below using **only** Next.js 14, React, TypeScript, Tailwind, shadcn-style components, Vitest + React Testing Library, Playwright and GitHub Actions. Give me a git-ready repo. List every environment variable. When you finish, tell me exactly which checks you could **not** run yourself, and give me the commands to run them.

### 2. "It costs money"
**What I asked:** said the AI feature costs money, so I wanted another option.
**How it went:** good outcome. The AI offered free-tier providers and limited the change to one file.
**Sharper prompt:**
> My AI feature must run on a free tier. Suggest three providers, check each one's **current** model names in its official docs, and change only the API route. Keep the UI, validation, rate limiting and tests exactly as they are.

### 3. Pasting raw errors
**What I asked:** pasted terminal output and screenshots of errors with little explanation.
**How it went:** this was the most effective habit in the whole project. Real error text led to a precise diagnosis every time.
**Sharper prompt:**
> Here is the exact error from my terminal: [paste]. In two sentences, tell me the cause. Then give me the smallest fix and how I can confirm it worked.

### 4. When tests failed
**What I asked:** pasted the failing Playwright output and said all passed except the last one.
**How it went:** correct diagnosis (strict-mode locator clash), but note that I had miscounted: four tests failed, not one. The AI corrected me from the log.
**Lesson:** paste the output, don't summarise it.
**Sharper prompt:**
> These Playwright tests fail: [paste]. Decide whether the **app** or the **test** is wrong, and prove it from the log before you suggest any change.

### 5. Git conflict
**What I asked:** pasted the push error, then the conflict output, then a screenshot of the Vim editor.
**How it went:** clear step-by-step help each time, with a safe way to back out.
**Sharper prompt:**
> I got this rebase conflict: [paste]. I want to keep **both** my changes and the remote ones. Give me the exact commands in order, and tell me how to abort safely if it goes wrong.

### 6. Writing the docs
**What I asked:** asked whether the AI deliverable was really done, then asked for a document explaining it.
**How it went:** the AI was upfront that the feature was untested and the details were scattered. It wrote the doc with unticked checkboxes for things only I could verify.
**Sharper prompt:**
> Write documentation that claims **only** what the code actually does. For anything I must verify myself, add an unchecked box instead of stating it as fact.

---

## Prompt patterns that worked

1. **Paste the real error, not a description of it.** Exact text, plus screenshots when it's visual.
2. **Ask which side is wrong.** "Is the app or the test broken?" beats "fix this".
3. **Constrain the change.** "Only the route handler" kept a big switch small and safe.
4. **Ask for a way to verify.** A fix without a check command isn't finished.
5. **Ask what the AI couldn't do.** It is happy to say "I didn't run this", but only if asked.
6. **Keep configuration out of code.** The model name became an environment variable after it broke twice.

---

## Scoreboard: AI vs. me

| The AI did well | The AI got wrong | I decided |
|---|---|---|
| Whole-project scaffold in one pass | Default model was already retired | Which free provider to use |
| Role-based access, validated API, signed sessions | First error handling hid the real cause | Resolving the README conflict (keep both) |
| Explaining errors from pasted logs | Couldn't run e2e tests or a production build | Re-running everything locally and reporting back |
| Honest answers about what was unfinished | Tests assumed one `role="alert"` on the page | Which screenshots and evidence to include |

---

## Reviewing the generated code

I did not trust code just because it compiled.

**Automated checks, run on my machine:**
- `npm run typecheck`: passes
- `npm run lint`: no warnings or errors
- `npm test`: 24 tests in 4 files, all passing
- `npm run build`: succeeds
- `npm run e2e`: 14 tests on desktop and mobile **[confirm final result]**

**Code I read and can explain** *(tick only what you really read, and add one sentence in your own words for each)*:
- [ ] `src/lib/auth.ts`: signs the session cookie with HMAC (Web Crypto) so it works in middleware and routes; rejects tampered or expired tokens
- [ ] `src/middleware.ts`: redirects signed-out page requests to login and returns 401 for API requests
- [ ] `src/lib/tickets.ts`: allow-list validation of every query parameter; `visibleTickets` makes agents see only their own tickets
- [ ] `src/app/api/chat/route.ts`: validates input, rate-limits per user, builds the prompt from the user's visible tickets, streams Gemini's reply
- [ ] `src/components/chat.tsx` and `tickets-view.tsx`: client state, streaming, loading/empty/error states

**Risks I noticed:**
- Ticket data and the rate limiter live in memory, so they only suit one server instance.
- Accounts are demo accounts set through environment variables: no sign-up, password reset or password hashing.
- The assistant only sees the first 60 visible tickets.
- The prompt lowers, but doesn't remove, the risk of prompt injection through ticket text.
- The cookie uses `SameSite=Lax`, but there is no separate CSRF token.

---

## Improvements made along the way

- Swapped to a free AI provider by changing a single route file.
- Added server-side logging of upstream errors, with specific messages for bad key, unavailable model and used-up quota.
- Moved the model name into an environment variable.
- Fixed the e2e locators, and kept test runs independent of my local secrets **[confirm you applied the `playwright.config.ts` change]**.
- Added UI screenshots, design documentation and AI integration documentation.
- Committed in small steps with descriptive messages.

---

## Responsible AI use

- No keys or passwords are in the repository. `.env.local` is git-ignored and `.env.example` is empty.
- The assistant sees only tickets the signed-in user may see, and its answers quote ticket IDs so a person can check them **[confirm you compared one answer against the Tickets page]**.
- AI output was run, tested and read before submission. Its mistakes (stale model, hidden errors, fragile tests) are listed above rather than hidden.
- Where AI-written text says something I haven't verified, it is marked **[confirm]** until I have.