# Design: Adaptive Earth coach and mystery

Plain idea: put the teaching rules in small pure functions that tests can check.
React components only show their answers, as in `learning/missions.ts`.

## Pure logic (no React)
- `src/science/geometry.ts`: `oppositeAngle(a)` is `normalizeAngle(a + 180)`.
  `twoPlaces(angle)` returns `{ a, b }` using `daylight(angle)` and
  `daylight(oppositeAngle(angle))`. It takes real angles only, never a state
  string, so B can never disagree with the fixed Sun.
- `src/learning/earthCoach.ts`:
  - `misconceptionFromCheck(option)`: 0 is `sun-off`, 2 is `orbit`, others none.
  - `nextRetryReason(previous, choice, correct)`: no new choice keeps the previous
    reason, a wrong choice replaces it, a correct choice clears it. Reset never
    calls it, so Reset clears scene proof but not the attempt's teaching reason.
    `Mission.tsx` calls it inside "Look at the activity again", before the old
    answer is cleared.
  - `earthCoaching({ guess, state, retryReason, level })` returns
    `{ observation, question }`. It decides the scene from `state` first
    (undefined means no action, Reset, or retry), then picks a question allowed
    for that scene:
    1. A retry reason picks the question. Orbit: does the dot need a whole trip
       around the Sun to change? Sun-off: the dark-dot question at Night, or
       "turn Earth until your dot is dark" otherwise.
    2. Otherwise, outside Night: a neutral nudge to turn Earth. No dark-dot talk.
    3. At Night, by guess: Sun-off guess, stays-daytime guess, and a night guess
       (explain why, no mastery claim). A missing or unknown guess gets a neutral
       Sun question and never an invented prediction.
  - `reflectionPrompt`: "Compare your guess with what you saw. How would you
    explain night to a friend?"
- `src/learning/mystery.ts`: `advanceMystery`, `mysteryCanCheck`,
  `mysteryFeedback`, and `pairExplanation(a, b)`. A real Earth input event that
  leaves A at Night sets `proven`. Check needs a guess, `proven`, and A at Night
  now, so leaving Night relocks it. Mount and Reset never prove anything. The
  Earth `Observation` is reused, so the guide and `Observation` type are unchanged.
  `pairExplanation` says day and night for ordinary positions and describes both
  opposite boundaries (A sunset with B sunrise, and the reverse) at 90 and 270.
- `progress.ts` is not changed.

## Content
- `src/content/mystery.ts`: question, guess options, check options and hints,
  explanation, diagram note, sources `day-night` and `earth-facts`, and the
  reflection ("Imagine a friend at place B. How would you explain why your skies
  look different?"). Wrong options: "B has night too" and "The Sun switches off
  everywhere". Hints point to B facing the Sun, which is still shining. No new
  facts, topic, source, or asset.
- The picture shows two opposite places on Earth's equator. It is simplified and
  not to scale, and it is not a real local clock or seasonal model.

## UI
- `Experiments.tsx`: optional `showTwoPlaces` (default false). When on, place B
  is a square marker at `position(oppositeAngle(angle), 63, 180, 160)`, with A
  and B letters, a text legend, a readout "A: Night. B: Day" in the existing
  live heading, `aria-valuetext` for both, and the preset buttons labeled as
  moving place A. The live text only changes when the pair state changes.
  Ordinary Earth and Moon modes are unchanged.
- `Mystery.tsx`: Guess, Try, Check, Result with local `useState` only. Focus moves
  only on a step change or a wrong check, never on scene events. A retry remounts
  the experiment and clears evidence, and keeps the guess. The only status notes
  are the ungraded-guess note and the model explanation, plus one "Prepared
  mystery" label in the eyebrow. No award, and no new progress field.
- `Mission.tsx`: a "Prepared coaching · Not live AI" card in Earth Try, a
  think-or-say reflection in Earth Discovery, and a button to the mystery.
- `App.tsx` adds a `mystery` view, highlighted under Learn, and clears the
  observation on entry. `LearningTrail.tsx` shows a Space-only mystery card.

## Why these choices
- The reason is kept before `choice` is cleared, otherwise a retry would lose it.
- B derived as A plus 180 degrees keeps the two places consistent by construction.
- All new state is `useState` in components that unmount, so nothing is saved.

## Trade-offs
- Coaching is hand-written text for a few guesses and states at two reading
  levels. It is small enough to review and does not adapt in other ways.
- The mystery guess is not stored, so reloading starts it fresh. That is intended.
