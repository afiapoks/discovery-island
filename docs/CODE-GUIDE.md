# How the first prototype works

## Start with the screen

`src/App.tsx` first chooses Welcome, Learner profile, or the learning area.
Inside the learning area, it chooses Learn, Island map, topic exploration,
Activities, Ask, a world quiz, or Collection.
React's `useState` remembers small pieces of information, such as the selected
planet and reading level. When you click a button, we update that value and React
redraws the relevant part of the screen. We do not rebuild the entire app by hand.

The experiments and quiz have their own components because their controls and
state belong together. There is no need for a complicated navigation library
for these small screens in this first version.

## How the encyclopedia grew

Afia requested broader subjects on November 28. `src/content/library.ts` now
holds a catalog: worlds, their topic IDs, the activities they link to, source
metadata, passages, and each world's quiz. A world ID is a stable name such as
`animals`; it is not the text displayed on a button. TypeScript checks these names
so a typo cannot quietly create a broken destination.

`IslandHome.tsx` draws the home map and local topic index. `searchTopics` checks
the words in our bundled explanations. Searching for “oxygen” can find Heart
and Lungs without making a web request. A related-topic link uses the same catalog
to take you from Frog to Lungs or Butterfly to Sun.

`SpaceScene.tsx` keeps the existing Space drawing. `WorldScene.tsx` renders the
new subject scenes using original pictures in `TopicArt.tsx`. Facts stay in the
catalog instead of being copied into each screen. Each world's quiz uses the
same Quiz component with different questions, so its feedback and score logic
only need one implementation. Focus moves to feedback and the next question
to keep keyboard users in the game.

`NatureLab.tsx` displays a life-cycle stage selected by a slider or button. The
ordered stages and their limits live in `src/content/lifeCycles.ts`. They are
not a timer or a claim that every species develops at the same speed. The pollen
trail tracks three discrete steps: a visit, pollen carried, and pollen delivered.

`BodyLab.tsx` changes the selected team member and reuses that topic's original
explanation. This is an interactive body tour, not a simulated real human body.
The discovery book counts visited topic IDs separately from finished-world
quiz scores. Visiting a topic does not claim that the learner mastered it.

## How the new opening and lesson path work

`WelcomePage.tsx` introduces the three worlds, then asks for a nickname, avatar,
and reading preference. Afia chose a local learner profile for the demo. It is
not a password-protected account. `src/learning/profile.ts` checks stored data
before restoring it, so an old or invalid profile cannot break the opening page.

`LearningTrail.tsx` draws topic buttons from the same catalog as the encyclopedia.
Clicking Earth opens the actual Earth explanation and its existing activity.
The trail is a new route into the content, not a separate collection of mock pages.
`DiscoveryCollection.tsx` keeps those visited topics and their checked source links.

When the learner finishes the last quiz feedback, `Quiz.tsx` reports its world
and score to App. App keeps the best score for that world, so playing again cannot
inflate the number of finished checkpoints. Topic IDs stay separate from activity
IDs because Moon and Sun share one activity and the body topics share another.

`src/learning/progress.ts` validates stored topic IDs and quiz scores. Only the
nickname/avatar/reading setting, topic visits, mission completions, and scores go into browser storage.
If storage is blocked, the learning area still works for the current visit.
The orange-and-cream shell is in `learning-ui.css`; the opening is in
`welcome-ui.css`. Both reuse ordinary CSS and bundled SVG, without new dependencies.

## The Earth mission and completed discoveries

The Earth mission began as a three-step path in `EarthMission.tsx`. On December 1
it became the shared `Mission.tsx` (see "Three missions" below). It does not copy
facts. It shows `topics.earth` and reuses the day/night
`Experiments` component. Its optional `missionMode` prop hides the Moon switch
and ordinary quiz button. `Mission` supplies its own gated Continue button, so
there is still only one simulation to keep correct.

Progress now has three separate fields: `visited` (you opened it), `completed` (you
made a prediction, completed the required actions, and passed the mission check),
and `checkpoints` (world quiz scores). A visit
is not mastery, so they must not be mixed. `completeTopic` in `progress.ts` adds a
topic only if it has a mission and is not already there. When nothing changes it
returns the same object, which is why replaying cannot award it twice.

One small detail: after a correct answer, `completed` becomes true straight away. If
the screen read that live value, the success message would instantly say "Already in
your Collection". So `Mission` captures `!completed` in its `isNew` state when
the correct answer is submitted, before updating progress. It uses that snapshot
for the message. Hints and question
wording are in `src/content/earthMission.ts`, not in the React code.

## Keep the science separate from the picture

`src/science/geometry.ts` contains functions that do not depend on React or the
browser. Give a function an angle and it returns a result. That makes it possible
to test the science without opening a window or clicking a slider.

In both experiments, the Sun stays on the right. Zero degrees points right;
90 degrees points up; 180 points left; 270 points down. SVG coordinates grow
downward, so we subtract the vertical part when drawing counterclockwise motion.
The slider and drag control both update this same angle. They cannot silently
disagree about where the Moon or the marked place should be.

For day/night, a place facing right is in sunlight. A place facing left is in
darkness. The halfway crossings are sunrise and sunset in this simplified model.
We are teaching Earth's rotation, not predicting the local sunrise in a real town.

For phases, the bright fraction is `(1 - cos(angle)) / 2`. It gives 0 at new Moon,
one half at a quarter Moon, and 1 at full Moon. The Earth-view picture uses that
same geometry to draw the bright part. The tests check both the number and the
area of the actual SVG polygon, so a correct label cannot hide a wrong picture.

## Give facts a home

`src/content/library.ts` holds original explanations, two reading levels, source
links, and quiz questions. Stable source IDs let us connect a passage to a real
NASA URL. Keeping the text here makes it easier to review or improve an
explanation without changing the drawing code. See CONTENT.md for the source
checks and the limits of the simplified diagrams.

## The prepared guide and the topic chat

`src/guide/libraryGuide.ts` is a small question matcher. It picks a related,
prepared passage from our library. It does not call an AI model or search the web.
These explanations are labeled as prepared material. They remain available
when the live chat service is unavailable.

It now matches whole question patterns instead of isolated words. “Why is it
dark at night?” is about our library; “Why can't I sleep at night?” is not. A
shared word cannot establish that two questions need the same explanation.
Capitalization, common ending punctuation, and curly apostrophes are normalized
first, so those small typing differences do not change the result. This remains
a small, conservative matcher and will not understand every possible phrasing.

Each matched answer has a passage ID. The suggested question list uses that ID
to leave out the question we just answered and offer other discoveries instead.
After a new question, a React effect focuses the answer heading. That runs after
the screen updates, so the heading exists. It keeps keyboard users at the result
when the suggestion they selected disappears from the list. Changing reading
level leaves focus on that control.

Unknown topics get an honest scope message. Source and activity IDs are checked
against our known list before they become links. Our own library provides titles,
links, and activities. The new free-word chat is a separate provider-backed path;
it is not restricted to this matcher's narrow question patterns.

Questions stay in the current page's memory and disappear when it reloads or
the chat context changes. The local learner profile does not store questions.
Sending a live message sends the typed question and bounded recent conversation
through our server to OpenAI and can incur a provider charge. The prepared
guide itself still makes no provider call.

## Why use SVG and ordinary controls?

SVG pictures are shapes and paths, not large downloaded images. They stay sharp
when the layout changes size. Plain buttons and sliders also give us keyboard
access without building custom controls for every interaction. The illustrations
are in `src/components/Illustrations.tsx`; their styling is in `src/styles.css`.

## World intros

`WorldIntro.tsx` draws one illustrated entrance for each world with SVG and CSS
(`src/world-intro.css`). `App.tsx` shows it from `openWorld`, and once after the
first profile entry. Other paths (search, Collection, guide links, quiz) do not
call `openWorld`, so they keep their own destinations. The scenes only use CSS
transform and opacity, a Pause/Play button, and a media-query listener for
reduced motion. The page order is heading and caption, the scene, then the
question and buttons, so phones see the picture first. Nothing here changes progress.

## How Kiro contributed

Codex wrote the first prototype and accepted UI while the grant was pending.
Kiro CLI then wrote the Earth mission spec, implemented the Read, Try, Check flow,
added honest completion progress, and fixed issues found in Codex review.
Codex checked the app in the browser and excluded the mission from App's generic
focus effect, so the mission's own heading focus also works in production.
Kiro also wrote the world-intro spec and implemented the three animated entrances.
Codex reviewed the code and tested the profile flow, scene controls, routes, and
layouts. Kiro corrected the narrow-screen order and paused globe visibility
after that review. The entrances use lightweight SVG/CSS so they need no 3D
engine or downloaded scene assets.
KIRO-START.md preserves the original prompt. BUILD-LOG.md separates each tool's
actual work and checks.

## Three missions, one flow

`Mission.tsx` runs Predict, Try, Check, Discovery for `earth`, `bee`, and `lungs`.
App mounts it with `key={topic}`, so one mission's attempt cannot leak into another.
Missions are keyed by topic, not activity, because Heart, Lungs, and Brain share one
body tour.

The rules live in `src/learning/missions.ts`, with no React in it. Each activity
(`Experiments`, `NatureLab`, `BodyLab`) takes an optional `onObserve` callback and
calls it only from real input handlers (a drag, slider, preset, or button click),
never from a mount effect. `advance()` turns those events into progress:
Earth needs a real Night (using the existing `daylight()`), Bee needs pollen
carried then delivered, and Lungs needs Lungs then Heart with nothing between.
`canCheck()` opens Check and `canAward()` allows the award. Both need a prediction
and the real actions, so a correct answer alone cannot award anything.

"Try again" bumps a key so the activity remounts fresh, clears the run and the
answer, and keeps the guess for this attempt. The only new mission data saved is
the completed topic ID. Guesses and actions stay in memory; the existing learner
profile, visits, and quiz scores still save on this device.

The prepared guide uses the same observations. `explainObservation()` in
`libraryGuide.ts` builds a short explanation from the observation plus checked
topic text, with real source links. App keeps the latest observation in memory and
clears it on reset, leaving the activity, changing activity, or changing world.
With nothing tried, `answerWithContext()` says so instead of inventing an event.
This is prepared text, not a live model.

Frog to Lungs and Lungs to Heart reasons are in `src/content/connections.ts`.

## Adaptive Earth coach and the mystery

The teaching rules are small plain functions, so tests can check them without a
screen. `src/learning/earthCoach.ts` first decides what the latest real Earth
state shows, and only then picks a question that is allowed for that state. That
is why a question about a dark dot can only appear at Night. When a wrong check
answer shows a mix-up, `nextRetryReason()` keeps that reason before the old
answer is cleared, because clearing the answer would otherwise lose it. A newer
wrong answer replaces it and a correct answer clears it. Reset only clears what
happened in the scene. The reason lives in `Mission.tsx` memory, never in storage.

`science/geometry.ts` has `oppositeAngle()` and `twoPlaces()`. Place B is exactly
180 degrees from place A, and both Day/Night results come from `daylight()` on real
angles, so B is Day exactly when A is Night. `Experiments.tsx` draws B only when
`showTwoPlaces` is on. `learning/mystery.ts` and `Mystery.tsx` run Guess, Try,
Check, Result with local `useState` only. A real input event that leaves A at Night
opens the check, and leaving Night locks it again. Nothing is saved or awarded.

## How the free-word topic chat fits together

Status, December 2: the public app works at https://discovery-island.vercel.app/
from `main` commit `8c0a620`. The current version passed 189 tests in 16 files,
a type-checked build, and an offline native Node runtime check after three import
fixes. The budget was migrated once to free Redis, and local provider calls are
disabled. Hosted adult judge chat is verified: anonymous/wrong access returned
403, saving access alone made no AI request, and the first Earth question returned
a live answer with checked-material labeling and NASA links. An own-word clarification
returned a simpler explanation and an understanding question. Forgetting access
kept an unsent draft, and Send after exit used the checked fallback without a paid call.
Earlier broader
adult developer checks were local; the build log separates those historical runs.

The browser asks our own server, which keeps the OpenAI key out of browser code.
The server includes relevant checked material and a bounded recent conversation
in a Responses API request. This lets the learner ask a new question or answer
the guide's optional check question without pretending that a fixed question
matcher understands all wording.

- `src/guide/chat.ts` defines the shared chat boundary and private-data guard.
  A request includes the selected topic, reading level, new message, up to six
  recent messages, and supported scene facts. Obvious private-detail checks run
  on the new message and every history role. These pattern checks are partial.
- `src/guide/chatClient.ts` sends bounded JSON and checks bounded replies.
  `src/components/TopicChat.tsx` owns the in-memory conversation and cancels a
  waiting request when its context changes. Chat appears in Explore, Activities,
  Missions, and Mystery, plus the global Ask view's nine-topic selector. The
  currently displayed body organ supplies the topic, including when opening
  global Ask from a mission. Mystery supplies no marker observation and offers
  general Earth chat.
- `server/openai.ts` builds a bounded model request from chat context and checked
  library material. `server/service.ts` coordinates caching, in-flight requests,
  timeout, response checks, and the spending ledger. `server/http.ts` bounds HTTP
  input; `server/vitePlugin.ts` wires the local development endpoint only.
- `server/budget.ts` defines the common ledger checks and the earlier one-process
  file budget. Its migrated marker now blocks local initialization and requests.
- `api/guide.ts` and `server/webHttp.ts` connect the Vercel endpoint and require
  adult reviewer access before reading a chat body or creating provider services.
- `server/redisBudget.ts` reserves 4 cents atomically from the shared $4 total.
  Serverless instances cannot rely on one local file, so every deployment uses
  the same durable counter. Missing or corrupt state fails closed; it never resets.
- `server/migrateBudget.ts` explicitly copied the existing totals once and set
  a permanent initialized marker. It refuses existing remote state and disables
  the old local ledger after confirmed success. The December 2 migration is complete.

A cache hash includes the full bounded context, not just the latest question.
At most 50 entries live for five minutes per instance. The shared spending counter
is separate from those caches. An offline native Node check catches import paths
that a bundled build could otherwise hide.

The response can distinguish checked-material answers from related model
background and can offer one short follow-up question. Source and activity links
come from the app's catalog. Shape, length, and valid-ID checks cannot prove
that a sentence is true or that its citation supports it. No new quiz score,
mastery judgement, or badge comes from a chat reply.

The new message is capped at 500 characters, each history message at 1,800,
answer at 1,400, and follow-up at 300. The full serialized model input is capped
at 8 KB with oldest history dropped first. HTTP input is capped at 24 KB,
provider output at 64 KB, and client output at 8 KB. Timeouts cover body reads.
See [AI-GUIDE.md](AI-GUIDE.md) for provider retention, public under-13 review,
fallback, and deployment limits.

Kiro wrote the earlier canonical server, budget protection, specs, and the new
shared chat contract and narrow guard. Its later server edit stalled. Codex
finished the free-word server rewrite, client, UI, and tests; verification is
recorded in [BUILD-LOG.md](BUILD-LOG.md).
