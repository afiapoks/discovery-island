# Implementation tasks

Tasks 1 to 5 were implemented with Codex after Afia authorized coding while the
Kiro grant was pending. They do not represent Kiro work. The live AI portion of
task 6 and all final delivery requirements remain pending. Work on one remaining
task per authorized Kiro session.

- [x] 1. Review the draft spec and scaffold the visual Space explorer.
  - Create a minimal React/TypeScript/Vite app and configure type check/build.
  - Show original Earth, Moon, Sun illustrations and three accessible hotspots.
  - Verify the scene, keyboard selection, type check, and production build.
  - Explain the main files and record actual results in the build log.

- [x] 2. Review sources and write the first content library.
  - Check facts and rights against authoritative sources in docs/CONTENT.md.
  - Write original explanations, source metadata, and three game questions.
  - Mark reviewed material accurately and connect topic panels to source links.

- [x] 3. Implement the day/night experiment.
  - Document geometry; add pure calculations, slider, diagram, labels, and Reset.
  - Verify known positions, keyboard operation, and the rotation explanation.

- [x] 4. Implement the Moon phases experiment.
  - Document geometry; add an Earth-view inset, orbit control, labels, and Reset.
  - Verify named phases and distinguish phases from Earth-shadow eclipses.

- [x] 5. Implement the learning game and connected discovery flow.
  - Add checked questions, explanations, retry, and links to the two activities.
  - Verify a complete explorer-to-experiment-to-game interaction.

- [x] 5a. Broaden the encyclopedia as Afia requested on November 28.
  - Codex added a home map, local topic search, and connected Space, Animals,
    and Human Body scenes with nine topics and six activities.
  - Added butterfly/frog cycles, pollen transfer, a body-team tour, per-world
    quizzes, source-linked guide passages, and cross-world discoveries.
  - Verified new subjects, source/activity destinations, search, quiz scores,
    keyboard focus, and narrow/desktop layout. Actual checks are in the build log.

- [x] 5b. Integrate the accepted UI and learner entry.
  - Codex adapted our original lesson-path mockup, not the incomplete Figma export.
  - Added the orange-and-cream welcome page, local nickname/avatar profile,
    topic trail, discovery book, and saved visits/finished-world best scores.
  - Existing encyclopedia, activities, reading levels, source links, and guide
    remain connected. Build, 25 tests, and recorded browser checks passed.

- [x] 5c. First Kiro task: one guided Earth mission.
  - Prepare a small requirements/design/tasks spec for the proposed feature.
  - Reuse Earth facts and the day/night activity, then add a source-grounded
    Earth knowledge check and a genuine completed-topic discovery.
  - Keep topic completion separate from visits and world quiz completion.
  - Preserve approved UI and other worlds. Verify wrong answers, retries,
    idempotent completion, saved progress, keyboard flow, and narrow layout.
  - Kiro implemented the code and unit tests on November 29 (see build log and
    .kiro/specs/earth-mission/). Codex reviewed the code, checked the browser flow,
    and made the separately recorded production focus fix.

- [ ] 6. Implement live AI behind the existing checked library guide.
  - Codex implemented the prepared fallback, reading levels, source links, input
    bounds, and source/activity allowlist validation. No provider is configured.
  - Codex also prepared a context-bound response validator and the connection
    contract in docs/AI-GUIDE.md. Endpoint, transport, and live behavior are pending.
  - The reference library now covers all three worlds, not only Space.
  - Choose a provider and budget before activating live inference.
  - Add the server endpoint, bounded requests, source/activity validation,
    chosen reading level, timeout handling, and a labeled curated fallback.
  - Test unsupported questions, invalid IDs, model failures, and factual examples.

- [ ] 7. Verify the complete experience and deploy.
  - Check mobile layout, keyboard navigation, reduced motion, and performance.
  - Run relevant tests and production build; inspect the deployed demo path.
  - Add verified run instructions, environment placeholders, and working app URL.

- [ ] 8. Prepare the submission.
  - Complete docs/SUBMISSION.md using the final working implementation.
  - Record a public YouTube demo under three minutes and the actual Kiro write-up.
  - Check links, licenses, root .kiro tracking, and the final deadline.
