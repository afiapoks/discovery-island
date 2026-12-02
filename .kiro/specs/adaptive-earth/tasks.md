# Tasks: Adaptive Earth coach and mystery

One agent, one task at a time. Mark a task done only after its checks pass.
Phase one (this spec) is written. Wait for Codex review before task 1.

- [x] 1. Geometry helpers `oppositeAngle`, `twoPlaces`; `earthCoach.ts`;
      `mystery.ts`; tests for misconception priority, reset/real-event/current
      Night gates, two-place boundaries (0, 89, 90, 91, 180, 269, 270, 271, 360,
      negative, large values) and "B Day exactly when A Night". Run `npm test`.
- [x] 2. Content: `content/mystery.ts` from existing checked claims; check that
      every wrong answer has a hint and no em dashes appear.
- [x] 3. `Experiments` optional `twoPlaces` mode with A and B marks, legend, and
      combined readout. Ordinary Earth and Moon unchanged.
- [x] 4. `Mission.tsx` coaching card, transient retry reason, Discovery reflection
      and entry button. Keep Night gates.
- [x] 5. `Mystery.tsx`, `App.tsx` view and clearing, `LearningTrail` Space entry.
- [x] 6. Persistence test: `parseProgress`/saved shape unchanged, no new keys.
      Run `npm test` and `npm run build`.
- [x] 7. Update README, CODE-GUIDE, CONTENT, SUBMISSION, and BUILD-LOG with real
      checks and visible credit estimates.
- [x] 8. Browser checks by Codex (320px and desktop, keyboard, focus, status text).
      Kiro did not run these. No screen-reader run or full audit was performed.

Status: tasks 1 to 8 done. The feature passed 87 tests and a type-checked build
before the conversational tutor changes. Codex's actual browser checks are
recorded in docs/BUILD-LOG.md; Kiro ran no browser checks.
