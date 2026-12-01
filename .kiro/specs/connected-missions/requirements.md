# Requirements: Connected missions

Source: the reviewed brief `discovery-cloud-missions-brief.md`. Afia approved the
scope. Baseline commit 951871e. No live AI, new dependency, or new world.

## 1. One mission per world
1.1 Missions exist for topics `earth` (Turn Earth), `bee` (Follow the Pollen), and
`lungs` (Follow a Breath), routed by topic ID, not activity ID.
1.2 Every mission follows Predict, Try, Check, Discovery. The prediction is
ungraded, kept only for the current attempt, and never saved.
1.3 A source-backed explanation, Simply / A little more, and source links appear
after the prediction.
1.4 Check opens only when a prediction exists AND the required real action
sequence happened. Awarding a discovery needs the same two things plus the
correct check answer. A correct answer alone never awards.
1.5 A wrong prediction can still finish the mission. Wrong check answers give a
specific hint, can be retried without limit, and are announced each time.
1.6 Returning to Try starts a fresh activity run, clears observations and the
check answer, keeps the prediction, and says the learner is trying again.
1.7 Replaying a finished mission awards nothing twice.

## 2. Required actions (real input events only)
2.1 Earth: a drag, slider, or Midnight preset event that makes `daylight(angle)`
return Night. Mount, Reset, Day, Sunrise, and Sunset alone do not count. Check and
the award need the scene to be at Night now, so turning back to Day, Sunrise, or
Sunset locks them again until Night.
2.2 Bee: user clicks that reach "pollen carried" then "pollen delivered", in that
order. Initial render and Reset do not count.
2.3 Lungs: starting at Brain, the learner selects Lungs and then Heart, in that
order, with nothing else selected between them. A simple path shows the progress.
2.4 Feedback text follows the actual action. The Lungs tour is described as a
guided organ-job tour, not a breathing or circulation simulation.

## 3. Progress
3.1 `missionTopics` becomes earth, bee, lungs. Old progress, visits, and quiz
scores (including 0) survive.
3.2 The only NEW mission data saved is the completed topic ID. Predictions,
questions, and action histories are not saved. The existing profile and progress
still save on this device, as before.
3.3 Completion is shown separately from visits on the trail and Collection.
3.4 Each mission is reachable from its topic panel, its world trail, and its
world intro (Enter, Skip, and Pause stay).

## 4. Prepared, scene-aware guide
4.1 Typed observations come from real activity events. "Explain what I tried" and
"Why did that happen?" show a prepared explanation of the latest observation at
the chosen reading level, with real source links and an existing activity.
4.2 Reset, leaving, or changing world clears the observation. With none, the guide
says so and never invents an event.
4.3 The three visible intro questions are clickable and supported by narrow, exact
patterns. Sleep, medical, and other unrelated questions stay unsupported.
4.4 The guide is labeled prepared, not live AI. No provider is chosen.

## 5. Connected curiosity
5.1 Frog to Lungs and Lungs to Heart show the reason before the click, with
sources (frogs, lungs, heart). The Lungs to Frog link stays.

## 6. Quality
6.1 Keyboard access, visible focus, reduced motion, Pause controls, and
phone-width layout are kept. No em dashes in learner text.
6.2 `npm test` and `npm run build` pass. Browser checks are reported honestly.
