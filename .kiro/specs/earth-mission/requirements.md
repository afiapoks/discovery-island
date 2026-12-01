# Requirements Document

Status: implemented by Kiro on November 29, 2026. Coordinating Codex review and
browser checks are recorded in docs/BUILD-LOG.md.

## Introduction

Discovery Island already lets a learner open Earth, read a checked NASA-backed
explanation, and try the day/night activity. This feature joins those pieces into
ONE guided Earth mission with a short knowledge check. A correct answer records a
completed Earth discovery that appears in the Collection. Nothing else changes:
no new worlds, accounts, dependencies, model calls, or simulations.

## Glossary

- **Mission**: the three-step Earth path: Read, Try, Check.
- **Visited topic**: a topic ID in `progress.visited`. Opening a topic adds it.
- **Completed topic**: a topic ID in the new `progress.completed`. Only a correct
  mission check adds it. A visit never does.
- **World checkpoint**: the existing per-world quiz score in `progress.checkpoints`.
- **Reading level**: the existing "Simply" (`short`) or "A little more" (`detail`) text.

## Requirements

### Requirement 1: Start the mission from Earth

**User Story:** As a child, I want to start a mission from Earth on my learning trail, so that I know what to do next.

#### Acceptance Criteria

1. WHEN the learner opens Earth from the Space trail or Island map, THE app SHALL show the existing Earth topic page with a "Start the Earth mission" button.
2. WHEN the learner chooses that button, THE app SHALL open the mission at the Read step.
3. THE mission SHALL be available only for Earth. Other topics SHALL keep their current behavior.
4. THE mission screen SHALL show three named steps (Read, Try, Check) and mark the current one.
5. THE learner SHALL be able to leave the mission with a "Back to my trail" button at any step.

### Requirement 2: Read the checked Earth explanation

**User Story:** As a child, I want to read the Earth explanation at my reading level, so that I understand it before I try the activity.

#### Acceptance Criteria

1. THE Read step SHALL display `topics.earth.short` or `topics.earth.detail`, matching the current reading level.
2. THE Read step SHALL offer the existing Simply and A little more buttons, and changing level SHALL leave keyboard focus on the button that was used.
3. THE Read step SHALL show source links for the Earth topic's existing source IDs, `day-night` and `earth-facts`, using the existing catalog URLs.
4. THE mission SHALL NOT duplicate the explanation text. It SHALL read it from the existing catalog.

### Requirement 3: Try the existing day/night activity

**User Story:** As a child, I want to turn Earth myself with a simple question to think about, so that I can see the idea before I am asked about it.

#### Acceptance Criteria

1. THE Try step SHALL render the existing day/night activity (the `Experiments` component with the `day-night` activity). THE app SHALL NOT add another simulation.
2. THE Try step SHALL show this observation prompt: "Turn Earth until the yellow dot is on the dark side. What do you notice?"
3. THE observation prompt SHALL be a thinking prompt only. It SHALL NOT be graded, stored, or required before continuing.
4. WHILE the mission is open, THE Moon phases switch SHALL NOT appear, so the mission stays on Earth.
5. THE existing drag, slider, quick-position buttons, Reset, not-to-scale note, and NASA link SHALL keep working.
6. THE Try step SHALL provide a "Continue to the check" button reachable by keyboard.

### Requirement 4: Answer a short Earth knowledge check

**User Story:** As a child, I want a short question about what I just saw, so that I can show what I learned.

#### Acceptance Criteria

1. THE Check step SHALL show one multiple-choice question with three options, written in plain words and grounded in the Earth explanation and the `day-night` and `earth-facts` sources.
2. THE correct answer SHALL be that a place is in darkness when Earth's spin carries it to the side facing away from the Sun.
3. EVERY wrong option SHALL have its own hint that points back to the Earth explanation or the activity without giving away the letter of the answer.
4. WHEN the learner selects a wrong option, THE app SHALL show its hint, SHALL NOT record a completion, and SHALL let the learner choose again without leaving the Check step.
5. WHEN the learner selects the correct option, THE app SHALL show a success message with a short explanation and a link back to the activity.
6. THE app SHALL NOT limit retries, show a timer, or store the learner's wrong answers.
7. WHEN feedback appears, THE app SHALL move keyboard focus to the feedback heading.

### Requirement 5: Record a completed Earth discovery exactly once

**User Story:** As a child, I want my finished mission to be remembered once, so that my collection is honest.

#### Acceptance Criteria

1. WHEN the correct option is selected, THE app SHALL add `earth` to `progress.completed` if it is not already there.
2. IF `earth` is already in `progress.completed`, THEN replaying the mission SHALL leave `progress.completed` unchanged and SHALL NOT show a second "new discovery" award.
3. REVISITING Earth, reopening the mission, or answering wrongly SHALL NOT add to `progress.completed`.
4. THE completion SHALL NOT change `progress.visited` or `progress.checkpoints`, and a visit or finished quiz SHALL NOT change `progress.completed`.
5. WHEN the mission is replayed after completion, THE Check step SHALL say the discovery is already in the Collection.

### Requirement 6: Show the completed discovery in Collection

**User Story:** As a child, I want to see my finished Earth discovery in my Collection, so that I feel my progress.

#### Acceptance Criteria

1. THE Collection summary SHALL show a separate count, "mission discoveries completed", next to the existing topics visited and checkpoints finished counts.
2. WHEN `earth` is completed, THE Collection SHALL show an "Earth mission complete" badge with the Earth illustration and its source links.
3. THE Earth keepsake card SHALL say "Visited" only when Earth is visited and SHALL add "Mission complete" only when it is completed.
4. WHEN nothing is completed, THE Collection SHALL show no empty completed badge.

### Requirement 7: Save, restore, and validate progress

**User Story:** As a child, I want my completed discovery to still be there when I come back on the same browser, so that I do not lose it.

#### Acceptance Criteria

1. THE app SHALL save `completed` in the existing browser progress record, alongside `visited` and `checkpoints`, with no questions or answers stored.
2. WHEN saved progress is restored, THE app SHALL keep `completed` IDs that are known mission topics and drop duplicates.
3. IF saved progress is missing, malformed, outdated (no `completed` field), or contains unknown, non-string, or non-mission IDs in `completed`, THEN THE app SHALL treat that part as empty and SHALL NOT fail.
4. IF browser storage is blocked, THEN THE mission SHALL still work for the current visit.
5. Existing valid `visited` and `checkpoints` data SHALL restore exactly as before.

### Requirement 8: Keep the rest of the app working

**User Story:** As a learner, I want everything else to keep working, so that the new mission does not break my island.

#### Acceptance Criteria

1. THE orange-and-cream welcome, learner profile, game-style navigation, three worlds, original illustrations, and existing source links SHALL be unchanged except for the additions above.
2. THE Animals and Human Body worlds, world quizzes, the Library guide, guide-to-activity links, and reading levels SHALL work as before.
3. THE mission SHALL be usable by keyboard, with visible focus, and focus SHALL move to the new step heading when the step changes.
4. THE mission SHALL fit a 320px wide screen without horizontal scrolling and SHALL respect reduced motion.
5. THE feature SHALL add no new dependencies, accounts, network or model calls, paid services, or deployment.
6. THE app SHALL avoid em dashes in new learner-facing text.
