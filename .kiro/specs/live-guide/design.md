# Design: Conversational science tutor

Plain idea: the browser sends the learner's own words and a short recent chat to
our small server. The server adds the topic's checked material, spends from the
capped budget, asks OpenAI for a strict JSON reply, and returns plain text with
trusted sources. Anything that goes wrong leaves the checked material on screen.
The chat is memory only.

## Shared pure code (client, server, tests)
- `src/guide/chat.ts`: limits, `topicPassages` (the passages that ground each
  topic), `parseChatRequest` (exact allowlists, observation must belong to the
  topic's activity), `findPrivateData` (email, phone, address, name guard),
  `chatSceneKey`, `acceptChatReply` (re-checks kind, lengths, reference IDs, and
  em dashes; an `answer` with no IDs becomes `background`), and `replySources` (trusted sources from the catalog).
- `src/guide/liveGuide.ts`: `parseObservation`, `fallbackMessage`,
  `FallbackReason` (adds `private`), `cleanAiText`, and the capped body reader.
  The canonical-ID request code is removed (superseded).

## Server only (`server/`)
- `openai.ts`: `buildGuideContext(request)` gathers the topic text, related passages,
  and the explainObservation text. `buildProviderBody` writes the fixed request and
  the schema, then drops the oldest history until instructions plus input fit in
  8,000 bytes. `parseProviderResponse` reads REST `output_text` and validates the reply.
- `service.ts`: validate, privacy guard, hash-keyed short cache, in-flight join,
  key check, rate and concurrency admission before any await, ledger reservation,
  one provider call under one deadline, reply validation. Unexpected errors become
  a generic reason.
- `budget.ts`, `http.ts`, `vitePlugin.ts`, `initBudget.ts`: unchanged rules. The HTTP
  size cap becomes 24 KB. Content type must be exactly `application/json`.

## Client
- `src/guide/chatClient.ts`: `createChatClient` posts one request per Send and races
  the whole fetch and capped body read against a deadline and the caller's abort.
  There is no client cache, because the conversation itself is the memory.
- `src/components/TopicChat.tsx`: mounted with a view/step/topic key so leaving
  its context clears conversation memory. App owns the draft so it survives
  topic/view changes. The component keeps turns, pending request, and a note.
  Level or scene changes run an effect that aborts and drops the pending reply and
  keeps the draft. The Send path checks the guard, calls the client, and on success
  appends the user and assistant messages. It clears an unchanged submitted draft
  and focuses the new reply only if newer typing/context has not taken over.
  On failure it shows a message plus the checked topic text and source.
- `App.tsx`: chat in Explore, Activities, Missions, Mystery, and global Ask with a
  topic selector. Scenes are supplied only for matching activity/topic observations.
  Mission reports its displayed chat topic for global Ask routing. Mystery offers
  general Earth chat without marker observations. Ask includes collapsed checked
  topic facts. The old Explain with AI button and component are removed.

## Grounding and background
Checked material is the grounding and the source of every citation. When a learner
asks a related question beyond it, the model may give careful general background,
returns kind `background` with no IDs, and the screen labels it as general science
background with no source link. Only `answer` replies show catalog sources, taken
from the IDs the model named, never from model text or URLs.

## Why these choices
- The server, not the browser, chooses grounding, so a learner cannot change what
  the model treats as checked material.
- Hash-keyed, short-lived caching saves budget without keeping raw chat text.
- Keeping the draft on invalidation costs nothing and avoids lost typing.

## Limits
- One live server process and one local ledger.
- The reply check proves form and trusted references, not that the text is true.
- The privacy guard is partial. Public child release needs a provider and privacy
  review first.
