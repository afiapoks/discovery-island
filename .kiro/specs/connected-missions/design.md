# Design: Connected missions

## Pure logic (testable, no React)
- `src/learning/missions.ts`: the `Observation` type, `RunState`, `advance()`,
  `canCheck()`, `canAward()`, and `feedbackFor()`.
  - Earth: `{kind:"earth", state}`. Night advances. Check and award also need the
    latest state to be Night.
  - Bee: `{kind:"bee", step: 1|2}`. Advances only in order.
  - Lungs: `{kind:"organ", part, previous}`. Lungs sets progress 1, Heart at
    progress 1 completes, any other selection before completion goes back to 0.
  - `{kind:"reset"}` returns the initial run.
- `src/learning/progress.ts`: `missionTopics = [earth, bee, lungs]`.
- `src/guide/libraryGuide.ts`: adds `explainObservation()` and
  `answerWithContext()`. New exact patterns for the three intro questions, plus a
  `body-team` passage built from existing checked claims.

## Content
- `src/content/missions.ts`: prediction, action, check, and discovery text per
  mission. Earth reuses `earthMission.ts`.
- `src/content/library.ts`: `introQuestions`, `body-team` passage.
- `src/content/connections.ts`: Frog to Lungs and Lungs to Heart reasons.

## UI
- `Mission.tsx` replaces `EarthMission.tsx`. It keeps step, prediction, run, run
  key, and check state, and is mounted with `key={topic}` so nothing leaks.
- Activities get optional `onObserve` callbacks called from input handlers only.
  `missionMode` hides the ordinary quiz and tab controls.
  Experiments, NatureLab, and BodyLab behave as before without them.
- `App` keeps the latest observation. It clears it on reset, leaving the
  try/mission/ask views, changing activity, or changing world. The Ask page and
  direct activity pages show "Explain what I tried" only while one exists.
- `WorldIntro` makes its question a button that opens the guide and adds a mission
  button. `LearningTrail` and the topic panel show the mission and its status.

## Trade-offs
- Missions are keyed by topic, not activity, because the body tour is shared.
- Observations live in memory only (App state) and are never saved. The existing
  learner profile and progress keep saving on this device, as before.
- Earth's gate checks the latest observation, so it relocks when the learner
  leaves Night.
