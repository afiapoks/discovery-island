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

## What the guide does today

`src/guide/libraryGuide.ts` is a small question matcher. It picks a related,
prepared passage from our library. It does not call an AI model or search the web.
That is why the screen says Library guide and Prepared answers.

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
against our known list before they become links. `validateGuideResponse` is a
prepared boundary for future AI output: it checks the answer's shape and length
and requires a real passage from the model's supplied context. Our own library
provides the title, links, and activity. Knowing a citation exists does not prove
the model's claim is true. The endpoint, timeout, provider, and factual review
still need work. See AI-GUIDE.md for the planned connection.

Questions stay in the current page's memory and disappear when it reloads.
The local learner profile does not store questions. There is no online account,
stored question history, API key, or inference charge.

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
