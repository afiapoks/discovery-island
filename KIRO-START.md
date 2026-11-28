# Next Kiro session

This prompt is prepared for a future authorized Kiro session. It has not been run.
Afia authorized Codex to implement the first local prototype while awaiting the
grant. Do not recreate the scaffold or call Codex's changes your own work.
Afia broadened the app on November 28. Start from the current three-world
encyclopedia, shared catalog, and ten guide passages, not the former Space-only
scaffold. The additional worlds and activities were also implemented by Codex.

## Before spending credits

Confirm Afia's requested next task and the actual available Kiro balance.
Read README.md, docs/CODE-GUIDE.md, docs/AI-GUIDE.md, docs/BUILD-LOG.md, .kiro/steering/*.md, and
.kiro/specs/discovery-island/*.md. Inspect the existing app before changing it.
Choose the inference provider, hosting approach, and spending limit with Afia
before any paid model calls. Development credits do not pay for deployed AI use.

## Candidate next task

Make a meaningful Kiro contribution to the source-grounded guide. The existing
library guide is a deterministic prepared fallback, not live AI. Do not relabel
it as AI or claim the final hackathon requirement is met by having .kiro files.

After Afia chooses a provider and budget, implement task 6: a server-side endpoint
with bounded input/context, a timeout, structured response validation, verified
source IDs and allowlisted activity IDs, an explicit fallback, and no persistent
child question history. Keep credentials out of the client and repository.
Reuse the existing response validator and planned request/response contract in
docs/AI-GUIDE.md. These were prepared by Codex; no endpoint or client transport
has been implemented and no live model requests have been made.

Use one agent on the authorized task only. No unattended loops or subagents.
Run meaningful checks, explain the main code choices, and record actual Kiro work
and credit use in docs/BUILD-LOG.md. Stop and report after the task.

If provider/budget decisions remain open, the next authorized Kiro task can be a
concrete improvement to the experiments, accessibility, or guide matching instead.
A review alone must not be exaggerated as application implementation.
