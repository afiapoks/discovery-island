# Kiroween 2026 submission

Category: Resurrection. Working title: Discovery Island.
Official rules: https://kiroween.devpost.com/rules
Target first submission: December 2, 2026.
Hard deadline: December 4, 2026, 4 PM Central / 2 PM Pacific.

Use [RULES-CHECKLIST.md](RULES-CHECKLIST.md) for the verified requirements and
prize targets. The 2026 criteria are Potential Impact, Technological
Implementation, Design, Innovation/Idea, and Presentation, weighted equally at
20% each. Previous Kiroween editions are examples, not the current rulebook.

## Draft description

This is an outline, not a submitted Devpost description. The public app works at
https://discovery-island.vercel.app/ from reviewed `main` commit `8c0a620`.
The existing budget was migrated once to Redis. **Hosted adult judge chat is
verified:** a real Earth question returned a rotation/day-night explanation with
checked-material labeling and NASA links. An own-word clarification returned a
simpler explanation and a check question. Earlier developer checks were local.
The final video and Devpost submission remain unfinished.

**Who and what problem.** Our problem hypothesis is that children roughly 7 to 12
can meet science facts without an easy way to test the mechanism behind them.
For example, a learner might guess that night happens because the Sun switches
off, or confuse Earth's daily turn with its yearly trip around the Sun.
Discovery Island gives that learner a controllable picture and a short learning
journey to test a guess. We have not tested this hypothesis with children or
measured learning gains.

**Encarta, before and after.** Microsoft's discontinued Encarta Kids made an
encyclopedia feel like a place through pictures, connected subjects, and games.
Discovery Island revives that experience with new code and original art:
Space, Animals, and Human Body, a topic index, linked topics, activities, and
quizzes. No Encarta code, articles, or art were copied. The modern addition
connects a learner's prediction to an actual scene action and coaching, with a
free-word topic tutor alongside the scene.

**One journey: Predict, Try, Check, Discovery.** In the Earth mission, a learner
guesses what happens when a place turns away from the Sun and then turns Earth.
A prepared coaching card compares the guess with the latest real day/night
state. A wrong check answer gives a hint, and the next attempt addresses that
mix-up. The check opens only after the required real actions; a correct answer
then saves one Discovery in Collection. The Bee and Lungs missions use the same
journey for pollen transfer and the lungs/heart connection. Visiting a topic,
completing a mission, and finishing a quiz remain separate kinds of progress.

**One Sun, two places.** An optional Earth mystery places a second marker on the
opposite side of Earth. The learner predicts, turns the same Earth, and compares
day/night and sunrise/sunset at both places. It extends the same idea without
another badge or progress counter. The scene and coaching use prepared checked
material, not model-generated simulation code.

**Questions in the learner's own words.** Topic chat appears
beside Explore, Activities, Missions, and Mystery, with a nine-topic
selector in the global Ask view. It uses the selected reading level, topic, and
supported scene facts. The guide can offer one short check question and use the
learner's next answer as recent conversation context. Chat does not grade
mastery or award a badge. The selected body organ determines body-tour context;
Mystery offers general Earth chat without a supplied marker observation.

Answers based on the checked library can show catalog source links. Related
science beyond the library is labeled as model background. The model does not
browse those sources. Response checks verify shape, bounds, and valid IDs, not
factual truth or whether a source supports an exact sentence.

## Actual Kiro work

The specs and [BUILD-LOG.md](BUILD-LOG.md) show requirements, implementation, and
review corrections. Explain a tool, the actual task it performed, and why that
task mattered:

- `.kiro/specs/earth-mission/`: Kiro CLI wrote and implemented the original
  Read, Try, Check Earth mission, completion storage, hints, and badge. Do not
  attribute the later prediction step to this first session.
- `.kiro/specs/world-intros/`: Kiro wrote and implemented three animated
  entrances, then corrected narrow-screen and paused-scene issues from review.
- `.kiro/specs/connected-missions/`: Kiro introduced Predict, Try, Check,
  Discovery across Earth, Bee, and Lungs, real-action gates, the prepared
  scene-aware guide, and the Frog, Lungs, Heart curiosity connection.
- `.kiro/specs/adaptive-earth/`: Kiro added coaching based on the latest scene
  and prior misconception, plus the opposite-place mystery. These interactions
  reuse the science rather than adding decorative game rewards.
- `.kiro/specs/live-guide/`: Kiro wrote the earlier canonical-question provider
  server, budget protection, specs, and the new shared chat contract and narrow
  private-data guard. A later server edit stalled. Codex finished the
  free-word server rewrite, client, UI, and tests.

Codex created the original app, UI, and initial content, coordinated source
review, and reviewed and tested Kiro's work. Codex added the Vercel adapter,
shared Redis budget, migration, and native Node import fixes. Cite specific spec tasks and
corrections rather than implying every file was produced by Kiro. Judges assess
whether the actual Kiro use is sufficient; this outline does not guarantee
eligibility.

## Evidence for the five judging criteria

- **Potential Impact, 20%:** a defined learner and problem hypothesis, plus a
  scene where the learner tests a guess instead of only reading a fact. Show the
  Earth before/after action. State that learner validation is still needed.
- **Technological Implementation, 20%:** actual Kiro specs and source, real-action
  mission gates, checked science calculations, retry behavior, and honest
  completion storage. Explain one review correction and the reason behind it.
  For chat, show server-only keys, bounded context, fallback, and cost protection
  with the recorded checks and accurate Kiro/Codex attribution.
- **Design, 20%:** welcome and local profile before entry, consistent lesson
  paths, illustrated world entrances, clear activity controls, visible progress,
  pause/skip/reduced motion, and keyboard and narrow-screen checks. These checks
  do not establish a full accessibility audit.
- **Innovation/Idea, 20%:** the Encarta revival is the starting point. The added
  learning loop connects prediction, the actual scene, feedback, and discovery;
  the two-place mystery extends one model to another question. Topic chat adds
  questions and a contextual follow-up beside that scene.
- **Presentation, 20%:** show one complete journey in the actual app, one tutor
  exchange, and one two-place comparison. Provide reproducible setup and final
  public links. Clearly label prepared coaching, checked-material answers, and
  model background instead of presenting all three as live AI.

Previous winners suggest useful presentation patterns, not a proven recipe:
[Faxi](https://devpost.com/software/faxi-16iecy) states a specific audience and
a concrete reason for its revival;
[InteractionKit](https://devpost.com/software/kiro-interactionkit) connects Kiro
tools to actual development tasks;
[SpookBnB](https://devpost.com/software/spookbnb-when-dark-mode-gets-truly-dark)
presents a coherent interaction loop. Use those lessons without copying their
scope or claiming unused tools.

## Verification and honest limits

The current version passed 189 tests in 16 files and a type-checked production
build, including an offline native Node runtime check after three import fixes.
Earlier local adult developer live checks covered free phrasing, correction of a
follow-up misconception, related general science, actual Earth Night context,
and a short body explanation. Browser checks covered keyboard send and reply
focus, scene cancellation and retained drafts, selected body organ routing,
44-pixel chat/reading controls, and a 320-pixel layout without horizontal overflow.
Repeating the same full request context reused the cache. The build log separates
these from the earlier canonical implementation's checks.

Recorded scene checks cover the Earth coach and mystery: keyboard access to
Night, opposite sunrise/sunset readouts, relocking gates, retry behavior,
320-pixel layout, usable preset buttons, and saved Collection progress. Earlier
three-mission checks covered their flows, retries, guide links, and local
progress. These are scoped checks, not a full accessibility audit or a child
learning study. The build log is the source for exact runs and their limits.

Sending a chat message sends its typed science text and up to six recent
conversation messages to OpenAI through our server. Questions are kept in page
memory, not browser storage or application logs; the local profile and saved
progress are not included. A guard checks obvious private details in every
message role, but does not guarantee anonymization.

The public Vercel app's adult reviewer chat is verified. Anonymous and wrong-code
requests returned 403 with `no-store`; an invalid body with correct access returned
400. Saving access alone made no AI request. The first hosted Earth exchange
returned a rotation/day-night explanation with checked-material labeling and
NASA links; the next own-word clarification returned a simpler explanation and
an explicit understanding question. Forgetting access cleared chat, kept the
unsent draft, and focused the composer. Send after exit returned the checked
fallback without another provider call. Static preview also uses that fallback.
The $4 total was migrated once on December 2 to a shared atomic Redis counter,
preserving nine requests and 36 cents reserved. The permanent initialized marker
was verified, and the local file budget is disabled. Uncertain costs are not
refunded and counters never reset automatically. `store: false` is not Zero Data Retention.
Public use for the intended under-13 audience still needs provider and privacy
review. No legal compliance, guaranteed factual correctness, or measured
learning claim is made. Nine topics, six activities, and three quizzes are a
sample, not a full encyclopedia.

Next validation: ask a teacher or science reviewer to check explanations and
generated examples, observe two or three children with a parent present trying
the Earth journey, and ask what causes night before and after. Record confusion
and whether they can explain it in their own words. That small study would
inform the next design; it would not prove broad learning gains. A screen-reader
check is also still needed.

## Submission checklist

- [x] Working local application started inside the official build window.
- [x] Actual Kiro implementation and review history recorded locally.
- [x] Public GitHub repository:
  https://github.com/afiapoks/discovery-island
- [x] Identifiable MIT license and root `.kiro` directory on main.
- [x] Original assets, content attribution, and local setup documented.
- [x] New chat's combined tests, adult developer live checks, and scoped browser review.
- [x] Reviewed source, specs, and docs finalized on `main` at `8c0a620` after
  [PR #1](https://github.com/afiapoks/discovery-island/pull/1) merged.
- [x] Working public app URL: https://discovery-island.vercel.app/.
- [x] Existing total migrated once to free Redis; permanent marker verified and local budget disabled.
- [x] Hosted adult-reviewer chat, access denial, own-word clarification, understanding question, and exit fallback verified.
- [ ] Finalize the feature description and specific Kiro-use explanation.
- [ ] Upload a public YouTube demo under three minutes showing the actual app.
- [ ] Check all final links, setup instructions, and Devpost fields.
- [ ] Complete student bonus fields privately.

Prepared content runs with `npm ci` and `npm run dev` without provider secrets.
See [AI-GUIDE.md](AI-GUIDE.md) for chat access, data boundaries, and recorded
verification. The migrated local ledger must not be reinitialized.

## Short demo path

Record only after final checks, using a demo nickname and no private details.
Target about 2 minutes 45 seconds, leaving room below the three-minute limit:

- **0:00 to 0:20:** name the learner problem and Encarta revival while entering
  Welcome, a demo profile, and the turning-Earth world.
- **0:20 to 1:15:** choose a prediction, turn Earth through day/night, show useful
  coaching, answer Check, and show the saved Discovery.
- **1:15 to 1:55:** ask one free-word science question beside the scene, show the
  labeled answer and sources, then answer its short check question. Show only
  actual replies. State whether this live service is local or publicly hosted.
- **1:55 to 2:20:** open "One Sun, two places" and make one turn that compares
  opposite places. Briefly show that Animals and Human Body continue the same
  mission structure.
- **2:20 to 2:45:** show one Kiro spec-to-feature example, name the actual
  Kiro/Codex split, and point to the working app and public repository.

The public app must match the final description. If it serves only the prepared
fallback, disclose that difference from the locally demonstrated live chat.

## Student and bonus targets

Afia is a computer science student at Grambling State University. The student
bonus asks for student email, LinkedIn profile, year, degree, and institution,
and may require enrollment evidence. Supply private details through Devpost
when requested, rather than committing them here. Do not guess academic year.

Resurrection is the main category and Best Student Resurrection is the relevant
student target for the highest-scoring eligible student project in that category,
subject to the official rules. Best Demo requires a top-10% overall project and
the highest Presentation score among qualifying projects; a video alone does not
guarantee a prize. Optional
blog and social bonuses need qualifying published posts and submitted URLs.
No such publication is claimed here; complete the app and required submission
first.
