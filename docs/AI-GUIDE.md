# Connecting the live guide later

Status: interface and response validator prepared with Codex on November 28.
There is no live endpoint, model provider, network request, or API key yet. The
current screen still uses `answerFromLibrary` and says Prepared answers.
The November 28 expansion provides ten passages across Space, Animals, and Human
Body. Activity destinations now come from the shared catalog, covering six
activities. Retrieve relevant passages rather than sending all content by default.

## Why the guide needs a server

The browser is the screen on a visitor's computer. A server is the part we run
behind that screen. Keep the model's API key on the server, because browser code
is visible to visitors. Kiro credits pay for help building this code; model calls
made by the finished app have their own provider and cost.

Choose that provider, a spending limit, and a host with Afia before enabling calls.
This document gives Kiro a concrete starting point without choosing them for her.

## Planned request

Use a same-origin `POST /api/guide`, adapted to the chosen host. Its JSON body is:

```json
{
  "question": "Where does moonlight come from?",
  "level": "short"
}
```

The server must accept only a nonempty string up to `maxQuestionLength` (300)
characters and a level of `short` or `detail`. Apply the same bounds on the server
as on the screen. The screen's limits alone cannot protect a public endpoint.

Retrieve a small set of relevant passages from `src/content/library.ts`. Send
their stable IDs and original summaries to the provider with the question and
reading-level instruction. Tell the model to explain only what those passages
support. Do not let it generate new activities, code, or web links.

## Planned response

A supported response names one passage from the supplied context:

```json
{
  "supported": true,
  "passageId": "reflected-light",
  "text": "The Moon reflects sunlight. It does not make its own light."
}
```

For a question that the supplied context cannot answer:

```json
{ "supported": false }
```

`validateGuideResponse(response, contextIds)` in `src/guide/libraryGuide.ts`
already checks that structure, a nonempty answer up to `maxAnswerLength` (1,400)
characters, and an existing passage ID that was actually in the context. It
derives the title, NASA links, and activity from our library. Model-supplied
URLs, source IDs, titles, and activities are never used to create links.

This validator does not prove an answer is factually correct. A model could name
a real passage while making a wrong claim. Prompting, relevance checks, and a
human review of representative answers still matter before the live guide ships.
Render accepted text through React as ordinary text, without HTML or executable
code. Apply provider output limits as well as validating the returned length.

## Connection work still needed

- Implement the chosen host's endpoint and provider adapter. Keep keys server-side.
- Bound the context and provider output; add request throttling and a total budget.
- Set a timeout covering the provider request and response reading.
- Validate the response on the server before returning it, then on the client.
- Add loading/error states and prevent an old request replacing a newer question
  or reading level. Do not retain question histories or log raw child questions.
- Label accepted model answers as AI, and library fallbacks as prepared answers.
- On timeout, outage, invalid output, or unsupported context, show an explicit
  prepared fallback or our checked-library scope message.
- Test those failures without paid calls; review examples at both reading levels
  once the selected provider is authorized.

Task 6 remains unfinished. Preparing this boundary is not live AI implementation
and does not count as a Kiro contribution.
