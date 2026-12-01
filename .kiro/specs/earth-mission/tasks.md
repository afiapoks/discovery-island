# Implementation Plan: Earth mission

## Overview

Five small tasks, done one at a time.
The coordinating Codex agent reviewed this plan and selected a single knowledge-check question, within the scope Afia authorized for this first mission.

## Tasks

Status: reviewed by the coordinating Codex agent. Afia authorized implementation of tasks 1, 2, 3, and 5 in one
Kiro session, one agent, done in order. The coordinating Codex agent completed
task 4 (browser and narrow-screen checks) after Kiro's implementation, with the
verification limits recorded below. Mark a task done only after its checks pass.

- [x] 1. Add mission content and the progress model.
  - Create `src/content/earthMission.ts` with the prompt, question, three options
    with hints, correct index, explanation, and source IDs.
  - In `src/learning/progress.ts` add `completed`, `missionTopics`,
    `completeTopic`, `isCompleted`, and validation in `parseProgress`.
  - Update the empty-progress expectations in `tests/progress.test.ts`.
  - Add `tests/earthMission.test.ts` for award-once, replay, no cross-effects,
    invalid saved data, and content shape.
  - Run `npm test` and `npm run build`. _Requirements: 4.1 to 4.3, 5.1 to 5.4, 7.1 to 7.5_

- [x] 2. Build the mission screens.
  - Create `src/components/EarthMission.tsx` (Read, Try, Check, stepper, hints,
    retry, replay message, focus handling).
  - Add the optional `missionMode` prop to `Experiments.tsx` and leave default
    behavior unchanged.
  - Add the styles in `src/learning-ui.css`, with a wrapped stepper under 480px.
  - Run the type check. _Requirements: 2.1 to 2.4, 3.1 to 3.6, 4.4 to 4.7, 8.3, 8.4_

- [x] 3. Connect the mission to the app and Collection.
  - Add the `mission` view and `completeEarth` in `App.tsx`, and the "Start the
    Earth mission" button on Earth's panel only.
  - Show the third count, the Earth completed badge, and the "Mission complete"
    label in `DiscoveryCollection.tsx`; add the status text in `LearningTrail.tsx`.
  - Confirm other worlds, guide links, and reading levels still behave the same.
  - Run `npm test` and `npm run build`. _Requirements: 1.1 to 1.5, 5.5, 6.1 to 6.4, 8.1, 8.2_

- [x] 4. Check the flow in the browser and on narrow screens.
  - Walk trail, Earth, mission, Try, Check; try a wrong answer, retry, a correct
    answer, replay, reload, and edited bad storage; open Collection.
  - Keyboard-only pass for focus order and visible focus; check 320px width and
    reduced motion; spot check Animals, Human Body, the guide, and quizzes.
  - Report any check that cannot be run. _Requirements: 4.4 to 4.7, 5.2, 7.2 to 7.4, 8.1 to 8.4_

- [x] 5. Update docs and the build log.
  - Add an entry to `docs/BUILD-LOG.md` with the actual Kiro actions, files,
    checks run and their results, and visible credit use (start was 0/4000
    Kiroween bonus and 23.85/50 Free credits used).
  - Update `docs/CODE-GUIDE.md` with a plain explanation of the new progress
    field and the award-once helper, and `docs/CONTENT.md` with the question's
    source check. Tick task 5c in `.kiro/specs/discovery-island/tasks.md` only
    if its checks passed.
  - _Requirements: 8.5, 8.6_

## Status after implementation

- Tasks 1, 2, 3, and 5 are implemented. Checks run by Kiro: `npm test` (34 passed in
  six files after the review fixes), `npm run typecheck`, and `npm run build` (all passed).
- Task 4 was completed by coordinating Codex, not Kiro. The Read/Try/Check flow,
  wrong-answer hints, retry, first award, replay, reload, preserved visits/scores,
  keyboard controls and heading focus, narrow layout, other-world routing, and
  guide links passed. Production initial heading focus passed after the separate
  Codex App focus fix. Reduced-motion styles were inspected; the mission adds no
  animation. Corrupt storage is covered by unit tests, not direct browser editing.
  A full assistive-technology audit and blocked-storage browser run were not done.
- Final Codex review removed one test tied to exact hint wording; the hint was
  checked in the browser. The remaining 33 tests cover content constraints,
  completion logic, storage validation, science, guide, and profile behavior.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2"] },
    { "id": 2, "tasks": ["3"] },
    { "id": 3, "tasks": ["4"] },
    { "id": 4, "tasks": ["5"] }
  ]
}
```

## Notes

- One agent, one task at a time. No new dependencies, accounts, model calls, or deployment.
