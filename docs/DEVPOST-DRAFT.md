# Discovery Island: Devpost draft

Draft only. Nothing in this file has been submitted to Devpost.

Category: **Resurrection**

Tagline: **An Encarta Kids-inspired island where learners explore science, test their ideas, and ask a topic tutor in their own words.**

## Links to complete before submission

- Public app: https://discovery-island.vercel.app/
- Public YouTube demo: **[TODO: add the public video URL; shorter than three minutes]**
- Repository: https://github.com/afiapoks/discovery-island
- Verified runtime implementation: `main` at `8c0a620`, after https://github.com/afiapoks/discovery-island/pull/1 merged.
- Root `.kiro` specs are included on main.
- Public chat behavior: lessons and activities are public; live topic chat is a verified adult judge demo with private reviewer access.

The website, budget migration, chat access, Earth exchange, own-word clarification,
understanding question, and exit fallback are verified. Earlier broader checks were local. This story still
needs Afia's review before submission.

## Inspiration

Encarta Kids made an encyclopedia feel like a world to explore. Its pictures,
connected subjects, and games could turn one question into several discoveries.
I wanted to bring that feeling back for today's learners.

Reading a science fact can still leave someone wondering how or why it happens.
For example, a learner might think night happens because the Sun switches off.
Discovery Island gives them a picture they can control, a chance to test their
guess, and a place to ask for clarification.

This is a new, independent reimagining built with original code, illustrations,
and explanations. No Encarta code, articles, or artwork were copied. The learning
problem is a hypothesis: I have not tested the prototype with children or
measured learning gains.

## What it does

Discovery Island is an illustrated prototype for learners roughly 7 to 12.
A welcome page leads to a local nickname/avatar profile and **Space, Animals,
and Human Body**. The sample has nine topics, six activities, three quizzes,
and two reading levels.

Each world has a **Predict → Try → Check → Discovery** mission. Learners turn
Earth to investigate night, follow a bee's pollen trail, or explore how the lungs
and heart work together. A check opens after the required real actions. Hints
help after a wrong answer, retries start fresh, and each finished mission earns
one Discovery. Topic visits and quiz scores are recorded separately.

The Earth coach connects the guess to the latest scene and addresses a prior
mix-up on retry. An optional **One Sun, two places** mystery adds an opposite
marker to compare day and night on the same Earth.

Topic chat sits beside lessons, activities, and missions. Learners can ask in
their own words, request a simpler explanation, or answer the tutor's optional
understanding question. The tutor uses the selected topic, reading level, recent
conversation, and matching scene facts. Checked-material answers show catalog
source links. Related science beyond that material is labeled as AI background.
Chat does not award points or claim that a learner has mastered a topic.

The Vercel website keeps lessons and activities public. Its live-chat adapter
restricts access to adult judges using a private review code. The code stays in
page memory and is excluded from model input. The hosted adult demo returned a
live Earth explanation with checked-material labeling and NASA links. This
was followed by a simpler clarification and an understanding question. The
restricted demo does not launch a child-facing live tutor.

## How I built it

The app uses React, TypeScript, Vite, and original SVG/CSS illustrations. Facts
are summarized from linked NASA, NIH, museum, and education sources. Activities
are built ahead of time, with simplified-model labels next to their controls.

Kiro worked from requirements, design, and task files in the root `.kiro`
directory. Those specs made behavior concrete enough to test: a reset clears
scene proof, a retry starts fresh, and replay cannot earn a second Discovery.

Chat calls a small server that adds lesson material and uses the OpenAI Responses
API. This keeps the key out of browser code. Recent conversation gives short
answers context; limits, caching, timeouts, and a $4 shared Redis budget control
costs. The existing counter was migrated once to free Upstash Redis without
resetting its reservations, and the old local ledger is disabled.

Only Send makes an AI request. Context changes cancel waiting replies and keep
newer draft text. Typed science messages and recent chat go to OpenAI; profiles
and progress do not. Chat history stays in page memory.

## How I used Kiro

Kiro implemented substantial parts of the learning experience:

- **Earth mission and entrances:** the original lesson, hints, completion
  storage, and three animated entrances, including review corrections.
- **Connected missions:** the prediction step and real-action gates across Earth,
  Bee, and Lungs, plus prepared scene explanations and the Frog → Lungs → Heart
  curiosity connection.
- **Adaptive Earth exploration:** coaching based on the latest scene and prior
  misconception, with the opposite-place mystery.
- **Tutor foundations:** the earlier AI server and budget controls, revised chat
  specs, shared chat contract, and a partial guard for obvious private details.

Codex created the initial app, UI, and content, coordinated review, and finished
the free-word chat server, client, interface, and tests after a Kiro edit stalled.
Codex also added the Vercel adapter, shared Redis budget, migration, and native
Node import fixes.
The [build log](BUILD-LOG.md) and root `.kiro/specs/` record actual contributions
and checks.

## Challenges I ran into

The first challenge was connecting a check to what a learner actually did.
Mission gates use real input events, and returning to the wrong scene state can
lock the check again.

Moving from a prepared question matcher to conversation required recent context,
clear limits on what the scene reports, and an honest distinction between
checked material and AI background. A valid source ID cannot prove a generated
sentence is correct.

Canceling stale replies and keeping a newer draft also prevents an old answer
from taking over after someone changes context.

## Accomplishments I am proud of

I brought the Encarta-inspired experience beyond a single Space scene into three
connected learning worlds. One Earth model now supports a prediction, targeted
coaching, a check, reflection, and a two-place investigation.

The current version passed **189 tests in 16 files** and a type-checked
production build, including an offline native Node runtime check. Scoped browser
checks covered mission gates, resets and
retries, keyboard controls, focus, retained drafts, selected-organ routing,
44-pixel chat controls, and a 320-pixel layout without horizontal overflow.
Adult developer live checks covered free phrasing, a contextual misconception
correction, related science background, current Earth Night context, and a
simpler body explanation. These are recorded checks, not a full accessibility
audit or proof of educational outcomes.

## What I learned

I learned to turn an idea into behavior that can be checked. "Help a child
understand night" became observable steps: make a guess, turn the marked place
away from the Sun, explain the result, and allow a fresh retry.

I also learned why a tutor needs the right topic and recent conversation,
trustworthy lesson material, clear labels for broader answers, and reliable
behavior when requests fail. Keeping an honest Kiro/Codex record helped review.

## What's next

The next step is learner validation: ask a teacher or science reviewer to check
explanations, then observe a few children with a parent present trying a mission
and explaining the idea in their own words. Their feedback should guide changes.

The prototype also needs a screen-reader check and more topics. A partial private-data
guard is not anonymization, and `store: false` is not Zero Data Retention.
Public use for the intended under-13 audience still needs provider and privacy
review. No human science review, child learning study, full accessibility audit,
or legal-compliance claim has been completed.

## Final submission fields

Complete these directly in Devpost. Do not put private student or identity
documents in the repository.

- Category: Resurrection.
- Built with: Kiro CLI, Codex, React, TypeScript, Vite, OpenAI API, Vercel, Upstash Redis, SVG, CSS.
- Working app and public YouTube links: replace the required placeholders above.
- Student institution: Grambling State University.
- Student email, exact degree/program, academic year, LinkedIn profile, and any
  requested enrollment evidence: **[TODO: confirm and enter privately]**.
- Optional blog/social bonus links: **[TODO: include only qualifying posts that
  have actually been published; no such post is claimed in this draft]**.
- Check that the public app, repository version, video, and written description
  show the same submitted behavior before submitting.
- Put the adult review code and explicit testing steps in Devpost's private
  judge field. Keep them out of the public description, repository, and video.
- Keep free judge access available through January 29, 2027. Explain the limited
  AI allowance and checked-lesson fallback in the private testing instructions.

The first-person learning and reflection sections are proposed copy for Afia to
review and adjust to her own experience before submission.
