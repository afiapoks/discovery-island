# The topic chat

Status, December 2: the app works at https://discovery-island.vercel.app/ from
`main` commit `8c0a620` after PR #1 merged. All 189 tests in 16 files and the
type-checked build pass, including an offline native Node runtime check.
The existing budget was migrated once to free Redis; the local ledger is disabled.
**Hosted adult judge chat is verified:** the first real Earth exchange returned
a rotation/day-night explanation with checked-material labeling and NASA links.
An own-word clarification returned a simpler explanation and an understanding question.
Earlier broader adult developer checks were local; details are in BUILD-LOG.md.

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
the provider service is unavailable or a request fails.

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

The project budget is $4 total. The Vercel adapter reserves 4 cents atomically
in shared Redis before each uncached provider request, allowing at most 100
reservations across deployments. Failures with uncertain cost are not refunded.
Missing or corrupt counters fail closed, and runtime code never creates or
resets them. The local file budget was for one server process; migration has
disabled its initialization and provider requests. Do not create a second budget.

An in-memory cache hashes the complete bounded request, including topic, level,
scene, message, and recent history. It holds at most 50 entries for five minutes.
Joined identical in-flight requests share one provider call. Cache hits do not
reserve another charge. This cache is per instance, while the Redis budget is
shared by preview and production. The one-time migration succeeded on December 2,
preserving all existing reservations and usage. Its permanent Redis marker was
verified, and the local ledger was renamed to a marker that disables local calls.

## Where it runs and who built it

The local Vite development endpoint now refuses provider calls because this
project's ledger was migrated. A static build or
`npm run preview` has no provider service and uses the checked-material fallback.
The deployed Vercel `api/guide.ts` adapter gates live chat before reading the body
or initializing the provider or budget. Only a private adult reviewer code is
accepted. Adding it does not automatically send a question, and Forget review
code aborts pending work, clears the conversation, and preserves an unsent draft.
The code stays in page memory and is forgotten on reload. Hosted access checks
returned 403 with `no-store` for anonymous and wrong-code requests; a correct code
with an invalid body returned 400. The browser adult form worked, saving access
alone made no provider request, and a real Earth question returned a live answer.
The next own-word clarification gave a simpler explanation and asked, "Is it day
or night when your side of Earth faces the Sun?" Forgetting the code cleared the
transcript, kept an unsent draft, and focused the composer. Sending after exit
returned review-access and the checked fallback without a provider call.
The adult checkbox is an affirmation, not identity
or age verification. See [DEPLOYMENT.md](DEPLOYMENT.md).

Kiro wrote the prior canonical-question server, budget protection, related specs,
and the new shared chat contract and narrow private-data guard. Its later server
edit stalled. Codex finished the free-word server rewrite, client, UI, and
tests, then added Vercel hosting code, the shared Redis budget, migration, and
native Node import fixes. See [BUILD-LOG.md](BUILD-LOG.md) for the actual sequence
and check results.

## Recorded developer testing cost

The December 2 migration preserved nine provider requests across the earlier
version and this rewrite, 36 cents reserved, 5,634 input tokens, 744 output tokens,
and 18,708 micro-USD estimated cost ($0.018708). This is an estimate, not an invoice.
The revised chat used six of those requests, including one canceled UI reply.
Repeating the first full context reused its cached answer without another charge.

After the two hosted provider checks on December 2, the shared counter recorded
11 total requests, 44 cents reserved, 7,070 input tokens, 887 output tokens, and
23,010 micro-USD estimated cost ($0.02301). The permanent marker remained present.
Access checks, saving the review code, and sending after exit added no paid calls.
