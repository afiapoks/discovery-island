import type { ReadingLevel } from "../content/library";
import type { EarthState } from "./missions";

/**
 * Prepared Earth coaching. Pure rules, no React. Everything is chosen from
 * written text, so nothing here is live AI. All claims reuse what the Earth
 * topic and `earthSentence` already say (spin turns a place toward or away from
 * the Sun, and a trip around the Sun takes about a year).
 */

/** What a wrong final check answer can reveal. */
export type Misconception = "sun-off" | "orbit";

/** Guess option numbers in `missions.earth.predictOptions`. */
export const guessNight = 0;
export const guessStaysDay = 1;
export const guessSunOff = 2;

/** Check option numbers in `earthMission.options`. The correct one is 1. */
export function misconceptionFromCheck(
  optionIndex: number,
): Misconception | undefined {
  if (optionIndex === 0) return "sun-off";
  if (optionIndex === 2) return "orbit";
  return undefined;
}

/**
 * The reason to coach on after "Look at the activity again". It runs BEFORE the
 * old answer is cleared, because clearing the answer would lose it.
 * - No new check answer: keep the earlier reason.
 * - A correct answer clears it.
 * - A wrong answer replaces it, even with nothing (an unknown wrong answer).
 * Reset changes scene proof only, so it never calls this.
 */
export function nextRetryReason(
  previous: Misconception | undefined,
  choice: number | null,
  correct: number,
): Misconception | undefined {
  if (choice === null) return previous;
  if (choice === correct) return undefined;
  return misconceptionFromCheck(choice);
}

export type Coaching = {
  /** What the latest real Earth action shows. */
  observation: string;
  /** One short targeted question. */
  question: string;
};

const pick = (level: ReadingLevel, short: string, detail: string) =>
  level === "short" ? short : detail;

/**
 * Step one decides the scene from the latest real state. Step two chooses a
 * question that is allowed in that scene. So a question about a dark dot is only
 * possible at Night, whatever the guess or retry reason is.
 * `state` is undefined before any action, after Reset, and after a retry.
 */
export function earthCoaching({
  guess,
  state,
  retryReason,
  level,
}: {
  guess: number | null;
  state: EarthState | undefined;
  retryReason?: Misconception;
  level: ReadingLevel;
}): Coaching {
  const observation = (() => {
    if (state === undefined)
      return "You have not turned Earth yet. Turn it to see what your place does.";
    if (state === "Day")
      return pick(
        level,
        "Your yellow dot faces the Sun, so it is daytime there.",
        "Your yellow dot is on the bright side of Earth. That place faces the Sun, so sunlight reaches it and it is daytime there.",
      );
    if (state === "Night")
      return pick(
        level,
        "Your yellow dot is on the dark side, so it is night there. The Sun is still shining on Earth’s other side.",
        "Your yellow dot is on the dark side of Earth. That place faces away from the Sun, so it is night there. The Sun keeps shining on the other side of Earth.",
      );
    return pick(
      level,
      `Your yellow dot is on the edge between light and dark. In this simplified model, it is ${state.toLowerCase()}.`,
      `Your yellow dot is crossing the edge between the bright and dark sides. In this simplified model, it is ${state.toLowerCase()}. Keep turning to see which side it reaches.`,
    );
  })();

  const atNight = state === "Night";
  let question: string;
  if (retryReason === "orbit") {
    question = pick(
      level,
      "Watch your dot as Earth turns. Does it need a whole trip around the Sun to change?",
      "Watch your dot as Earth turns. A trip around the Sun takes about a year. Does your place need that whole trip to go from day toward night?",
    );
  } else if (retryReason === "sun-off") {
    question = atNight
      ? "Your dot is dark, but look at the Sun. Is it still shining on Earth’s other side?"
      : "Turn Earth until your dot is dark. Then look at the Sun. Is it still shining?";
  } else if (!atNight) {
    // Not Night now: never talk about a dark dot.
    question =
      state === undefined
        ? "Try it first. Turn Earth and see what happens to your place."
        : state === "Day"
          ? "Turn Earth so your place faces away from the Sun. What changes?"
          : "Keep turning. Which way does your place face now, toward the Sun or away?";
  } else if (guess === guessSunOff) {
    question =
      "Your dot is dark, but look at the Sun. Is it still shining on Earth’s other side?";
  } else if (guess === guessStaysDay) {
    question =
      "You guessed it would stay daytime. What changed about the direction your place faces?";
  } else if (guess === guessNight) {
    question =
      "You guessed it would become night. Can you explain why it is night there?";
  } else {
    // No guess, or an unknown one: never invent a prediction.
    question = "Your place is on the dark side. What do you notice about the Sun?";
  }
  return { observation, question };
}

export const reflectionPrompt =
  "Compare your guess with what you saw. How would you explain night to a friend?";
