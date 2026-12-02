import { afterEach, describe, expect, it, vi } from "vitest";
import { maxChatBodyBytes, type ChatRequest } from "../src/guide/chat";
import type { GuideResult, GuideService } from "../server/service";
import { demoCodeHeader, handleGuideWebHttp, type WebGuideDeps } from "../server/webHttp";

const endpoint = "https://discovery.test/api/guide";
const code = "test-only-demo-code";
const question: ChatRequest = { topicId: "earth", level: "short", message: "Why does Earth have night?", history: [] };
const success: GuideResult = {
  status: 200,
  json: { ok: true, reply: { kind: "answer", text: "Earth turns away from the Sun.", followUp: null, refIds: ["earth-rotation"] } },
};

function setup(overrides: Partial<WebGuideDeps> = {}) {
  const handle = vi.fn<GuideService["handle"]>().mockResolvedValue(success);
  const getService = vi.fn(() => ({ handle }));
  const deps: WebGuideDeps = { mode: "adult-demo", demoCode: code, getService, ...overrides };
  return { deps, handle, getService };
}

function request(body: string | null = JSON.stringify(question), headers: HeadersInit = {}): Request {
  return new Request(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json", [demoCodeHeader]: code, ...headers },
    ...(body === null ? {} : { body }),
  });
}

function streamedRequest(stream: ReadableStream<Uint8Array>, headers: HeadersInit = {}, signal?: AbortSignal): Request {
  return new Request(endpoint, {
    method: "POST", body: stream, duplex: "half",
    headers: { "content-type": "application/json", [demoCodeHeader]: code, ...headers },
    signal,
  } as RequestInit & { duplex: "half" });
}

afterEach(() => vi.useRealTimers());

describe("adult review access before service initialization", () => {
  it("only allows POST, even when live mode is off", async () => {
    const { deps, getService } = setup({ mode: undefined });
    for (const method of ["GET", "OPTIONS", "PUT", "DELETE"]) {
      const res = await handleGuideWebHttp(new Request(endpoint, { method }), deps);
      expect(res.status).toBe(405);
      expect(res.headers.get("allow")).toBe("POST");
      expect(await res.json()).toEqual({ ok: false, reason: "bad-request" });
    }
    expect(getService).not.toHaveBeenCalled();
  });

  it("is disabled unless adult-demo and a nonblank code are configured", async () => {
    for (const overrides of [{ mode: undefined }, { mode: "prepared" }, { mode: "public" }, { demoCode: undefined }, { demoCode: "   " }, { demoCode: "short" }, { demoCode: "x".repeat(81) }, { demoCode: "invalid-code-with-punctuation!" }]) {
      const { deps, getService } = setup(overrides);
      const input = request();
      const res = await handleGuideWebHttp(input, deps);
      expect(res.status).toBe(503);
      expect(await res.json()).toEqual({ ok: false, reason: "not-configured" });
      expect(input.bodyUsed).toBe(false);
      expect(getService).not.toHaveBeenCalled();
    }
  });

  it("rejects missing, empty, wrong, and differently cased codes without reading the body", async () => {
    const { deps, getService, handle } = setup();
    for (const supplied of [undefined, "", "wrong-code", "a", code.toUpperCase()]) {
      const input = request();
      if (supplied === undefined) input.headers.delete(demoCodeHeader);
      else input.headers.set(demoCodeHeader, supplied);
      const res = await handleGuideWebHttp(input, deps);
      expect(res.status).toBe(403);
      expect(await res.json()).toEqual({ ok: false, reason: "review-access" });
      expect(input.bodyUsed).toBe(false);
    }
    expect(getService).not.toHaveBeenCalled();
    expect(handle).not.toHaveBeenCalled();
  });

  it("calls the service only with validated chat fields, never the access header", async () => {
    const { deps, getService, handle } = setup({ demoCode: `  ${code}  ` });
    const res = await handleGuideWebHttp(request(JSON.stringify({ ...question, message: "  Why night?  " })), deps);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(success.json);
    expect(res.headers.get("content-type")).toBe("application/json");
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(getService).toHaveBeenCalledTimes(1);
    expect(handle).toHaveBeenCalledWith({ ...question, message: "Why night?" });
    expect(JSON.stringify(handle.mock.calls)).not.toContain(code);
  });
});

describe("bounded JSON request body", () => {
  it("accepts JSON media type parameters but rejects similar and other media types", async () => {
    const { deps, getService } = setup();
    const accepted = await handleGuideWebHttp(request(undefined, { "content-type": "Application/JSON; charset=utf-8" }), deps);
    expect(accepted.status).toBe(200);
    getService.mockClear();
    for (const mediaType of ["", "text/plain", "application/json-patch+json", "application/jsonx"]) {
      const input = request(undefined, { "content-type": mediaType });
      const res = await handleGuideWebHttp(input, deps);
      expect(res.status).toBe(415);
      expect(input.bodyUsed).toBe(false);
    }
    expect(getService).not.toHaveBeenCalled();
  });

  it("rejects oversized declared lengths before consuming the body", async () => {
    const { deps, getService } = setup();
    const input = request(undefined, { "content-length": String(maxChatBodyBytes + 1) });
    const res = await handleGuideWebHttp(input, deps);
    expect(res.status).toBe(413);
    expect(await res.json()).toEqual({ ok: false, reason: "bad-request" });
    expect(input.bodyUsed).toBe(false);
    expect(getService).not.toHaveBeenCalled();
  });

  it("enforces actual byte size without trusting a smaller or missing length", async () => {
    const lengths: HeadersInit[] = [{}, { "content-length": "1" }];
    for (const headers of lengths) {
      const { deps, getService } = setup();
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(new Uint8Array(maxChatBodyBytes));
          controller.enqueue(new Uint8Array(1));
          controller.close();
        },
      });
      const res = await handleGuideWebHttp(streamedRequest(stream, headers), deps);
      expect(res.status).toBe(413);
      expect(getService).not.toHaveBeenCalled();
    }
  });

  it("counts multibyte UTF-8 bytes and accepts an exactly bounded valid body", async () => {
    const { deps, getService } = setup();
    const tooLarge = await handleGuideWebHttp(request("🌍".repeat(Math.floor(maxChatBodyBytes / 4) + 1)), deps);
    expect(tooLarge.status).toBe(413);
    expect(getService).not.toHaveBeenCalled();
    const body = JSON.stringify(question);
    const exact = " ".repeat(maxChatBodyBytes - new TextEncoder().encode(body).length) + body;
    const res = await handleGuideWebHttp(request(exact), deps);
    expect(res.status).toBe(200);
    expect(getService).toHaveBeenCalledTimes(1);
  });

  it("rejects absent, malformed, invalid-shaped, and invalid UTF-8 bodies", async () => {
    const { deps, getService } = setup();
    for (const body of [null, "", "{bad-json", "null", JSON.stringify({ ...question, profile: "nickname" })]) {
      const res = await handleGuideWebHttp(request(body), deps);
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ ok: false, reason: "bad-request" });
    }
    const invalidUtf8 = new ReadableStream<Uint8Array>({ start(c) { c.enqueue(new Uint8Array([0xff])); c.close(); } });
    expect((await handleGuideWebHttp(streamedRequest(invalidUtf8), deps)).status).toBe(400);
    expect(getService).not.toHaveBeenCalled();
  });

  it("puts a deadline on a stalled read, including cancellation that never settles", async () => {
    vi.useFakeTimers();
    const cancel = vi.fn(() => new Promise<void>(() => undefined));
    const stream = new ReadableStream<Uint8Array>({ pull: () => new Promise<void>(() => undefined), cancel });
    const { deps, getService } = setup({ bodyTimeoutMs: 10 });
    const pending = handleGuideWebHttp(streamedRequest(stream), deps);
    await vi.advanceTimersByTimeAsync(10);
    const res = await pending;
    expect(res.status).toBe(408);
    expect(await res.json()).toEqual({ ok: false, reason: "timeout" });
    expect(cancel).toHaveBeenCalled();
    expect(getService).not.toHaveBeenCalled();
  });

  it("does not start the service when the client aborts its body read", async () => {
    const controller = new AbortController();
    const stream = new ReadableStream<Uint8Array>({ pull: () => new Promise<void>(() => undefined) });
    const { deps, getService } = setup();
    const pending = handleGuideWebHttp(streamedRequest(stream, {}, controller.signal), deps);
    controller.abort();
    const res = await pending;
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, reason: "bad-request" });
    expect(getService).not.toHaveBeenCalled();
  });
});

describe("generic error responses", () => {
  it("does not echo stream errors", async () => {
    const { deps, getService } = setup();
    const stream = new ReadableStream<Uint8Array>({ start(c) { c.error(new Error("test-only-private-value")); } });
    const res = await handleGuideWebHttp(streamedRequest(stream), deps);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, reason: "bad-request" });
    expect(getService).not.toHaveBeenCalled();
  });

  it("sanitizes service and initialization exceptions", async () => {
    const { deps, handle } = setup();
    handle.mockRejectedValue(new Error("test-only-provider-private-value"));
    const serviceError = await handleGuideWebHttp(request(), deps);
    expect(serviceError.status).toBe(500);
    expect(await serviceError.json()).toEqual({ ok: false, reason: "unavailable" });
    const initializationError = await handleGuideWebHttp(request(), { ...deps, getService: () => { throw new Error("test-only-config-private-value"); } });
    expect(initializationError.status).toBe(500);
    expect(await initializationError.json()).toEqual({ ok: false, reason: "unavailable" });
  });
});
