import {
  passages,
  activities,
  sources,
  type ActivityId,
  type PassageId,
  type ReadingLevel,
  type SourceId,
} from "../content/library";

export type GuideAnswer = {
  title: string;
  text: string;
  sourceIds: SourceId[];
  activityId?: ActivityId;
  supported: boolean;
  passageId?: PassageId;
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

// A small, explicit question matcher, not a language model or a web search.
export function answerFromLibrary(
  question: string,
  level: ReadingLevel,
): GuideAnswer {
  const input = question.trim();
  if (!input || input.length > maxQuestionLength) return unsupportedAnswer();
  const text = input
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[?!.]+$/g, "")
    .replace(/\s+/g, " ")
    .replace(/^please /, "")
    .trim();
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
  };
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
