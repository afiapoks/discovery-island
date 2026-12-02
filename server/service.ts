/** SERVER ONLY. Injected dependencies keep tests offline and secrets server-side. */
import { createHash } from "node:crypto";
import { parseChatRequest, requestHasPrivateData, type ChatReply, type ChatRequest } from "../src/guide/chat.ts";
import type { FallbackReason } from "../src/guide/liveGuide.ts";
import type { TopicId } from "../src/content/library.ts";
import type { Budget } from "./budget.ts";
import { BodyTooLargeError, buildGuideContext, buildProviderBody, parseProviderResponse, providerUrl, readCappedBody } from "./openai.ts";

export type GuideResult =
  | { status: 200; json: { ok: true; reply: ChatReply } }
  | { status: number; json: { ok: false; reason: FallbackReason } };
export type GuideService = { handle(body: unknown): Promise<GuideResult> };
export type ServiceDeps = {
  apiKey: string | undefined;
  fetch: typeof fetch;
  budget: Budget;
  now?: () => number;
  timeoutMs?: number;
  maxConcurrent?: number;
  perMinute?: number;
  cacheSize?: number;
};
export const cacheTtlMs = 5 * 60_000;
export const chatRequestKey = (request: ChatRequest) => createHash("sha256").update(JSON.stringify(request)).digest("hex");
class TimeoutError extends Error {}
const fail = (status: number, reason: FallbackReason): GuideResult => ({ status, json: { ok: false, reason } });
const validKey = (key: string | undefined): key is string => typeof key === "string" && /^[\x21-\x7e]{8,300}$/.test(key);

export function createGuideService(deps: ServiceDeps): GuideService {
  const now = deps.now ?? Date.now;
  const timeoutMs = deps.timeoutMs ?? 20_000;
  const maxConcurrent = deps.maxConcurrent ?? 2;
  const perMinute = deps.perMinute ?? 6;
  const cacheSize = Math.min(50, Math.max(1, deps.cacheSize ?? 50));
  // Keys contain hashes, not raw questions. Cached replies expire in five minutes.
  const cache = new Map<string, { reply: ChatReply; expires: number; timer: ReturnType<typeof setTimeout> }>();
  const removeCached = (key: string) => {
    const entry = cache.get(key);
    if (entry) clearTimeout(entry.timer);
    cache.delete(key);
  };
  const inFlight = new Map<string, Promise<GuideResult>>();
  let running = 0;
  let starts: number[] = [];

  const callProvider = async (body: Record<string, unknown>, topicId: TopicId, key: string): Promise<GuideResult> => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => { controller.abort(); reject(new TimeoutError()); }, timeoutMs);
    });
    const work = (async (): Promise<GuideResult> => {
      const response = await deps.fetch(providerUrl, {
        method: "POST", headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
        body: JSON.stringify(body), signal: controller.signal, redirect: "error",
      });
      if (!response.ok) {
        await response.body?.cancel().catch(() => undefined);
        return fail(response.status === 429 ? 429 : 502, response.status === 429 ? "busy" : "unavailable");
      }
      const raw = await readCappedBody(response);
      const parsed = parseProviderResponse(raw, topicId);
      if (!parsed.ok) return fail(502, parsed.reason);
      await deps.budget.record(parsed.usage).catch(() => undefined);
      return { status: 200, json: { ok: true, reply: parsed.reply } };
    })();
    work.catch(() => undefined);
    try { return await Promise.race([work, deadline]); }
    catch (error) {
      if (error instanceof TimeoutError) return fail(504, "timeout");
      if (error instanceof BodyTooLargeError) return fail(502, "invalid");
      return fail(502, "unavailable");
    } finally { clearTimeout(timer); }
  };
  const run = async (cacheKey: string, body: Record<string, unknown>, topicId: TopicId, key: string): Promise<GuideResult> => {
    let reservation: Awaited<ReturnType<Budget["reserve"]>>;
    try { reservation = await deps.budget.reserve(); } catch { return fail(503, "unavailable"); }
    if (reservation === "exhausted") return fail(503, "budget");
    if (reservation !== "ok") return fail(503, "unavailable");
    const result = await callProvider(body, topicId, key);
    if (result.status === 200 && result.json.ok) {
      if (cache.size >= cacheSize) removeCached(cache.keys().next().value!);
      // Expiry also clears idle cache memory, without keeping the server alive.
      const timer = setTimeout(() => removeCached(cacheKey), cacheTtlMs);
      timer.unref();
      cache.set(cacheKey, { reply: result.json.reply, expires: now() + cacheTtlMs, timer });
    }
    return result;
  };
  const handle = async (input: unknown): Promise<GuideResult> => {
    const request = parseChatRequest(input);
    if (!request) return fail(400, "bad-request");
    // Re-check ALL roles before cache access, trimming, reservation or transport.
    if (requestHasPrivateData(request)) return fail(400, "private");
    const cacheKey = chatRequestKey(request);
    const time = now();
    for (const [key, entry] of cache) if (entry.expires <= time) removeCached(key);
    const cached = cache.get(cacheKey);
    if (cached) return { status: 200, json: { ok: true, reply: cached.reply } };
    const joined = inFlight.get(cacheKey);
    if (joined) return joined;
    if (!validKey(deps.apiKey)) return fail(503, "not-configured");
    const body = buildProviderBody(buildGuideContext(request));
    if (!body) return fail(400, "bad-request");
    starts = starts.filter((t) => time - t < 60_000);
    if (running >= maxConcurrent || starts.length >= perMinute) return fail(429, "busy");
    starts.push(time);
    running += 1;
    const job = run(cacheKey, body, request.topicId, deps.apiKey);
    inFlight.set(cacheKey, job);
    try { return await job; }
    finally { inFlight.delete(cacheKey); running -= 1; }
  };
  // Nothing logs prompts, history, key, headers or raw provider errors.
  return { handle: (input) => handle(input).catch(() => fail(500, "unavailable")) };
}
