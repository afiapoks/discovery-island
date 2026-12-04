# Discovery Island

An Encarta Kids-inspired learning world where children explore illustrated scenes,
ask questions, and discover scientific ideas through experiments and games.

**Status, December 4:** the public app works at
[discovery-island.vercel.app](https://discovery-island.vercel.app/).
Runtime implementation was verified at `8c0a620` on `main` after PR #1 merged. All 189 tests in 16
files and the type-checked production build pass, including an offline native
Node runtime check. The existing $4 budget was migrated once to free Upstash
Redis; the local ledger is disabled. **Hosted adult judge chat is verified:**
the live Earth exchange and own-word clarification returned day/night explanations,
checked-material labels, NASA links, and an optional understanding question.
The [public YouTube demo](https://youtu.be/8N_a-ndTvW0) is 2 minutes 28 seconds,
with English narration and captions. The Devpost draft is saved; it has not been
submitted to the hackathon.
Discovery Island is a working name. This is a new, independent project for
[Kiroween 2026](https://kiroween.devpost.com/) in the **Resurrection** category.

## What we are bringing back

Microsoft's discontinued Encarta Kids experience made an encyclopedia feel like
a place children could explore through pictures, connected subjects, and games.
We are rebuilding that discovery experience with new code and original or
properly licensed content, rather than copying Microsoft's software or articles.

The modern addition connects prediction, a real scene action, feedback, and a
knowledge check. A free-word topic tutor lets a child ask at
their chosen reading level and answer one short follow-up. It separates answers
based on our checked library from related model background. The illustrated
scenes and games revive Encarta's approach; they are not presented as new inventions.

## Explore three worlds

- Start on an orange-and-cream welcome page, choose a nickname and avatar, and
  enter a game-style learning trail. The learner profile stays in this browser.
- Enter each world through an animated introduction: a turning Earth, a meadow
  and pond, or Body Team HQ. Enter, skip, or pause the scene immediately.
- Explore an original illustrated island map and a searchable topic index.
- Space: Earth, Moon, and Sun, with day/night and Moon-phase experiments.
- Animals: butterflies, frogs, and bees, with life-cycle controls and a flower trail.
- Human Body: heart, lungs, and brain, with an interactive tour of their connected jobs.
- Follow related topics between worlds and keep visited topics in a discovery
  book. Finished world quizzes record their best score separately from visits.
- Read prepared guide explanations, see their sources, and open an activity.
  The new topic chat adds questions in the learner's own words beside the scene.

Afia accepted the lesson-path UI and an Encarta-inspired orange palette on
November 29, then requested a welcome page and a local learner profile before
entry. Codex implemented this version using our original UI mockup. The full
Figma-generated source was not retrieved or imported.

Afia broadened the original Space-only scope on November 28 to better revive
Encarta Kids' experience of exploring connected knowledge. The current sample has
nine topics and six activities. It is not a full encyclopedia yet.

Activities are built and checked ahead of time. The chat links to the selected
topic's existing activity; it does not generate executable simulations.

## Building with Kiro

Start with [KIRO-START.md](KIRO-START.md). The root [.kiro](https://github.com/afiapoks/discovery-island/tree/main/.kiro) directory
contains the product and development guidance and implementation specs. The
latest specs and upgrades are on main after [PR #1](https://github.com/afiapoks/discovery-island/pull/1) merged.
The planning documents and first local prototype were prepared with Codex.
On November 29, Kiro CLI wrote the Earth mission spec and implemented its lesson,
hints, completion storage, and Collection badge. On December 1, Kiro wrote the
world-intro spec, implemented all three entrances, and fixed issues found in
Codex review. Kiro also implemented the three prediction-based missions and
prepared scene-aware guide, then the adaptive Earth coach and two-place mystery.
Kiro wrote the earlier canonical-question AI server and budget controls, plus
the new chat contract and private-data guard. After a later Kiro server edit
stalled, Codex took over the free-word server rewrite, client, UI, and tests.
Codex also coordinated source review and browser checks, then added the Vercel
adapter, shared Redis counter, one-time migration, and native Node import fixes.
Actual Kiro work and review results are recorded in
[docs/BUILD-LOG.md](docs/BUILD-LOG.md).

The prototype uses React, TypeScript, Vite, and original SVG/CSS illustrations.
It includes two Space experiments, animal activities, a body tour, three quizzes, and a clearly labeled
**Library guide** with prepared explanations at two reading levels. That guide
matches supported questions to bundled passages. By itself it is not a live AI model.
It handles common phrasing for the bundled topics and offers other questions after
each explanation. See [docs/AI-GUIDE.md](docs/AI-GUIDE.md) for the new topic chat,
its data boundary and verification.

## Run it locally

Use Node.js 22.12 or newer in the 22.x series (tested with 22.20.0) and npm:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5180/. The prepared content and activities run without
API keys or Kiro credits. This project's migrated local ledger disables local
provider calls; do not initialize a second budget. See
[docs/AI-GUIDE.md](docs/AI-GUIDE.md) for the hosted chat boundary.
The development server uses your own computer; this is not a public judge URL.

```sh
npm test
npm run build
npm run preview
```

The production preview is at http://127.0.0.1:4180/. Stop either server with Ctrl+C.
See [docs/CODE-GUIDE.md](docs/CODE-GUIDE.md) for beginner explanations of the code.
The app uses system fonts and bundled original graphics. Its local learner
profile stores only a nickname, selected avatar, and reading preference. Topic
visits, completed missions, and finished-quiz scores also persist locally. This is one profile in
this browser, not password authentication or an account across devices. There
are no analytics or persistent question histories. Sending a live chat message
sends the typed science question and up to six recent conversation messages to
OpenAI through our server. The profile and saved progress are not included.

## Hackathon submission

See the [verified rules and prize plan](docs/RULES-CHECKLIST.md).

The [submission checklist](docs/SUBMISSION.md) tracks the public GitHub repo,
root `.kiro` directory, working app URL, public YouTube demo under three minutes,
and write-up explaining actual Kiro usage. The
[public YouTube demo](https://youtu.be/8N_a-ndTvW0) is ready, and the Devpost draft
includes the student information, private judge access instructions, and Social
Blitz post link.
Official deadline: **December 4, 2026, 4 PM Central / 2 PM Pacific**.

## License and content

Project code is licensed under [MIT](LICENSE). External assets and source material
retain their own licenses and must be attributed in [docs/CONTENT.md](docs/CONTENT.md).
Encarta is referenced as inspiration; this project is not affiliated with Microsoft.

## Missions (December 1)

Each world has one mission: Turn Earth, Follow the Pollen, and Follow a Breath.
Each follows Predict, Try, Check, Discovery. A guess is not graded or saved. Check
opens only after real actions in the activity, and finishing saves a discovery
that is separate from a visit or a quiz score. "Explain what I tried" shows a
prepared explanation of the latest action, with source links. It is not live AI.
Codex checked all three mission flows, retries, guide links, saved progress,
keyboard controls, and layouts at 320 and 1200 pixels wide. The production
preview also passed its welcome and Earth mission check. See docs/BUILD-LOG.md
for the checks and their limits.

## Adaptive Earth coach and one mystery (December 1)

In the Earth mission, a prepared coaching card shows your guess, what your latest
real turn of Earth shows, and one short question. If a wrong check answer shows
a mix-up (the Sun switched off, or a trip around the Sun), the next try coaches
that instead of the first guess. Discovery adds a think-or-say reflection. An
optional mystery, "One Sun, two places", adds a second marker B on the opposite
side of Earth to show that two places can have day and night at once. It is prepared,
checked text, not live AI. It saves no mystery progress and adds no badge.
See docs/BUILD-LOG.md for recorded scene checks and their limits.

## Free-word topic chat (December 2)

The new chat sits beside Explore, Activities, Missions, and the two-place Mystery.
The global Ask view also has a nine-topic selector. The selected topic, reading
level, and supported scene facts help it answer the learner's own science question.
It may ask one short check question and use the next answer as conversational
context. This does not grade mastery or award a badge.

Sending a message sends its text and a bounded recent conversation to OpenAI.
Chat text stays in page memory and is not saved. A partial guard rejects obvious
private details, but does not guarantee anonymization. Source links come from our
catalog; checking that a source ID exists does not prove an answer is true.
Related model background is labeled separately from checked library material.

The server keeps the provider key out of the browser, limits request and response
sizes, and reserves 4 cents per uncached provider request from a $4 project budget.
The counter never resets automatically. The existing ledger was migrated once
on December 2 to a shared atomic Redis counter. Its permanent marker was verified,
and local initialization and provider calls are disabled. The static preview
uses prepared facts. The deployed Vercel adapter restricts live chat to a private
adult reviewer demo, with its code kept only in page memory. A real Earth question
worked on the public URL; saving access alone made no AI request. Anonymous and
wrong-code requests returned 403. `store: false` is not Zero Data Retention, and public
use for the intended under-13 audience still needs provider and privacy review.
See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for hosting and the one-time budget transfer.

The latest version passed 189 tests in 16 files and a type-checked production build.
Adult developer live checks covered free phrasing, contextual correction,
related background, current Earth state, the simpler body explanation, and cache
reuse. Browser checks covered draft preservation, scene cancellation, selected
organ routing, keyboard focus, and 320-pixel layout. These are scoped checks, not
a full accessibility audit or a child learning study. Details are in
[docs/AI-GUIDE.md](docs/AI-GUIDE.md).
