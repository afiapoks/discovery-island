/**
 * SERVER ONLY. Explicit one-time move of an existing ledger to durable Redis.
 * Importing this file does not read private files, connect, or initialize data.
 */
import { lstat, readFile, rename } from "node:fs/promises";
import { createConnection } from "node:net";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { isPlain, readCappedText, sameKeys } from "../src/guide/liveGuide.ts";
import { parseLedger, type Ledger } from "./budget.ts";
import {
  maxRedisResponseBytes, redisBudgetKey, redisLedgerValidationLua,
  validateRedisRestUrl, validRedisRestToken,
} from "./redisBudget.ts";

export const redisInitializedKey = "discovery-island:guide:budget:initialized:v1";

// MSET writes both values in one Redis command. A permanent marker prevents a
// deleted counter from being mistaken for permission to start a fresh budget.
export const migrateRedisLua = `${redisLedgerValidationLua}
if #KEYS ~= 2 or #ARGV ~= 1 or #ARGV[1] > 4096 then return 'closed' end
local ok, d = pcall(cjson.decode, ARGV[1])
if not ok or not valid(d) then return 'closed' end
local exists = redis.pcall('EXISTS', KEYS[1], KEYS[2])
if type(exists) ~= 'number' then return 'closed' end
if exists ~= 0 then return 'exists' end
local result = redis.pcall('MSET', KEYS[1], ARGV[1], KEYS[2], '1')
if type(result) ~= 'table' or result.ok ~= 'OK' or result.err then return 'closed' end
return 'ok'
`;

export type BudgetMigrationResult =
  | { ok: true }
  | { ok: false; reason: "bad-ledger" | "not-configured" | "already-initialized" | "unavailable" };

type MigrationOptions = {
  ledger: string;
  url: string | undefined;
  token: string | undefined;
  fetch: typeof fetch;
  timeoutMs?: number;
};

const canonicalLedger = (ledger: Ledger): string => JSON.stringify({
  version: ledger.version,
  reservedCents: ledger.reservedCents,
  requests: ledger.requests,
  inputTokens: ledger.inputTokens,
  outputTokens: ledger.outputTokens,
  estimatedCostMicroUsd: ledger.estimatedCostMicroUsd,
});

/** Pure injected REST boundary: never reads env, files, or uses global fetch. */
export async function migrateGuideBudget(options: MigrationOptions): Promise<BudgetMigrationResult> {
  const ledger = typeof options.ledger === "string" && options.ledger.length <= 4096
    ? parseLedger(options.ledger) : undefined;
  if (!ledger) return { ok: false, reason: "bad-ledger" };
  const url = validateRedisRestUrl(options.url);
  const token = options.token;
  const timeoutMs = options.timeoutMs ?? 5000;
  if (!url || !validRedisRestToken(token) || typeof options.fetch !== "function" ||
    !Number.isSafeInteger(timeoutMs) || timeoutMs <= 0 || timeoutMs > 10_000)
    return { ok: false, reason: "not-configured" };

  const unavailable: BudgetMigrationResult = { ok: false, reason: "unavailable" };
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let timedOut = false;
  const deadline = new Promise<BudgetMigrationResult>((finish) => {
    timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
      finish(unavailable);
    }, timeoutMs);
  });
  const work = (async (): Promise<BudgetMigrationResult> => {
    try {
      const response = await options.fetch(url, {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify(["EVAL", migrateRedisLua, "2", redisBudgetKey, redisInitializedKey, canonicalLedger(ledger)]),
        signal: controller.signal,
        redirect: "error",
        cache: "no-store",
      });
      if (timedOut || !response.ok) {
        await response.body?.cancel().catch(() => undefined);
        return unavailable;
      }
      const raw = await readCappedText(response, maxRedisResponseBytes);
      if (timedOut) return unavailable;
      let data: unknown;
      try { data = JSON.parse(raw); } catch { return unavailable; }
      if (!isPlain(data) || !sameKeys(data, ["result"])) return unavailable;
      if (data.result === "ok") return { ok: true };
      if (data.result === "exists") return { ok: false, reason: "already-initialized" };
      return unavailable;
    } catch { return unavailable; }
  })();
  try { return await Promise.race([work, deadline]); }
  finally { clearTimeout(timer); }
}

async function markerExists(path: string): Promise<boolean> {
  try { await lstat(path); return true; }
  catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") return false;
    throw new Error("Cannot inspect the local migration marker.");
  }
}

/** Check both loopback families, with a short deadline and no HTTP request. */
async function localServerStopped(): Promise<boolean> {
  const probe = (host: string) => new Promise<boolean>((finish, fail) => {
    const socket = createConnection({ host, port: 5180 });
    const timer = setTimeout(() => {
      socket.destroy();
      fail(new Error("Could not confirm the local server is stopped."));
    }, 500);
    socket.once("connect", () => { clearTimeout(timer); socket.destroy(); finish(false); });
    socket.once("error", (error) => {
      clearTimeout(timer);
      socket.destroy();
      if ("code" in error && error.code === "ECONNREFUSED") finish(true);
      else fail(new Error("Could not confirm the local server is stopped."));
    });
  });
  const results = await Promise.all([probe("127.0.0.1"), probe("::1")]);
  return results.every(Boolean);
}

async function runCli(): Promise<void> {
  if (process.argv.length !== 3 || process.argv[2] !== "--local-server-stopped")
    throw new Error("Stop the local server, then explicitly pass --local-server-stopped.");
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!validateRedisRestUrl(url) || !validRedisRestToken(token))
    throw new Error("Set valid server-only Upstash REST credentials before migration.");
  if (!await localServerStopped())
    throw new Error("Port 5180 is still listening. Stop the local server before migration.");
  const path = resolve(process.cwd(), ".guide-budget.json");
  const marker = `${path}.migrated`;
  if (await markerExists(marker))
    throw new Error("The local migration marker already exists. Keep the local server stopped.");

  // The private ledger is read only in this explicitly invoked CLI branch.
  let raw: string;
  try { raw = await readFile(path, "utf8"); }
  catch { throw new Error("The existing local ledger is unavailable. No new budget was created."); }
  const result = await migrateGuideBudget({ ledger: raw, url, token, fetch: globalThis.fetch });
  if (!result.ok) {
    if (result.reason === "bad-ledger")
      throw new Error("The existing ledger is invalid. No fresh budget was created.");
    if (result.reason === "already-initialized")
      throw new Error("Redis already contains a budget or migration marker. Keep the local server stopped and inspect the migration.");
    throw new Error("Migration was not confirmed. Keep the local server stopped and inspect Redis before another attempt.");
  }
  try {
    if (await markerExists(marker)) throw new Error("Local marker appeared during migration.");
    await rename(path, marker);
  } catch {
    throw new Error("Redis was initialized, but the local ledger could not be marked migrated. Keep the local server stopped and finish the local migration before continuing.");
  }
  console.log("Existing budget migrated to Redis. The local ledger is now disabled.");
}

// No file reads or connections occur merely because tests or the API import us.
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  void runCli().catch((error: unknown) => {
    // Only our fixed messages are shown; no transport bodies or secrets escape.
    const message = error instanceof Error ? error.message : "Migration could not be completed. Keep the local server stopped.";
    console.error(message);
    process.exitCode = 1;
  });
}
