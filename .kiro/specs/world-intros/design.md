# Design Document: World intros

## What I found in the code

- `App.tsx` holds `view` (a union of strings), `world`, and `entry` (`welcome`, `profile`, `app`).
- `openWorld(id)` sets the world, first topic, and activity, then `setView("learn")`. The top bar, island map (`IslandHome` via `onWorld`) call it.
- `enterProfile` always runs `setView("learn")` then `setEntry("app")`. It is used for both the first entry and later edits, so it cannot tell them apart yet.
- An effect on `[view, world, entry]` scrolls up and focuses `<main>` for every view except `ask` and `mission`. The intro must be added to that exception list, as the mission already is.
- `topic search`, `Collection`, `openTopic`, `tryActivity`, `ask`, and the quiz call `setView` themselves and do not use `openWorld`. They are unaffected if only `openWorld` changes.
- Art lives in `Illustrations.tsx` (Earth, Moon, Sun) and `TopicArt.tsx` (butterfly, frog, bee, heart, lungs, brain). Reuse these where possible.
- Reduced motion is already handled in `styles.css` and `learning-ui.css`. The existing tests are Vitest files in `tests/`.

## Decisions and why

1. **New view `"intro"`, shared component.** Add `"intro"` to `View` and one `WorldIntro.tsx` that takes `world`, `onEnter`, `onSkip`. One component keeps behavior the same in all worlds. Only the scene art and text differ, held in small scene functions and a data table.
2. **Only `openWorld` shows an intro.** Because other paths do not call it, requirement 1.6 holds without extra checks. This is the smallest change and the least likely to break exact destinations.
3. **Replay is free.** The selected world button already calls `openWorld`, which sets `view` to `"intro"`. That replays the intro from any other view. Pressing it while the same intro is showing changes nothing, and that is accepted.
4. **First entry only once.** Add a `useRef(false)` called `enteredApp` in App. In `enterProfile`: if the ref is false, call `openWorld("space")` (which shows the intro) and set the ref true. Otherwise keep today's `setView("learn")`. The ref stays inside `App.tsx` and is not saved, so a reload counts as a new session.
5. **Focus.** Add `"intro"` to the exclusion in the focus effect. `WorldIntro` focuses its own `h1` (`tabIndex={-1}`) in a `useEffect` keyed on `world`, so a replay or world change refocuses it.
6. **Enter and Skip.** Both call one `onEnter` that does `setView("learn")` only. No progress call exists on this path, so nothing is awarded (2.4). Two buttons are kept as approved, with Enter styled as the main action.
7. **Motion without JavaScript loops.** The component holds one `paused` boolean and a `reduced` boolean read from `matchMedia("(prefers-reduced-motion: reduce)")` with a `change` listener (an event, not a timer). The root gets `is-paused` when the learner pauses, and CSS pauses all animations under it. Under the reduced media query CSS removes all animations. When `reduced` is true the button is `aria-disabled` and reads "Motion is off on this device", so it never claims motion is playing. Animations use only `transform` and `opacity`.
8. **The globe.** A circle clipped with `clipPath`. Inside, a strip of continents drawn twice side by side translates horizontally in a loop so the surface seems to turn. A fixed overlay gradient on one side makes the day/night shading, and it does not move with the continents, so the light direction stays fixed. A short "not to scale, simplified" note is shown.
9. **Animals and Body.** Reuse existing frog, butterfly, bee, heart, lungs, and brain shapes where they export cleanly. Otherwise draw small copies inside `WorldIntro` art. Motion: bobbing, wing flutter (scaleX), lily pad drift, reed sway, heart scale pulse, lung scale breathing, and signal dots fading along lines. Slow, no flashing.
10. **Styles.** New `src/world-intro.css`, imported in `main.tsx` after the existing sheets. Every selector starts with `.world-intro`. On narrow screens the actions are full width and the bottom padding equals the fixed nav height plus safe area.
11. **Tests.** No new test file. A test of a single boolean would only mirror the code. The existing suite must still pass, and the actual routes (first entry, edit, replay, direct topic links) are checked in the browser by the coordinating Codex agent.

## Files

- New: `src/components/WorldIntro.tsx`, `src/world-intro.css`.
- Edited: `src/App.tsx` (view, `openWorld`, `enterProfile`, focus effect, Learn highlight, render), `src/main.tsx` (CSS import), `docs/BUILD-LOG.md`, `docs/CODE-GUIDE.md` (short note), this spec's task marks.
- Not touched: content, progress, profile storage, Earth mission, guide.

## Risks

- A slow looping continent strip can look jumpy. Make the strip seamless by repeating the same art at exactly its own width.
- Pause must apply to every animated child. Use one class on the root and a rule with `*` inside the scope.

## Review changes after implementation

- Requested by Afia. The coordinating Codex agent reviewed the plan, then observed a
  513px side-panel problem: the scene was below all text and buttons. Kiro did not see it.
- The DOM is now head (eyebrow, heading, caption), figure, then panel (question and
  buttons). Desktop uses grid areas to keep two columns. Narrow layouts show heading and
  caption, the scene, then question and actions.
- `wi-pop` keeps opacity at 1 in every frame so a paused frame never hides the globe.
- The Space caption no longer claims sunlight is always on one side.
