import { execFile, spawn, spawnSync, type ChildProcess } from "node:child_process";
import { mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { parseLedger, type Ledger } from "../server/budget";
import { migrateGuideBudget, migrateRedisLua, redisInitializedKey } from "../server/migrateBudget";
import { maxRedisResponseBytes, redisBudgetKey } from "../server/redisBudget";

// These fixtures contain fake counters and credentials only. Every fetch is
// injected; the optional Redis process has only a temporary Unix socket.
const url = "https://fake-migration.upstash.io";
const token = "fake-migration-token-00000";
const ledger: Ledger = { version: 1, reservedCents: 36, requests: 9, inputTokens: 1000, outputTokens: 100, estimatedCostMicroUsd: 3000 };
const response = (result: unknown = "ok") => new Response(JSON.stringify({ result }));
const migrate = (fetchImpl: typeof fetch, raw: string = JSON.stringify(ledger), timeoutMs?: number) =>
  migrateGuideBudget({ ledger: raw, url, token, fetch: fetchImpl, timeoutMs });

afterEach(() => vi.useRealTimers());

describe("explicit budget migration, injected REST only", () => {
  it("sends one atomic command with both fixed keys and the exact validated counters", async () => {
    const transport = vi.fn(async () => response());
    const raw = JSON.stringify({ outputTokens: 100, requests: 9, version: 1, estimatedCostMicroUsd: 3000, reservedCents: 36, inputTokens: 1000 }, null, 2);
    expect(await migrate(transport as typeof fetch, raw)).toEqual({ ok: true });
    expect(transport).toHaveBeenCalledTimes(1);
    const [target, init] = transport.mock.calls[0] as unknown as [string, RequestInit];
    expect(target).toBe(`${url}/`);
    expect(init).toMatchObject({ method: "POST", redirect: "error", cache: "no-store" });
    expect(init.headers).toEqual({ authorization: `Bearer ${token}`, "content-type": "application/json" });
    const command = JSON.parse(String(init.body));
    expect(command.slice(0, 5)).toEqual(["EVAL", migrateRedisLua, "2", redisBudgetKey, redisInitializedKey]);
    expect(command).toHaveLength(6);
    expect(command[5]).toBe(JSON.stringify(ledger));
    expect(String(init.body)).not.toContain(token);
    expect(migrateRedisLua).not.toMatch(/EXPIRE|PX|TTL/);
  });

  it("rejects invalid ledgers before transport instead of creating an empty budget", async () => {
    const transport = vi.fn(async () => response());
    for (const raw of ["", "bad json", "null", "[]", "{}", "x".repeat(4097), JSON.stringify({ ...ledger, extra: 0 }), JSON.stringify({ ...ledger, requests: 0 }), JSON.stringify({ ...ledger, estimatedCostMicroUsd: 0 }), JSON.stringify({ ...ledger, requests: 101, reservedCents: 404 }), JSON.stringify({ ...ledger, inputTokens: -1 }), JSON.stringify({ ...ledger, inputTokens: Number.MAX_SAFE_INTEGER + 1 })]) {
      expect(await migrate(transport as typeof fetch, raw)).toEqual({ ok: false, reason: "bad-ledger" });
    }
    expect(transport).not.toHaveBeenCalled();
  });

  it("rejects bad origins, credentials and deadlines before transport", async () => {
    const transport = vi.fn(async () => response());
    for (const bad of [undefined, "https://evil.test", `${url}:443`, `${url}/eval`, `${url}?x=1`, ` ${url}`, "https://user:secret@fake-migration.upstash.io"]) {
      expect(await migrateGuideBudget({ ledger: JSON.stringify(ledger), url: bad, token, fetch: transport as typeof fetch })).toEqual({ ok: false, reason: "not-configured" });
    }
    for (const bad of [undefined, "", "short", "fake token", "bad\nheader-token", "é".repeat(8)]) {
      expect(await migrateGuideBudget({ ledger: JSON.stringify(ledger), url, token: bad, fetch: transport as typeof fetch })).toEqual({ ok: false, reason: "not-configured" });
    }
    for (const bad of [0, -1, 1.5, Infinity, 10_001]) expect(await migrate(transport as typeof fetch, JSON.stringify(ledger), bad)).toEqual({ ok: false, reason: "not-configured" });
    expect(transport).not.toHaveBeenCalled();
  });

  it("accepts only exact known replies and exposes no remote error text", async () => {
    expect(await migrate((async () => response("exists")) as typeof fetch)).toEqual({ ok: false, reason: "already-initialized" });
    for (const data of [{ result: "closed" }, { result: "OK" }, { result: "exhausted" }, { result: true }, { result: 1 }, { result: null }, { result: ["ok"] }, { result: "ok", error: null }, { error: "private response" }, [], null]) {
      expect(await migrate((async () => new Response(JSON.stringify(data))) as typeof fetch)).toEqual({ ok: false, reason: "unavailable" });
    }
    expect(await migrate((async () => new Response("invalid json")) as typeof fetch)).toEqual({ ok: false, reason: "unavailable" });
  });

  it("does not retry HTTP errors, thrown transport, or uncertain results", async () => {
    for (const status of [401, 429, 500]) {
      const transport = vi.fn(async () => new Response(JSON.stringify({ result: "ok" }), { status }));
      expect(await migrate(transport as typeof fetch)).toEqual({ ok: false, reason: "unavailable" });
      expect(transport).toHaveBeenCalledTimes(1);
    }
    const transport = vi.fn(async () => { throw new Error("fake secret must not escape"); });
    expect(await migrate(transport as typeof fetch)).toEqual({ ok: false, reason: "unavailable" });
    expect(transport).toHaveBeenCalledTimes(1);
  });

  it("caps declared and streamed bodies and rejects invalid UTF-8 or missing bodies", async () => {
    for (const body of [
      new Response("{}", { headers: { "content-length": String(maxRedisResponseBytes + 1) } }),
      new Response("x".repeat(maxRedisResponseBytes + 1)),
      new Response(new Uint8Array([0xff])),
      new Response(null),
    ]) expect(await migrate((async () => body) as typeof fetch)).toEqual({ ok: false, reason: "unavailable" });
  });

  it("times out a fetch that ignores abort without retrying or accepting late success", async () => {
    vi.useFakeTimers();
    let finish!: (r: Response) => void;
    const transport = vi.fn((_target: unknown, _init?: RequestInit) => new Promise<Response>((resolve) => { finish = resolve; }));
    const pending = migrate(transport as typeof fetch, JSON.stringify(ledger), 20);
    await vi.advanceTimersByTimeAsync(20);
    expect(await pending).toEqual({ ok: false, reason: "unavailable" });
    expect(transport.mock.calls[0][1]?.signal?.aborted).toBe(true);
    finish(response());
    await Promise.resolve();
    expect(transport).toHaveBeenCalledTimes(1);
  });

  it("keeps the deadline active through a hanging body read", async () => {
    vi.useFakeTimers();
    let stream!: ReadableStreamDefaultController<Uint8Array>;
    const body = new Response(new ReadableStream<Uint8Array>({ start(controller) { stream = controller; controller.enqueue(new TextEncoder().encode('{"result":')); } }));
    const transport = vi.fn(async (_target: unknown, _init?: RequestInit) => body);
    const pending = migrate(transport as typeof fetch, JSON.stringify(ledger), 20);
    await vi.advanceTimersByTimeAsync(20);
    expect(await pending).toEqual({ ok: false, reason: "unavailable" });
    expect(transport.mock.calls[0][1]?.signal?.aborted).toBe(true);
    stream.enqueue(new TextEncoder().encode('"ok"}'));
    stream.close();
    await Promise.resolve();
    expect(transport).toHaveBeenCalledTimes(1);
  });
});

const runFile = promisify(execFile);
const redisAvailable = spawnSync("redis-server", ["--version"], { timeout: 1000 }).status === 0 &&
  spawnSync("redis-cli", ["--version"], { timeout: 1000 }).status === 0;

describe.skipIf(!redisAvailable)("migration Lua on isolated temporary Redis, no TCP or external calls", () => {
  let directory: string;
  let socket: string;
  let server: ChildProcess;
  const cli = async (...args: string[]) => (await runFile("redis-cli", ["-s", socket, "--raw", ...args], { timeout: 3000, maxBuffer: 128 * 1024 })).stdout.trimEnd();
  const localRest = (async (_target, init) => response(await cli(...JSON.parse(String(init?.body))))) as typeof fetch;

  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), "discovery-migration-test-"));
    socket = join(directory, "redis.sock");
    server = spawn("redis-server", ["--port", "0", "--unixsocket", socket, "--unixsocketperm", "700", "--save", "", "--appendonly", "no", "--dir", directory], { stdio: "ignore" });
    for (let i = 0; i < 100; i++) {
      if (server.exitCode !== null || server.signalCode !== null) throw new Error("Isolated migration Redis exited before readiness");
      try { await stat(socket); if (await cli("PING") === "PONG") return; } catch { /* not ready */ }
      await new Promise((finish) => setTimeout(finish, 20));
    }
    throw new Error("Isolated migration Redis did not become ready");
  }, 5000);
  afterEach(async () => { await cli("DEL", redisBudgetKey, redisInitializedKey); });
  afterAll(async () => {
    if (server && server.exitCode === null && server.signalCode === null) {
      const exited = new Promise<void>((finish) => server.once("exit", () => finish()));
      server.kill("SIGTERM");
      const force = setTimeout(() => server.kill("SIGKILL"), 1000);
      await exited;
      clearTimeout(force);
    }
    if (directory) await rm(directory, { recursive: true, force: true });
  });

  it("copies an existing ledger and creates a permanent marker without changing counters", async () => {
    expect(await migrate(localRest)).toEqual({ ok: true });
    const raw = await cli("GET", redisBudgetKey);
    expect(raw).toBe(JSON.stringify(ledger));
    expect(parseLedger(raw)).toEqual(ledger);
    expect(await cli("GET", redisInitializedKey)).toBe("1");
    expect(await cli("TTL", redisBudgetKey)).toBe("-1");
    expect(await cli("TTL", redisInitializedKey)).toBe("-1");
  });

  it("never overwrites an existing counter or marker, including a missing counter after migration", async () => {
    await cli("SET", redisBudgetKey, "existing corrupt counter");
    expect(await migrate(localRest)).toEqual({ ok: false, reason: "already-initialized" });
    expect(await cli("GET", redisBudgetKey)).toBe("existing corrupt counter");
    expect(await cli("EXISTS", redisInitializedKey)).toBe("0");
    await cli("DEL", redisBudgetKey);
    await cli("SET", redisInitializedKey, "existing marker");
    expect(await migrate(localRest)).toEqual({ ok: false, reason: "already-initialized" });
    expect(await cli("EXISTS", redisBudgetKey)).toBe("0");
    expect(await cli("GET", redisInitializedKey)).toBe("existing marker");
    await cli("HSET", redisBudgetKey, "field", "old value");
    expect(await migrate(localRest)).toEqual({ ok: false, reason: "already-initialized" });
    expect(await cli("TYPE", redisBudgetKey)).toBe("hash");
  });

  it("admits exactly one of concurrent migrations without replacing the winner", async () => {
    const other = { ...ledger, requests: 10, reservedCents: 40 };
    const results = await Promise.all([migrate(localRest), migrate(localRest, JSON.stringify(other))]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(results.filter((r) => !r.ok && r.reason === "already-initialized")).toHaveLength(1);
    expect(parseLedger(await cli("GET", redisBudgetKey))).toEqual(results[0].ok ? ledger : other);
    expect(await cli("GET", redisInitializedKey)).toBe("1");
  });

  it("rejects malformed Lua arguments without creating either key", async () => {
    for (const raw of ["bad json", "null", "[]", "{}", JSON.stringify({ ...ledger, extra: 0 }), JSON.stringify({ ...ledger, requests: 101, reservedCents: 404 }), JSON.stringify({ ...ledger, estimatedCostMicroUsd: 0 }), "x".repeat(4097)]) {
      expect(await cli("EVAL", migrateRedisLua, "2", redisBudgetKey, redisInitializedKey, raw)).toBe("closed");
      expect(await cli("EXISTS", redisBudgetKey, redisInitializedKey)).toBe("0");
    }
    expect(await cli("EVAL", migrateRedisLua, "1", redisBudgetKey, JSON.stringify(ledger))).toBe("closed");
    expect(await cli("EVAL", migrateRedisLua, "2", redisBudgetKey, redisInitializedKey)).toBe("closed");
    expect(await cli("EXISTS", redisBudgetKey, redisInitializedKey)).toBe("0");
  });
});
