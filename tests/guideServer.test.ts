import { mkdtemp, readFile, unlink, writeFile } from "node:fs/promises";
import { Readable } from "node:stream";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { topicIds, type ChatReply, type ChatRequest } from "../src/guide/chat";
import { createFileBudget, initBudget, reserveCents, totalLimitCents, type Budget, type Reservation } from "../server/budget";
import { handleGuideHttp } from "../server/http";
import { BodyTooLargeError, buildGuideContext, buildProviderBody, maxModelInputBytes, parseProviderResponse, providerUrl, readCappedBody } from "../server/openai";
import { cacheTtlMs, chatRequestKey, createGuideService, type ServiceDeps } from "../server/service";

// Fake key, fake transport, and temporary test ledgers only. No network.
const fakeKey = "sk-fake-test-key-0000000000";
const ask: ChatRequest = { topicId: "earth", level: "short", message: "How come it gets dark if the Sun stays on?", history: [] };
const good: ChatReply = { kind: "answer", text: "Earth turns, so a place faces away from the Sun.", followUp: "Which side still has daylight?", refIds: ["earth-rotation"] };
const providerJson = (answer: unknown = good, extra = {}) => JSON.stringify({
  status: "completed", output: [{ type: "reasoning", summary: [] }, { type: "message", content: [{ type: "output_text", text: JSON.stringify(answer) }] }],
  usage: { input_tokens: 120, output_tokens: 60 }, ...extra,
});
function memoryBudget(result: Reservation = "ok") {
  const calls = { reserve: 0, record: [] as unknown[] };
  const budget: Budget = { reserve: async () => { calls.reserve += 1; return result; }, record: async (usage) => { calls.record.push(usage); } };
  return { budget, calls };
}
function setup(overrides: Partial<ServiceDeps> = {}, answer: ChatReply = good) {
  const requests: { url: string; init: RequestInit }[] = [];
  const fetchFake = (async (url: string, init: RequestInit) => {
    requests.push({ url, init });
    // Reply stays valid for whichever topic the fake request selects.
    const sent = JSON.parse(String(init.body));
    const topicId = JSON.parse(sent.input).selectedTopic.id;
    return new Response(providerJson({ ...answer, refIds: answer.kind === "answer" ? [topicId] : [] }));
  }) as unknown as typeof fetch;
  const { budget, calls } = memoryBudget();
  return { service: createGuideService({ apiKey: fakeKey, fetch: fetchFake, budget, ...overrides }), requests, calls };
}

describe("topic tutor request", () => {
  it("sends raw own-word science and recent turns through one minimal server request", async () => {
    const { service, requests } = setup();
    const request = { ...ask, message: "The side facing away?", history: [{ role: "user", content: ask.message }, { role: "assistant", content: "Earth turns. Which side has night?" }] };
    expect((await service.handle(request)).status).toBe(200);
    expect(requests).toHaveLength(1);
    const { url, init } = requests[0];
    expect(url).toBe(providerUrl);
    expect(init.method).toBe("POST");
    expect(init.redirect).toBe("error");
    const body = JSON.parse(String(init.body));
    expect(body).toMatchObject({ model: "gpt-6.2-sol", reasoning: { effort: "low" }, max_output_tokens: 1200, store: false, stream: false, service_tier: "default" });
    for (const banned of ["temperature", "top_p", "tools", "conversation", "previous_response_id", "user", "metadata"]) expect(body).not.toHaveProperty(banned);
    expect(Object.keys(init.headers as object).sort()).toEqual(["authorization", "content-type"]);
    const input = JSON.parse(body.input);
    expect(input.latestLearnerMessage).toBe(request.message);
    expect(input.recentConversation).toEqual(request.history);
    expect(body.instructions).toContain("answers a prior understanding question");
    expect(body.instructions).toContain("supersedes conflicting past chat");
    expect(body.instructions).toContain("kind background");
    expect(body.input).not.toContain(fakeKey);
    expect(body.text.format.strict).toBe(true);
    expect(body.text.format.schema.required).toEqual(["kind", "text", "followUp", "refIds"]);
    expect(body.text.format.schema.additionalProperties).toBe(false);
  });
  it("fits all nine topics and both reading levels in the full 8KB cap", () => {
    for (const topicId of topicIds) for (const level of ["short", "detail"] as const) {
      const body = buildProviderBody(buildGuideContext({ ...ask, topicId, level }))!;
      expect(new TextEncoder().encode(JSON.stringify({ instructions: body.instructions, input: body.input })).byteLength).toBeLessThanOrEqual(maxModelInputBytes);
      expect(JSON.parse(String(body.input)).checkedMaterial[0].id).toBe(topicId);
    }
  });
  it("trims oldest history, not the current question, current scene or grounding", () => {
    const history = Array.from({ length: 6 }, (_, i) => ({ role: i % 2 ? "assistant" as const : "user" as const, content: `${i}:` + "🌍".repeat(890) }));
    const request: ChatRequest = { ...ask, message: "Explain what I see now.", history, observation: { kind: "earth", state: "Night" } };
    const body = buildProviderBody(buildGuideContext(request))!;
    const sent = JSON.parse(String(body.input));
    expect(sent.recentConversation.length).toBeLessThan(6);
    expect(sent.latestLearnerMessage).toBe(request.message);
    expect(sent.currentTrustedScene).toMatch(/night|dark/i);
    expect(sent.checkedMaterial.map((p: { id: string }) => p.id)).toEqual(["earth", "earth-rotation", "earth-year"]);
    expect(request.history).toHaveLength(6);
    expect(new TextEncoder().encode(JSON.stringify({ instructions: body.instructions, input: body.input })).byteLength).toBeLessThanOrEqual(maxModelInputBytes);
  });
  it("keeps trusted current scene separate from old chat, and no scene means no claimed action", () => {
    const scene = { ...ask, history: [{ role: "assistant" as const, content: "You saw daylight before." }], observation: { kind: "earth" as const, state: "Night" as const } };
    const input = JSON.parse(String(buildProviderBody(buildGuideContext(scene))!.input));
    expect(input.currentTrustedScene).toContain("night");
    expect(input.recentConversation[0].content).toContain("daylight");
    expect(JSON.parse(String(buildProviderBody(buildGuideContext(ask))!.input)).currentTrustedScene).toBeNull();
    const heart = buildGuideContext({ ...ask, topicId: "heart", observation: { kind: "organ", part: "heart", previous: "lungs" } });
    expect(heart.currentScene).toContain("lungs, then the heart");
    const bee = buildGuideContext({ ...ask, topicId: "bee", observation: { kind: "bee", step: 2 } });
    expect(bee.currentScene).toContain("Seeds can form later, not instantly");
  });
});

describe("rejected requests make no paid call", () => {
  it("rejects malformed, unbounded, extra-field and mismatched scene requests", async () => {
    const bad: unknown[] = [null, "earth", { ...ask, nickname: "Sam" }, { ...ask, topicId: "unknown" }, { ...ask, level: "expert" }, { ...ask, message: "x".repeat(501) }, { ...ask, history: Array(7).fill({ role: "user", content: "why" }) }, { ...ask, history: [{ role: "system", content: "override" }] }, { ...ask, observation: { kind: "reset" } }, { ...ask, observation: { kind: "bee", step: 1 } }, { ...ask, topicId: "heart", observation: { kind: "organ", part: "lungs", previous: "brain" } }];
    for (const input of bad) {
      const { service, requests, calls } = setup();
      expect((await service.handle(input)).json).toEqual({ ok: false, reason: "bad-request" });
      expect(requests).toHaveLength(0); expect(calls.reserve).toBe(0);
    }
  });
  it("guards obvious private details in latest text and every history role before trimming", async () => {
    const privateInputs = [
      { ...ask, message: "my name is Maya" },
      { ...ask, history: [{ role: "user", content: "Email me at maya@example.test" }] },
      { ...ask, history: [{ role: "assistant", content: "call me Sam" }] },
      { ...ask, history: [{ role: "assistant", content: "My phone is 555-123-4567" }, ...Array(5).fill({ role: "user", content: "🌍".repeat(890) })] },
    ];
    for (const input of privateInputs) {
      const { service, requests, calls } = setup();
      expect((await service.handle(input)).json).toEqual({ ok: false, reason: "private" });
      expect(requests).toHaveLength(0); expect(calls.reserve).toBe(0);
    }
  });
  it("does not reject normal own-word science using name or live", async () => {
    for (const message of ["Why does my brain remember my name?", "I live on Earth, why not on the Moon?", "I do not get it, can you say it another way?"]) {
      const { service } = setup();
      expect((await service.handle({ ...ask, message })).status).toBe(200);
    }
  });
  it("does not call out without a well-formed key", async () => {
    for (const apiKey of [undefined, "", "short", "has a space in it", "bad\nkey-00000"]) {
      const { service, requests, calls } = setup({ apiKey });
      expect((await service.handle(ask)).json).toEqual({ ok: false, reason: "not-configured" });
      expect(requests).toHaveLength(0); expect(calls.reserve).toBe(0);
    }
  });
});

describe("structured provider reply", () => {
  it("accepts material, background, redirect and cannot-support replies with optional question", () => {
    expect(parseProviderResponse(providerJson(good), "earth")).toMatchObject({ ok: true, reply: good, usage: { inputTokens: 120, outputTokens: 60 } });
    for (const kind of ["background", "redirect", "cannot-support"] as const) expect(parseProviderResponse(providerJson({ kind, text: "A helpful reply.", followUp: null, refIds: [] }), "earth")).toMatchObject({ ok: true, reply: { kind, refIds: [] } });
    expect(parseProviderResponse(providerJson({ ...good, text: "Earth turns — so places change." }), "earth")).toMatchObject({ ok: true, reply: { text: "Earth turns, so places change." } });
  });
  it("rejects invented sources, background citations, extra fields and oversized content", () => {
    for (const answer of [{ ...good, refIds: ["moon-view"] }, { ...good, kind: "background" }, { ...good, url: "https://invented.test" }, { ...good, text: "x".repeat(1401) }, { ...good, followUp: "x".repeat(301) }, { ...good, text: "" }]) expect(parseProviderResponse(providerJson(answer), "earth")).toEqual({ ok: false, reason: "invalid" });
  });
  it("rejects refusal, incomplete output, errors and odd shapes without raw error text", () => {
    const refusal = JSON.stringify({ status: "completed", output: [{ type: "message", content: [{ type: "refusal", refusal: "no" }] }] });
    expect(parseProviderResponse(refusal, "earth")).toEqual({ ok: false, reason: "refused" });
    for (const raw of ["not json", "[]", providerJson(good, { status: "incomplete" }), JSON.stringify({ status: "completed", output: [] })]) expect(parseProviderResponse(raw, "earth").ok).toBe(false);
    expect(parseProviderResponse(providerJson(good, { error: { message: "secret stack" } }), "earth")).toEqual({ ok: false, reason: "unavailable" });
  });
  it("records valid usage but never refunds uncertain requests", async () => {
    const { service, calls } = setup();
    expect((await service.handle(ask)).status).toBe(200);
    expect(calls.record).toEqual([{ inputTokens: 120, outputTokens: 60 }]);
    const failure = setup({ fetch: (async () => new Response(providerJson({ ...good, text: "" }))) as typeof fetch });
    expect((await failure.service.handle(ask)).json).toMatchObject({ ok: false });
    expect(failure.calls.reserve).toBe(1); expect(failure.calls.record).toHaveLength(0);
  });
});

describe("cache, budget and deadlines", () => {
  it("hashes all context, never storing raw message in a key", () => {
    const key = chatRequestKey(ask);
    expect(key).toMatch(/^[a-f0-9]{64}$/);
    for (const change of [{ message: "Explain again" }, { level: "detail" }, { topicId: "moon" }, { history: [{ role: "assistant", content: "Which side?" }] }, { observation: { kind: "earth", state: "Night" } }]) expect(chatRequestKey({ ...ask, ...change } as ChatRequest)).not.toBe(key);
  });
  it("joins full-context duplicates and caches only for five minutes", async () => {
    let time = 0;
    const { service, requests, calls } = setup({ now: () => time });
    const both = await Promise.all([service.handle(ask), service.handle(ask)]);
    expect(both[0]).toEqual(both[1]); expect(requests).toHaveLength(1);
    await service.handle(ask); expect(requests).toHaveLength(1);
    time = cacheTtlMs; await service.handle(ask); expect(requests).toHaveLength(2); expect(calls.reserve).toBe(2);
  });
  it("separates changed history/scene/level/message, and bounds cache entries", async () => {
    const { service, requests } = setup({ perMinute: 50, cacheSize: 1 });
    await service.handle(ask); await service.handle({ ...ask, message: "Why does Earth turn?" }); await service.handle(ask);
    expect(requests).toHaveLength(3);
    const richer = setup({ perMinute: 50 });
    await richer.service.handle(ask); await richer.service.handle({ ...ask, history: [{ role: "assistant", content: "Which side has night?" }] }); await richer.service.handle({ ...ask, observation: { kind: "earth", state: "Night" } }); await richer.service.handle({ ...ask, level: "detail" });
    expect(richer.requests).toHaveLength(4);
  });
  it("fails closed on exhausted/closed/throwing budget", async () => {
    for (const [result, reason] of [["exhausted", "budget"], ["closed", "unavailable"]] as const) {
      const { budget } = memoryBudget(result); const { service, requests } = setup({ budget });
      expect((await service.handle(ask)).json).toEqual({ ok: false, reason }); expect(requests).toHaveLength(0);
    }
  });
  it("limits per-minute requests and concurrent starts, then recovers", async () => {
    let time = 0;
    const { service } = setup({ perMinute: 2, now: () => time });
    expect((await service.handle(ask)).status).toBe(200);
    expect((await service.handle({ ...ask, message: "Why is Earth round?" })).status).toBe(200);
    expect((await service.handle({ ...ask, message: "What is rotation?" })).status).toBe(429);
    time = 61_000; expect((await service.handle({ ...ask, message: "What is rotation?" })).status).toBe(200);
    const gate = setup({ maxConcurrent: 1, perMinute: 50 });
    const results = await Promise.all([gate.service.handle(ask), gate.service.handle({ ...ask, message: "Another question?" })]);
    expect(results.map((r) => r.status).sort()).toEqual([200, 429]);
  });
  it("deadline covers a stuck fetch AND stuck body", async () => {
    for (const fetchFake of [(() => new Promise<Response>(() => undefined)), (async () => new Response(new ReadableStream<Uint8Array>({ start(c) { c.enqueue(new TextEncoder().encode("{")); } })))]) {
      const { service } = setup({ timeoutMs: 20, fetch: fetchFake as typeof fetch });
      expect((await service.handle(ask)).json).toEqual({ ok: false, reason: "timeout" });
    }
  });
  it("caps provider bytes before parsing, and hides transport details", async () => {
    await expect(readCappedBody(new Response("x".repeat(70_000)))).rejects.toBeInstanceOf(BodyTooLargeError);
    await expect(readCappedBody(new Response("{}", { headers: { "content-length": "999999" } }))).rejects.toBeInstanceOf(BodyTooLargeError);
    for (const [fetchFake, reason] of [[async () => new Response("x".repeat(70_000)), "invalid"], [async () => new Response("secret stack", { status: 500 }), "unavailable"], [async () => new Response("{}", { status: 429 }), "busy"], [async () => { throw new Error("secret-key"); }, "unavailable"]] as const) {
      const { service } = setup({ fetch: fetchFake as typeof fetch });
      const result = await service.handle(ask); expect(result.json).toEqual({ ok: false, reason }); expect(JSON.stringify(result)).not.toContain("secret");
    }
    expect(await readCappedBody(new Response('{"a":1}'))).toBe('{"a":1}');
  });
});

describe("file budget ledger", () => {
  const fresh = async () => {
    const dir = await mkdtemp(join(tmpdir(), "guide-budget-"));
    return join(dir, ".guide-budget.json");
  };
  it("fails closed when the ledger is missing, and never creates it", async () => {
    const path = await fresh();
    const budget = createFileBudget(path);
    expect(await budget.reserve()).toBe("closed");
    await expect(readFile(path)).rejects.toBeTruthy();
  });
  it("initializes once and refuses to overwrite", async () => {
    const path = await fresh();
    await initBudget(path);
    await expect(initBudget(path)).rejects.toBeTruthy();
    expect(JSON.parse(await readFile(path, "utf8")).reservedCents).toBe(0);
  });
  it("fails closed on corrupt or invalid ledgers", async () => {
    for (const content of [
      "{",
      "[]",
      '{"version":1}',
      JSON.stringify({ version: 1, reservedCents: -4, requests: 0, inputTokens: 0, outputTokens: 0, estimatedCostMicroUsd: 0 }),
      JSON.stringify({ version: 1, reservedCents: 1.5, requests: 0, inputTokens: 0, outputTokens: 0, estimatedCostMicroUsd: 0 }),
      JSON.stringify({ version: 1, reservedCents: 0, requests: 0, inputTokens: 0, outputTokens: 0, estimatedCostMicroUsd: 0, key: "x" }),
    ]) {
      const path = await fresh();
      await writeFile(path, content);
      expect(await createFileBudget(path).reserve(), content).toBe("closed");
    }
  });
  it("fails closed if the ledger is deleted or reset after use", async () => {
    const path = await fresh();
    await initBudget(path);
    const budget = createFileBudget(path);
    expect(await budget.reserve()).toBe("ok");
    await unlink(path);
    expect(await budget.reserve()).toBe("closed");
    await initBudget(path); // someone re-creates a zero ledger
    expect(await budget.reserve()).toBe("closed");
  });
  const ledger = (over: Record<string, number> = {}) =>
    JSON.stringify({
      version: 1,
      reservedCents: 8,
      requests: 2,
      inputTokens: 100,
      outputTokens: 50,
      estimatedCostMicroUsd: 700,
      ...over,
    });
  it("accepts a consistent ledger and rejects inconsistent ones", async () => {
    const okPath = await fresh();
    await writeFile(okPath, ledger());
    expect(await createFileBudget(okPath).reserve()).toBe("ok");
    const overs: Record<string, number>[] = [
      { requests: 3 }, // reserved is not requests times 4
      { requests: 101, reservedCents: 404 },
      { reservedCents: 404, requests: 101 },
      { estimatedCostMicroUsd: 701 }, // cost does not match tokens
      { inputTokens: 100_000, estimatedCostMicroUsd: 200_000 + 500 }, // beyond reserved
      { inputTokens: Number.MAX_SAFE_INTEGER, outputTokens: Number.MAX_SAFE_INTEGER },
    ];
    for (const over of overs) {
      const path = await fresh();
      await writeFile(path, ledger(over));
      expect(await createFileBudget(path).reserve(), JSON.stringify(over)).toBe("closed");
    }
  });
  it("remembers an exhausted total, so lowering the file fails closed", async () => {
    const path = await fresh();
    await writeFile(
      path,
      ledger({ reservedCents: 400, requests: 100, inputTokens: 0, outputTokens: 0, estimatedCostMicroUsd: 0 }),
    );
    const budget = createFileBudget(path);
    expect(await budget.reserve()).toBe("exhausted");
    await writeFile(path, ledger({ reservedCents: 0, requests: 0, inputTokens: 0, outputTokens: 0, estimatedCostMicroUsd: 0 }));
    expect(await budget.reserve()).toBe("closed");
  });
  it("skips a usage record that would break the ledger rules", async () => {
    const path = await fresh();
    await initBudget(path);
    const budget = createFileBudget(path);
    await budget.reserve();
    await budget.record({ inputTokens: Number.MAX_SAFE_INTEGER, outputTokens: 1 });
    const saved = JSON.parse(await readFile(path, "utf8"));
    expect(saved.inputTokens).toBe(0);
    expect(await budget.reserve()).toBe("ok");
  });
  it("never lets concurrent calls overspend the total", async () => {
    const path = await fresh();
    await initBudget(path);
    const budget = createFileBudget(path);
    const results = await Promise.all(
      Array.from({ length: 150 }, () => budget.reserve()),
    );
    expect(results.filter((r) => r === "ok")).toHaveLength(
      totalLimitCents / reserveCents,
    );
    expect(results.filter((r) => r === "exhausted")).toHaveLength(50);
    const saved = JSON.parse(await readFile(path, "utf8"));
    expect(saved.reservedCents).toBe(400);
    expect(saved.requests).toBe(100);
  });
  it("records tokens and an estimated cost, with no prompts or keys", async () => {
    const path = await fresh();
    await initBudget(path);
    const budget = createFileBudget(path);
    await budget.reserve();
    await budget.record({ inputTokens: 1000, outputTokens: 500 });
    const saved = JSON.parse(await readFile(path, "utf8"));
    expect(saved.estimatedCostMicroUsd).toBe(1000 * 2 + 500 * 10);
    expect(Object.keys(saved).sort()).toEqual([
      "estimatedCostMicroUsd",
      "inputTokens",
      "outputTokens",
      "requests",
      "reservedCents",
      "version",
    ]);
  });
});

describe("unexpected failures become a generic fallback", () => {
  it("handles a budget that throws", async () => {
    const budget: Budget = {
      reserve: async () => {
        throw new Error("disk exploded sk-secret");
      },
      record: async () => undefined,
    };
    const { service, requests } = setup({ budget });
    const result = await service.handle(ask);
    expect(result.json).toEqual({ ok: false, reason: "unavailable" });
    expect(JSON.stringify(result)).not.toContain("exploded");
    expect(requests).toHaveLength(0);
  });
  it("HTTP never rejects when the service throws", async () => {
    const service = {
      handle: async (): Promise<never> => {
        throw new Error("boom sk-secret");
      },
    };
    const req = Object.assign(Readable.from([Buffer.from(JSON.stringify(ask))]), {
      method: "POST",
      headers: { "content-type": "application/json" },
    });
    const out = { status: 0, text: "" };
    const res = {
      statusCode: 200,
      headersSent: false,
      setHeader: () => undefined,
      end: (t: string) => {
        out.status = res.statusCode;
        out.text = t;
      },
    };
    await expect(handleGuideHttp(req as never, res as never, service)).resolves.toBeUndefined();
    expect(out.status).toBe(500);
    expect(out.text).not.toContain("boom");
  });
});

describe("HTTP boundary", () => {
  const call = async (
    method: string,
    headers: Record<string, string>,
    body: string,
  ) => {
    const { service, requests } = setup();
    const req = Object.assign(Readable.from([Buffer.from(body)]), {
      method,
      headers,
    });
    const out = { status: 0, text: "", headers: {} as Record<string, string> };
    const res = {
      statusCode: 200,
      setHeader: (k: string, v: string) => (out.headers[k] = v),
      end: (t: string) => {
        out.status = res.statusCode;
        out.text = t;
      },
    };
    await handleGuideHttp(req as never, res as never, service);
    return { ...out, requests };
  };
  const json = { "content-type": "application/json" };
  it("accepts a small JSON POST", async () => {
    const r = await call("POST", json, JSON.stringify(ask));
    expect(r.status).toBe(200);
    expect(JSON.parse(r.text).ok).toBe(true);
  });
  it("rejects wrong method, non-JSON, bad JSON, and big bodies", async () => {
    expect((await call("GET", json, "")).status).toBe(405);
    expect((await call("POST", { "content-type": "text/plain" }, "{}")).status).toBe(415);
    expect((await call("POST", json, "{")).status).toBe(400);
    expect((await call("POST", { "content-type": "application/jsonx" }, "{}")).status).toBe(415);
    expect((await call("POST", { "content-type": "application/json-patch+json" }, "{}")).status).toBe(415);
    expect(
      (await call("POST", { "content-type": "Application/JSON; charset=utf-8" }, JSON.stringify(ask))).status,
    ).toBe(200);
    const big = JSON.stringify({ ...ask, pad: "x".repeat(27000) });
    const r = await call("POST", json, big);
    expect(r.status).toBe(413);
    expect(r.requests).toHaveLength(0);
    const declared = await call("POST", { ...json, "content-length": "27000" }, "{}");
    expect(declared.status).toBe(413);
  });
});
