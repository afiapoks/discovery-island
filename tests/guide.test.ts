import { describe, expect, it } from "vitest";
import { guideQuestions, passages, type PassageId } from "../src/content/library";
import {
  answerFromLibrary,
  maxAnswerLength,
  validReferences,
  validateGuideResponse,
} from "../src/guide/libraryGuide";

describe("prepared guide, no model calls", () => {
  it("connects supported questions to real sources and an existing activity", () => {
    for (const question of [
      "Why does nighttime happen?",
      "Why does the Moon change shape?",
      "Does the Moon make its own light?",
      "Why does Earth have a year?",
    ]) {
      const answer = answerFromLibrary(question, "short");
      expect(answer.supported).toBe(true);
      expect(validReferences(answer.sourceIds, answer.activityId)).toBe(true);
    }
  });
  it("changes reading detail without changing the source or activity", () => {
    const short = answerFromLibrary("Why does the Moon change shape?", "short");
    const detail = answerFromLibrary(
      "Why does the Moon change shape?",
      "detail",
    );
    expect(short.text).not.toBe(detail.text);
    expect(short.sourceIds).toEqual(detail.sourceIds);
    expect(short.activityId).toBe(detail.activityId);
  });
  it("does not invent answers or sources for unsupported or oversized input", () => {
    for (const question of [
      "",
      "How many craters are on the Moon?",
      "What medicine should I take?",
      "Why can't I sleep at night?",
      "Does Earth orbit the Moon?",
      "What is the Moon's full name?",
      "Why does Earth spin?",
      "x".repeat(301),
    ]) {
      const answer = answerFromLibrary(question, "short");
      expect(answer.supported).toBe(false);
      expect(answer.sourceIds).toEqual([]);
      expect(answer.activityId).toBeUndefined();
    }
  });
  it("recognizes common wording without assigning unrelated science topics", () => {
    const examples: [string, PassageId][] = [
      ["Where does moonlight come from?", "reflected-light"],
      ["Please explain moonlight!", "reflected-light"],
      ["WHY DOES THE MOON SHINE?", "reflected-light"],
      ["What are the Moon’s phases?", "moon-view"],
      ["Why is the Moon full?", "moon-view"],
      ["Does Earth’s shadow cause Moon phases?", "moon-view"],
      ["Why do we have day and night?", "earth-rotation"],
      ["Why is it dark at night?", "earth-rotation"],
      ["What causes daytime?", "earth-rotation"],
      ["How long does Earth take to orbit the Sun?", "earth-year"],
      ["What is the difference between a day and a year?", "earth-year"],
    ];
    for (const [question, passageId] of examples) {
      const answer = answerFromLibrary(question, "short");
      expect(answer.supported, question).toBe(true);
      expect(answer.passageId, question).toBe(passageId);
    }
    for (const item of guideQuestions)
      expect(answerFromLibrary(item.question, "short").passageId).toBe(
        item.passageId,
      );
  });
  it("rejects unknown references, inherited names, and executable route strings", () => {
    expect(validReferences(["invented-source"], "day-night")).toBe(false);
    expect(validReferences(["constructor"], "day-night")).toBe(false);
    expect(validReferences([], "day-night")).toBe(false);
    expect(validReferences(["moon-phases"], "javascript:alert(1)")).toBe(false);
    for (const passage of passages)
      expect(validReferences(passage.sourceIds, passage.activityId)).toBe(true);
  });
});

describe("future guide response boundary, no live provider", () => {
  it("uses library metadata rather than URLs or activities supplied by a model", () => {
    const answer = validateGuideResponse(
      {
        supported: true,
        passageId: "reflected-light",
        text: "  The Moon reflects sunlight.  ",
        sourceIds: ["invented-source"],
        activityId: "javascript:alert(1)",
        title: "An invented title",
        url: "https://example.com/",
      },
      ["reflected-light"],
    );
    expect(answer).toEqual({
      supported: true,
      passageId: "reflected-light",
      title: "Where moonlight comes from",
      text: "The Moon reflects sunlight.",
      sourceIds: ["moon-phases", "sun-facts"],
      activityId: "moon-phases",
    });
  });
  it("rejects invented citations and citations outside the supplied context", () => {
    for (const passageId of ["invented", "constructor", "earth-year"])
      expect(
        validateGuideResponse(
          { supported: true, passageId, text: "An explanation." },
          ["moon-view"],
        ),
      ).toBeUndefined();
  });
  it("rejects malformed, missing, empty, and oversized output", () => {
    for (const response of [
      null,
      [],
      "A plain string",
      {},
      { supported: "true", passageId: "moon-view", text: "An explanation." },
      { supported: true, passageId: "moon-view" },
      { supported: true, passageId: "moon-view", text: 123 },
      { supported: true, passageId: "moon-view", text: "   " },
      {
        supported: true,
        passageId: "moon-view",
        text: "x".repeat(maxAnswerLength + 1),
      },
      Object.create({ supported: true, passageId: "moon-view", text: "Inherited" }),
    ])
      expect(validateGuideResponse(response, ["moon-view"])).toBeUndefined();
  });
  it("uses our own scope message when the model cannot support a question", () => {
    const answer = validateGuideResponse(
      { supported: false, text: "Untrusted fallback", sourceIds: ["invented"] },
      ["moon-view"],
    );
    expect(answer?.supported).toBe(false);
    expect(answer?.sourceIds).toEqual([]);
    expect(answer?.passageId).toBeUndefined();
    expect(answer?.text).not.toBe("Untrusted fallback");
  });
});
