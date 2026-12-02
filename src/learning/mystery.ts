import type { EarthState, Observation } from "./missions";

/**
 * Pure rules for "One Sun, two places". Place B is always on Earth's opposite
 * side, drawn from `oppositeAngle(A)` in science/geometry.ts. When A is at Night,
 * B is at Day, so the real Night event from the Earth experiment is a fair gate.
 * Nothing here is saved, and nothing runs on mount.
 */
export type MysteryRun = {
  /** A real input event once left place A at Night (and so B at Day). */
  proven: boolean;
  /** Place A's state after the latest real input event. */
  latest?: EarthState;
};

export const emptyMystery: MysteryRun = { proven: false };

export function advanceMystery(
  run: MysteryRun,
  observation: Observation,
): MysteryRun {
  if (observation.kind === "reset") return emptyMystery;
  if (observation.kind !== "earth") return run;
  return {
    proven: run.proven || observation.state === "Night",
    latest: observation.state,
  };
}

/** Needs a guess, past proof, and A at Night right now. Leaving Night relocks. */
export const mysteryCanCheck = (guessed: boolean, run: MysteryRun) =>
  guessed && run.proven && run.latest === "Night";

/** What the two places show now, in plain words. */
export function mysteryFeedback(run: MysteryRun): string {
  switch (run.latest) {
    case undefined:
      return "Turn Earth to start. Drag the picture, use the slider, or choose Midnight.";
    case "Night":
      return "A is in the dark and B faces the Sun. Look at both places.";
    case "Day":
      return "A faces the Sun and B faces away. Keep turning until A is in the dark.";
    default:
      return `A is on the edge between light and dark, at ${run.latest.toLowerCase()}. Keep turning until A is in the dark.`;
  }
}

/** Explains the two places from their real states, including both edges. */
export function pairExplanation(a: EarthState, b: EarthState): string {
  if (a === "Night" || a === "Day")
    return "A and B are on opposite sides of Earth. The Sun lights the side that faces it. The place on that side has day, and the place on the other side has night.";
  return `A is at ${a.toLowerCase()} and B is at ${b.toLowerCase()}. Each place is on an edge between the bright and dark sides, and the two edges are on opposite sides of Earth.`;
}
