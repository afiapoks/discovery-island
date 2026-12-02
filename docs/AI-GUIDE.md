# The topic chat

Status, December 2: the free-word tutor works on the local development server.
All 188 tests in 15 files and the type-checked build pass. Adult developer live
checks and scoped browser checks passed; details are in BUILD-LOG.md. Reviewed
source is on main after PR #1 merged. Vercel hosting and a private adult reviewer demo are
being prepared. There is no public live AI service yet.

## What the learner sees

The learner can ask a science question in their own words about the topic they
are exploring. Topic chat sits beside Explore, Activities, Missions, and the
two-place Mystery. The global Ask view also offers the nine-topic selector.
In the body tour, the selected organ determines the topic, rather than the
activity's initial organ.

The guide uses the chosen reading level and the latest supported scene action.
It may offer one short check question. A learner can answer it in the next
message, and the recent conversation gives that reply context. This is informal
coaching, not a mastery score, quiz grade, or a new Collection badge.

A request starts only when the learner sends a message. Loading, typing,
navigation, and changing reading level do not start provider calls. A changed
topic or view clears the conversation. Level or scene changes cancel a waiting
request while preserving the draft; late replies are dropped. Editing a draft
during a reply does not lose the new text or steal its focus. Prepared library explanations remain the fallback when
the local service is unavailable or a request fails.

## Checked material and model background

The server supplies relevant text from the project's checked library. An answer
based on that material can show source links from our trusted catalog. A model
can also explain related science beyond the catalog, but that text must be
identified as model background, without implying that the library checked it.
This is not a web search or a fresh inspection of those source websites.

Response checks reject invalid shapes and unknown topic or passage references.
An existing source ID does not prove that it supports a sentence, and these
checks cannot guarantee factual correctness. Generated wording has not had a
human science review. Mystery chat is general Earth chat with no supplied
marker observation. It must not pretend to know Place A or Place B's current state.

## What leaves the browser

Sending a message sends the typed science question, up to six recent conversation
messages, the reading level, selected topic, and bounded scene facts through
`POST /api/guide` to the server and then to OpenAI. The local learner profile,
nickname, avatar, and saved progress are not included. Chat text stays in page
memory and is not written to browser storage or application logs. Leaving its
context or reloading clears it.

A guard checks the new message and every history role for obvious private
details, such as email addresses, phone numbers, street addresses, or name
introductions. It catches some patterns, not every personal detail. It is not
an anonymization guarantee. Learners are told to send science questions and avoid
private information. The public demo's review code is sent only in our endpoint's
access header; it is not part of the model input, profile, or saved progress.

The provider request uses `store: false`. This is not Zero Data Retention and
does not mean the provider retains nothing. A public service for the intended
under-13 audience still needs provider, Zero Data Retention, and privacy review.
Local developer checks do not establish public-launch readiness or legal
compliance.

## Why the server handles the request

The browser calls our own endpoint, not OpenAI directly. The server keeps the
provider key out of browser code and `VITE_*` variables. It builds a bounded
request to the OpenAI Responses API, checks the response, and resolves source
and activity links from the project's catalog. There are no model-generated
executable activities or arbitrary model-supplied source URLs.

Bounds protect both cost and memory: a new message is at most 500 characters;
history is at most six messages of 1,800 characters each; an answer is at most
1,400 characters, and a follow-up at most 300. The full serialized model input
is limited to 8 KB, dropping the oldest history first. HTTP input is capped at
24 KB, the provider response at 64 KB, and the client response at 8 KB. Timeouts
and response-size limits also apply while reading bodies, not just connecting.

## Budget and cache

The project budget is $4 total. Before each uncached provider request, the server
reserves 4 cents in the git-ignored `.guide-budget.json` counter ledger. That
allows at most 100 reservations. Failures with uncertain cost are not refunded,
and the ledger never resets automatically. `npm run guide:init-budget` creates
the first ledger once and refuses to overwrite it. A missing, corrupt,
unreadable, or lowered ledger fails closed.

An in-memory cache hashes the complete bounded request, including topic, level,
scene, message, and recent history. It holds at most 50 entries for five minutes.
Joined identical in-flight requests share one provider call. Cache hits do not
reserve another charge. This ledger is designed for one live server process;
the new Vercel adapter instead uses an atomic Redis counter shared by preview
and production. An explicit migration preserves existing reservations and usage
and leaves a local marker that disables local initialization and requests. The
Redis runtime never initializes missing state. Migration is not yet performed.

## Where it runs and who built it

The local Vite development server has the existing endpoint. A static build or
`npm run preview` has no provider service and uses the checked-material fallback.
The prepared Vercel `api/guide.ts` adapter gates live chat before reading the body
or initializing the provider or budget. Only a private adult reviewer code is
accepted. Adding it does not automatically send a question, and Forget review
code aborts pending work, clears the conversation, and preserves an unsent draft.
The code stays in page memory and is forgotten on reload. No public deployment
or claim of identity/age verification is made. See [DEPLOYMENT.md](DEPLOYMENT.md).

Kiro wrote the prior canonical-question server, budget protection, related specs,
and the new shared chat contract and narrow private-data guard. Its later server
edit stalled. Codex finished the free-word server rewrite, client, UI, and
tests. See [BUILD-LOG.md](BUILD-LOG.md) for the actual sequence and check results.

## Recorded developer testing cost

The unchanged local ledger records nine provider requests across the earlier
version and this rewrite. It reserves 36 cents conservatively; token usage
estimates an actual inference cost of $0.0187. This is an estimate, not an invoice.
The revised chat used six of those requests, including one canceled UI reply.
Repeating the first full context reused its cached answer without another charge.
