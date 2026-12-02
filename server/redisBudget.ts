/**
 * SERVER ONLY. One durable counter shared by serverless instances.
 * Redis evaluates each read/check/write as one operation, so concurrent requests
 * cannot both reserve the same remaining cents. Missing or damaged data closes
 * the budget; this module never initializes, resets, refunds, or expires it.
 */
import { isPlain, readCappedText, sameKeys } from "../src/guide/liveGuide.ts";
import { reserveCents, totalLimitCents, type Budget, type Reservation, type Usage } from "./budget.ts";

export const redisBudgetKey = "discovery-island:guide:budget:v1";
export const maxRedisResponseBytes = 64 * 1024;

/** The REST endpoint is a database's HTTPS origin, never an arbitrary URL. */
export function validateRedisRestUrl(value: unknown): string | undefined {
  if (typeof value !== "string" || !/^https:\/\/[a-z\d](?:[a-z\d-]*[a-z\d])?\.upstash\.io\/?$/i.test(value))
    return undefined;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port ||
      url.search || url.hash || url.pathname !== "/") return undefined;
    return url.href;
  } catch { return undefined; }
}

export const validRedisRestToken = (value: unknown): value is string =>
  typeof value === "string" && /^[\x21-\x7e]{8,4096}$/.test(value);

// This mirrors parseLedger's rules. The live Lua tests compare both validators,
// including malformed shapes and number limits. Counter values contain no text.
export const redisLedgerValidationLua = `
local function integer(n)
  return type(n) == 'number' and n >= 0 and n <= 9007199254740991 and math.floor(n) == n
end
local allowed = { version=true, reservedCents=true, requests=true, inputTokens=true,
  outputTokens=true, estimatedCostMicroUsd=true }
local function valid(d)
  if type(d) ~= 'table' or d.version ~= 1 then return false end
  local count = 0
  for key, value in pairs(d) do
    if not allowed[key] or not integer(value) then return false end
    count = count + 1
  end
  if count ~= 6 then return false end
  local cost = d.inputTokens * 2 + d.outputTokens * 10
  return d.requests <= ${totalLimitCents / reserveCents}
    and d.reservedCents <= ${totalLimitCents}
    and d.reservedCents == d.requests * ${reserveCents}
    and integer(cost) and d.estimatedCostMicroUsd == cost
    and d.estimatedCostMicroUsd <= d.reservedCents * 10000
end
`;

const ledgerLua = `${redisLedgerValidationLua}
local function load()
  if #KEYS ~= 1 then return nil end
  local raw = redis.pcall('GET', KEYS[1])
  if type(raw) ~= 'string' or #raw > 4096 then return nil end
  local ok, d = pcall(cjson.decode, raw)
  if not ok or not valid(d) then return nil end
  return d
end
local function save(d)
  if not valid(d) then return false end
  local ok, raw = pcall(cjson.encode, d)
  if not ok then return false end
  local result = redis.pcall('SET', KEYS[1], raw)
  -- Redis Lua represents a SET status reply as a table, not the string that
  -- redis-cli displays. An error table must never count as success.
  return type(result) == 'table' and result.ok == 'OK' and not result.err
end
`;

export const reserveRedisLua = `${ledgerLua}
if #ARGV ~= 0 then return 'closed' end
local d = load()
if not d then return 'closed' end
if d.reservedCents + ${reserveCents} > ${totalLimitCents} then return 'exhausted' end
d.reservedCents = d.reservedCents + ${reserveCents}
d.requests = d.requests + 1
if not save(d) then return 'closed' end
return 'ok'
`;

export const recordRedisLua = `${ledgerLua}
if #ARGV ~= 2 then return 'closed' end
local input = tonumber(ARGV[1])
local output = tonumber(ARGV[2])
if not integer(input) or not integer(output) then return 'closed' end
local d = load()
if not d then return 'closed' end
d.inputTokens = d.inputTokens + input
d.outputTokens = d.outputTokens + output
d.estimatedCostMicroUsd = d.estimatedCostMicroUsd + input * 2 + output * 10
if not save(d) then return 'closed' end
return 'ok'
`;

type RedisBudgetOptions = {
  url: string | undefined;
  token: string | undefined;
  fetch: typeof fetch;
  timeoutMs?: number;
  /** Optional only for isolated tests; production uses redisBudgetKey. */
  key?: string;
};

const validUsage = (usage: Usage) =>
  isPlain(usage) && sameKeys(usage, ["inputTokens", "outputTokens"]) &&
  Number.isSafeInteger(usage.inputTokens) && usage.inputTokens >= 0 &&
  Number.isSafeInteger(usage.outputTokens) && usage.outputTokens >= 0;

export function createRedisBudget(options: RedisBudgetOptions): Budget {
  const url = validateRedisRestUrl(options.url);
  const token = options.token;
  const key = options.key ?? redisBudgetKey;
  const timeoutMs = options.timeoutMs ?? 5000;
  const configured = url && validRedisRestToken(token) && typeof options.fetch === "function" &&
    typeof key === "string" && /^[a-z\d:_-]{1,128}$/i.test(key) &&
    Number.isSafeInteger(timeoutMs) && timeoutMs > 0 && timeoutMs <= 10_000;

  const command = async (payload: string[]): Promise<Reservation> => {
    if (!configured) return "closed";
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let timedOut = false;
    // This deadline stays active while the response body is being read. A fake
    // transport that ignores abort still cannot hold the caller indefinitely.
    const deadline = new Promise<Reservation>((resolve) => {
      timer = setTimeout(() => {
        timedOut = true;
        controller.abort();
        resolve("closed");
      }, timeoutMs);
    });
    const work = (async (): Promise<Reservation> => {
      try {
        const response = await options.fetch(url!, {
          method: "POST",
          headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
          redirect: "error",
          cache: "no-store",
        });
        if (timedOut) {
          await response.body?.cancel().catch(() => undefined);
          return "closed";
        }
        if (!response.ok) {
          await response.body?.cancel().catch(() => undefined);
          return "closed";
        }
        const raw = await readCappedText(response, maxRedisResponseBytes);
        if (timedOut) return "closed";
        let data: unknown;
        try { data = JSON.parse(raw); } catch { return "closed"; }
        if (!isPlain(data) || !sameKeys(data, ["result"])) return "closed";
        return data.result === "ok" || data.result === "exhausted" || data.result === "closed"
          ? data.result : "closed";
      } catch { return "closed"; }
    })();
    try { return await Promise.race([work, deadline]); }
    finally { clearTimeout(timer); }
  };

  return {
    reserve: () => command(["EVAL", reserveRedisLua, "1", key]),
    record: async (usage) => {
      if (!validUsage(usage)) return;
      // Any uncertain result remains reserved. There is no retry or rollback.
      await command(["EVAL", recordRedisLua, "1", key, String(usage.inputTokens), String(usage.outputTokens)]);
    },
  };
}
