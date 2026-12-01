# Implementation Plan: World intros

## Overview

Four small tasks (requested by Afia; the coordinating Codex agent reviewed and
approved the plan with the adjustments in requirements 1.5, 1.7, 4.2 and design
4, 7, 11), one agent, one at a time. Do not start until the coordinating
Codex agent approves this spec. Mark a task done only after its checks pass.
Browser and narrow-screen checks are done by the coordinating Codex agent, not Kiro.

## Tasks

Status: implemented by Kiro in one session. `npm test` and `npm run build` passed
after implementation and after review fixes. Codex completed the browser checks
recorded in `docs/BUILD-LOG.md`; Kiro did not run those browser checks.

- [x] 1. Routing and focus logic.
  - In `App.tsx` add the `"intro"` view, the `enteredApp` ref (kept in App.tsx, no extracted helper or mirror test), the `openWorld` change, and the focus-effect exception, and Learn highlighting.
  - Render a temporary minimal `WorldIntro` so the app still builds.
  - Check with final `npm test` and `npm run build` (includes type check). _Requirements: 1.1 to 1.6, 2.1 to 2.4, 4.4_

- [x] 2. Shared WorldIntro component and controls.
  - Heading focus, caption, question, Enter world, Skip intro, Pause/Play, live reduced-motion handling, simplified note.
  - Check with final `npm test` and `npm run build` (includes type check). _Requirements: 2, 4.1, 4.2, 4.4_

- [x] 3. The three scenes and `src/world-intro.css`.
  - Space globe, Animals meadow and pond, Human Body headquarters, all scoped CSS, 320px layout, nav clearance, reduced motion block.
  - Check: `npm run build`, and a text search showing no em dashes, no `setTimeout`, `setInterval`, `requestAnimationFrame`, or `<animate`. _Requirements: 3, 4.3, 4.5, 4.6, 5_

- [x] 4. Docs and final checks.
  - Update `docs/BUILD-LOG.md` (tool, task, files, checks, credits if visible) and `docs/CODE-GUIDE.md`.
  - Run `npm test` and `npm run build` once at the end. Report anything not run, including all browser checks.
  - Then stop. Review fixes only; no new feature.
