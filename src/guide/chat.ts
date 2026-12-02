import {
  passages,
  sources,
  topics,
  type PassageId,
  type ReadingLevel,
  type SourceId,
  type TopicId,
} from "../content/library.ts";
import type { Observation } from "../learning/missions";
import { cleanAiText, isPlain, parseObservation, sameKeys } from "./liveGuide.ts";

/**
 * The tutor chat contract, shared by the browser, the server, and the tests.
 * Learners type in their own words. The server rebuilds the grounding from our
 * catalog, so nothing here lets the browser choose what counts as checked.
 */
export const maxMessageChars = 500;
export const maxHistory = 6;
export const maxHistoryChars = 1800;
export const maxReplyChars = 1400;
export const maxFollowUpChars = 300;
export const maxChatBodyBytes = 24 * 1024;

export type ChatMessage = { role: "user" | "assistant"; content: string };
export type SceneObservation = Exclude<Observation, { kind: "reset" }>;
export type ChatRequest = {
  topicId: TopicId;
  level: ReadingLevel;
  message: string;
  history: ChatMessage[];
  observation?: SceneObservation;
};

/**
 * answer: rests on named checked material. background: careful general science
 * with no supporting passage claimed. redirect and cannot-support: gentle limits.
 */
export const replyKinds = [
  "answer",
  "background",
  "redirect",
  "cannot-support",
] as const;
export type ReplyKind = (typeof replyKinds)[number];
export type ChatReply = {
  kind: ReplyKind;
  text: string;
  followUp: string | null;
  /** Reference IDs the reply rests on: the topic ID or its passage IDs. */
  refIds: string[];
};

/** The passages that ground each topic. */
export const topicPassages: Record<TopicId, readonly PassageId[]> = {
  earth: ["earth-rotation", "earth-year"],
  moon: ["moon-view", "reflected-light"],
  sun: ["reflected-light"],
  butterfly: ["butterfly-change"],
  frog: ["frog-change"],
  bee: ["pollen-trail"],
  heart: ["heart-pump", "body-team"],
  lungs: ["lung-exchange", "body-team"],
  brain: ["brain-team", "body-team"],
};
export const topicIds = Object.keys(topicPassages) as TopicId[];

/** IDs a reply may name: the topic itself and its passages. */
export const referenceIds = (topicId: TopicId): string[] => [
  topicId,
  ...topicPassages[topicId],
];

const noControl = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
function text(value: unknown, max: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > max || noControl.test(trimmed))
    return undefined;
  return trimmed;
}

const sceneActivity = (o: SceneObservation) =>
  o.kind === "earth" ? "day-night" : o.kind === "bee" ? "pollination" : "body-tour";

/** A scene belongs only to the topic whose activity (and organ) it came from. */
export function observationBelongs(
  topicId: TopicId,
  observation: Observation | undefined | null,
): observation is SceneObservation {
  if (!observation || observation.kind === "reset") return false;
  if (topics[topicId].activity !== sceneActivity(observation)) return false;
  // The body tour is shared, so the chat follows the organ actually selected.
  return observation.kind !== "organ" || observation.part === topicId;
}

/** Exact allowlist for POST /api/guide. Rebuilds the request from known fields. */
export function parseChatRequest(body: unknown): ChatRequest | undefined {
  if (!isPlain(body)) return undefined;
  const hasScene = Object.hasOwn(body, "observation");
  if (!sameKeys(body, ["topicId", "level", "message", "history", ...(hasScene ? ["observation"] : [])]))
    return undefined;
  const { topicId, level } = body;
  if (typeof topicId !== "string" || !topicIds.includes(topicId as TopicId))
    return undefined;
  if (level !== "short" && level !== "detail") return undefined;
  const message = text(body.message, maxMessageChars);
  if (message === undefined) return undefined;
  if (!Array.isArray(body.history) || body.history.length > maxHistory)
    return undefined;
  const history: ChatMessage[] = [];
  for (const item of body.history) {
    if (!isPlain(item) || !sameKeys(item, ["role", "content"])) return undefined;
    if (item.role !== "user" && item.role !== "assistant") return undefined;
    const content = text(item.content, maxHistoryChars);
    if (content === undefined) return undefined;
    history.push({ role: item.role, content });
  }
  const request: ChatRequest = { topicId: topicId as TopicId, level, message, history };
  if (hasScene) {
    const observation = parseObservation(body.observation);
    if (!observation || !observationBelongs(request.topicId, observation))
      return undefined;
    request.observation = observation;
  }
  return request;
}

/** Canonical scene text for comparisons and cache identity. Enums only. */
export function chatSceneKey(observation: SceneObservation | undefined): string {
  if (!observation) return "";
  return observation.kind === "earth"
    ? `earth:${observation.state}`
    : observation.kind === "bee"
      ? `bee:${observation.step}`
      : `organ:${observation.previous}>${observation.part}`;
}

// Narrow on purpose: introductions and contact details, not words like "name"
// or "live", so science questions about "my brain" or "I live on Earth" pass.
const privatePatterns: RegExp[] = [
  /[^\s@]+@[^\s@]+\.[a-z]{2,}/i, // email
  /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}/, // phone
  /\b\d{3}[\s.-]\d{4}\b/, // short phone
  /\d{10,}/, // long digit runs
  /\bmy (?:first |last |full |real )?name(?: is|'s)\b/i, // "my name is Maya"
  /\b(?:i am|i'm|im) (?:called|named)\b/i,
  /\bpeople call me\b/i,
  /\bcall me (?:at|on)\b/i,
  /\bcall me [A-Z][a-z]+/, // "call me Sam"
  /\bmy (?:phone|cell|mobile)(?: phone)? number\b(?:\s+is\b|'s\b|\s*:)/i,
  /\bmy (?:e-?mail|home address|address)\b/i,
  /\bmy school is\b/i,
  /\bi live (?:at|on|in) \d/i, // "I live at 12 ..."
  /\b\d{1,5}\s+(?:[a-z]+\s+){1,3}(?:street|st|road|rd|avenue|ave|lane|ln|drive|dr|court|ct|boulevard|blvd)\b/i,
  /(?:^|\s)@\w{3,}/, // social handle
  /https?:\/\/|www\./i,
];

/**
 * A limited guard for obvious names, contact details, and addresses. It is not a
 * promise of privacy and cannot catch everything.
 */
export const findPrivateData = (value: string): boolean =>
  privatePatterns.some((pattern) => pattern.test(value));

/** Checks the message and EVERY history item, whatever the role. */
export const requestHasPrivateData = (request: {
  message: string;
  history: readonly ChatMessage[];
}): boolean =>
  findPrivateData(request.message) ||
  request.history.some((item) => findPrivateData(item.content));

/**
 * Re-checks a reply (the server did already, and the browser does again).
 * An "answer" that names nothing is shown as background, so we never claim
 * support that was not named. Other kinds that name IDs are rejected.
 */
export function acceptChatReply(
  payload: unknown,
  topicId: TopicId,
): ChatReply | undefined {
  if (!isPlain(payload)) return undefined;
  if (!sameKeys(payload, ["kind", "text", "followUp", "refIds"])) return undefined;
  const { kind } = payload;
  if (typeof kind !== "string" || !(replyKinds as readonly string[]).includes(kind))
    return undefined;
  const body = text(payload.text, maxReplyChars + 200);
  if (body === undefined) return undefined;
  const cleaned = cleanAiText(body);
  if (!cleaned || cleaned.length > maxReplyChars) return undefined;
  let followUp: string | null = null;
  if (payload.followUp !== null) {
    const raw = text(payload.followUp, maxFollowUpChars + 100);
    if (raw === undefined) return undefined;
    followUp = cleanAiText(raw);
    if (!followUp || followUp.length > maxFollowUpChars) return undefined;
  }
  if (!Array.isArray(payload.refIds) || payload.refIds.length > 3)
    return undefined;
  const allowed = referenceIds(topicId);
  const ids: string[] = [];
  for (const id of payload.refIds) {
    if (typeof id !== "string" || !allowed.includes(id) || ids.includes(id))
      return undefined;
    ids.push(id);
  }
  let finalKind = kind as ReplyKind;
  if (finalKind === "answer" && ids.length === 0) finalKind = "background";
  if (finalKind !== "answer" && ids.length > 0) return undefined;
  return { kind: finalKind, text: cleaned, followUp, refIds: ids };
}

/** Trusted catalog sources for a reply. Only material-based answers have any. */
export function replySources(reply: ChatReply, topicId: TopicId): SourceId[] {
  if (reply.kind !== "answer") return [];
  const found: SourceId[] = [];
  for (const id of reply.refIds) {
    const ids =
      id === topicId
        ? [topics[topicId].source]
        : (passages.find((p) => p.id === id)?.sourceIds ?? []);
    for (const source of ids)
      if (!found.includes(source) && Object.hasOwn(sources, source))
        found.push(source);
  }
  return found;
}

/** What the assistant said, including its follow-up, for the next request. */
export function assistantContent(reply: ChatReply): string {
  const joined = reply.followUp ? `${reply.text} ${reply.followUp}` : reply.text;
  return joined.slice(0, maxHistoryChars);
}

/** The bounded recent history to send. */
export const recentHistory = (messages: readonly ChatMessage[]): ChatMessage[] =>
  messages.slice(-maxHistory);
