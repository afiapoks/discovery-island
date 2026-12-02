# Requirements: Adaptive Earth coach and "One Sun, two places"

Approved by Afia on December 1, 2026. Builds on `connected-missions` and
`earth-mission`. Prepared, checked coaching only. No live AI, new dependency,
backend, paid API, account, network feature, sound, timer, or deployment.
Facts come only from claims already checked in `day-night` and `earth-facts`.

## 1. Adaptive Earth coach (Earth mission, Try and Discovery)
1.1 The three prediction options and the ungraded guess stay as they are.
1.2 In Try, a "Prepared coaching" card (not live AI) shows three things: the
original guess, what the latest real Earth action shows, and one short question.
Both reading levels (Simply, A little more) are supported.
1.3 Question by guess, when the latest real state is Night:
- "The Sun switches off": "Your dot is dark, but look at the Sun. Is it still
  shining on Earth's other side?"
- "It stays daytime": ask what changed about the direction their place faces.
- "It becomes night": ask them to explain why. It never says mastery.
1.4 What the card says about the scene follows the latest real state only:
- No action, or after Reset or retry: invite an action. No claim that anything
  was observed, and nothing about night.
- Day: describe current daylight. Sunrise or Sunset: describe the edge between
  light and dark. Only Night may say the dot has night.
- A guess question that refers to a dark dot appears only at Night. Otherwise
  the card shows a state-appropriate nudge to turn Earth.
1.5 Misconception priority. A wrong final check answer can reveal a misconception:
"sun-off" (check option 0) or "orbit versus spin" (option 2). The latest check
misconception replaces the original-guess question for the fresh retry. A correct
answer, or a wrong answer that is neither (none exist today), reveals none.
1.6 "Look at the activity again" clears the old answer, action, and scene, but
first keeps the reason as transient retry coaching. It is replaced by the next
check answer and dropped when Mission unmounts. It is never saved.
1.7 Discovery adds a reflection prompt: compare your guess with what you saw, then
"How would you explain night to a friend?" The child may think or say it. There is
no text box, no grading, and nothing is stored.
1.8 The current-Night gates for Check and the award stay exactly as they are.
Source links and the existing guide stay.

## 2. One mystery: "One Sun, two places"
2.1 Question: "Can places have day and night at the same time?" It is optional,
available any time, about five minutes. No daily content, dates, reminders,
streaks, or claims of measured learning.
2.2 Reachable from the Earth Discovery step and from the Space learning trail
(only the Space world). Entry buttons only. Welcome and profile gate unchanged.
2.3 Reuses the Earth experiment with an optional two-place mode. Place A is the
existing yellow dot. Place B is on Earth's opposite side (A plus 180 degrees).
The Sun and light direction stay fixed. Ordinary Earth and Moon modes are
unchanged when the option is off.
2.4 A and B are marked in the picture with letters and different shapes, listed
in a text legend, and described in the readout and in `aria-valuetext`. Color is
never the only cue.
2.5 Flow: Guess, Try, Check, Result. Try asks for a real turn until A is Night and
B is Day. B is Day exactly when A is Night, and B is Night exactly when A is Day.
At the edges, A Sunset pairs with B Sunrise, and A Sunrise with B Sunset.
2.6 Check question: "What is place B experiencing?" Correct: daytime, because B
faces the Sun at that moment. Wrong answers give a specific hint and allow retry,
announced each time, including a repeated wrong choice.
2.7 Proof of observation is an actual input event (drag, slider, preset) that
leaves A at Night. Mount and Reset never count. If A later returns to Day,
Sunrise, or Sunset, Check relocks until A is at Night again.
2.8 Fresh retry ("Try again") clears action and check evidence and remounts the
experiment. The guess stays for that attempt. Reset clears scene evidence.
2.9 Result shows a simple explanation, source links (day-night, earth-facts), a
"one Sun, two places" diagram note, and an optional think/say reflection.
2.10 It is separate from the Earth discovery. It awards nothing, adds no topic,
world, or score, and changes no progress field.

## 3. Shared rules
3.1 Nothing a child chooses or does is persisted: guesses, answers, retry reasons,
and actions live in component memory only and are cleared on leaving. Only the
existing profile and progress fields stay stored. `progress.ts` and its storage
key are untouched.
3.2 Accessibility: native buttons, radios or buttons with visible focus, readable
at 320px, mobile nav clearance, text labels for markers, headings that take focus
only when a step changes. Scene events never move focus. Within one state, dragging
causes no new announcement. Diagrams say "not to scale" where relevant.
3.3 Learner text has no em dashes and uses simple words.
3.4 Existing missions, quizzes, guide routing, sources, and 59 tests keep passing.
3.5 `npm test` and the type-checked `npm run build` pass. Browser checks are done
by Codex. Kiro does not report browser results it did not run.
