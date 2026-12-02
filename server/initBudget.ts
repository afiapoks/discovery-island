/** One-time setup: `npm run guide:init-budget`. Never runs during a request. */
import { fileURLToPath } from "node:url";
import { initBudget } from "./budget.ts";

// fileURLToPath handles spaces and other characters in the folder path.
const path = fileURLToPath(new URL("../.guide-budget.json", import.meta.url));
try {
  await initBudget(path);
  console.log("Created .guide-budget.json with a zero total.");
} catch {
  console.error("Not created. The ledger may already exist. It was not changed.");
  process.exitCode = 1;
}
