# Build log

## November 29, 2026: Earth mission (Kiro session)

- Tool: Kiro (one agent, one task at a time, no delegation). Afia requested one
  guided Earth mission and authorized implementation. The coordinating Codex agent
  reviewed the plan and selected a single knowledge-check question within that
  scope. This log does not claim Afia personally read the exact spec files.
- Kiro actions: read the repository and docs; wrote the spec in
  .kiro/specs/earth-mission/ (requirements, design, tasks); then implemented tasks
  1, 2, 3, and 5. Earlier Codex work on the app is not claimed here.
- Files added: src/content/earthMission.ts, src/components/EarthMission.tsx,
  tests/earthMission.test.ts. Files changed: src/learning/progress.ts,
  src/components/Experiments.tsx, src/App.tsx, src/components/DiscoveryCollection.tsx,
  src/components/LearningTrail.tsx, src/learning-ui.css, tests/progress.test.ts,
  and the spec/task and doc files. No package.json or lockfile change.
  Prettier ran through npx for formatting only; it was not added as a dependency.
- Behavior: Earth's topic page has "Start the Earth mission". The mission reads
  `topics.earth` at the chosen level, reuses the existing day/night `Experiments`
  component (new optional `missionMode` hides the Moon switch), shows an optional
  observation prompt, then asks one check question. Wrong answers show their own hint
  and allow retry. A correct answer calls `completeTopic`, which adds `earth` to the
  new `completed` field once. Collection and the trail show it separately from visits
  and world checkpoints.
- Replay detail: EarthMission copies "was Earth already complete?" into state when
  it opens. The live progress prop turns true right after the first correct answer,
  so without that copy the first success would wrongly say "Already in your
  Collection". Now the first success says new discovery, and a later replay says
  already collected.
- Saved data: `completed` is stored in the existing progress key. Parsing keeps only
  known mission topics (today, earth), removes duplicates, and treats missing or
  non-list data as empty. Valid visits and zero quiz scores still restore.
- Checks run by Kiro: baseline `npm test` 25 passed; final `npm test` 33 passed in
  six files (new tests: award once, replay returns same object, non-mission topics
  ignored, visits/completions/scores kept separate, mixed invalid IDs filtered,
  non-list data, content shape and no em dash); `npm run typecheck` passed;
  `npm run build` passed (JavaScript 303.79 kB minified / 91.98 kB gzip).
- NOT run by Kiro: any browser check. Topic-to-activity-to-check flow, wrong answer
  and retry in the UI, first-award versus replay message, reload restoration, Collection
  display, keyboard focus, 320px layout, and reduced motion are untested by Kiro. The
  replay-message logic has no automated test because the project has no component
  test setup and none was added. Codex is to do the browser checks; task 4 stays pending.
- Credits: dashboard at session start showed 0/4000 Kiroween bonus and 23.85/50 Free
  credits used. The Kiro CLI UI showed 4.38 credits for the final implementation
  turn and 9.72 for the session at the end of implementation (CLI figures, reported
  by the coordinating agent, not a dashboard reading). Dashboard end totals: pending.
- No commit, push, deployment, external model call, account, or paid service.

### Review fixes after preliminary Codex browser QA (Kiro)

- Preliminary browser evidence, attributed to the coordinating Codex agent, not Kiro:
  the mission renders; both reading levels work; initial and next-step headings get
  focus; Moon controls are hidden; Midnight changes to Night; there is one
  orbit-slider; Try, Check, and Collection fit a 320px width with no horizontal
  overflow; a wrong answer shows a hint and Collection stays at 0 completed; wrong
  then correct shows "New discovery" and one Earth mission badge, keeping earlier
  visited topics and a Space score of 2/3. Kiro did not observe these results.
- Code review found three problems and Kiro fixed them:
  1. My new `.mission-card` CSS also matched the learning trail's existing sidebar
     card. All new mission-card selectors, including the narrow-screen ones, are now
     under `.earth-mission`, so the accepted trail design is unaffected.
  2. After a wrong answer, "Look at the activity again", then "Continue to the
     check", focus went to the old feedback. Step changes and answers are now two
     separate effects: a step change focuses that step's heading, and an answer
     (counted, so repeating the same wrong choice still counts) focuses its feedback.
     The award-once logic is unchanged.
  3. The year hint asked about duration, but the activity has no time scale. It now
     says: "A trip around the Sun takes about a year. Turn Earth in the activity and
     notice how your place moves between the bright and dark sides." A test checks it.
- After the fixes: `npm test` 34 passed in six files; `npm run typecheck` and
  `npm run build` passed (JavaScript 303.85 kB minified / 91.99 kB gzip).
- Docs now say the coordinating Codex agent selected the single question, and that
  progress has three fields (visited, completed, checkpoints), not three lists.
- Still pending (task 4): final reload and replay checks, other-world checks, and the
  rest of the browser pass. The focus fix in item 2 has not been checked in a browser.


### Final coordinating review and verification (Codex)

- Kiro ran locally through its official CLI, signed into Afia's existing account.
  The first non-interactive launch could not approve commands or save the plan.
  Codex stopped it, confirmed no source changes, and resumed it interactively.
  One model stream stalled during implementation; Kiro continued in the same
  session. No failed attempt is counted as an app implementation or successful check.
- Codex browser checks passed: Read/Try/Check, both reading levels, Midnight/Night,
  keyboard slider, two wrong-option hints, no completion after a wrong answer,
  retry, first success showing a new discovery, exactly one Collection badge,
  saved completion after reload, and replay showing already collected. Earlier
  visits and the saved Space 2/3 score were preserved.
- After Kiro's focus fix, returning from the activity to Check focuses the Check
  heading. Selecting the same wrong answer again focuses feedback. Source links,
  a single orbit-slider, the revised year hint, and exits from each step work.
- Try, Check, and Collection measured document/viewport widths of 320/320. The
  trail fit at 850px and desktop width; its original sidebar styling was restored.
  Animals -> Butterfly -> Caterpillar, Human Body guide -> Lungs body tour,
  and Space quiz entry passed. Temporary viewport overrides were reset.
- Codex made one further application review fix in App.tsx: the generic main
  focus effect now leaves mission focus to EarthMission. React development mode
  can repeat child effects, so the initial heading needed checking in production.
  The built production preview confirmed focus on the Read H2. This small fix is
  attributed to Codex; the mission implementation and earlier fixes remain Kiro work.
- Codex removed the extra test that asserted the hint's exact wording. Text can
  improve without breaking completion logic; the actual revised hint was checked
  in the browser. Kiro's earlier 34-test result above remains a historical record.
- Final independent checks: 33 tests in six files passed; the type check and
  production build passed. After the App focus fix the production build passed
  again (JavaScript 303.87 kB minified / 91.99 kB gzip). Git whitespace check passed.
- Reduced-motion CSS was inspected; the mission introduces no animation. Invalid
  progress is covered by unit tests. Direct browser corruption, a blocked-storage
  browser run, a full assistive-technology audit, and a slow-laptop benchmark were
  not run. These are limits of verification, not claims of completed checks.
- Kiro CLI at session end reported 1.20 credits for the review-fix turn and 10.93
  for the session. The refreshed dashboard showed 11.46/4000 bonus credits used
  and 23.85/50 Free credits used. These are distinct reported estimates, not an
  invented reconciliation. The local CLI session was ended and remains resumable.
- Codex updated current README, code guide, kickoff status, task statuses, and
  submission notes. Source and these docs remain uncommitted. No deployment or
  hackathon submission was performed. The development preview remains open.

## November 29, 2026: accepted UI, welcome, and local learner profile

- Tool: Codex. Afia requested a working integration, chose an orange Encarta-inspired
  palette, then explicitly chose a browser-local learner profile for entry.
- Added LearningTrail.tsx, DiscoveryCollection.tsx, DiscoveryIcon.tsx,
  learning-ui.css, and navigation integration in App.tsx. Adapted our original
  lesson-path mockup. The complete Figma-generated App.tsx/CSS were not retrieved
  or imported. Figma's build claim was not treated as our verification.
- Added WelcomePage.tsx, welcome-ui.css, and learning/profile.ts. Entry is
  Welcome -> nickname/avatar/reading preference -> learning trail. Returning
  visitors also see Welcome. The profile can be edited from the learning area.
- This is one profile in this browser, not password authentication or a cross-device
  account. Browser storage holds only profile preferences, visited topic IDs, and
  finished-world best scores. Questions remain in page memory and are not stored.
- Added learning/progress.ts with validation of stored IDs and bounded quiz scores.
  Visits and quiz finishes are distinct; neither is presented as topic mastery.
  Quiz.tsx reports the world and score after its final feedback step. Replays keep
  the best score without increasing the completed-world count.
- Existing encyclopedia scenes, source links, reading levels, related topics,
  science calculations, sliders, guide, and quizzes remain connected.
- Read-only Codex review checked navigation, shared activity IDs, progress,
  hooks/entry gating, profile validation, and storage limits. No Kiro agent ran.
- Final `npm test`: 25 passed in five files. Added malformed/stale stored progress,
  distinct topics sharing an activity, valid zero-score completion, bounded scores,
  malformed profile, allowed avatar, nickname bounds, and field-filtering checks.
- Final `npm run build`: type check and production build passed. JavaScript output
  is 297.65 kB minified / 90.56 kB gzip. No new runtime dependencies were added.
  No slow-laptop benchmark or full accessibility audit is claimed.
- Browser checks: welcome/profile/entry, blank nickname disabled, avatar selection,
  returning profile after reload, saved 2-of-3 Space checkpoint in Collection,
  Earth topic to day/night and Midnight, Moon phases to Full Moon, Animals trail
  to Butterfly and Egg -> Caterpillar, and guide-to-Lungs body activity passed.
  Quiz feedback, next question, and completion headings received focus.
- Layout checks measured content/viewport widths of 320/320 for returning Welcome,
  profile, and trail; four avatar buttons and all five navigation actions fit.
  At 850/850, the Space activity's diagram and explanation fit beside the sidebar.
  The desktop trail measured 1280/1280. Saved actual welcome/trail screenshots
  outside the repository and restored the normal preview viewport.
- Some early browser clicks encountered changed page state. Fresh DOM observations
  and semantic controls completed the recorded flows. No failed attempt was
  counted as a successful check. Temporary preview testing did not publish an app.
- Updated README, CODE-GUIDE, submission draft, specs, and product steering to match
  this version. Prepared KIRO-START.md for a proposed first guided Earth mission.
  That prompt and its planned feature have not been run or implemented in Kiro.
- Kiro work on these changes: none. Kiro development credits used: zero. No live
  inference, provider configuration, public deployment, or submission was performed.

## November 24, 2026: repository setup

- Tool: Codex.
- Scope: new project repository, README, MIT license, ignore rules, Kiro steering,
  draft requirements/design/tasks, kickoff prompt, and submission/content notes.
- App implementation: not started.
- Kiro use on this project: none yet. These files are starter inputs for Kiro.
- Kiro credits spent on this setup: zero.
- Paid inference: none configured.
- Public repository: https://github.com/afiapoks/discovery-island
- Setup checks: local links, steering metadata, unchecked task status, private-ID
  exclusion, and Git whitespace checks passed. GitHub showed root .kiro and MIT.
- Type check, app tests, browser checks, deployment: not applicable yet.
- Earlier unrelated experiments are not part of this project or its Kiro provenance.

## Entry format for later work

Record date, tool, requested task, changed files, commands/checks actually run,
their results, remaining concerns, and credit usage if visible. Keep failed or
interrupted checks explicit. Add a brief explanation of the important code choices.

## November 25, 2026: first local Space prototype

- Tool: Codex. Afia authorized coding while awaiting Kiro credits.
- Added React/TypeScript/Vite setup, original SVG illustrations, the Space scene,
  two experiments, a three-question quiz, a prepared library guide, and tests.
- Added original science explanations with NASA source links. Source checks were
  performed by Codex, not represented as a human factual review.
- Added CODE-GUIDE.md and revised the README, spec, task status, content notes,
  submission checklist, and next Kiro prompt to match the actual implementation.
- The library guide is explicitly labeled as prepared answers, not live AI.
  It bounds input and validates known source/activity IDs. No provider is enabled.
- Important choices: pure science helpers allow checks without a browser; the
  slider and pointer drag share one angle; content and sources are separate from
  rendering; original SVG and system fonts avoid heavy graphics and font downloads.
- `npm install --no-audit --no-fund`: completed with 44 packages.
- First `npm run build`: failed with TS2882 on the stylesheet import. Added the
  Vite client type declaration. Subsequent type check and production build passed.
- First test run: 12 passed. Removed a low-value quiz data-shape test. Final
  `npm test`: 11 passed in two files. Checks include phase names/fractions,
  the area and orientation of the drawn Moon polygon, rotation/drag geometry,
  unsupported questions, reading levels, and invalid source/activity references.
- Final `npm run build`: passed. No deployed URL or live AI is claimed.
- Browser checks with the local app: topic selection, keyboard Moon-to-Sun
  selection, both pointer drags, Moon slider keyboard End, full/new/quarter views,
  resets, day/night states, source links, guide reading levels and unsupported
  input, guide-to-lab-to-quiz path, incorrect/correct answer explanations,
  a 2-of-3 final score, and quiz restart passed.
- Inspected 390px and 320px phone layouts. Fixed overlapping planet labels and
  checked that document width equals viewport width at both sizes. Restored the
  normal browser viewport after checking. Reduced-motion CSS is present; a full
  assistive-technology audit and human factual review remain pending.
- The Documents starter copy contained iCloud dataless placeholders and could
  not be reliably read. Used a fresh resident clone of the public starter repo
  for this work; left the original folder intact. The clone started at d7c1c0b.
- Kiro work on Discovery Island: none yet. Kiro credits used for this work: zero.
  Paid inference, public deployment, and final submission: not performed.

## November 28, 2026: resumed guide work

- Tool: Codex. Afia resumed Discovery Island after completing credit verification.
- Confirmed the existing development server responds at 127.0.0.1:5180 and
  reopened the prototype. This is still a local URL, not a public deployment.
- Updated src/guide/libraryGuide.ts to recognize whole question patterns rather
  than isolated keywords. Added common phrasing, including the quiz's moonlight
  question. Unrelated night, orbit, and full-name questions now get a scope message.
- Updated src/content/library.ts and src/App.tsx with shared passage IDs and
  suggested questions that lead to other discoveries after an answer.
- Added answer-heading focus after a new question and its visible focus style
  in src/styles.css. Changing reading level leaves focus on that control.
- Prepared validateGuideResponse and docs/AI-GUIDE.md for a future connection.
  The validator bounds text, requires a passage from the supplied context, and
  derives title, citations, and activity from our library. It checks structure
  and references, not factual correctness. It is not connected to a live model.
- Updated CODE-GUIDE.md, KIRO-START.md, README, and the spec to explain the code,
  the planned connection, and work still pending. Task 6 remains unchecked.
- Added meaningful regressions and malformed-output/context-citation checks in
  tests/guide.test.ts. Final `npm test`: 16 passed in two files.
- Final `npm run build`: type check and production build passed.
- Browser checks passed: typed moonlight question, both reading levels, an
  unsupported sleep question, suggested Moon-phase question, and link to its lab.
  Keyboard activation moves focus to the answer heading; switching reading
  level keeps focus on that control. An initial stale click after hot reload was
  resolved by refreshing the accessibility state before continuing.
- Inspected the guide at 320px; document width and viewport width were both
  320px. Restored the normal viewport and kept the preview available. Saved a
  screenshot outside the repository. No full accessibility audit is claimed.
- Kiro actions on this work: none. Kiro credits used: zero. No inference calls,
  provider configuration, deployment, or submission were performed.

## November 28, 2026: three-world encyclopedia expansion

- Tool: Codex. Afia explicitly requested broader subjects to better mimic Encarta
  Kids. This superseded the former Space-only scope in the product steering file.
- Expanded the shared catalog to three worlds, nine topics, six activities, ten
  guide passages, and a separate three-question quiz for each world.
- Added IslandHome.tsx with an original illustrated map and local topic search.
  Added WorldScene.tsx and TopicArt.tsx for original animal/body illustrations.
  Moved the existing Space picture into SpaceScene.tsx; science helpers unchanged.
- Added NatureLab.tsx and lifeCycles.ts: selectable butterfly and typical frog
  stages, slider, next stage/generation, reset, and a three-step pollen trail.
- Added BodyLab.tsx: selectable brain/lungs/heart, source-linked explanations,
  connected jobs, next team member, reset, and a quiz link.
- App.tsx now coordinates the world, topic, and activity. Guide and quiz activity
  links switch to the appropriate world. Related topics lead between worlds;
  the passport retains topic visits only in the current page's memory.
- Quiz.tsx shares score/feedback logic across subject question sets and focuses
  feedback, next question, and completion headings for keyboard navigation.
- Expanded library matching and source/activity validation to the new subjects.
  Search runs against bundled topic explanations without external requests.
- Inspected live Florida Museum, Australian Museum, Illinois DNR, NHLBI, and
  NIMH sources. An attempted NINDS page returned 403; used the checked NIMH page
  instead. Source claims and diagram limits are documented in CONTENT.md.
  These were Codex checks, not a human factual review.
- First type check failed on a missing JSX fragment closure in the new world
  heading. Fixed the closure. Final type check and production build passed.
- Used pinned Prettier 3.6.2 through npm for formatting. No runtime dependency
  or package-lock change was introduced for it.
- Final `npm test`: 20 passed in three files. New checks cover concept search,
  unsupported queries, animal/body guide destinations, and context-bound citations.
  Existing Moon geometry and prepared-guide regressions continue to pass.
- Final `npm run build`: passed, including type check. JavaScript output is
  278.54 kB minified / 85.72 kB gzip. No slow-laptop performance benchmark is claimed.
- Browser checks passed: all three worlds, butterfly stage selection/keyboard
  slider/next generation, frog young-stage/reset, pollen pickup and delivery,
  body team selection and next member, Animals quiz 2-of-3/restart, Human Body
  quiz 3-of-3, keyboard quiz focus, local oxygen search/opening Lungs, Lungs-to-Frog
  cross-world link, frog reading levels, and a brain guide answer opening Brain
  in the body tour. Space day/night, Full Moon, and the Space quiz entry passed.
- Narrow layout checks measured a 291px document viewport when 320px was
  requested. Found a map aspect-ratio/min-height overflow (480px map width),
  added explicit width bounds, and verified document/content width both 291px.
  Home, body tour, animal controls, and Space all fit the narrow viewport.
- Desktop check measured 1163px viewport/content width with three equal-width
  world cards on one row. Restored the normal viewport, kept the home preview,
  and saved an actual screenshot outside Git. No full accessibility audit is claimed.
- Revised README, CODE-GUIDE, submission draft, AI connection notes, Kiro prompt,
  and specs/steering to match the expanded implementation and honest provenance.
- Kiro use on this expansion: none. Kiro credits spent: zero. No live inference,
  provider configuration, public deployment, or hackathon submission was performed.

## World intros (Kiro, one agent, December 1, 2026)

- Tool: Kiro CLI. Task: world-entrance feature requested by Afia. Kiro wrote the
  spec in `.kiro/specs/world-intros/`. The coordinating Codex agent reviewed that
  plan, then Kiro implemented it.
- Files changed by Kiro: `.kiro/specs/world-intros/{requirements,design,tasks}.md`,
  `src/components/WorldIntro.tsx` (new), `src/world-intro.css` (new),
  `src/App.tsx` (intro view, `enteredApp` ref, `openWorld` shows the intro,
  focus exception, Learn stays highlighted), `src/main.tsx` (CSS import),
  `docs/BUILD-LOG.md`, `docs/CODE-GUIDE.md`. Existing uncommitted work was kept.
- Behavior: first profile entry in a page session shows Space's intro; later
  profile edits go to the trail. `openWorld` (top bar, island map, world cards)
  shows the intro. Enter world and Skip intro both go to the LearningTrail and
  record no visit, mission, or score. Pause/Play is a button; if the device asks
  for reduced motion, the scene is still and the button says motion is off. The
  preference is watched with a media-query change event.
- No new test was added, because the only new logic is one routing flag.
- Checks run once at the end: `npm test` (6 files, 33 tests passed), `npm run build`
  (type check and production build passed). A text search found no timers,
  animation frames, SVG `animate` elements, or em dashes in the new files.
- NOT run by Kiro: any browser check, 320px layout, keyboard and focus walk-through,
  reduced-motion toggle while open, Pause/Play, the real route checks (first entry,
  profile edit, replay, direct topic and guide links), visual review of the three
  scenes, and any accessibility audit. These belong to the coordinating Codex agent.
- Kiro credits: not visible in this session. No commit, push, deployment, sound,
  or API call.

### World intros: review fixes (Kiro, same day)

- The coordinating Codex agent observed in a real 513px side-panel preview that
  the scene sat below the heading, caption, question, and three buttons, mostly
  hidden by the bottom navigation. Kiro did not observe this; it is the reviewer's finding.
- Fixes by Kiro in `src/components/WorldIntro.tsx` and `src/world-intro.css`:
  1. DOM is now heading and caption, then the scene, then the question and buttons.
     Narrow layouts follow that order. Desktop keeps two columns using grid areas
     (text on the left, scene spanning both rows on the right). The scene has no
     focusable parts, so keyboard order stays heading, Enter, Skip, Pause/Play.
  2. `wi-pop` now starts at opacity 1 with scale 0.55, so the globe is visible in
     every frame, including when Pause freezes it.
  3. Space caption is now: "Watch Earth turn in the sunlight. A place moves between
     the bright and dark sides as Earth spins."
- Confirmed the "World intros" section exists in `docs/CODE-GUIDE.md`.
- Checks after these fixes: `npm test` and `npm run build` (results below).
- Kiro ran no browser check. The 513px and 320px layouts, desktop two-column view,
  and the paused globe frame still need the coordinating Codex agent's browser review.

### World intros: final review and browser checks (Codex, December 1)

- Kiro's final command after the review fixes passed `npm test` (33 tests in six
  files) and `npm run build` (type check and production bundle). Codex reviewed
  the final source and the feature diff against the saved pre-feature copy.
  `git diff --check` passed. No unrelated edits were removed.
- Fresh page entry still shows Welcome, then the existing local learner profile,
  then Space's intro. Editing the same profile during a visit returns to the
  trail. The saved nickname, avatar, and reading preference were preserved.
- Verified the three actual scenes at 1200px, 513px, and 320px. At 320px all three
  had document width equal to viewport width, art before the question/actions,
  and controls at least 48px high. The Space controls cleared the fixed bottom
  navigation. Desktop used the two-column layout. Restored the normal viewport.
- Space's continent strip visibly moved. Pausing immediately after opening
  Space kept the globe visible at opacity 1. All animated Space elements were
  paused, and Play resumed them. All five animated Body elements paused.
  Switching from paused Body to Animals started the new scene normally.
- Keyboard focus reached the intro heading, then Enter, Skip, and Pause in
  order. Enter and Skip opened the appropriate trail immediately. The world
  button replayed an intro from another view, including the current world's tour.
- Collection's Butterfly link opened Butterfly directly. A supported Lungs
  guide answer opened the body activity with Lungs selected, without an intro
  or a reset to Heart. The existing prepared guide rejected one unsupported
  paraphrase and answered its canonical Lungs question; no live AI is claimed.
- Saved progress remained three visited topics, one completed Earth mission,
  and one finished Space checkpoint with best score 2/3. Opening or skipping
  introductions added no visits, completions, or quiz scores.
- Reduced-motion CSS and the live preference listener were source-reviewed;
  an operating-system reduced-motion toggle was not exercised. No full
  accessibility audit, human factual review, or slow-laptop benchmark is claimed.
- Updated README, submission draft, content attribution, code guide, and task
  status to reflect the feature and these checks. Saved actual screenshots
  outside Git and left the preview at Welcome. No sound, commit, push, public
  deployment, or submission was performed.
- Actual Kiro session: `sess_de3ffc12-972e-4cd5-90bf-2c79e8780837`.
  Observed CLI `/usage`: this session 6.36 credits; Kiroween bonus usage changed
  from 11.46/4000 to 17.82/4000, with free-plan usage 0/50 on December 1. These
  are the CLI's estimates, not a reconciled billing statement. The session ended
  normally after implementation and review.

## December 1, 2026: Connected missions (Kiro session)

- Tool: Kiro CLI, one agent, sequential work. Session
  `sess_543a80a4-449d-44c5-a4eb-3fa62affb501`. Credits: not visible in this
  session, so none are recorded. Branch `feature/connected-discovery-missions`
  from 951871e. No commit, push, deploy, or sound was done in this turn.
- Task: implement the reviewed brief: a mission per world, a prepared
  scene-aware guide, supported intro questions, and a Frog, Lungs, Heart trail.
- Spec: `.kiro/specs/connected-missions/` (requirements, design, tasks).
- Files added: `src/learning/missions.ts`, `src/content/missions.ts`,
  `src/content/connections.ts`, `src/components/Mission.tsx`,
  `tests/missions.test.ts`, `tests/contextGuide.test.ts`.
- Files changed: `App.tsx`, `Experiments.tsx`, `NatureLab.tsx`, `BodyLab.tsx`,
  `WorldIntro.tsx`, `LearningTrail.tsx`, `DiscoveryCollection.tsx`,
  `libraryGuide.ts`, `library.ts`, `progress.ts`, two CSS files, and docs.
  `EarthMission.tsx` was replaced by the shared `Mission.tsx` (the Earth hints,
  question, and explanation still come from `earthMission.ts`).
- Checks run (before review fixes): `npm test` passed, 8 files and 57 tests (baseline was 33 in six
  files). `npm run build` (type check, then production bundle) passed. A
  temporary server-render smoke test confirmed the new screens render without
  throwing, then was deleted. It is not a browser check.
- Not run: any browser check. No browser tool was used, so drag and slider input,
  focus movement, announcements, the retry flow in a real page, phone-width
  layout, reduced motion, and production behavior are untested by Kiro and need
  Codex or Afia review.
- Design notes: wrong answers stay in Check with a hint; a correct answer moves to
  a Discovery step. "Try again" remounts the activity and keeps the guess.
  Intro questions use exact patterns, not keywords, so sleep and medical
  questions stay unsupported. Lungs then Brain then Heart does not count.
- Limits: no measured learning benefit, no full accessibility audit, no live AI,
  no deployment.
- Review corrections (Codex review, same day, local Kiro CLI session): Earth's
  Check and award now need the scene to be at Night right now, so leaving Night
  (Day, Sunrise, Sunset) relocks both until Night again, while past progress is
  kept. Earth feedback describes the current state and says to turn back to
  Night. The Lungs and Heart wording now says "In your body, the lungs move
  oxygen into blood, and the heart pumps that blood to body parts." The retry
  note says the guess is "kept for this attempt". Spec privacy wording and the
  new docs' dates were corrected. The stale Night-then-Day test was replaced.
- Checks after the corrections: `npm test` passed, 8 files and 59 tests.
  `npm run build` passed. The temporary server-render test was not repeated.
- Browser results: Codex reported that the three intro questions and the Earth
  and Bee flows were checked. Final browser results are to be recorded
  separately after QA finishes. Kiro ran no browser checks.

## December 1, 2026: Connected missions final review (Codex)

- Codex coordinated two independent source reviews and manually reviewed Kiro's
  scoped reads and edits. Kiro implemented the missions, activity callbacks,
  prepared guide, connections, specs, tests, and initial documentation. Kiro
  applied the review corrections in the same local CLI session. No feature code
  was produced in the attempted cloud session.
- Codex fixed focus when a same-world topic link removes its clicked button,
  then verified Lungs to Heart places focus on the new main content. Codex also
  corrected a remaining content comment and stale code-guide descriptions.
- Browser checks passed for welcome, the existing local profile, all three
  intro questions, mission entries from intro/topic/trail, ungraded predictions,
  real action gates, wrong-answer hints, retry resets, and completion. A repeated
  wrong Earth answer focused its feedback heading. Earth replay kept its award.
- Earth was tested with an actual drag, keyboard slider input, and presets.
  Night unlocked the check; Noon, Sunrise, and Sunset relocked it and updated
  feedback. Reset and a fresh retry could not complete the activity.
- Bee pickup and delivery unlocked the check in order. Reset cleared both
  action steps and the contextual explanation. Lungs then Brain then Heart
  stayed locked; Lungs then Heart unlocked it. Body reset/retry returned to
  Brain and cleared action proof. Wrong initial guesses still allowed completion.
- The prepared guide described actual Bee and body events with source links.
  Leaving the activity and returning to Ask produced the Try-first response.
  The ordinary Lungs answer opened the body tour at Lungs. Frog to Lungs to
  Heart showed the connection reasons and sources; the Lungs to Frog link stayed.
- The existing Earth completion and Space quiz best score of 2/3 survived.
  New Bee and Lungs completions appeared separately from visits and survived
  a page reload. No profile or progress was cleared.
- All three mission activity layouts fit at 320 pixels without horizontal
  overflow. Desktop Bee layout fit at 1200 pixels. Prediction buttons measured
  67 pixels high on the phone. Space's Pause control paused all 16 animated
  elements inspected. Temporary viewport overrides were reset.
- The built application on port 4180 passed profile entry and an Earth mission
  through its completed discovery, with no production console errors. Temporary
  development hot-reload diagnostics occurred while files and effect dependencies
  changed; the finished development page was reloaded and checked again.
- Final `npm test`: 59 passed in 8 files. `npm run build`: type check and bundle
  passed. Screenshots were saved outside Git; the tested development preview was
  left open. The temporary production browser tab was closed.
- Observed Kiro CLI estimates: implementation turn 15.72 credits, review turn
  1.90 credits, displayed session total 17.76. These are CLI estimates.
- Limits: no operating-system reduced-motion toggle, full accessibility audit,
  child learning-benefit study, or slow-laptop benchmark was performed. The guide
  remains prepared text. Public deployment and the submission video are pending.

## December 1: Adaptive Earth coach, phase one (Kiro CLI)

- Task: read the current app, missions, tests, and docs, then write the spec.
- Files: `.kiro/specs/adaptive-earth/requirements.md`, `design.md`, `tasks.md`.
- Checks: none run. No feature code was written, so tests and build were not run.
- Credits: not visible to me in this session, so no estimate is recorded.
- Next: Codex reviews the spec, then sends the first implementation task.

### Implementation (Kiro CLI, tasks 1 to 7)

- Codex review corrections applied: coaching decides the scene state before any
  question, so no dark-dot question can appear at Day, an edge, or before an
  action; `nextRetryReason` keeps the reason with no new check answer, replaces it
  on a wrong one, clears it on a correct one; Reset clears scene proof only;
  both marker states come from real angles through `twoPlaces`; child-friendly
  wrong options ("B has night too", "The Sun switches off everywhere"); diagram
  described as two opposite equator places, simplified and not to scale.
- Files: `src/science/geometry.ts`, `src/learning/earthCoach.ts`,
  `src/learning/mystery.ts`, `src/content/mystery.ts`, `src/components/Mystery.tsx`,
  `Experiments.tsx` (`showTwoPlaces`), `Mission.tsx`, `LearningTrail.tsx`,
  `App.tsx`, `src/learning-ui.css`, `tests/adaptiveEarth.test.ts`, spec, README,
  CODE-GUIDE, CONTENT, SUBMISSION.
- Checks: `npm test` 84 passed in 9 files (59 earlier plus 25 new). `npm run build`
  (`tsc --noEmit` and Vite) passed. No browser check was run by Kiro.
- Credits: phase-one visible CLI estimate was 1.70 credits (turn and session).
  Implementation turn estimate 5.24 credits; displayed session total 6.95. These
  are CLI estimates reported by Codex from the visible display.
- Task 8 (browser QA) is pending with Codex.

### Review corrections (Kiro CLI)

- Reflection text simplified (Earth and mystery) and the repeated "prepared" and
  "not graded or saved" notes removed; the coaching card keeps its one label.
- "see what your guess does" became "see what happens to your place".
- `earthCoaching` checks the night guess explicitly. A missing or unknown guess
  gets a neutral Sun question. New test covers null, 7, and -1.
- Two-place explanation uses `pairExplanation(pair.a, pair.b)`, so 90 and 270
  degrees describe both opposite boundaries. Presets are labeled as place A moves.
- Mystery boilerplate trimmed. The spec design.md was rewritten as one coherent
  document.
- Checks: `npm test` 87 passed in 9 files; `npm run build` (type check and Vite)
  passed. No network or model call was made and no secret file was read. Task 8
  (browser QA) is still pending with Codex.

## December 1: OpenAI Q&A guide (Kiro CLI, superseded interface)

This records the first, canonical-request implementation. Afia subsequently
asked for a conversational tutor that accepts her learners' own words. The
implementation and privacy boundary below belong to that earlier version.

- Task: write `.kiro/specs/live-guide/` and implement the reviewed design.
- Files added: `src/guide/liveGuide.ts`, `src/guide/aiClient.ts`,
  `src/components/AiExplain.tsx`, `server/openai.ts`, `server/budget.ts`,
  `server/service.ts`, `server/http.ts`, `server/vitePlugin.ts`,
  `server/initBudget.ts`, `tests/guideServer.test.ts`, `tests/aiClient.test.ts`.
  Edited: `src/App.tsx`, `src/learning-ui.css`, `src/styles.css` (44px Earth presets),
  `src/components/LearningTrail.tsx` (mystery entry now visible on phones),
  `vite.config.ts`, `tsconfig.json`, `package.json` (`@types/node` dev only,
  `guide:init-budget`), `.gitignore`, and the docs.
- Steering applied: dev-only `configureServer` (no preview), `service_tier:
  "default"`, capped body read with timeout through the read, `organ.previous` in
  cache keys, draft edits invalidate the AI section, fail-closed ledger with an
  explicit initializer, stricter ledger rules, generic fallbacks for unexpected
  failures, exact `application/json` media type, client race against a deadline,
  child-friendly budget message, and the loading status outside the busy region.
- Checks (fake key, fake transport, temporary files only): `npm test` 138 passed in
  11 files; `npm run build` (type check and Vite) passed; the production bundle has
  no `openai` or key text. Root also ran the tests and the init script.
- I did NOT run a dev server, any HTTP call, or any live provider call. A command
  that would have started a second server was rejected before it ran. I did not
  read `.env*` or any key file. Codex owns live API and browser checks.
- Credits: the preceding adaptive correction turn estimate was 3.09 credits and
  the displayed session total 10.05. The canonical live-guide turn estimate was
  17.97 credits, with a displayed session total 28.03. These are visible CLI
  estimates recorded by Codex, not an API bill.
- Remaining: Ask screen browser and accessibility checks, live answer review, and
  human review of AI wording. Task 8 of `adaptive-earth` was checked by Codex in a
  browser (not a full audit).

### Codex review and live checks of the superseded version

- Root reran the 138 fake-only tests. Three adult developer science requests
  reached the real provider: two Earth explanations and one Bee explanation.
  The ignored ledger recorded three requests, 12 cents conservatively reserved,
  and an estimated token cost of $0.0039. The estimate is not an invoice.
- A repeated canonical Earth context reused the cache. Switching to Moon during
  an Earth request dropped the stale result; returning to Earth reused the
  completed backend cache. Topic source links, activity links, reading levels,
  heading focus, and a 320-pixel Ask layout were checked.
- Earth and mystery browser checks covered real-event gates, latest retry
  misconception, reset, day/edge relocking, A/B geometry at 0/90/180/270 degrees,
  keyboard slider input, reflection, retry, and no duplicate Collection award.
  The phone trail mystery entry and 44-pixel presets were verified. Ordinary Moon
  mode and welcome/profile entry still worked. No full accessibility audit,
  screen-reader run, child learning study, or slow-laptop benchmark was performed.

## December 1 to 2: Own-word science tutor

- Afia changed the brief: learners can ask relevant questions in their own words,
  request simpler clarification, and answer an optional understanding question.
  Related general science beyond the printed passages is allowed, labeled as
  AI background without a supporting catalog citation. The total API budget
  remains $4; no additional dollar amount was authorized.
- Kiro revised `.kiro/specs/live-guide/`, product/tech steering, and the shared
  `src/guide/chat.ts` / `liveGuide.ts` contract. The guard checks all history roles
  and was narrowed so ordinary science language such as "my brain remembers my
  name" or "I live on Earth" is allowed. Its guard is partial, not anonymization.
- Kiro's server rewrite stalled and was cancelled before it saved. Codex finished
  the server/client/UI integration and tests using the shared contract and the
  earlier Kiro budget/HTTP scaffolding. No Kiro real-provider call or second
  live server was allowed. The CLI session was closed after cancellation.
- Visible Kiro estimates for the revised design turns: 2.32 and 2.45 credits,
  followed by 4.04 for the interrupted backend turn. Final displayed session
  total: 36.85. These are CLI estimates. Cancelled work is not counted as a
  completed implementation or successful check.
- The client shows a topic chat beside Explore, Activities, and guided missions,
  plus a nine-topic selector on Ask. The body chat follows the displayed organ.
  Mystery chat is general Earth chat; it does not claim access to its private
  second-marker state. The chat remembers recent turns only while mounted.
- An explicit Send transmits the science message and bounded recent chat to
  OpenAI. Profiles, nickname, age, progress, and identifiers are excluded. Drafts
  remain in page memory, cancellation preserves them, and completed stale replies
  cannot replace newer context. No question history is saved to localStorage,
  logs, cookies, or disk. Server cache uses a bounded, expiring hash key.
- `store: false` is not Zero Data Retention. A public child-facing AI release
  still needs provider under-13/ZDR and privacy review. The current service runs
  only on a local development server. Static preview offers checked facts and a
  readable fallback. Structured output and allowed references do not establish
  factual accuracy.
- Combined verification on December 2: `npm test` passed 144 tests in 12 files;
  `npm run build` passed TypeScript and the production bundle. Fake transports
  cover request/response bounds, history, privacy, scene matching, cancellation,
  timeouts including body reads, cache identity/expiry, admission, and fail-closed
  budget behavior. The earlier 138-test result is historical.
- Final source review found and corrected two concrete problems. The contact
  guard no longer blocks "What does my cell do?". Global Ask uses the displayed
  mission topic, including the starting Brain and a later selected Heart, rather
  than always using the Lungs mission's name. The latter is updated by an effect,
  not a state update during rendering.
- Adult developer live chat checks: free Earth phrasing produced a checked
  explanation and an optional understanding question. Answering "The Sun switches
  on again?" produced a contextual correction without a mastery claim. "Why is
  Earth round?" returned labeled general background without supporting source
  links. Actual Earth Night input produced the matching scene explanation.
  The short reading level gave a simple Heart explanation after the Lungs/Heart
  tour. Repeating the first full context reused its cached reply.
- Browser checks: intro question prefill made no request; the global selector
  exposed all nine topics; a topic change retained a draft; body reset matched
  Brain; the mission's Try step initially matched Brain and later Heart, and
  global Ask preserved Heart. Earth scene change canceled a waiting reply, kept
  the draft, and kept focus on the changed control. Reply focus and keyboard Send
  worked. At 320 pixels there was no horizontal overflow; selector, textarea,
  Send, and reading controls were at least 44 pixels high. A full preview screenshot
  was saved outside Git, the viewport override reset, and the tab left open.
- Six new provider requests were made, including one canceled UI reply. The same
  unchanged ledger now records nine requests total, 36 cents conservatively
  reserved, 5,634 input tokens, 744 output tokens, and estimated cost $0.018708.
  The cost estimate is not an invoice; cancellation does not refund a reservation.
- Secret scan: the private key file is mode 600 and excluded from Git, as is the
  counter ledger. The actual key was absent from public source files and the
  production build. The browser build contained neither the server key variable
  nor the provider endpoint. No key was printed or passed to Kiro or agents.
- Limits remain: scoped checks, no full accessibility audit or screen-reader run,
  no human science review, child learning study, or slow-laptop benchmark. Live
  chat remains local only. Public hosting, provider/privacy review for children,
  default-branch finalization, and the YouTube demo are still pending.

## December 2: Vercel preparation and private adult reviewer demo

- Afia selected Vercel hosting and a private live AI demo for adult judges.
  Public lessons, activities, and missions remain available without a code.
- Codex prepared `api/guide.ts`, the Web Request adapter, `vercel.json`, and
  `.vercelignore`. Node 22 is pinned. The access check precedes body reading,
  request parsing, and provider/budget initialization. The incoming body is
  capped at 24 KiB and ten seconds. The combined body, reservation, and provider
  deadlines fit inside the configured 30-second function limit.
- Codex added the native password/checkbox review form. The code is kept in App
  memory, sent only in the private endpoint header, and omitted from model input,
  profile storage, progress, and logs. Saving access does not send a question.
  Forgetting it clears the conversation and preserves an unsent draft. This is
  an adult reviewer affirmation, not identity or age verification.
- A temporary localhost 5190 QA server used the real Web adapter with an
  injected fake guide, no env files, no budget files, and no provider calls.
  Anonymous Send returned 403 with zero fake replies; adding a code made no
  request; explicit Send produced one visibly labelled offline QA reply; Forget
  review code cleared the transcript and kept the draft. Sending after exit
  again returned 403, with the fake reply count still one.
- At 320 pixels, document width matched viewport width. The password field,
  adult checkbox, and access button fit. The viewport was reset, a proof image
  saved outside Git, and the temporary QA tab/server closed. A small final
  source refinement focuses the composer after using or forgetting a code.
- Codex implemented an atomic Redis reservation/usage ledger and an explicit
  migration helper. The permanent migration marker prevents creating a fresh
  budget after the counter is removed. The CLI requires confirmation that the
  local server is stopped, probes port 5180, and renames the local counter on
  confirmed migration. Local initialization and requests refuse that marker.
- Final checks: 188 tests in 15 files passed, plus typecheck and production build.
  Transport tests use fakes. Lua preservation and concurrency tests use isolated
  temporary Redis processes on Unix sockets with TCP disabled, then clean up.
- Read-only reviews corrected a client/server timeout mismatch. The client now
  allows 32 seconds for the Vercel handler's bounded work and network overhead.
  No remaining material source issue was found; actual Vercel behavior still
  needs a deployed probe.
- The local counter remains unchanged at nine provider requests, 36 cents
  reserved, and $0.018708 estimated inference cost. No real provider or Upstash
  request was made during this preparation. The private key remains ignored,
  mode 600, and absent from the public source and browser build.
- Prepared `docs/DEVPOST-DRAFT.md`, `docs/DEMO-SCRIPT.md`, and `docs/DEPLOYMENT.md`.
  The proposed first-person story needs Afia's review. The video must show the
  actual deployed behavior; no video was rendered or uploaded.
- Vercel's existing GitHub sign-in worked and its Hobby account can import the
  public repository. The direct feature-branch URL was rejected, so default-
  branch finalization or a confirmed alternate deployment path remains pending.
  No project was created and no Deploy button was pressed.
- Kiro use for this deployment preparation: none. Its earlier substantial
  features and actual CLI contributions remain documented above. No additional
  Kiro credit use is claimed.
- Still pending: final source/default branch approval, Vercel secret storage,
  free Redis account/database setup, real budget migration, public URL checks,
  recording and public YouTube upload, and final Devpost submission. Maintain
  free judge access through January 29, 2027. No public AI launch for children,
  full accessibility audit, or legal-compliance claim is made.

### Approved finalization and account setup

- Afia approved finalizing main, deploying through Vercel, and saving the existing
  OpenAI key and Redis credentials privately on Vercel, with a free Redis counter
  and the unchanged $4 total limit.
- PR #1 was marked ready and merged. GitHub confirmed merge commit
  `82a70877a827292e371577acc3575ccad0bbb841`; the local main checkout was updated.
- A mode-600, git-ignored deployment environment file was prepared privately.
  No secret value was displayed, committed, or sent to a third party.
- The Vercel Deploy action reached an account email-verification gate. A one-time
  code was requested; deployment has not been confirmed. Upstash sign-in requires
  acceptance of its account terms, so Afia was asked to complete that account step.
- No database was created, no budget migration occurred, and no provider request
  was made. The existing local ledger and total allowance remain unchanged.
- Independent public-documentation review found no material API export or runtime
  blocker. The actual Vercel build and deployed endpoint still need verification.

## December 2: Public deployment and preserved shared budget

- Afia completed Upstash sign-in and Vercel account verification. Codex created
  the Discovery Island Vercel project on the existing Hobby account. The public
  URL is https://discovery-island.vercel.app/ and the welcome/profile flow loads.
- The first deployment built successfully but an anonymous API probe returned
  FUNCTION_INVOCATION_FAILED. Runtime logs identified extensionless imports in
  the shared guide modules. Codex added explicit .ts suffixes to three imports
  and an offline native Node import test, then pushed main commit 8c0a620.
  All 189 tests in 16 files and typecheck/production build passed. A fresh
  production deployment returned the expected 503 not-configured with no-store
  before live AI was enabled. This fix is Codex work, with no new Kiro use.
- Created the free Upstash database in Northern Virginia. The final plan showed
  $0 monthly; no card, paid plan, eviction, or extra read region was selected.
  Its REST credentials were saved only in the ignored mode-600 deployment file.
- Stopped the owned localhost 5180 server, ran the explicit migration once, and
  verified Redis exactly matched the existing counter: 9 requests, 36 cents
  reserved, 5,634 input tokens, 744 output tokens, and 18,708 micro-USD estimated
  cost. The permanent marker is present and the local counter is disabled.
  No new budget or allowance was created and no provider request was made.
- Saved five production-only Secret variables on Vercel: the existing OpenAI
  key, adult-demo mode, private review code, and Upstash REST URL/token. Values
  were not printed or committed. Vercel confirmed the save and required a
  new deployment; that action triggered a fresh email identity-verification
  gate. Afia was asked to enter the new code. Hosted Q&A is not yet verified.
- Updated public submission and demo drafts with the working website, main
  finalization, 189 tests, completed migration, and remaining hosted Q&A check.
  A mode-600 private judge-access note is outside the public repository.
  Video recording/upload and final Devpost submission remain unfinished.

### Hosted adult reviewer chat verified

- Afia completed the fresh Vercel email check. Production deployment
  8Si59UjDHjPBQv5CqdQZ5Snq8dFZ was Ready and current, serving runtime
  implementation 8c0a620 at https://discovery-island.vercel.app/.
- Anonymous and incorrect-code POST requests returned 403 review-access with
  no-store. Correct access with an invalid body returned 400 bad-request.
  Redis still showed the original 9 requests/36 cents before paid UI checks.
- On the actual public website, an adult reviewer entered the private code and
  checked the affirmation. Saving access did not start an AI request and focused
  the composer. An own-word Earth question returned a correct rotation/day-night
  explanation with the checked-material label and NASA source links.
- A second request asked for a simpler explanation and an understanding check.
  The AI simplified its answer and asked: “Is it day or night when your side of
  Earth faces the Sun?” Two real hosted provider requests were used.
- Forget review code cleared the transcript, retained an unsent draft, and
  focused the composer. Sending after exit again returned the access notice
  and prepared checked explanation, without a provider request.
- Final shared counter: 11 requests total, 44 cents conservatively reserved,
  7,070 input tokens, 887 output tokens, and 23,010 micro-USD ($0.02301)
  estimated inference cost. This is an estimate, not an invoice. The permanent
  Redis marker remains present and the total allowance remains $4.
- The existing server key, database token, and review code were absent from
  tracked public source and the production browser build. Live demo proof was
  saved outside Git. Private judge instructions remain mode 600 outside Git.
- The public welcome/profile flow, all three world entrances, and checked
  science fallback were inspected on the deployed website. These are scoped
  checks; no full accessibility audit, screen-reader run, child learning study,
  or human science review is claimed. Video/YouTube and Devpost remain pending.

- Final public mission checks used the demo profile created for this deployment,
  without extra paid AI. Earth, Bee, and Lungs each required their experiment
  before Check and saved a Discovery after a correct answer. The Earth coach
  correctly connected the “Sun switches off” guess to the actual Night scene.
  The bee sequence required both flowers; the body tour required Lungs then
  Heart. NASA, Illinois DNR, and NIH reference links were visible in context.
- At a 320-pixel viewport, the body mission and Ask page had document/body widths
  of 320 pixels. These are representative responsive checks, not a full audit.
