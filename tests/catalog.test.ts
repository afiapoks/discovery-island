import { describe, expect, it } from "vitest";
import { searchTopics } from "../src/content/library";
import {
  answerFromLibrary,
  validateGuideResponse,
} from "../src/guide/libraryGuide";

describe("local encyclopedia search", () => {
  it("finds a topic by a concept in its explanation, across worlds", () => {
    expect(searchTopics("oxygen")).toEqual(["heart", "lungs"]);
    expect(searchTopics("tadpole")).toEqual(["frog"]);
    expect(searchTopics(" SPACE ")).toEqual(["earth", "moon", "sun"]);
  });
  it("requires all search terms and handles empty or absent topics honestly", () => {
    expect(searchTopics("human oxygen")).toEqual(["heart", "lungs"]);
    expect(searchTopics("oxygen butterfly")).toEqual([]);
    expect(searchTopics("dinosaurs")).toEqual([]);
    expect(searchTopics("  ")).toEqual([]);
  });
});

describe("guide across the new subjects", () => {
  it("connects animal and body questions to their actual activities", () => {
    for (const [question, activity, source] of [
      [
        "How does a caterpillar become a butterfly?",
        "butterfly-cycle",
        "butterflies",
      ],
      ["What happens to a tadpole's tail?", "frog-cycle", "frogs"],
      ["What is pollination?", "pollination", "pollinators"],
      ["What does the heart do?", "body-tour", "heart"],
      ["How does oxygen move into my blood?", "body-tour", "lungs"],
      ["What does the brain do?", "body-tour", "brain"],
    ]) {
      const answer = answerFromLibrary(question, "short");
      expect(answer.supported, question).toBe(true);
      expect(answer.activityId, question).toBe(activity);
      expect(answer.sourceIds, question).toEqual([source]);
    }
    expect(
      answerFromLibrary("Why does my heart hurt?", "short").supported,
    ).toBe(false);
  });
  it("accepts new activity references only from a supplied checked passage", () => {
    const response = {
      supported: true,
      passageId: "pollen-trail",
      text: "Bees can carry pollen between flowers.",
    };
    expect(validateGuideResponse(response, ["pollen-trail"])?.activityId).toBe(
      "pollination",
    );
    expect(validateGuideResponse(response, ["moon-view"])).toBeUndefined();
  });
});
