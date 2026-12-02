import { describe, expect, it } from "vitest";
import { sources, topics, worlds } from "../src/content/library";
import { missions, worldMission } from "../src/content/missions";
import { connections } from "../src/content/connections";
import { daylight } from "../src/science/geometry";
import {
  actionDone,
  advance,
  canAward,
  canCheck,
  emptyRun,
  feedbackFor,
  type MissionTopic,
  type Observation,
  type RunState,
} from "../src/learning/missions";
import {
  completeTopic,
  missionTopics,
  parseProgress,
  type LearningProgress,
} from "../src/learning/progress";

const run = (
  topic: MissionTopic,
  events: Observation[],
  start: RunState = emptyRun,
) => events.reduce((state, event) => advance(topic, state, event), start);
const turn = (angle: number): Observation => ({
  kind: "earth",
  state: daylight(angle),
});
const organ = (
  part: "brain" | "lungs" | "heart",
  previous: "brain" | "lungs" | "heart" = "brain",
): Observation => ({ kind: "organ", part, previous });

describe("Earth mission action", () => {
  it("is not complete before any action, or after Reset", () => {
    expect(canCheck("earth", true, emptyRun)).toBe(false);
    expect(canCheck("earth", true, run("earth", [{ kind: "reset" }]))).toBe(
      false,
    );
  });
  it("needs a real Night, using the existing daylight helper", () => {
    // Day, Sunrise, and Sunset boundaries never count.
    for (const angle of [0, 45, 89, 90, 270, 271, 315, 360])
      expect(run("earth", [turn(angle)]).progress, `${angle}`).toBe(0);
    for (const angle of [91, 180, 269])
      expect(run("earth", [turn(angle)]).progress, `${angle}`).toBe(1);
  });
  it("relocks Check and the award when the learner leaves Night", () => {
    const atNight = run("earth", [turn(180)]);
    expect(canCheck("earth", true, atNight)).toBe(true);
    expect(canAward("earth", true, atNight)).toBe(true);
    for (const angle of [0, 90, 270]) {
      const away = run("earth", [turn(angle)], atNight);
      expect(away.progress, `${angle}`).toBe(1); // past proof is kept
      expect(canCheck("earth", true, away), `${angle}`).toBe(false);
      expect(canAward("earth", true, away), `${angle}`).toBe(false);
      // Returning to Night unlocks both again.
      expect(canAward("earth", true, run("earth", [turn(180)], away))).toBe(true);
    }
  });
  it("starts over on Reset", () => {
    const done = run("earth", [turn(180)]);
    expect(run("earth", [{ kind: "reset" }], done)).toEqual(emptyRun);
  });
  it("describes the current scene and never says Night beside Day", () => {
    expect(feedbackFor("earth", run("earth", [turn(180)]))).toMatch(
      /turned away from the Sun/,
    );
    const day = feedbackFor("earth", run("earth", [turn(180), turn(0)]));
    expect(day).toMatch(/bright side/);
    expect(day).toMatch(/Turn back to Night/);
    expect(day).not.toMatch(/turned away|It is night/);
    expect(feedbackFor("earth", run("earth", [turn(180), turn(90)]))).toMatch(
      /sunset.*Turn back to Night/,
    );
    expect(actionDone("earth", run("earth", [turn(180), turn(0)]), 0)).toBe(false);
  });
});

describe("Bee mission actions", () => {
  it("needs pollen carried and then delivered, in order", () => {
    const carried = run("bee", [{ kind: "bee", step: 1 }]);
    expect(carried.progress).toBe(1);
    expect(canCheck("bee", true, carried)).toBe(false);
    expect(canCheck("bee", true, run("bee", [{ kind: "bee", step: 1 }, { kind: "bee", step: 2 }]))).toBe(true);
  });
  it("does not accept delivery first, or a reset as progress", () => {
    expect(run("bee", [{ kind: "bee", step: 2 }]).progress).toBe(0);
    const reset = run(
      "bee",
      [{ kind: "reset" }],
      run("bee", [{ kind: "bee", step: 1 }]),
    );
    expect(reset).toEqual(emptyRun);
  });
  it("describes what the scene shows at each state", () => {
    expect(feedbackFor("bee", emptyRun)).toMatch(/Visit flower one/);
    expect(feedbackFor("bee", { progress: 1 })).toMatch(/Pollen is on board/);
    expect(feedbackFor("bee", { progress: 2 })).toMatch(/same species/);
  });
});

describe("Lungs mission actions", () => {
  it("needs Lungs and then Heart", () => {
    expect(run("lungs", [organ("lungs", "brain")]).progress).toBe(1);
    const done = run("lungs", [organ("lungs"), organ("heart", "lungs")]);
    expect(canCheck("lungs", true, done)).toBe(true);
  });
  it("does not count Heart first, Brain only, or Heart after another stop", () => {
    expect(run("lungs", [organ("heart")]).progress).toBe(0);
    expect(run("lungs", [organ("brain")]).progress).toBe(0);
    expect(
      run("lungs", [organ("lungs"), organ("brain", "lungs"), organ("heart", "brain")])
        .progress,
    ).toBe(0);
  });
  it("is honest that it is a guided tour, not a simulation", () => {
    const text = feedbackFor("lungs", { progress: 2 });
    expect(text).toMatch(/guided tour.*not a model of real breathing/);
    expect(text).toContain(
      "You explored the lungs, then the heart. In your body, the lungs move oxygen into blood, and the heart pumps that blood to body parts.",
    );
    expect(text).not.toMatch(/entered|exchanged/);
  });
});

describe("what unlocks Check and the award", () => {
  it("needs both a prediction and the real actions", () => {
    const done = run("earth", [turn(180)]);
    expect(canCheck("earth", false, done)).toBe(false);
    expect(canAward("earth", false, done)).toBe(false);
    expect(canAward("earth", true, emptyRun)).toBe(false);
    expect(canAward("earth", true, done)).toBe(true);
  });
});

describe("mission content", () => {
  it("covers one mission per world, keyed by topic", () => {
    expect(Object.keys(missions).sort()).toEqual(["bee", "earth", "lungs"]);
    expect([...missionTopics].sort()).toEqual(Object.keys(missions).sort());
    for (const world of Object.keys(worlds) as (keyof typeof worlds)[]) {
      const mission = missions[worldMission[world]];
      expect(mission.world).toBe(world);
      expect(worlds[world].topicIds).toContain(mission.topic);
    }
  });
  it("has a valid answer, a hint for each wrong one, and real sources", () => {
    for (const mission of Object.values(missions)) {
      expect(mission.checkOptions).toHaveLength(3);
      expect(mission.predictOptions).toHaveLength(3);
      mission.checkOptions.forEach((option, i) => {
        if (i === mission.correct) expect(option.hint).toBe("");
        else expect(option.hint.length).toBeGreaterThan(20);
      });
      for (const id of mission.sources)
        expect(sources[id].url).toMatch(/^https:\/\//);
      expect(mission.sources).toContain(topics[mission.topic].source);
      expect(JSON.stringify(mission)).not.toContain("—");
    }
    expect(missions.bee.checkOptions[0].text).toMatch(/pollen between/);
    expect(missions.lungs.checkOptions[1].hint).toMatch(/Which one is the pump/);
  });
});

describe("saving mission progress", () => {
  const empty: LearningProgress = { visited: [], completed: [], checkpoints: {} };
  it("awards each mission once and replay returns the same object", () => {
    for (const id of ["earth", "bee", "lungs"] as const) {
      const first = completeTopic(empty, id);
      expect(first.completed).toEqual([id]);
      expect(completeTopic(first, id)).toBe(first);
    }
  });
  it("keeps old Earth progress, visits, and a zero quiz score", () => {
    const old = JSON.stringify({
      visited: ["earth", "frog"],
      completed: ["earth"],
      checkpoints: { space: 0, body: 2 },
    });
    expect(parseProgress(old)).toEqual({
      visited: ["earth", "frog"],
      completed: ["earth"],
      checkpoints: { space: 0, body: 2 },
    });
  });
  it("stores only topic IDs, never guesses or actions", () => {
    const done = completeTopic(empty, "bee");
    expect(Object.keys(done).sort()).toEqual(["checkpoints", "completed", "visited"]);
    expect(JSON.stringify(done)).not.toMatch(/pollen|prediction|guess/i);
  });
  it("does not let a visit or a quiz score finish a mission", () => {
    const progress = parseProgress(
      JSON.stringify({ visited: ["lungs"], checkpoints: { body: 3 } }),
    );
    expect(progress.completed).toEqual([]);
  });
});

describe("curiosity trail", () => {
  it("explains Frog to Lungs and Lungs to Heart with real sources", () => {
    expect(connections.map((c) => `${c.from}>${c.to}`)).toEqual([
      "frog>lungs",
      "lungs>heart",
    ]);
    for (const link of connections) {
      expect(link.reason.length).toBeGreaterThan(40);
      expect(link.reason).not.toContain("—");
      for (const id of link.sources) expect(sources[id].url).toMatch(/^https:/);
    }
    expect(connections[0].reason).toMatch(/gills/);
    expect(connections[0].reason).toMatch(/moist skin/);
    expect(topics.lungs.related).toBe("frog");
  });
});
