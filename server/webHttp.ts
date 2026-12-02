/** SERVER ONLY. A Web Request adapter shared by Vercel and offline tests. */
import { createHash, timingSafeEqual } from "node:crypto";
import { maxChatBodyBytes, parseChatRequest } from "../src/guide/chat.ts";
import { BodyTooLargeError, type FallbackReason } from "../src/guide/liveGuide.ts";
import type { GuideService } from "./service.ts";

export const demoCodeHeader = "x-discovery-demo-code";
export const incomingBodyTimeoutMs = 10_000;

export type WebGuideDeps = {
  mode: string | undefined;
  demoCode: string | undefined;
  /** Lazy: an unauthorized request never initializes a provider or budget. */
  getService: () => GuideService;
  bodyTimeoutMs?: number;
};

class BodyReadTimeoutError extends Error {}

function json(status: number, body: object, extraHeaders?: HeadersInit): Response {
  const headers = new Headers(extraHeaders);
  headers.set("content-type", "application/json");
  headers.set("cache-control", "no-store");
  return new Response(JSON.stringify(body), { status, headers });
}

const fail = (status: number, reason: FallbackReason) =>
  json(status, { ok: false, reason });

/** Same-length hashes allow a constant-time comparison of access codes. */
function authorized(request: Request, expected: string): boolean {
  const supplied = request.headers.get(demoCodeHeader)?.trim();
  if (!supplied) return false;
  const actualHash = createHash("sha256").update(supplied).digest();
  const expectedHash = createHash("sha256").update(expected).digest();
  return timingSafeEqual(actualHash, expectedHash);
}

/** Count actual bytes before JSON parsing, even without Content-Length. */
async function readBody(request: Request, timeoutMs: number): Promise<string> {
  if (!request.body) throw new Error("Missing body");
  const reader = request.body.getReader();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let finished = false;
  const cancel = () => { void reader.cancel().catch(() => undefined); };
  let rejectInterrupted!: (error: Error) => void;
  const interrupted = new Promise<never>((_, reject) => { rejectInterrupted = reject; });
  const onAbort = () => {
    cancel();
    rejectInterrupted(new Error("Request stopped"));
  };
  request.signal.addEventListener("abort", onAbort, { once: true });
  if (request.signal.aborted) onAbort();
  timer = setTimeout(() => {
    cancel();
    rejectInterrupted(new BodyReadTimeoutError());
  }, timeoutMs);

  const work = (async () => {
    const chunks: Uint8Array[] = [];
    let total = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxChatBodyBytes) throw new BodyTooLargeError();
      chunks.push(value);
    }
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  })();
  // A stream that finishes after the deadline cannot cause an unhandled error.
  work.catch(() => undefined);
  try {
    const text = await Promise.race([work, interrupted]);
    finished = true;
    return text;
  } finally {
    clearTimeout(timer);
    request.signal.removeEventListener("abort", onAbort);
    if (!finished) cancel();
    try { reader.releaseLock(); } catch { /* A pending read is being canceled. */ }
  }
}

/** Never returns a raw exception or reads runtime secrets itself. */
export async function handleGuideWebHttp(request: Request, deps: WebGuideDeps): Promise<Response> {
  try {
    if (request.method !== "POST")
      return json(405, { ok: false, reason: "bad-request" }, { allow: "POST" });

    const code = deps.demoCode?.trim();
    if (deps.mode !== "adult-demo" || !code || !/^[A-Za-z0-9_-]{16,80}$/.test(code))
      return fail(503, "not-configured");
    if (!authorized(request, code)) return fail(403, "review-access");

    const mediaType = (request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
    if (mediaType !== "application/json") return fail(415, "bad-request");
    const declared = Number(request.headers.get("content-length"));
    if (Number.isFinite(declared) && declared > maxChatBodyBytes)
      return fail(413, "bad-request");

    let text: string;
    try { text = await readBody(request, deps.bodyTimeoutMs ?? incomingBodyTimeoutMs); }
    catch (error) {
      if (error instanceof BodyTooLargeError) return fail(413, "bad-request");
      if (error instanceof BodyReadTimeoutError) return fail(408, "timeout");
      return fail(400, "bad-request");
    }
    let body: unknown;
    try { body = JSON.parse(text); } catch { return fail(400, "bad-request"); }
    const checked = parseChatRequest(body);
    if (!checked) return fail(400, "bad-request");
    if (request.signal.aborted) return fail(400, "bad-request");
    const result = await deps.getService().handle(checked);
    return json(result.status, result.json);
  } catch {
    return fail(500, "unavailable");
  }
}
