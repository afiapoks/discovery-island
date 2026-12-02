/** Vercel's Node.js Web-standard function. Nothing here goes in the Vite client. */
import { createGuideService, type GuideService } from "../server/service.ts";
import { createRedisBudget, redisBudgetKey } from "../server/redisBudget.ts";
import { handleGuideWebHttp } from "../server/webHttp.ts";

let service: GuideService | undefined;
function getService(): GuideService {
  // Environment variables are read only after the adult demo access check.
  service ??= createGuideService({
    apiKey: process.env.OPENAI_API_KEY,
    fetch: globalThis.fetch,
    // Body reading (10s), reservation (3s), and this call (15s) fit under 30s.
    // The provider deadline also covers recording usage in the budget.
    timeoutMs: 15_000,
    budget: createRedisBudget({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
      fetch: globalThis.fetch,
      key: redisBudgetKey,
      timeoutMs: 3_000,
    }),
  });
  return service;
}

export default {
  async fetch(request: Request): Promise<Response> {
    return handleGuideWebHttp(request, {
      mode: process.env.GUIDE_LIVE_MODE,
      demoCode: process.env.GUIDE_DEMO_CODE,
      getService,
    });
  },
};
