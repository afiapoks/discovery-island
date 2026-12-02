# Public hackathon deployment

Prepared December 2. All 188 tests in 15 files and the type-checked production
build pass. The Vercel code and private adult review flow are prepared;
no public deployment, secret upload, or real Redis migration is claimed yet.

## What is public

The welcome page, local learner profile, three worlds, checked lessons,
activities, missions, quizzes, and saved discoveries are open to everyone.
Live topic chat is an adult reviewer demo with a private code. Reviewers send
their own science questions and can answer an optional understanding question.
The code belongs in Devpost's private judge testing instructions, never the
repository, public story, screenshots, or video. It is kept in page memory,
not browser storage. Reloading or choosing Forget review code removes it.
The checkbox is a reviewer affirmation, not identity or age verification.

OpenAI's [under-18 guidance](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance)
calls for extra safeguards for minors and approved Zero Data Retention before
processing under-13 personal data. Our partial text guard and `store: false`
do not provide that. This restricted hackathon demo does not launch a
child-facing live AI service.

## Vercel project

Import the public `afiapoks/discovery-island` repository into Afia's existing
Vercel account. Deploy the reviewed `feature/connected-discovery-missions`
branch, or finalize the approved version on the default branch before import.
The Vercel import UI successfully recognizes the repository's default branch;
the direct URL to our branch containing a slash was rejected during preparation.
No initial deployment of the older main version was performed.

Settings are in `vercel.json`: Vite, `npm run build`, output `dist`, Node 22,
region `iad1`, and a 30-second limit for `api/guide.ts`. No SPA rewrite should
capture `/api/guide`. The app uses view state rather than path routing.
The API is Vercel's Node Web-standard `default.fetch` function.

Set only server-side environment variables, with no `VITE_` prefix:

- `OPENAI_API_KEY`: the existing private project key.
- `GUIDE_LIVE_MODE`: `adult-demo`.
- `GUIDE_DEMO_CODE`: a randomly generated base64url code, 16 to 80 characters.
- `UPSTASH_REDIS_REST_URL`: the database HTTPS origin ending in `.upstash.io`.
- `UPSTASH_REDIS_REST_TOKEN`: the private database REST token.

Use the same Redis database for every deployment that can call the provider,
so preview and production cannot each spend a separate $4. Configure secrets
only for the intended trusted deployment environments. No secret upload is
authorized merely by this document. `.vercelignore` excludes environment files,
the local spending ledger and migration backup, private exports, and tests.

## Durable budget

Use a free Upstash Redis database. Its currently published Free plan is $0,
with 250 MB storage and 500,000 commands per month, ample for this small counter.
Do not add a card or enable a paid upgrade. New account terms or integrations
need the user's action-time approval before acceptance or expanded access.
See [Upstash pricing](https://upstash.com/pricing/redis).

The counter holds totals only: reservations, request count, token count, and
estimated cost. It stores no chat, profile, or API key. Each uncached request
reserves 4 cents atomically before calling OpenAI. The total stays at $4, with
at most 100 reservations. An uncertain failure is not refunded. Missing or
corrupt counters fail closed. Neither runtime initializes or resets a ledger.
Per-instance cache and admission limits are separate from the shared budget;
they do not provide a global rate limit. Anyone given the review code can
consume the remaining project budget. Keep it in the private judge field.

## Move the existing counter once

Keep the existing local counter. It already includes nine provider requests,
36 cents reserved, and an estimated $0.0187 inference cost. Do not run
`guide:init-budget` again or create a new zero counter.

1. Stop the owned localhost 5180 development server and any other provider
   process using this ledger. Wait for outstanding requests to settle.
2. Save Upstash credentials privately, without pasting them into chat. The
   migration script reads process environment variables, not implicit env files.
   If saved in the ignored `.env.local`, run:
   `node --env-file=.env.local --experimental-strip-types server/migrateBudget.ts --local-server-stopped`.
3. The explicit script validates the existing counter, checks that 5180 is not
   listening, and atomically writes it plus a permanent initialized marker to
   Redis. Existing remote state is never overwritten. There is no TTL.
4. On confirmed success, it renames `.guide-budget.json` to
   `.guide-budget.json.migrated`. Local initialization and local requests then
   fail closed, preventing two independent spending counters.
5. If the network result is uncertain or migration cannot finish, keep the
   local provider stopped. Inspect remote counters without exposing credentials;
   do not delete remote state or retry with a zero ledger.
6. Verify the deployed private adult endpoint, then enable the intended public
   deployment. Do not keep a second local file budget active after migration.

## Final verification

- Without a review code, live chat returns `review-access` before any provider
  or budget initialization. The checked lesson remains usable.
- A wrong code also fails before body reading or service initialization.
- Adding a code never sends a question automatically. Explicit Send is required.
- A real adult science question and optional follow-up work on the public URL.
- Forgetting the code clears the conversation, aborts a pending reply, and
  preserves an unsent draft. Reloading forgets the code too.
- The welcome/profile, all three worlds, mission gates, sources, and mobile
  layout work on that same URL. Public source, video, and description agree.
- Keep free judge access available through January 29, 2027, the end of judging.
  If the AI allowance is exhausted, checked lessons remain available; tell
  judges about the limited live demo in their testing instructions.

The server caps the incoming body at 24 KiB with a 10-second read deadline,
uses a 3-second reservation timeout and a 15-second provider deadline, including
usage recording. Those sequential limits fit within Vercel's 30 seconds. The
client allows 32 seconds and rejects oversized or malformed responses.

Primary references: [Vercel Node functions](https://vercel.com/docs/functions/runtimes/node-js),
[Upstash REST API](https://upstash.com/docs/redis/features/restapi),
[Kiroween rules](https://kiroween.devpost.com/rules).
