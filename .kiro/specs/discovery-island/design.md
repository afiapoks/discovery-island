# Design

Status: local prototype implemented by Codex. Kiro should review the existing
implementation before its next authorized task.

## Experience

Open into an orange-and-cream welcome page. A local nickname/avatar profile
precedes the learning area. This is one browser profile, not online authentication.
The default learning area is a game-style topic trail with Space, Animals, and
Human Body. The illustrated island map remains available through Explore.
A local index searches all nine topics, and related-topic links lead between
worlds. This reflects Afia's November 28 expansion of the original Space-only scope.
A compact discovery panel shows a child's selected topic without covering the
whole world. Learn / Explore / Activities / Ask / Collection makes navigation clear.
Use short explanations, strong contrast, and optional decorative motion.

Day/night and Moon phases open focused activity panels with a slider, a diagram,
an explanation, and Reset. A labeled Earth-view inset makes the phases readable.
The guide and game link into these same activities instead of duplicating them.

## Proposed files

- src/App.tsx: the app shell, explorer, guide UI, and navigation state.
- src/components/: original illustrations, the experiments, and the quiz.
- src/components/IslandHome.tsx: home map and local encyclopedia search.
- src/components/WelcomePage.tsx: opening page and local learner profile.
- src/components/LearningTrail.tsx and DiscoveryCollection.tsx: topic path and book.
- src/learning/: validated browser-local profile and progress data.
- src/learning-ui.css and welcome-ui.css: approved orange-and-cream UI.
- src/components/NatureLab.tsx and BodyLab.tsx: new subject activities.
- src/content/lifeCycles.ts: ordered stages and limits for both animal cycles.
- src/science/: pure geometry and illumination calculations, with documented units.
- src/content/: checked, original explanation text and source metadata.
- src/guide/: prepared library matcher, reference checks, and future response validator.
- api/guide.ts: a future server endpoint, adapted to the chosen deployment host.
- tests/: meaningful science, guide validation, and key interaction checks.

The actual scaffold can adjust these folders if that simplifies the app. Explain
the choice before adding layers. Do not add an abstraction for only one caller.

## State and science

Keep selection, activity position, reading level, and game progress as separate
state. The catalog records each activity's world so guide/quiz links switch to
the correct subject. A shared Quiz receives that world's question set.
Local progress stores visited topic IDs and finished-quiz best scores separately.
Shared activity IDs cannot stand in for topic completion. The welcome/profile
gate changes UI entry, not access to a protected backend.
Derive visual illumination from one calculation rather than keeping
contradictory copies in component state. Document viewpoint, angle conventions,
and the starting geometry for both experiments before coding the formulas.

Check Moon views at the named reference positions and check day/night at known
rotation positions. Add a short explanation that the diagrams simplify scale.

## Content and guide

Each content passage has a stable ID, an original summary, its source URL, and
the reviewed claims it supports. The initial source candidates and review process
are in docs/CONTENT.md. The first source checks were performed by Codex and are documented by claim.
They do not substitute for a human factual review of representative explanations.

The server retrieves relevant checked passages, sends a bounded context plus a
reading-level instruction to the selected model, and validates the structured
answer. Only supported source IDs and existing activity IDs reach the client.
The AI response is untrusted text, rendered without executing HTML or code.
The planned request/response contract is in docs/AI-GUIDE.md. The prepared
validator derives links from a known passage in the supplied context; it does
not independently verify the model's factual claims. No live endpoint exists yet.

No provider is configured at setup. Add the live guide only after choosing the
provider and budget. Bundle a curated guide with a clear fallback label for local
development and outages. It must never be described as a live AI response.

## Verification and delivery

Use type checking and a production build once the scaffold exists. Test the
science calculations at reference positions, guide source/activity validation,
timeouts, and the core child-facing flow. Inspect mobile layout, keyboard access,
reduced motion, and responsiveness in a browser. Keep a short reproducible demo.

Hosting is a later task. Keep the UI portable and adapt the small backend when a
host is chosen. Document required variables with empty placeholders, never keys.
