import { describe, expect, it } from "vitest";
import { parseProgress } from "../src/learning/progress";

describe("saved learning progress", () => {
  it("recovers from missing, malformed, and outdated data", () => {
    for (const saved of [null, "{", "null", "4", '"old-format"']) {
      expect(parseProgress(saved)).toEqual({
        visited: [],
        completed: [],
        checkpoints: {},
      });
    }
  });

  it("retains distinct topics that share an activity and excludes stale IDs", () => {
    const progress = parseProgress(
      JSON.stringify({
        visited: [
          "moon",
          "sun",
          "moon",
          "heart",
          "lungs",
          "brain",
          "retired-topic",
          null,
        ],
        checkpoints: {},
      }),
    );
    expect(progress.visited).toEqual([
      "moon",
      "sun",
      "heart",
      "lungs",
      "brain",
    ]);
  });

  it("keeps legitimate completed quizzes, including a zero score, without trusting invalid scores or unrelated fields", () => {
    const progress = parseProgress(
      JSON.stringify({
        visited: [],
        checkpoints: { space: 0, animals: 3, body: 9, retired: 2 },
        question: "private text",
      }),
    );
    expect(progress).toEqual({
      visited: [],
      completed: [],
      checkpoints: { space: 0, animals: 3 },
    });
    expect(
      parseProgress(
        JSON.stringify({ checkpoints: { space: -1, animals: "3", body: 1.5 } }),
      ).checkpoints,
    ).toEqual({});
  });
});
