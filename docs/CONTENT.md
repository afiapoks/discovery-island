# Content and attribution

## Original work

The prototype's illustrations, SVG paths, interface text, explanations, and quiz
wording are original Discovery Island work. Codex created the initial content and
UI on November 25, 28, and 29, 2026. Kiro added the Earth mission on November 29
and the world entrances on December 1, with review by Codex.
No Encarta code, articles, images, installers, museum media, or NIH/NASA media assets are included.
System fonts are used. There are no downloaded fonts or stock images to license.
Facts are summarized in our own words; linked source websites retain their rights.

## Source checks

Reviewer: Codex, an AI assistant. Check date: November 25, 2026.
These are preliminary checks against the live pages, not a claimed human review.
A human should still test representative explanations before the final submission.

- `earth-facts`: https://science.nasa.gov/earth/facts/
  Checked the Orbit and Rotation section. Supports Earth's rotation, axis, and
  roughly one-year trip around the Sun. Used in `earth-rotation` and `earth-year`.
- `day-night`: https://spaceplace.nasa.gov/seasons/en/
  Checked the section explaining Earth's spin as the cause of day and night.
  Used in the Earth topic, `earth-rotation`, and the day/night activity.
- `moon-phases`: https://science.nasa.gov/moon/moon-phases/
  Checked reflected sunlight, the illuminated half, changing viewing geometry,
  named phases, northern viewpoint, and orbital tilt. Used in the Moon topic,
  `moon-view`, `reflected-light`, the Moon activity, and two quiz explanations.
- `sun-facts`: https://science.nasa.gov/sun/facts/
  Checked the Sun as a star and source of light and heat. Used in the Sun topic
  and `reflected-light`, alongside the Moon source for the reflection claim.

The initially attempted /day-night/en/ Space Place URL returned 404. It is not
used. The checked seasons page is linked for its explanation of Earth's rotation.

## Model limits

Day/night is a simplified equator model viewed from above the North Pole, with
sunlight fixed on the right. It does not calculate local sunrise times or seasons.
Moon phases use an ideal circular orbit and a northern Earth-view inset. The
orbit overview does not simulate eclipses or orbital tilt. All sizes and distances
are illustrative, not to scale. These limits are stated next to the controls.

The current guide returns prepared explanations from a small library. A question
pattern indicates a related explanation, not proof that any arbitrary question has
been answered. Unsupported questions have a scope message. Source links alone
are not proof of correctness, and generated guide wording needs factual review too.

## November 28 expansion checks

Reviewer: Codex, not a human factual reviewer. Live source pages were inspected.
New explanations, quizzes, and drawings are original summaries and SVG shapes.

- `butterflies`: https://www.floridamuseum.ufl.edu/discover-butterflies/faq/
  Checked life-cycle order and the chrysalis/pupa distinction. No fixed stage durations are asserted.
- `frogs`: https://australian.museum/learn/teachers/learning/frog-life-cycle/
  Checked typical stages, tail absorption, respiration, and species exceptions.
- `pollinators`: https://dnr.illinois.gov/education/pollinatormain.html
  Checked bee-carried pollen, receiving flower structures, and same-species transfer.
- `heart`: https://www.nhlbi.nih.gov/health/heart
  Checked the pump's job, oxygen/nutrient transport, carbon dioxide, and valves.
- `lungs`: https://www.nhlbi.nih.gov/health/lungs
  Checked oxygen/carbon-dioxide exchange and the brain's role in breathing.
- `brain`: https://www.nimh.nih.gov/news/media/2023/get-to-know-your-brain
  Checked regional roles in thinking, senses, coordination, and basic functions.

An attempted NINDS Brain Basics page returned 403 and is not used as a source.
The Smithsonian butterfly resource was inspected as background; Florida Museum
is the linked source for the life-cycle activity.

The life-cycle controls advance stages, not elapsed time. An adult's next step
means a new generation, not the same animal reverting to an egg. Frog diagrams
show a typical cycle, with species exceptions stated. The flower trail illustrates
pollen transfer before later fertilization and seeds. The body tour illustrates
organ jobs, not exact anatomical positions or a physiological simulation.

## November 29 Earth mission check

Reviewer: Kiro (an AI assistant), not a human factual reviewer. The one mission
question reuses claims already in `topics.earth` and the checked `day-night` and
`earth-facts` notes above: Earth's spin carries a place away from the Sun, and a
trip around the Sun takes about a year. No new facts or sources were added. The
Sun-switching-off and finished-a-trip options are wrong on purpose and are
corrected by hints. The same simplified-model limits apply.

## December 1 missions and connections

Reviewer: Kiro (an AI assistant), not a human factual reviewer. The Bee and Lungs
mission texts, the `body-team` guide passage, the scene explanations, and the two
curiosity-trail reasons are original summaries of claims already in `topics` and
the checked `pollinators`, `frogs`, `lungs`, `heart`, and `brain` notes. No new
sources were added. Safeguards kept in the text: pollination comes before
fertilization and possible seeds, frogs can also use moist skin and species
differ, and the body tour is a guided look at jobs, not a model of breathing or
circulation. Earth keeps its simplified-model and not-to-scale notes. Predictions
are not stored.

## December 1 world entrances

Kiro created the entrance scenes with original SVG/CSS and reused the project's
original animal and organ drawings. No new external assets or factual sources
were added. The captions reuse the checked rotation, pollinator, and organ-job
claims above. Codex reviewed the final captions and scene behavior.

The entrance globe is a simplified side view with sunlight on the left. Moving
continent shapes and fixed shading illustrate rotation; it is not a geographic
model. This differs from the interactive day/night lab's top view, where sunlight
is on the right. Both scenes label their diagrams as simplified. The meadow is an
illustration, and Body Team HQ is a metaphor for organ jobs, not exact anatomy or
a physiological simulation.

## Encarta inspiration

Historical experience reference, not an asset source:
https://news.microsoft.com/source/2004/07/07/microsoft-encarta-provides-fun-features-to-a-new-generation-of-students/

The project revives visual knowledge exploration with original code and content.
It is independent of Microsoft and NASA and does not imply either endorses it.

## December 1 adaptive Earth coach and mystery

Reviewer: Kiro (an AI assistant), not a human factual reviewer. The coaching in
`src/learning/earthCoach.ts` and the mystery in `src/content/mystery.ts` add no
new facts. They reuse the checked `topics.earth` and `earthSentence` claims
(`day-night`, `earth-facts`): a place has daytime when it faces the Sun and night
when it faces away, and a trip around the Sun takes about a year. "Two places can
have day and night at the same time" follows from the same claim and Earth being
lit on the side that faces the Sun. The picture is two opposite places on the
equator, simplified and not to scale, not a real local clock or seasonal model.
A human should review the wording before submission. No new asset or license.

## December 2 free-word topic chat

Status, December 2: the app is public at https://discovery-island.vercel.app/
from `main` commit `8c0a620`; 189 tests in 16 files and the type-checked build pass,
including an offline native Node runtime check. The existing Redis budget
migration is complete. Hosted adult judge chat, the Earth exchange, and simpler
clarification with an understanding question are verified, including checked-material
labeling and NASA links. Earlier broader
adult developer checks were local. Kiro wrote the earlier canonical
explanation server and the new shared chat contract and narrow guard. Codex finished the conversational rewrite,
client, UI, and tests after a Kiro server edit stalled. Neither assistant is a
human factual reviewer.

The curated library still contains 11 checked passages. Chat supplies relevant
library material, reading level, selected topic, and supported scene facts to
help answer a learner's own science question. A reply based on that material can
show links from the trusted source catalog. Related science beyond the library
must be labeled as model background, without implying source verification. The
model does not browse or retrieve new source pages. Generated text is not added
to the checked library or Collection facts.

Source and activity IDs must exist in the app's catalog before they become links.
This checks the response's structure and prevents invented IDs; it does not prove
factual truth or that a linked page supports the exact generated sentence.
Generated wording can contain errors and has not had a human science review.
Review sample questions, answers, and follow-ups at both reading levels with a
teacher or science reviewer before claiming educational accuracy.

Sending a chat message sends its typed science question and up to six recent
conversation messages to OpenAI. Chat is kept in page memory, not browser storage
or application logs; the learner profile and saved progress are not included.
A partial guard rejects obvious private details in every message role. It does
not guarantee anonymization. `store: false` is not Zero Data Retention. Public
under-13 use still needs provider and privacy review, and no legal compliance or
measured learning claim is made. See [AI-GUIDE.md](AI-GUIDE.md).
