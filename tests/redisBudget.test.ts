import { spawn, spawnSync, execFile, type ChildProcess } from "node:child_process";
import { mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createFileBudget, initBudget, parseLedger, type Ledger, type Usage } from "../server/budget";
import { createRedisBudget, maxRedisResponseBytes, recordRedisLua, redisBudgetKey, reserveRedisLua, validateRedisRestUrl } from "../server/redisBudget";

// No real credentials, private ledgers or network calls. REST is always injected.
const url = "https://fake-budget.upstash.io";
const token = "fake-redis-test-token-00000";
const empty: Ledger = { version: 1, requests: 0, reservedCents: 0, inputTokens: 0, outputTokens: 0, estimatedCostMicroUsd: 0 };
const fakeResponse = (result: unknown = "ok") => new Response(JSON.stringify({ result }));
function setup(fetchImpl: typeof fetch = (async () => fakeResponse()) as typeof fetch, timeoutMs?: number) {
  const calls: { url: unknown; init?: RequestInit }[] = [];
  const budget = createRedisBudget({ url, token, timeoutMs, fetch: (async (target, init) => {
    calls.push({ url: target, init });
    return fetchImpl(target, init);
  }) as typeof fetch });
  return { budget, calls };
}

afterEach(() => vi.useRealTimers());

describe("local budget migration marker", () => {
  it("refuses a new local budget after migration even when its old path is missing", async () => {
    const directory = await mkdtemp(join(tmpdir(), "discovery-budget-marker-"));
    const path = join(directory, "budget.json");
    const migrated = { ...empty, requests: 9, reservedCents: 36 };
    try {
      await writeFile(`${path}.migrated`, JSON.stringify(migrated));
      await expect(initBudget(path)).rejects.toThrow("migrated");
      await expect(readFile(path)).rejects.toMatchObject({ code: "ENOENT" });
      expect(JSON.parse(await readFile(`${path}.migrated`, "utf8"))).toEqual(migrated);
      expect(await createFileBudget(path).reserve()).toBe("closed");
    } finally { await rm(directory, { recursive: true, force: true }); }
  });

  it("keeps ordinary first initialization and exclusive overwrite refusal", async () => {
    const directory = await mkdtemp(join(tmpdir(), "discovery-budget-first-"));
    const path = join(directory, "budget.json");
    try {
      await initBudget(path);
      expect(parseLedger(await readFile(path, "utf8"))).toEqual(empty);
      await expect(initBudget(path)).rejects.toMatchObject({ code: "EEXIST" });
      expect(await createFileBudget(path).reserve()).toBe("ok");
    } finally { await rm(directory, { recursive: true, force: true }); }
  });

  it("closes a restored local ledger after migration without changing either file", async () => {
    const directory = await mkdtemp(join(tmpdir(), "discovery-budget-restored-"));
    const path = join(directory, "budget.json");
    const raw = JSON.stringify({ ...empty, requests: 9, reservedCents: 36 });
    try {
      await writeFile(path, raw);
      const budget = createFileBudget(path);
      expect(await budget.reserve()).toBe("ok");
      const before = await readFile(path, "utf8");
      await writeFile(`${path}.migrated`, raw);
      expect(await budget.reserve()).toBe("closed");
      await budget.record({ inputTokens: 10, outputTokens: 10 });
      expect(await readFile(path, "utf8")).toBe(before);
      expect(await readFile(`${path}.migrated`, "utf8")).toBe(raw);
      expect(await createFileBudget(path).reserve()).toBe("closed");
    } finally { await rm(directory, { recursive: true, force: true }); }
  });
});

describe("Redis REST budget boundary, injected transport only", () => {
  it("uses one atomic EVAL per operation and keeps auth outside the counter payload", async () => {
    const { budget, calls } = setup();
    expect(await budget.reserve()).toBe("ok");
    await budget.record({ inputTokens: 120, outputTokens: 60 });
    expect(calls).toHaveLength(2);
    expect(calls[0].url).toBe(`${url}/`);
    expect(calls[0].init).toMatchObject({ method: "POST", redirect: "error", cache: "no-store" });
    expect(calls[0].init?.headers).toEqual({ authorization: `Bearer ${token}`, "content-type": "application/json" });
    expect(JSON.parse(String(calls[0].init?.body))).toEqual(["EVAL", reserveRedisLua, "1", redisBudgetKey]);
    expect(JSON.parse(String(calls[1].init?.body))).toEqual(["EVAL", recordRedisLua, "1", redisBudgetKey, "120", "60"]);
    expect(String(calls[0].init?.body)).not.toContain(token);
    expect(String(calls[1].init?.body)).not.toMatch(/EXPIRE|PX|TTL/);
  });

  it("closes without transport for non-Upstash origins, credentials, ports, paths, queries and fragments", async () => {
    const transport = vi.fn(async () => fakeResponse());
    for (const bad of [undefined, "", "http://fake-budget.upstash.io", "https://upstash.io", "https://evil.test", "https://fake-budget.upstash.io.evil.test", "https://user:pass@fake-budget.upstash.io", "https://fake-budget.upstash.io:443", "https://fake-budget.upstash.io:8443", `${url}/eval`, `${url}?token=value`, `${url}#fragment`, ` ${url}`, `${url}\n`]) {
      expect(validateRedisRestUrl(bad), String(bad)).toBeUndefined();
      const budget = createRedisBudget({ url: bad, token, fetch: transport as typeof fetch });
      expect(await budget.reserve()).toBe("closed");
      await budget.record({ inputTokens: 1, outputTokens: 1 });
    }
    expect(transport).not.toHaveBeenCalled();
    expect(validateRedisRestUrl(`${url}/`)).toBe(`${url}/`);
  });

  it("closes without transport for malformed tokens or deadlines", async () => {
    const transport = vi.fn(async () => fakeResponse());
    for (const bad of [undefined, "", "short", "has a space", "bad\nheader-token", "é".repeat(10), "x".repeat(4097)]) {
      expect(await createRedisBudget({ url, token: bad, fetch: transport as typeof fetch }).reserve()).toBe("closed");
    }
    for (const timeoutMs of [0, -1, 1.5, Infinity, 10_001]) {
      expect(await createRedisBudget({ url, token, timeoutMs, fetch: transport as typeof fetch }).reserve()).toBe("closed");
    }
    expect(transport).not.toHaveBeenCalled();
  });

  it("accepts only the exact three string results and no extra response fields", async () => {
    for (const result of ["ok", "exhausted", "closed"] as const) expect(await setup((async () => fakeResponse(result)) as typeof fetch).budget.reserve()).toBe(result);
    for (const data of [{ result: "OK" }, { result: true }, { result: 1 }, { result: null }, { result: ["ok"] }, { result: "ok", error: null }, { error: "private error" }, [], null]) {
      expect(await setup((async () => new Response(JSON.stringify(data))) as typeof fetch).budget.reserve()).toBe("closed");
    }
    expect(await setup((async () => new Response("invalid json")) as typeof fetch).budget.reserve()).toBe("closed");
  });

  it("does not retry failed or uncertain transport and never issues a refund", async () => {
    for (const status of [401, 429, 500]) {
      const { budget, calls } = setup((async () => new Response(JSON.stringify({ result: "ok" }), { status })) as typeof fetch);
      expect(await budget.reserve()).toBe("closed");
      expect(calls).toHaveLength(1);
    }
    const { budget, calls } = setup((async () => { throw new Error("fake transport failure"); }) as typeof fetch);
    expect(await budget.reserve()).toBe("closed");
    await expect(budget.record({ inputTokens: 2, outputTokens: 3 })).resolves.toBeUndefined();
    expect(calls).toHaveLength(2);
    expect(calls.map((c) => JSON.parse(String(c.init?.body))[0])).toEqual(["EVAL", "EVAL"]);
  });

  it("caps declared and streamed response bodies before parsing", async () => {
    for (const response of [
      new Response("{}", { headers: { "content-length": String(maxRedisResponseBytes + 1) } }),
      new Response("x".repeat(maxRedisResponseBytes + 1)),
      new Response(new Uint8Array([0xff])),
      new Response(null),
    ]) expect(await setup((async () => response) as typeof fetch).budget.reserve()).toBe("closed");
  });

  it("finishes on a fetch deadline even when the injected transport ignores abort", async () => {
    vi.useFakeTimers();
    let finish!: (r: Response) => void;
    const { budget, calls } = setup((() => new Promise<Response>((resolve) => { finish = resolve; })) as typeof fetch, 20);
    const pending = budget.reserve();
    await vi.advanceTimersByTimeAsync(20);
    expect(await pending).toBe("closed");
    expect(calls[0].init?.signal?.aborted).toBe(true);
    finish(fakeResponse());
    await Promise.resolve();
    expect(calls).toHaveLength(1);
  });

  it("keeps the same deadline running through a hanging body read", async () => {
    vi.useFakeTimers();
    let stream!: ReadableStreamDefaultController<Uint8Array>;
    const response = new Response(new ReadableStream<Uint8Array>({ start(controller) { stream = controller; controller.enqueue(new TextEncoder().encode('{"result":')); } }));
    const { budget, calls } = setup((async () => response) as typeof fetch, 20);
    const pending = budget.reserve();
    await vi.advanceTimersByTimeAsync(20);
    expect(await pending).toBe("closed");
    expect(calls[0].init?.signal?.aborted).toBe(true);
    stream.enqueue(new TextEncoder().encode('"ok"}'));
    stream.close();
    await Promise.resolve();
    expect(calls).toHaveLength(1);
  });

  it("does not send invalid usage, unknown fields, or negative/overflow/fraction counts", async () => {
    const { budget, calls } = setup();
    for (const usage of [null, { inputTokens: -1, outputTokens: 0 }, { inputTokens: 0.5, outputTokens: 0 }, { inputTokens: NaN, outputTokens: 0 }, { inputTokens: Number.MAX_SAFE_INTEGER + 1, outputTokens: 0 }, { inputTokens: 1, outputTokens: 1, question: "not a counter" }]) {
      await budget.record(usage as Usage);
    }
    expect(calls).toHaveLength(0);
  });
});

const runFile = promisify(execFile);
const redisAvailable = spawnSync("redis-server", ["--version"], { timeout: 1000 }).status === 0 &&
  spawnSync("redis-cli", ["--version"], { timeout: 1000 }).status === 0;

describe.skipIf(!redisAvailable)("actual Lua transactions on isolated temporary Redis, no TCP or external calls", () => {
  let directory: string;
  let socket: string;
  let server: ChildProcess;
  const cli = async (...args: string[]) => (await runFile("redis-cli", ["-s", socket, "--raw", ...args], { timeout: 3000, maxBuffer: 128 * 1024 })).stdout.trimEnd();
  const seed = (ledger: Ledger = empty) => cli("SET", redisBudgetKey, JSON.stringify(ledger));
  const get = async () => parseLedger(await cli("GET", redisBudgetKey));
  const localRest = (async (_target, init) => {
    const command: string[] = JSON.parse(String(init?.body));
    return fakeResponse(await cli(...command));
  }) as typeof fetch;

  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), "discovery-redis-test-"));
    socket = join(directory, "redis.sock");
    server = spawn("redis-server", ["--port", "0", "--unixsocket", socket, "--unixsocketperm", "700", "--save", "", "--appendonly", "no", "--dir", directory], { stdio: "ignore" });
    for (let i = 0; i < 100; i++) {
      if (server.exitCode !== null || server.signalCode !== null) throw new Error("Isolated test Redis exited before readiness");
      try { await stat(socket); if (await cli("PING") === "PONG") return; } catch { /* socket is not ready yet */ }
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    throw new Error("Isolated test Redis did not become ready");
  }, 5000);

  afterEach(async () => { await cli("DEL", redisBudgetKey); });
  afterAll(async () => {
    if (server && server.exitCode === null && server.signalCode === null) {
      const exited = new Promise<void>((resolve) => server.once("exit", () => resolve()));
      server.kill("SIGTERM");
      const force = setTimeout(() => server.kill("SIGKILL"), 1000);
      await exited;
      clearTimeout(force);
    }
    if (directory) await rm(directory, { recursive: true, force: true });
  });

  it("never initializes a missing counter, including record", async () => {
    const { budget } = setup(localRest);
    expect(await budget.reserve()).toBe("closed");
    await budget.record({ inputTokens: 10, outputTokens: 10 });
    expect(await cli("EXISTS", redisBudgetKey)).toBe("0");
  });

  it("keeps JS and Lua ledger rules aligned for valid and malformed shapes/numbers", async () => {
    const bad = [
      null, [], {}, { ...empty, version: 2 }, { ...empty, version: "1" },
      { ...empty, requests: "0" }, { ...empty, requests: -1 }, { ...empty, requests: 0.5 },
      { ...empty, requests: 1 }, { ...empty, reservedCents: 4 },
      { ...empty, requests: 101, reservedCents: 404 },
      { ...empty, inputTokens: 1 }, { ...empty, estimatedCostMicroUsd: 1 },
      { ...empty, requests: 1, reservedCents: 4, inputTokens: 30_000, estimatedCostMicroUsd: 60_000 },
      { ...empty, inputTokens: Number.MAX_SAFE_INTEGER + 1 },
      { ...empty, outputTokens: null }, { ...empty, extra: 0 },
    ];
    const { budget } = setup(localRest);
    for (const value of bad) {
      const raw = JSON.stringify(value);
      expect(parseLedger(raw), raw).toBeUndefined();
      await cli("SET", redisBudgetKey, raw);
      expect(await budget.reserve(), raw).toBe("closed");
      expect(await cli("GET", redisBudgetKey)).toBe(raw);
    }
    for (const raw of ["invalid json", '{"version":1,"requests":NaN}', "x".repeat(4097)]) {
      await cli("SET", redisBudgetKey, raw);
      expect(await budget.reserve()).toBe("closed");
      expect(await cli("GET", redisBudgetKey)).toBe(raw);
    }
    await seed({ ...empty, requests: 9, reservedCents: 36, inputTokens: 1000, outputTokens: 100, estimatedCostMicroUsd: 3000 });
    expect(await budget.reserve()).toBe("ok");
    expect(await get()).toEqual({ ...empty, requests: 10, reservedCents: 40, inputTokens: 1000, outputTokens: 100, estimatedCostMicroUsd: 3000 });
  });

  it("preserves a corrupt Redis value type instead of replacing it", async () => {
    await cli("HSET", redisBudgetKey, "field", "value");
    const { budget } = setup(localRest);
    expect(await budget.reserve()).toBe("closed");
    await budget.record({ inputTokens: 1, outputTokens: 1 });
    expect(await cli("TYPE", redisBudgetKey)).toBe("hash");
  });

  it("atomically admits only the last five of 25 concurrent reservations", async () => {
    await seed({ ...empty, requests: 95, reservedCents: 380 });
    const budgets = Array.from({ length: 25 }, () => setup(localRest).budget);
    const results = await Promise.all(budgets.map((budget) => budget.reserve()));
    expect(results.filter((result) => result === "ok")).toHaveLength(5);
    expect(results.filter((result) => result === "exhausted")).toHaveLength(20);
    expect(await get()).toEqual({ ...empty, requests: 100, reservedCents: 400 });
    expect(await cli("TTL", redisBudgetKey)).toBe("-1");
  });

  it("records concurrent token totals without lost updates or refunds", async () => {
    await seed({ ...empty, requests: 10, reservedCents: 40 });
    await Promise.all(Array.from({ length: 20 }, () => setup(localRest).budget.record({ inputTokens: 120, outputTokens: 60 })));
    expect(await get()).toEqual({ ...empty, requests: 10, reservedCents: 40, inputTokens: 2400, outputTokens: 1200, estimatedCostMicroUsd: 16_800 });
    expect(await cli("TTL", redisBudgetKey)).toBe("-1");
  });

  it("leaves reservations unchanged when record would break cost bounds or has invalid arguments", async () => {
    await seed({ ...empty, requests: 1, reservedCents: 4 });
    const { budget } = setup(localRest);
    await budget.record({ inputTokens: 30_000, outputTokens: 0 });
    for (const args of [["-1", "0"], ["0.5", "0"], ["nan", "0"], ["9007199254740992", "0"], ["1"], ["1", "0", "extra"]]) {
      expect(await cli("EVAL", recordRedisLua, "1", redisBudgetKey, ...args)).toBe("closed");
    }
    expect(await get()).toEqual({ ...empty, requests: 1, reservedCents: 4 });
    await budget.record({ inputTokens: 20, outputTokens: 10 });
    expect(await get()).toEqual({ ...empty, requests: 1, reservedCents: 4, inputTokens: 20, outputTokens: 10, estimatedCostMicroUsd: 140 });
  });
});
