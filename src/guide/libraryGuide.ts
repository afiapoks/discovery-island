import {
  passages,
  activities,
  sources,
  topics,
  type ActivityId,
  type PassageId,
  type ReadingLevel,
  type SourceId,
  type TopicId,
} from "../content/library.ts";
import type { Observation } from "../learning/missions";

export type GuideAnswer = {
  title: string;
  text: string;
  sourceIds: SourceId[];
  activityId?: ActivityId;
  supported: boolean;
  passageId?: PassageId;
  /** The topic whose activity a "Try a related activity" button should open. */
  topicId?: TopicId;
  /** True when this explains what the learner just tried in an activity. */
  scene?: boolean;
  /** True when there is nothing tried yet to explain. */
  needsAction?: boolean;
};

export const maxQuestionLength = 300;
export const maxAnswerLength = 1400;

function unsupportedAnswer(): GuideAnswer {
  return {
    title: "Let’s explore what’s in our library.",
    supported: false,
    sourceIds: [],
    text: "Our library has prepared answers about Space, animal life cycles, pollination, and the heart, lungs, and brain. I don’t have a checked answer for that question yet. Try one of the questions below.",
  };
}

// Match whole question shapes. A word like “night” alone cannot tell us
// whether someone is asking about Earth's rotation, sleep, or something else.
const questionPatterns: Record<PassageId, RegExp[]> = {
  "earth-rotation": [
    /^(why|how) does (night|nighttime|daytime) (happen|occur|start)$/,
    /^(why|how) do we (have|get) (day and night|night and day|daytime|nighttime)$/,
    /^what (causes|makes) (day and night|night and day|nighttime|daytime)$/,
    /^why (is it|does it get) dark at night$/,
    /^(why|how) does (the )?earth('s rotation)? (cause|make|give us) (day and night|night and day)$/,
    /^why does night happen if the sun (keeps shining|is still shining)$/,
    /^(explain|tell me about) (day and night|night and day|earth's rotation)$/,
  ],
  "moon-view": [
    /^(why|how) does (the )?moon (change (its )?(shape|shapes)|have (different )?phases)$/,
    /^why do we (usually )?see different moon (phases|shapes)$/,
    /^why is (the )?moon (full|a crescent|a quarter moon)$/,
    /^(what (are|causes)|explain|tell me about) (the )?moon('s)? phases$/,
    /^does earth's shadow (cause moon phases|cover the moon every night)$/,
  ],
  "reflected-light": [
    /^where does (the )?moonlight come from$/,
    /^(what is|explain|tell me about) moonlight$/,
    /^(why|how) does (the )?moon (shine|glow)$/,
    /^why is (the )?moon bright$/,
    /^does (the )?moon (make|produce|have) (its )?(own )?light$/,
    /^how does (the )?moon reflect (sunlight|light from (the )?sun)$/,
  ],
  "earth-year": [
    /^why does (the )?earth have a year$/,
    /^how long does (the )?earth take to (orbit|go around|travel around) (the )?sun$/,
    /^what is the difference between a day and a year$/,
    /^(explain|tell me about) (earth's orbit|a day and a year)$/,
  ],
  "butterfly-change": [
    /^how does a caterpillar (become|turn into) a butterfly$/,
    /^(what (are|is)|explain|tell me about) (the )?butterfly('s)? life cycle$/,
    /^what happens (inside a chrysalis|after the caterpillar stage)$/,
  ],
  "frog-change": [
    /^how does a tadpole (become|turn into) a frog$/,
    /^(what (are|is)|explain|tell me about) (the )?frog('s)? life cycle$/,
    /^what happens to a tadpole's tail$/,
  ],
  "pollen-trail": [
    /^how do bees (help flowers|pollinate flowers)$/,
    /^(what is|explain|tell me about) pollination$/,
    /^what do bees carry between flowers$/,
    /^how does a bee help (a|the) flower$/,
  ],
  "heart-pump": [
    /^(what does|how does) (the |my |your )?heart (do|work)$/,
    /^(what is|explain|tell me about) (the )?heart('s job)?$/,
    /^why does (the |my )?heart beat$/,
  ],
  "lung-exchange": [
    /^(what do|how do) (the |my |your )?lungs (do|work)$/,
    /^(what is|explain|tell me about) (the )?lungs(' job)?$/,
    /^how does oxygen (get|move) into (the |my )?blood$/,
  ],
  "body-team": [
    /^how do (your|the|my) heart, lungs,? and brain work (as a team|together)$/,
  ],
  "brain-team": [
    /^(what does|how does) (the |my |your )?brain (do|work)$/,
    /^(what is|explain|tell me about) (the )?brain('s job)?$/,
  ],
};

/** Validate references before the UI turns them into links. Reuse for future AI. */
export function validReferences(
  sourceIds: readonly string[],
  activityId?: string,
): boolean {
  return (
    sourceIds.length > 0 &&
    sourceIds.every((id) => Object.hasOwn(sources, id)) &&
    (activityId === undefined || Object.hasOwn(activities, activityId))
  );
}

function normalize(question: string): string | undefined {
  const input = question.trim();
  if (!input || input.length > maxQuestionLength) return undefined;
  return input
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[?!.]+$/g, "")
    .replace(/\s+/g, " ")
    .replace(/^please /, "")
    .trim();
}

// A small, explicit question matcher, not a language model or a web search.
export function answerFromLibrary(
  question: string,
  level: ReadingLevel,
): GuideAnswer {
  const text = normalize(question);
  if (text === undefined) return unsupportedAnswer();
  const entry = passages.find((p) =>
    questionPatterns[p.id].some((pattern) => pattern.test(text)),
  );
  if (!entry || !validReferences(entry.sourceIds, entry.activityId))
    return unsupportedAnswer();
  return {
    title: entry.title,
    text: entry[level],
    sourceIds: [...entry.sourceIds],
    activityId: entry.activityId,
    supported: true,
    passageId: entry.id,
    // The body team starts at the Brain, where the tour begins.
    topicId: entry.id === "body-team" ? "brain" : undefined,
  };
}

/** The exact words of the "Explain what I tried" action. */
export const explainTriedQuestion = "Explain what I tried";

const contextQuestions = [
  /^explain what i (just )?tried$/,
  /^why did that happen$/,
  /^why did (it|that) happen (there|here)$/,
];

const earthSentence: Record<string, string> = {
  Night:
    "You turned your yellow dot to the dark side. That place faces away from the Sun, so it is night there. The Sun keeps shining on the other side of Earth.",
  Day: "Your yellow dot is on the bright side, facing the Sun, so it is daytime there.",
  Sunrise:
    "Your yellow dot is on the edge between the dark and bright sides. In this simplified model, that is sunrise.",
  Sunset:
    "Your yellow dot is on the edge between the bright and dark sides. In this simplified model, that is sunset.",
};
const tourNote = " This tour shows each body part's job. It is not a model of real breathing.";

/**
 * A prepared explanation of ONE real observation. It is not a model call.
 * Text, sources, and the activity all come from checked library content.
 */
export function explainObservation(
  observation: Observation,
  level: ReadingLevel,
): GuideAnswer | undefined {
  let title: string;
  let lead: string;
  let sourceIds: SourceId[];
  let topic: TopicId;
  let passageId: PassageId;
  let activityId: ActivityId;
  if (observation.kind === "earth") {
    title = "What happened when you turned Earth";
    lead = earthSentence[observation.state];
    sourceIds = ["day-night", "earth-facts"];
    topic = "earth";
    passageId = "earth-rotation";
    activityId = "day-night";
  } else if (observation.kind === "bee") {
    title = "What happened on the bee's trip";
    lead =
      observation.step === 1
        ? "You visited flower one. Pollen is on the bee now and can travel with it."
        : "You visited flower two. Pollen reached a receiving part of another flower of the same species. That is pollination. Seeds can form later, not instantly.";
    sourceIds = ["pollinators"];
    topic = "bee";
    passageId = "pollen-trail";
    activityId = "pollination";
  } else if (observation.kind === "organ") {
    activityId = "body-tour";
    topic = observation.part;
    if (observation.part === "heart" && observation.previous === "lungs") {
      title = "What happened on your body tour";
      lead =
        "You explored the lungs, then the heart. In your body, the lungs move oxygen into blood, and the heart pumps that blood to body parts." +
        tourNote;
      sourceIds = ["lungs", "heart"];
      passageId = "heart-pump";
    } else {
      title = `What you explored: the ${observation.part}`;
      lead =
        (observation.part === "lungs"
          ? "You explored the lungs. Oxygen moves from air into blood there."
          : observation.part === "heart"
            ? "You explored the heart. It pumps blood around your body."
            : "You explored the brain. It helps you learn and coordinate movement.") +
        tourNote;
      sourceIds = [observation.part];
      passageId =
        observation.part === "lungs"
          ? "lung-exchange"
          : observation.part === "heart"
            ? "heart-pump"
            : "brain-team";
    }
  } else return undefined;
  if (!validReferences(sourceIds, activityId)) return undefined;
  return {
    title,
    text: `${lead} ${topics[topic][level]}`,
    sourceIds,
    activityId,
    supported: true,
    passageId,
    topicId: topic,
    scene: true,
  };
}

/**
 * Answers a question, using the latest real observation only for the explicit
 * "what did I try" questions. Without one it says so instead of guessing.
 */
export function answerWithContext(
  question: string,
  level: ReadingLevel,
  observation?: Observation,
): GuideAnswer {
  const text = normalize(question);
  if (text !== undefined && contextQuestions.some((p) => p.test(text))) {
    const answer = observation && explainObservation(observation, level);
    if (answer) return answer;
    return {
      title: "Try something first.",
      supported: false,
      needsAction: true,
      sourceIds: [],
      text: "I do not see anything you tried yet. Open a mission or an activity, move something, and then ask me again.",
    };
  }
  return answerFromLibrary(question, level);
}

/** Future server boundary. This checks structure and citations, not truth. */
export function validateGuideResponse(
  response: unknown,
  contextIds: readonly PassageId[],
): GuideAnswer | undefined {
  if (!response || typeof response !== "object" || Array.isArray(response))
    return undefined;
  if (!Object.hasOwn(response, "supported") || !("supported" in response))
    return undefined;
  if (response.supported === false) return unsupportedAnswer();
  if (
    response.supported !== true ||
    !Object.hasOwn(response, "passageId") ||
    !Object.hasOwn(response, "text") ||
    !("passageId" in response) ||
    !("text" in response) ||
    typeof response.passageId !== "string" ||
    typeof response.text !== "string" ||
    !response.text.trim() ||
    response.text.length > maxAnswerLength
  )
    return undefined;
  const entry = passages.find(
    (p) => p.id === response.passageId && contextIds.includes(p.id),
  );
  if (!entry || !validReferences(entry.sourceIds, entry.activityId))
    return undefined;
  // URLs, titles, and activities come from our content, never model output.
  return {
    title: entry.title,
    text: response.text.trim(),
    sourceIds: [...entry.sourceIds],
    activityId: entry.activityId,
    passageId: entry.id,
    supported: true,
  };
}
