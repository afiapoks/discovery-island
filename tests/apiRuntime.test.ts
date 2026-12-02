import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

test("the API loads in native Node ESM without a bundler or network", () => {
  // Vite can resolve extensionless imports that native Node cannot. Loading the
  // real API graph in a separate Node process catches that deployment failure.
  const result = spawnSync(process.execPath, [
    "--experimental-strip-types",
    "--input-type=module",
    "-e",
    `
      import assert from "node:assert/strict";
      let fetchCalls = 0;
      globalThis.fetch = async () => {
        fetchCalls += 1;
        throw new Error("The offline API test cannot use the network");
      };
      const { default: api } = await import("./api/guide.ts");
      assert.equal(typeof api.fetch, "function");
      const method = await api.fetch(new Request("https://discovery.invalid/api/guide"));
      assert.equal(method.status, 405);
      const disabled = await api.fetch(new Request("https://discovery.invalid/api/guide", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{}",
      }));
      assert.equal(disabled.status, 503);
      assert.deepEqual(await disabled.json(), { ok: false, reason: "not-configured" });
      assert.equal(fetchCalls, 0);
      process.stdout.write("offline-api-ok");
    `,
  ], {
    cwd: fileURLToPath(new URL("../", import.meta.url)),
    // No real provider keys, Redis credentials, or demo code reach this child.
    env: {},
    encoding: "utf8",
    timeout: 10_000,
  });
  expect(result.error).toBeUndefined();
  expect(result.status, result.stderr).toBe(0);
  expect(result.stdout).toBe("offline-api-ok");
}, 15_000);
