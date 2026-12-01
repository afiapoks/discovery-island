import { describe, expect, it } from "vitest";
import { introQuestions, topics, worlds } from "../src/content/library";
import {
  answerFromLibrary,
  answerWithContext,
  explainObservation,
  explainTriedQuestion,
  validReferences,
} from "../src/guide/libraryGuide";
import type { Observation } from "../src/learning/missions";

describe("the three world intro questions", () => {
  it("each has a prepared, source-backed answer and a real activity", () => {
    const expected = {
      space: ["earth-rotation", "day-night"],
      animals: ["pollen-trail", "pollination"],
      body: ["body-team", "body-tour"],
    } as const;
    for (const world of Object.keys(worlds) as (keyof typeof worlds)[]) {
      const answer = answerFromLibrary(introQuestions[world], "short");
      expect(answer.supported, world).toBe(true);
      expect(answer.passageId, world).toBe(expected[world][0]);
      expect(answer.activityId, world).toBe(expected[world][1]);
      expect(validReferences(answer.sourceIds, answer.activityId)).toBe(true);
    }
    expect(answerFromLibrary(introQuestions.body, "short").sourceIds).toEqual([
      "heart",
      "lungs",
      "brain",
    ]);
  });
  it("keeps sleep, medical, and unrelated questions unsupported", () => {
    for (const question of [
      "Why does night happen if I cannot sleep?",
      "Why does night happen if the Sun is a star?",
      "How does a bee help a flower grow faster with medicine?",
      "How do your heart, lungs, and brain work if I am sick?",
      "How does my heart help me sleep at night?",
      "Why does the Sun keep shining?",
      "How do bees make honey?",
    ])
      expect(answerFromLibrary(question, "short").supported, question).toBe(false);
  });
});

const earthNight: Observation = { kind: "earth", state: "Night" };

describe("explaining what the learner tried", () => {
  it("links each observation to its checked sources and activity", () => {
    const cases: [Observation, string[], string][] = [
      [earthNight, ["day-night", "earth-facts"], "day-night"],
      [{ kind: "bee", step: 1 }, ["pollinators"], "pollination"],
      [{ kind: "bee", step: 2 }, ["pollinators"], "pollination"],
      [{ kind: "organ", part: "lungs", previous: "brain" }, ["lungs"], "body-tour"],
      [
        { kind: "organ", part: "heart", previous: "lungs" },
        ["lungs", "heart"],
        "body-tour",
      ],
      [{ kind: "organ", part: "brain", previous: "heart" }, ["brain"], "body-tour"],
    ];
    for (const [observation, sourceIds, activityId] of cases) {
      const answer = explainObservation(observation, "short")!;
      expect(answer.supported).toBe(true);
      expect(answer.scene).toBe(true);
      expect(answer.sourceIds).toEqual(sourceIds);
      expect(answer.activityId).toBe(activityId);
      expect(validReferences(answer.sourceIds, answer.activityId)).toBe(true);
      expect(answer.text).not.toContain("—");
    }
  });
  it("describes the real event, then the checked topic text at the chosen level", () => {
    const short = explainObservation(earthNight, "short")!;
    const detail = explainObservation(earthNight, "detail")!;
    expect(short.text).toContain("dark side");
    expect(short.text).toContain(topics.earth.short);
    expect(detail.text).toContain(topics.earth.detail);
    const tour = explainObservation(
      { kind: "organ", part: "heart", previous: "lungs" },
      "short",
    )!;
    expect(tour.text).toMatch(/lungs, then the heart/);
    expect(tour.text).toMatch(/not a model of real breathing/);
    // Heart without Lungs first does not claim an ordered journey.
    const heartOnly = explainObservation(
      { kind: "organ", part: "heart", previous: "brain" },
      "short",
    )!;
    expect(heartOnly.text).not.toMatch(/lungs, then the heart/);
  });
  it("answers the explicit questions from the observation", () => {
    for (const question of [
      explainTriedQuestion,
      "Why did that happen?",
      "why did that happen",
    ]) {
      const answer = answerWithContext(question, "short", earthNight);
      expect(answer.scene, question).toBe(true);
    }
  });
  it("never invents an event when nothing was tried", () => {
    const answer = answerWithContext(explainTriedQuestion, "short");
    expect(answer.supported).toBe(false);
    expect(answer.needsAction).toBe(true);
    expect(answer.sourceIds).toEqual([]);
    expect(answer.activityId).toBeUndefined();
    expect(
      answerWithContext("Why did that happen?", "short", { kind: "reset" }).supported,
    ).toBe(false);
  });
  it("leaves ordinary and unsupported questions alone", () => {
    expect(
      answerWithContext("Why does the Moon change shape?", "short", earthNight)
        .passageId,
    ).toBe("moon-view");
    for (const question of [
      "Why can't I sleep at night?",
      "Why did my dog get sick?",
      "What happened to the dinosaurs?",
    ])
      expect(
        answerWithContext(question, "short", earthNight).supported,
        question,
      ).toBe(false);
  });
});
