import {
  acceptChatReply,
  maxChatBodyBytes,
  parseChatRequest,
  requestHasPrivateData,
  type ChatReply,
  type ChatRequest,
} from "./chat";
import {
  BodyTooLargeError,
  isFallbackReason,
  isPlain,
  readCappedText,
  sameKeys,
  type FallbackReason,
} from "./liveGuide";

export type ChatOutcome =
  | { status: "ok"; reply: ChatReply }
  | { status: "fallback"; reason: FallbackReason }
  | { status: "aborted" };

export const chatEndpoint = "/api/guide";
export const maxChatResponseBytes = 8192;
export const validReviewCode = (code: string) => /^[A-Za-z0-9_-]{16,80}$/.test(code);

/** One explicit Send, with no retries or stored chat cache. */
export function createChatClient({
  fetchImpl = (input: RequestInfo | URL, init?: RequestInit) => fetch(input, init),
  // The Vercel handler allows up to 28s; leave a little network headroom.
  timeoutMs = 32_000,
}: {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
} = {}) {
  async function send(request: ChatRequest, signal: AbortSignal, reviewCode = ""): Promise<ChatOutcome> {
    if (signal.aborted) return { status: "aborted" };
    if (reviewCode && !validReviewCode(reviewCode)) return { status: "fallback", reason: "review-access" };
    const checked = parseChatRequest(request);
    if (!checked) return { status: "fallback", reason: "bad-request" };
    if (requestHasPrivateData(checked)) return { status: "fallback", reason: "private" };
    const body = JSON.stringify(checked);
    if (new TextEncoder().encode(body).byteLength > maxChatBodyBytes)
      return { status: "fallback", reason: "bad-request" };

    const controller = new AbortController();
    let timedOut = false;
    let interrupt!: (outcome: ChatOutcome) => void;
    const interrupted = new Promise<ChatOutcome>((resolve) => { interrupt = resolve; });
    const onAbort = () => {
      controller.abort();
      interrupt({ status: "aborted" });
    };
    signal.addEventListener("abort", onAbort, { once: true });
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
      interrupt({ status: "fallback", reason: "timeout" });
    }, timeoutMs);
    const stopped = (): ChatOutcome | undefined =>
      signal.aborted ? { status: "aborted" }
        : timedOut ? { status: "fallback", reason: "timeout" } : undefined;

    // The deadline includes reading the body, and still resolves if an injected
    // transport ignores AbortSignal. Late results have no cache or UI side effect.
    const work = (async (): Promise<ChatOutcome> => {
      try {
        const response = await fetchImpl(chatEndpoint, {
          method: "POST",
          headers: { "content-type": "application/json", ...(reviewCode ? { "x-discovery-demo-code": reviewCode } : {}) },
          body,
          signal: controller.signal,
          credentials: "omit",
          cache: "no-store",
        });
        const early = stopped();
        if (early) return early;
        const raw = await readCappedText(response, maxChatResponseBytes);
        const late = stopped();
        if (late) return late;
        let payload: unknown;
        try { payload = JSON.parse(raw); }
        catch { return { status: "fallback", reason: "unavailable" }; }
        if (!isPlain(payload)) return { status: "fallback", reason: "invalid" };
        if (response.ok && payload.ok === true && sameKeys(payload, ["ok", "reply"])) {
          const reply = acceptChatReply(payload.reply, checked.topicId);
          return reply ? { status: "ok", reply } : { status: "fallback", reason: "invalid" };
        }
        if (payload.ok === false && sameKeys(payload, ["ok", "reason"]) && isFallbackReason(payload.reason))
          return { status: "fallback", reason: payload.reason };
        return { status: "fallback", reason: "invalid" };
      } catch (error) {
        return stopped() ?? {
          status: "fallback",
          reason: error instanceof BodyTooLargeError ? "invalid" : "unavailable",
        };
      }
    })();
    try {
      const result = await Promise.race([work, interrupted]);
      return stopped() ?? result;
    } finally {
      clearTimeout(timer);
      signal.removeEventListener("abort", onAbort);
    }
  }
  return {
    send: (request: ChatRequest, signal: AbortSignal, reviewCode?: string): Promise<ChatOutcome> => send(request, signal, reviewCode).catch(() => (
      signal.aborted ? { status: "aborted" } : { status: "fallback", reason: "unavailable" }
    )),
  };
}

export const chatClient = createChatClient();
