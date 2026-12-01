# First Kiro session with the current prototype

This kickoff was run in Kiro CLI on November 29. Kiro implemented the Earth
mission; Codex reviewed it and checked the browser. See docs/BUILD-LOG.md for
attribution and results. Keep the original prompt below as a record, rather
than running the completed task again.

Afia accepted the current UI on November 29: an Encarta-inspired orange/cream
welcome, a local nickname/avatar profile, and a game-style trail into Space,
Animals, and Human Body. Codex implemented the existing app and this UI using our
original mockup. The complete Figma-generated source was not retrieved or imported.
Kiro should build on the current code and document its own contribution honestly.

## How we will work

1. Open the current working project folder in Kiro and inspect the local app.
2. Check the available development credits before starting.
3. Give Kiro one feature. Have it write a small spec: requirements (what the
   learner should be able to do), design (how the code will work), and tasks
   (small steps to implement it). Review that spec with Afia before implementation.
4. Implement one reviewed task at a time, then run the app and the relevant checks.
5. Explain the important code choices in beginner language. Record actual files,
   results, and visible credit use in docs/BUILD-LOG.md before the next task.

The pre-mission prototype passed 25 tests and a type-checked production build.
After the mission and final review, 33 tests pass. The science helpers, guide
validator, source catalog, and activities exist.
Do not recreate the scaffold or replace the approved UI as part of the first task.

## Original Earth mission prompt

I am Afia, a beginner building Discovery Island for Kiroween's Resurrection
category. Start from this existing repository. Explain important code choices
plainly and tell me why they are useful. Avoid em dashes.

Read README.md, docs/CODE-GUIDE.md, docs/CONTENT.md, docs/BUILD-LOG.md,
.kiro/steering/*.md, and .kiro/specs/discovery-island/*.md. Inspect App.tsx,
LearningTrail.tsx, DiscoveryCollection.tsx, Experiments.tsx, and the progress
storage code. Preserve the orange-and-cream welcome, learner profile, game-style
navigation, three worlds, original illustrations, and existing source links.

Propose a small spec in .kiro/specs/earth-mission/ for ONE guided Earth mission:
- Start from Earth on the learning trail.
- Read the existing checked Earth explanation at the selected reading level.
- Try the existing day/night activity with a simple observation prompt.
- Answer a short Earth knowledge check grounded in the existing NASA-backed text.
- A correct check records a completed Earth discovery and shows it in Collection.
- Incorrect answers give a useful hint and allow retry. Revisiting or replaying
  must not award the same discovery twice.
- Keep completed-topic IDs separate from visited topics and finished-world quizzes.

Show me the requirements, design, and small task list before implementation.
After we review them, implement the approved Earth mission only. Reuse the
existing activity instead of creating another simulation. Keep the other worlds
working, including guide-to-activity links, reading levels, and keyboard focus.
No new dependencies unless they are necessary and explained. No online accounts,
external model calls, paid services, deployment, or unrelated redesign for this task.

Check incorrect answers, retry, completion once, saved-progress restoration,
invalid saved data, and the topic-to-activity-to-check flow. Run the existing tests,
meaningful new tests, type check/build, and inspect narrow layouts. Report any
unrun check honestly. Use one agent, one task at a time, with no unattended loops.
Record this session's actual Kiro work and credit use when visible in the build log.
Stop after the approved task and explain the result to me.

## After the first feature

Before planning the next feature, read [docs/RULES-CHECKLIST.md](docs/RULES-CHECKLIST.md)
for the verified entry requirements and five equally weighted judging criteria.

Review the working Earth mission and Kiro credit use with Afia. If the flow is
useful, extend the same pattern to the other existing topics in small batches.
Then prioritize the source-grounded AI guide, final testing, public app URL,
under-three-minute demo, and the truthful Kiro usage write-up.

The current Library guide is prepared content, not live AI. Before implementing
paid model calls, choose a model provider, host, and spending limit with Afia.
Use docs/AI-GUIDE.md and its prepared validator/contract as the starting point.
Keep credentials on the server, bound requests, show verified source/activity
links, handle timeouts, retain a clearly labeled fallback, and store no questions.
The 4,000 Kiro credits fund development assistance, not deployed AI inference.
