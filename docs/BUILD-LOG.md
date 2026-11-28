# Build log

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
