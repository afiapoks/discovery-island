import { describe, expect, it } from "vitest";
import { earthMission } from "../src/content/earthMission";
import { sources, topics } from "../src/content/library";
import {
  completeTopic,
  isCompleted,
  parseProgress,
  type LearningProgress,
} from "../src/learning/progress";

const empty: LearningProgress = { visited: [], completed: [], checkpoints: {} };

describe("Earth mission content", () => {
  it("has one valid correct answer and a hint for each wrong one", () => {
    const { options, correct } = earthMission;
    expect(options).toHaveLength(3);
    expect(Number.isInteger(correct) && correct >= 0 && correct < 3).toBe(true);
    options.forEach((option, i) => {
      if (i === correct) expect(option.hint).toBe("");
      else {
        expect(option.hint.length).toBeGreaterThan(20);
        // A hint should help without announcing which option is right.
        expect(option.hint).not.toMatch(/\b(option|answer) [A-C]\b/i);
      }
    });
  });

  it("is grounded in the existing Earth text and sources", () => {
    expect(earthMission.topic).toBe("earth");
    expect(earthMission.explanation).toContain(topics.earth.short);
    expect(earthMission.options[earthMission.correct].text).toMatch(/spin/i);
    expect(earthMission.sources).toContain(topics.earth.source);
    for (const id of earthMission.sources)
      expect(sources[id].url).toMatch(/^https:\/\//);
    expect(JSON.stringify(earthMission)).not.toContain("—");
  });
});

describe("completing the Earth mission", () => {
  it("awards Earth once and returns the same object on replay", () => {
    const first = completeTopic(empty, "earth");
    expect(first.completed).toEqual(["earth"]);
    expect(isCompleted(first, "earth")).toBe(true);
    expect(completeTopic(first, "earth")).toBe(first);
  });

  it("ignores topics without a mission", () => {
    expect(completeTopic(empty, "moon")).toBe(empty);
  });

  it("keeps visits, completions, and quiz scores separate", () => {
    const visitedOnly = { ...empty, visited: ["earth" as const] };
    expect(isCompleted(visitedOnly, "earth")).toBe(false);
    const quizOnly = { ...empty, checkpoints: { space: 3 } };
    expect(isCompleted(quizOnly, "earth")).toBe(false);
    const done = completeTopic(
      { ...visitedOnly, checkpoints: { space: 0 } },
      "earth",
    );
    expect(done.visited).toEqual(["earth"]);
    expect(done.checkpoints).toEqual({ space: 0 });
  });
});

describe("restoring completed progress", () => {
  it("round-trips a saved completion", () => {
    const done = completeTopic(empty, "earth");
    expect(parseProgress(JSON.stringify(done))).toEqual(done);
  });

  it("filters mixed invalid IDs but keeps earth, visits, and zero scores", () => {
    const progress = parseProgress(
      JSON.stringify({
        visited: ["earth", "moon"],
        completed: ["earth", "earth", "moon", "retired", 7, null, "__proto__"],
        checkpoints: { space: 0 },
      }),
    );
    expect(progress).toEqual({
      visited: ["earth", "moon"],
      completed: ["earth"],
      checkpoints: { space: 0 },
    });
  });

  it("treats missing or non-list completed data as empty without losing the rest", () => {
    for (const completed of [undefined, "earth", { earth: true }, 3]) {
      const progress = parseProgress(
        JSON.stringify({
          visited: ["sun"],
          completed,
          checkpoints: { body: 2 },
        }),
      );
      expect(progress).toEqual({
        visited: ["sun"],
        completed: [],
        checkpoints: { body: 2 },
      });
    }
  });
});
