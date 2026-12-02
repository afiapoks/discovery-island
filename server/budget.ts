/**
 * SERVER ONLY. A local TOTAL spending ledger for ONE live server process.
 *
 * It holds counters and cost estimates only, never keys, prompts, or learner
 * data. It fails closed: if migrated, missing, unreadable, corrupt, or lower
 * than a total this process already saw (for example deleted and re-created),
 * every request is refused. Request handling never creates or resets the file.
 * Only `initBudget`, run on purpose outside the server, makes the first ledger.
 *
 * This is not a distributed guarantee. A public multi-instance API needs shared
 * durable storage first.
 */
import { lstat, rename, readFile, unlink, writeFile } from "node:fs/promises";

export const totalLimitCents = 400;
export const reserveCents = 4;

export type Usage = { inputTokens: number; outputTokens: number };
export type Reservation = "ok" | "exhausted" | "closed";
export type Budget = {
  reserve(): Promise<Reservation>;
  record(usage: Usage): Promise<void>;
};

export type Ledger = {
  version: 1;
  reservedCents: number;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  estimatedCostMicroUsd: number;
};
const keys = [
  "estimatedCostMicroUsd",
  "inputTokens",
  "outputTokens",
  "requests",
  "reservedCents",
  "version",
];

const emptyLedger: Ledger = {
  version: 1,
  reservedCents: 0,
  requests: 0,
  inputTokens: 0,
  outputTokens: 0,
  estimatedCostMicroUsd: 0,
};

/** Every rule a ledger must satisfy. Used on load AND before each save. */
function validLedger(d: Record<string, unknown>): d is Ledger {
  if (Object.keys(d).sort().join() !== keys.join() || d.version !== 1)
    return false;
  for (const key of keys.filter((k) => k !== "version")) {
    const v = d[key];
    if (typeof v !== "number" || !Number.isSafeInteger(v) || v < 0) return false;
  }
  const l = d as Ledger;
  const cost = l.inputTokens * 2 + l.outputTokens * 10;
  return (
    l.requests <= totalLimitCents / reserveCents &&
    l.reservedCents <= totalLimitCents &&
    l.reservedCents === l.requests * reserveCents &&
    Number.isSafeInteger(cost) &&
    l.estimatedCostMicroUsd === cost &&
    l.estimatedCostMicroUsd <= l.reservedCents * 10_000
  );
}

export function parseLedger(raw: string): Ledger | undefined {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return undefined;
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return undefined;
  return validLedger(data as Record<string, unknown>)
    ? (data as Ledger)
    : undefined;
}

async function wasMigrated(path: string): Promise<boolean> {
  try {
    await lstat(`${path}.migrated`);
    return true;
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT")
      return false;
    throw new Error("Cannot check whether the local budget was migrated.");
  }
}

/** Explicit first-time setup. Refuses to overwrite an existing ledger. */
export async function initBudget(path: string): Promise<void> {
  // Migration leaves the former ledger here. Even with the local path gone,
  // another empty local budget must not be created alongside the remote one.
  if (await wasMigrated(path))
    throw new Error("This budget was migrated; local initialization is disabled.");
  await writeFile(path, `${JSON.stringify(emptyLedger, null, 2)}\n`, {
    flag: "wx",
  });
}

export function createFileBudget(path: string): Budget {
  // One promise chain makes every read-modify-write run one at a time.
  let queue: Promise<unknown> = Promise.resolve();
  const serial = <T>(job: () => Promise<T>): Promise<T> => {
    const run = queue.then(job, job);
    queue = run.catch(() => undefined);
    return run;
  };
  // The highest total this process has seen. A lower total means tampering.
  let highest = 0;

  const load = async (): Promise<Ledger | undefined> => {
    let raw: string;
    try {
      if (await wasMigrated(path)) return undefined;
      raw = await readFile(path, "utf8");
    } catch {
      return undefined;
    }
    const ledger = parseLedger(raw);
    if (!ledger || ledger.reservedCents < highest) return undefined;
    // Remember every valid total, even a full one, so a lowered file is caught.
    highest = ledger.reservedCents;
    return ledger;
  };
  const save = async (ledger: Ledger): Promise<boolean> => {
    // Never write numbers that would break the rules (or overflow).
    if (!validLedger(ledger as unknown as Record<string, unknown>)) return false;
    const temp = `${path}.${process.pid}.tmp`;
    try {
      if (await wasMigrated(path)) return false;
      await writeFile(temp, `${JSON.stringify(ledger, null, 2)}\n`);
      // The explicit migration requires stopping the local server. Checking
      // again also refuses a marker created while this save was preparing.
      if (await wasMigrated(path)) {
        await unlink(temp).catch(() => undefined);
        return false;
      }
      await rename(temp, path);
      highest = Math.max(highest, ledger.reservedCents);
      return true;
    } catch {
      await unlink(temp).catch(() => undefined);
      return false;
    }
  };

  return {
    reserve: () =>
      serial(async (): Promise<Reservation> => {
        const ledger = await load();
        if (!ledger) return "closed";
        if (ledger.reservedCents + reserveCents > totalLimitCents)
          return "exhausted";
        const next = {
          ...ledger,
          reservedCents: ledger.reservedCents + reserveCents,
          requests: ledger.requests + 1,
        };
        return (await save(next)) ? "ok" : "closed";
      }),
    // Token counts are extra detail. Failing here never refunds a reservation.
    record: (usage) =>
      serial(async () => {
        const ledger = await load();
        if (!ledger) return;
        await save({
          ...ledger,
          inputTokens: ledger.inputTokens + usage.inputTokens,
          outputTokens: ledger.outputTokens + usage.outputTokens,
          // $2 per million input tokens and $10 per million output tokens.
          estimatedCostMicroUsd:
            ledger.estimatedCostMicroUsd +
            usage.inputTokens * 2 +
            usage.outputTokens * 10,
        });
      }),
  };
}
