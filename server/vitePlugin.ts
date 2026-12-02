/**
 * SERVER ONLY. Local development only: wires /api/guide through configureServer.
 * It deliberately does NOT use configurePreviewServer, so the production build
 * and static preview have no live provider service and keep the prepared guide.
 * The key is read here, on the server, and goes only to the service. It is never
 * printed, defined for the client, or exposed through a VITE_* variable.
 *
 * The server modules load through Vite's own loader (ssrLoadModule) when the dev
 * server starts, so the config file itself stays small and the build never
 * imports them. Run ONE dev server: the ledger is for a single live process.
 */
import { join } from "node:path";
import { loadEnv, type Plugin } from "vite";

type Budget = typeof import("./budget.ts");
type Http = typeof import("./http.ts");
type Service = typeof import("./service.ts");

export function guideApiPlugin(): Plugin {
  return {
    name: "discovery-island-guide-api",
    apply: "serve",
    async configureServer(server) {
      // Tests use injected fakes. They must never load the real key.
      if (process.env.VITEST) return;
      const env = loadEnv(server.config.mode, server.config.envDir, "");
      const [budget, http, service] = (await Promise.all([
        server.ssrLoadModule("/server/budget.ts"),
        server.ssrLoadModule("/server/http.ts"),
        server.ssrLoadModule("/server/service.ts"),
      ])) as [Budget, Http, Service];
      const guide = service.createGuideService({
        apiKey: env.OPENAI_API_KEY,
        fetch: globalThis.fetch,
        budget: budget.createFileBudget(
          join(server.config.root, ".guide-budget.json"),
        ),
      });
      server.middlewares.use("/api/guide", (req, res) => {
        // handleGuideHttp never rejects; the catch is a second safety net.
        http.handleGuideHttp(req, res, guide).catch(() => undefined);
      });
    },
  };
}
