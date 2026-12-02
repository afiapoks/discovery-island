import type { Observation } from "../learning/missions";

/**
 * Pure helpers shared by the browser, the server, and the tests. No secrets, no
 * network, no Node APIs. (The first canonical-question request design that lived
 * here is superseded by the chat request in chat.ts.)
 */
export type FallbackReason =
  | "bad-request"
  | "private"
  | "not-configured"
  | "review-access"
  | "busy"
  | "budget"
  | "timeout"
  | "refused"
  | "invalid"
  | "unavailable";

const reasons: readonly FallbackReason[] = [
  "bad-request",
  "private",
  "not-configured",
  "review-access",
  "busy",
  "budget",
  "timeout",
  "refused",
  "invalid",
  "unavailable",
];
export const isFallbackReason = (value: unknown): value is FallbackReason =>
  typeof value === "string" && (reasons as readonly string[]).includes(value);

/** Short, readable, never a raw error. */
export function fallbackMessage(reason: FallbackReason): string {
  switch (reason) {
    case "review-access":
      return "Live AI is available to adult reviewers with a private review code. You can still explore the checked lessons and activities.";
    case "private":
      return "Please ask a general science question, without names, contact details, or private information.";
    case "busy":
      return "The AI guide is busy. Try again in a minute.";
    case "budget":
      return "The AI guide is taking a break right now.";
    case "timeout":
      return "The AI guide took too long to answer.";
    case "refused":
    case "invalid":
      return "The AI guide did not give an answer we can use.";
    default:
      return "The AI guide is not available right now.";
  }
}

export const isPlain = (value: unknown): value is Record<string, unknown> => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};
export const sameKeys = (value: Record<string, unknown>, keys: string[]) => {
  const own = Object.keys(value).sort();
  const want = [...keys].sort();
  return own.length === want.length && own.every((k, i) => k === want[i]);
};

const states = ["Day", "Night", "Sunrise", "Sunset"];
const parts = ["brain", "lungs", "heart"];

/** Rebuilds an Observation from exact allowlists. A reset is never evidence. */
export function parseObservation(
  value: unknown,
): Exclude<Observation, { kind: "reset" }> | undefined {
  if (!isPlain(value)) return undefined;
  if (value.kind === "earth") {
    if (!sameKeys(value, ["kind", "state"])) return undefined;
    return typeof value.state === "string" && states.includes(value.state)
      ? { kind: "earth", state: value.state as "Day" }
      : undefined;
  }
  if (value.kind === "bee") {
    if (!sameKeys(value, ["kind", "step"])) return undefined;
    return value.step === 1 || value.step === 2
      ? { kind: "bee", step: value.step }
      : undefined;
  }
  if (value.kind === "organ") {
    if (!sameKeys(value, ["kind", "part", "previous"])) return undefined;
    return typeof value.part === "string" &&
      typeof value.previous === "string" &&
      parts.includes(value.part) &&
      parts.includes(value.previous)
      ? {
          kind: "organ",
          part: value.part as "brain",
          previous: value.previous as "brain",
        }
      : undefined;
  }
  return undefined;
}

/** Em dashes are replaced, because learner text avoids them. */
export const cleanAiText = (text: string) =>
  text.replace(/\s*\u2014\s*/g, ", ").trim();

export class BodyTooLargeError extends Error {}

/**
 * Reads a response as bytes with a hard cap BEFORE any parsing. The caller keeps
 * its own timeout running while this reads, so a slow or endless body is cut off.
 */
export async function readCappedText(
  response: Response,
  maxBytes: number,
): Promise<string> {
  const declared = Number(response.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) {
    await response.body?.cancel().catch(() => undefined);
    throw new BodyTooLargeError();
  }
  if (!response.body) throw new BodyTooLargeError();
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => undefined);
      throw new BodyTooLargeError();
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}
