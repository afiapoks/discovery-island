# Design: Earth mission

Status: implemented by Kiro, with coordinating Codex review and browser checks.
This document preserves the initial design; BUILD-LOG.md records the final fixes.

## Overview

The mission reuses what exists. The explanation comes from `topics.earth`, the
activity is the existing `Experiments` component, and progress lives in the
existing browser progress record. New code is small: one content file, one pure
helper module, one mission component, and a few edits.

```mermaid
flowchart LR
  Trail[Earth on trail] --> Topic[Earth topic page]
  Topic -->|Start the Earth mission| Read[1 Read]
  Read --> Try[2 Try: existing day/night]
  Try --> Check[3 Check]
  Check -->|wrong| Hint[Hint, choose again]
  Hint --> Check
  Check -->|correct| Done[completeTopic earth]
  Done --> Collection[Collection badge]
```

## Key choices (and why)

1. **A separate `completed` field in progress.** Visits, mission completions, and
   world quiz scores answer different questions. A visit does not prove learning,
   and a world quiz is not the Earth mission. Three separate fields cannot be
   mixed up by accident.
2. **Same storage key, `discovery-island-progress-v1`.** Adding a field is
   backward compatible: old saved data has no `completed`, so it loads as empty.
   A new key would hide a child's existing visits and scores.
3. **A pure function does the "award once" rule.** `completeTopic(progress, id)`
   returns the same object if the ID is already there. It is easy to test without
   a browser, and replays cannot award twice because there is only one place that
   adds to the list.
4. **A mission allowlist.** `missionTopics = ["earth"]`. Parsing drops any
   completed ID that has no mission, so edited or stale storage cannot show a
   badge for something that cannot be earned yet.
5. **Reuse `Experiments`.** We add one optional prop so the mission can hide the
   Moon switch and change the last button. The simulation and its geometry stay
   untouched, so there is no second activity to keep correct.
6. **Hints live in content, not in the component.** Each option carries its own
   hint, so reviewing wording does not require reading React code.

## Files

| File | Change |
| --- | --- |
| `src/content/earthMission.ts` | New. Observation prompt, the question, three options with a hint each, the correct index, explanation, source IDs. Reads Earth text from `topics`. |
| `src/learning/progress.ts` | Add `completed: TopicId[]`, `missionTopics`, `completeTopic`, `isCompleted`. Extend `parseProgress` and the empty value. |
| `src/components/EarthMission.tsx` | New. Stepper, Read, Try, Check. Holds only temporary state (step, chosen option). |
| `src/components/Experiments.tsx` | Add optional `missionMode` prop: hides Moon switch, button says "Continue to the check". Default behavior unchanged. |
| `src/App.tsx` | Add `"mission"` view, `completeEarth` handler using `completeTopic`, "Start the Earth mission" button in Earth's panel. |
| `src/components/DiscoveryCollection.tsx` | Third count, completed badge, "Mission complete" label on the keepsake. |
| `src/components/LearningTrail.tsx` | Small "Mission complete" status text on the Earth stop (separate from "Visited"). |
| `src/learning-ui.css` | Styles for stepper, hint, success card. Reuses existing colors. |
| `tests/progress.test.ts`, `tests/earthMission.test.ts` | Update and add tests. |

## Data

```ts
export type LearningProgress = {
  visited: TopicId[];
  completed: TopicId[]; // new: topics whose mission check was answered correctly
  checkpoints: Partial<Record<WorldId, number>>;
};
export const missionTopics: TopicId[] = ["earth"];
export function completeTopic(p: LearningProgress, id: TopicId): LearningProgress {
  if (!missionTopics.includes(id) || p.completed.includes(id)) return p;
  return { ...p, completed: [...p.completed, id] };
}
```

Existing test expectations such as `{ visited: [], checkpoints: {} }` will become
`{ visited: [], completed: [], checkpoints: {} }`. That is an intended update.

Mission content shape:

```ts
export const earthMission = {
  topic: "earth",
  prompt: "Turn Earth until the yellow dot is on the dark side. What do you notice?",
  question: "The yellow dot is on the side facing away from the Sun. What is happening there?",
  options: [
    { text: "It is night there, because Earth's spin turned that place away from the Sun.", hint: "" },
    { text: "It is night there, because the Sun switched off.", hint: "..." },
    { text: "It is night there, because Earth finished a trip around the Sun.", hint: "..." },
  ],
  correct: 0,
  sources: ["day-night", "earth-facts"],
};
```

Final wording and option order are finalized in task 1 and checked against
`topics.earth` and the NASA notes in `docs/CONTENT.md`. Wrong hints point to the
text ("Look at the yellow dot in the activity. Which way does it face?" and "A
trip around the Sun takes about a year, so it cannot explain one night.").

## Behavior

- **Check step state** is only `chosen: number | null` and a `done` flag. Choosing
  a wrong option shows its hint and leaves the options enabled, so retry needs no
  reset. Choosing the correct one shows success and calls `onComplete("earth")`.
- **App `completeEarth`** is `setProgress(p => completeTopic(p, "earth"))`. Because
  it returns the same object when already complete, React skips a re-render and
  the save effect does not rewrite storage.
- **Replay** shows "Already in your Collection" if `isCompleted`, and does not
  announce a new award.
- **Persistence** uses the existing `useEffect` that saves `progress`. No
  answers, hints, or observations are stored.
- **Validation** in `parseProgress`: `completed` must be an array; keep strings
  that are in `topics` and in `missionTopics`; remove duplicates; otherwise `[]`.
- **Focus** follows the Quiz pattern: each step heading and the feedback heading
  get `tabIndex={-1}` and are focused in an effect when the step or answer changes.
  Reading-level buttons keep focus.
- **Narrow layout**: the stepper wraps to a vertical list under 480px; the
  Experiments board already fits at 291 to 320px per the build log.

## Error handling

- Blocked storage: already tolerated by the existing try/catch.
- Corrupt saved `completed`: treated as empty, other fields still restore.
- Unknown `activity` or source IDs: not possible, the mission uses typed IDs.

## Testing

Pure logic (Vitest, existing node setup, no new dependency):

- `completeTopic`: adds Earth once, returns the same object on repeat, ignores a
  topic without a mission, and never touches `visited` or `checkpoints`.
- `parseProgress`: missing/malformed/old data, duplicates, unknown IDs, non-string
  values, non-mission IDs, and preservation of valid visits and scores.
- `earthMission` content: exactly one correct index in range, every wrong option
  has a nonempty hint that does not name the correct letter, sources exist in
  `sources`, and the question text matches Earth's catalog claims.
- Visiting Earth does not change `completed`; completing does not change `visited`.

Manual browser checks (no component test library is added, so these are recorded
as manual): topic to Try to Check flow, wrong then retry, correct once, replay,
reload restoration, bad stored data, Collection badge, keyboard-only pass, the
other two worlds, guide links, and 320px width. Anything not run will be reported.

## Out of scope

Missions for other topics, new worlds, accounts, leaderboards, score history,
AI-written questions, and any new dependency.
