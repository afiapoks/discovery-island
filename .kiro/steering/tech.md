---
inclusion: always
---

# Technical approach

- Client: React, TypeScript, Vite, SVG, and CSS.
- Prefer small dependencies and ordinary HTML controls over a game engine or 3D.
- Keep science calculations separate from React components so they can be checked.
- Support mouse, touch, and keyboard. Sliders must accompany dragging controls.
- Animate with browser-friendly transforms; pause work when the view is inactive.
- Use bundled curated content for facts and the learning game.
- Record each source, reviewed claim, license decision, and asset attribution.
- The local-development /api/guide endpoint keeps AI credentials on the server.
- Never expose API secrets in browser code, VITE_* variables, or the repository.
- Use the OpenAI Responses API server-side with a $4 total budget and a 4-cent
  reservation before each uncached request. Never reset or refund uncertain
  reservations automatically. The persistent counter ledger supports one process;
  public multi-instance hosting needs shared durable storage first.
- Bound messages, checked context, history, output, and server requests. Do not
  retry forever. Keep at most six recent messages and an 8 KB serialized model
  input, dropping oldest history first. Hash the complete bounded context for a
  cache of at most 50 entries with five-minute expiry.
- Guide responses use verified source IDs and allowlisted activity IDs.
- Display catalog source links for checked-material answers. Label related model
  background separately. Reject invented source IDs and unsupported activity IDs;
  valid IDs do not establish factual accuracy or citation support.
- If the model is unavailable, clearly label a curated guide fallback.
- Answer unsupported topics honestly and invite exploration of the available world.
- Do not store children's questions or require their names, emails, or accounts.
  Free-form chat text is sent to the provider to write a reply, so keep it in
  page memory only, never in browser storage or application logs. Check the new
  message and every history role for obvious private details, while documenting
  that the pattern guard cannot guarantee anonymization.
- Keep profile data out of provider input. Use the selected body organ as topic
  context. Mystery offers general Earth chat without marker observations. A
  changed topic or view clears conversation memory. Level or scene changes
  cancel a waiting request and preserve the draft. Reject all late replies.
- `store: false` is not Zero Data Retention. Public under-13 use needs provider
  and privacy review. The production static build and preview use the prepared
  fallback and must not claim a deployed live endpoint.
- Verify a configured type check, a build, and meaningful experiment/guide tests.
- Do not let a cache, cloud file placeholder, or unending command block a session.
  Investigate it and report the actual check status without claiming success.
