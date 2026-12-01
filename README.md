# Discovery Island

An Encarta Kids-inspired learning world where children explore illustrated scenes,
ask questions, and discover scientific ideas through experiments and games.

**Status: working local prototype with three connected worlds. Codex built the original app and UI; Kiro implemented the guided Earth mission and animated world entrances. Live AI and public deployment are still pending. A December 1 Kiro session added three guided missions (Earth, Bee, Lungs), a scene-aware prepared guide, and a Frog, Lungs, Heart curiosity trail.**
Discovery Island is a working name. This is a new, independent project for
[Kiroween 2026](https://kiroween.devpost.com/) in the **Resurrection** category.

## What we are bringing back

Microsoft's discontinued Encarta Kids experience made an encyclopedia feel like
a place children could explore through pictures, connected subjects, and games.
We are rebuilding that discovery experience with new code and original or
properly licensed content, rather than copying Microsoft's software or articles.

The planned modern addition is a source-grounded AI guide that connects a child's own
question to an explanation at their chosen reading level and an activity they
can try. The illustrated scenes and games revive Encarta's approach; they are
not presented as new inventions.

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
- Ask a prepared guide about these subjects, see its sources, and open an activity.

Afia accepted the lesson-path UI and an Encarta-inspired orange palette on
November 29, then requested a welcome page and a local learner profile before
entry. Codex implemented this version using our original UI mockup. The full
Figma-generated source was not retrieved or imported.

Afia broadened the original Space-only scope on November 28 to better revive
Encarta Kids' experience of exploring connected knowledge. The current sample has
nine topics and six activities. It is not a full encyclopedia yet.

The activities will be built and checked ahead of time. AI will select from those
activities instead of generating executable code or new simulations.

## Building with Kiro

Start with [KIRO-START.md](KIRO-START.md). The root [.kiro](https://github.com/afiapoks/discovery-island/tree/main/.kiro) directory
contains the product and development guidance and a draft implementation spec.
The planning documents and first local prototype were prepared with Codex.
On November 29, Kiro CLI wrote the Earth mission spec and implemented its lesson,
hints, completion storage, and Collection badge. On December 1, Kiro wrote the
world-intro spec, implemented all three entrances, and fixed issues found in
Codex review. Kiro also implemented the three prediction-based missions and
prepared scene-aware guide. Codex coordinated source review and browser checks.
Actual Kiro work and review results are recorded in
[docs/BUILD-LOG.md](docs/BUILD-LOG.md).

The prototype uses React, TypeScript, Vite, and original SVG/CSS illustrations.
It includes two Space experiments, animal activities, a body tour, three quizzes, and a clearly labeled
**Library guide** with prepared explanations at two reading levels. That guide
matches supported questions to bundled passages. It is not a live AI model.
It handles common phrasing for the bundled topics and offers other questions after
each explanation. The [future AI connection notes](docs/AI-GUIDE.md) and response
validator are prepared; a live endpoint and client connection are still pending.

## Run it locally

Use Node.js 22.12 or newer (tested with 22.20.0) and npm:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5180/. No API keys or Kiro credits are needed to run it.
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
are no analytics, persistent question histories, or external inference requests.

## Hackathon submission

See the [verified rules and prize plan](docs/RULES-CHECKLIST.md), checked November 29, 2026.

The [submission checklist](docs/SUBMISSION.md) tracks the public GitHub repo,
root `.kiro` directory, working app URL, public YouTube demo under three minutes,
and write-up explaining actual Kiro usage. Target submission: December 2.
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
