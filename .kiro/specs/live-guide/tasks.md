# Tasks: Conversational science tutor

Kiro wrote the revised spec/shared contract; Codex finished scoped implementation
after Kiro's server edit stalled. Checked only after the recorded checks passed.
Earlier canonical-only tasks 1 to 7 are superseded and were replaced by these.

- [x] 1. `src/guide/chat.ts` and `liveGuide.ts` revisions, with tests (limits, guard).
- [x] 2. `server/openai.ts` chat context, body, byte fitting, reply parsing, tests.
- [x] 3. `server/service.ts` chat flow, short cache, admission, tests. HTTP cap 24 KB.
- [x] 4. `chatClient.ts` and `TopicChat.tsx`, fake tests for cancellation and late replies.
- [x] 5. App wiring (Explore, Activities, Missions, Mystery, Ask selector), CSS, old button removed.
- [x] 6. Steering wording, README, CODE-GUIDE, CONTENT, AI-GUIDE, SUBMISSION, BUILD-LOG.
- [x] 7. `npm test`: 144 passed in 12 files; type-checked build passed December 2.
- [x] 8. Codex adult developer live and scoped browser QA, recorded in BUILD-LOG.
      Kiro ran no browser or real-provider checks. Public launch review is pending.
