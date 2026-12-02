# Public hackathon deployment

Verified December 2: https://discovery-island.vercel.app/ works from `main`
commit `8c0a620`, after PR #1 merged. All 189 tests in 16 files and the
type-checked production build pass. Three explicit import fixes and an offline
native Node check cover the function runtime. The free Redis budget migration
is complete. **Hosted adult judge chat is verified:** the first Earth exchange
returned a rotation/day-night explanation with checked-material labeling and
NASA links. An own-word clarification returned a simpler explanation and an
understanding question. No video or Devpost submission is complete.

## What is public

The welcome page, local learner profile, three worlds, checked lessons,
activities, missions, quizzes, and saved discoveries are open to everyone.
Live chat is a verified adult reviewer demo with a private code. The tutor supports
science questions in the reviewer's own words and an optional understanding question.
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

The `afiapoks/discovery-island` repository is deployed from reviewed `main`
commit `8c0a620` in Afia's existing Vercel account. The public app URL is
https://discovery-island.vercel.app/.
The verified production deployment is `8Si59UjDHjPBQv5CqdQZ5Snq8dFZ`.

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

The migrated counter uses a free Upstash Redis database. Its published Free plan is $0,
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

## Completed one-time counter migration

Migration succeeded once on December 2, preserving nine requests, 36 cents
reserved, 5,634 input tokens, 744 output tokens, and 18,708 micro-USD estimated
cost ($0.018708). The permanent Redis marker was verified and the local file
ledger is disabled. Do not run `guide:init-budget` again, recreate a zero counter,
or repeat migration. The procedure below records the completed move for reference.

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

- [x] Public app URL works from the reviewed main version.
- [x] Migration preserved all counters; permanent marker and local disable verified.
- [x] 189 tests in 16 files, typecheck, build, and offline native Node check pass.
- [x] Anonymous and wrong-code POSTs returned 403 with `no-store`; no spending
  counter changed during those access checks. Checked lessons remained usable.
- [x] Correct access with an invalid body returned 400.
- [x] Browser adult form worked; saving a code alone made no AI request.
- [x] A real Earth question returned a live rotation/day-night explanation with
  checked-material labeling and NASA links on the public URL.
- [x] The next own-word clarification returned a simpler explanation and an
  explicit day/night understanding question.
- [x] Forgetting the code cleared the transcript, kept the unsent draft, and
  focused the composer. Send after exit returned review-access and the checked
  fallback without a paid call.
- [x] Public welcome/profile and all three world entrances work. Earth, Bee, and
  Lungs missions each enforced the experiment gate and saved a Discovery after
  a correct check. Source links were visible. At 320 pixels, the body mission
  and question screen had no horizontal document overflow.
- [ ] Compare the final recorded video, public source, and submitted description.
- [ ] Keep free judge access available through January 29, 2027, the end of judging.
  If the AI allowance is exhausted, checked lessons remain available; tell
  judges about the limited live demo in their testing instructions.

Final December 2 snapshot after two hosted provider calls: 11 total requests,
44 cents reserved, 7,070 input tokens, 887 output tokens, and 23,010 micro-USD
estimated cost ($0.02301). The permanent marker remains present. The earlier
migration totals above are the preserved starting snapshot, not the current total.

The server caps the incoming body at 24 KiB with a 10-second read deadline,
uses a 3-second reservation timeout and a 15-second provider deadline, including
usage recording. Those sequential limits fit within Vercel's 30 seconds. The
client allows 32 seconds and rejects oversized or malformed responses.

Primary references: [Vercel Node functions](https://vercel.com/docs/functions/runtimes/node-js),
[Upstash REST API](https://upstash.com/docs/redis/features/restapi),
[Kiroween rules](https://kiroween.devpost.com/rules).
