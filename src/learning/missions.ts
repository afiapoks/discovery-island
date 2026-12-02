/**
 * Pure mission rules. React components report what the learner actually did as
 * an Observation, and these functions decide what that means. Nothing here
 * runs on mount, so a first render can never finish an action.
 */
export type MissionTopic = "earth" | "bee" | "lungs";
export type BodyPart = "brain" | "lungs" | "heart";
export type EarthState = "Day" | "Night" | "Sunrise" | "Sunset";

export type Observation =
  /** The learner moved Earth (drag, slider, or preset) and it reached `state`. */
  | { kind: "earth"; state: EarthState }
  /** The learner clicked to reach pollen carried (1) or delivered (2). */
  | { kind: "bee"; step: 1 | 2 }
  /** The learner chose a body part. `previous` is the part shown before. */
  | { kind: "organ"; part: BodyPart; previous: BodyPart }
  /** The activity was reset or restarted. */
  | { kind: "reset" };

export type RunState = {
  /** How many required actions happened in the right order. */
  progress: number;
  /** The latest real action, for feedback and the prepared guide. */
  latest?: Exclude<Observation, { kind: "reset" }>;
};

export const requiredSteps: Record<MissionTopic, number> = {
  earth: 1,
  bee: 2,
  lungs: 2,
};

export const emptyRun: RunState = { progress: 0 };

export function isMissionTopic(id: string): id is MissionTopic {
  return Object.hasOwn(requiredSteps, id);
}

export function advance(
  topic: MissionTopic,
  run: RunState,
  observation: Observation,
): RunState {
  if (observation.kind === "reset") return emptyRun;
  const done = run.progress >= requiredSteps[topic];
  let progress = run.progress;
  if (!done) {
    if (topic === "earth" && observation.kind === "earth")
      progress = observation.state === "Night" ? 1 : 0;
    else if (topic === "bee" && observation.kind === "bee")
      progress = observation.step === progress + 1 ? observation.step : progress;
    else if (topic === "lungs" && observation.kind === "organ") {
      if (observation.part === "lungs") progress = 1;
      else if (observation.part === "heart" && progress === 1) progress = 2;
      // Anything else breaks the Lungs then Heart order, so start again.
      else progress = 0;
    }
  }
  return { progress, latest: observation };
}

/**
 * Whether the required actions are done. Earth also needs the scene to be at
 * Night right now: turning back to Day, Sunrise, or Sunset locks it again until
 * the learner returns to Night. Earlier proof stays in `progress`.
 */
export const isRunComplete = (topic: MissionTopic, run: RunState) =>
  run.progress >= requiredSteps[topic] &&
  (topic !== "earth" ||
    (run.latest?.kind === "earth" && run.latest.state === "Night"));

/** Whether checklist item `index` is done, for the Try step. */
export const actionDone = (topic: MissionTopic, run: RunState, index: number) =>
  topic === "earth" ? isRunComplete(topic, run) : run.progress > index;

/** Entering Check and awarding the discovery both use this one rule. */
export const canCheck = (
  topic: MissionTopic,
  predicted: boolean,
  run: RunState,
) => predicted && isRunComplete(topic, run);
export const canAward = canCheck;

/** The world an observation belongs to, so it cannot leak into another world. */
export function observationWorld(o: Observation) {
  return o.kind === "earth"
    ? "space"
    : o.kind === "bee"
      ? "animals"
      : o.kind === "organ"
        ? "body"
        : undefined;
}

/** What the scene shows right now, in plain words. */
export function feedbackFor(topic: MissionTopic, run: RunState): string {
  const latest = run.latest;
  if (topic === "earth") {
    if (latest?.kind !== "earth")
      return "Turn Earth to start. Drag the picture, use the slider, or choose Midnight.";
    if (latest.state === "Night")
      return "Your place turned away from the Sun. The Sun is still shining on Earth’s other side.";
    if (latest.state === "Day")
      return "Your yellow dot is on the bright side, facing the Sun. Turn back to Night to finish this step.";
    return `Your yellow dot is on the edge between the bright and dark sides, at ${latest.state.toLowerCase()}. Turn back to Night to finish this step.`;
  }
  if (topic === "bee") {
    if (run.progress >= 2)
      return "Pollen has reached a receiving part of another flower of the same species. That is pollination.";
    if (run.progress === 1)
      return "Pollen is on board and can travel with the bee. Now visit flower two.";
    return "Choose Visit flower one to start the bee’s trip.";
  }
  if (run.progress >= 2)
    return "You explored the lungs, then the heart. In your body, the lungs move oxygen into blood, and the heart pumps that blood to body parts. This is a guided tour of body jobs, not a model of real breathing.";
  if (run.progress === 1)
    return "Lungs: oxygen moves from air into blood. Now choose the Heart.";
  return "Start at the Brain, then choose the Lungs. After that, choose the Heart.";
}
