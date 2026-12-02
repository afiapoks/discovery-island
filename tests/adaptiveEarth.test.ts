import { describe, expect, it } from "vitest";
import { earthMission } from "../src/content/earthMission";
import { missions } from "../src/content/missions";
import { mystery, mysteryReflection } from "../src/content/mystery";
import {
  earthCoaching,
  misconceptionFromCheck,
  nextRetryReason,
  reflectionPrompt,
} from "../src/learning/earthCoach";
import {
  advanceMystery,
  emptyMystery,
  mysteryCanCheck,
  mysteryFeedback,
  pairExplanation,
} from "../src/learning/mystery";
import {
  advance,
  emptyRun,
  type EarthState,
  type Observation,
} from "../src/learning/missions";
import { parseProgress, completeTopic } from "../src/learning/progress";
import { daylight, oppositeAngle, twoPlaces } from "../src/science/geometry";

const states: (EarthState | undefined)[] = [
  undefined,
  "Day",
  "Sunrise",
  "Sunset",
  "Night",
];
const turn = (angle: number): Observation => ({
  kind: "earth",
  state: daylight(angle),
});
const darkDot = /dark|night/i;

describe("misconception priority", () => {
  it("maps wrong check options to a misconception", () => {
    expect(misconceptionFromCheck(0)).toBe("sun-off");
    expect(misconceptionFromCheck(2)).toBe("orbit");
    expect(misconceptionFromCheck(earthMission.correct)).toBeUndefined();
  });
  it("keeps the reason when there is no new check answer", () => {
    expect(nextRetryReason("orbit", null, 1)).toBe("orbit");
    expect(nextRetryReason(undefined, null, 1)).toBeUndefined();
  });
  it("replaces the reason on a latest wrong check and clears it on a correct one", () => {
    expect(nextRetryReason("orbit", 0, 1)).toBe("sun-off");
    expect(nextRetryReason("sun-off", 2, 1)).toBe("orbit");
    expect(nextRetryReason("sun-off", 1, 1)).toBeUndefined();
  });
  it("coaches the latest check misconception over the original guess", () => {
    // A learner who guessed "stays daytime" but then chose "Sun switched off".
    const coaching = earthCoaching({
      guess: 1,
      state: "Night",
      retryReason: "sun-off",
      level: "short",
    });
    expect(coaching.question).toMatch(/Sun/);
    expect(coaching.question).not.toMatch(/direction your place faces/);
    const orbit = earthCoaching({
      guess: 0,
      state: "Day",
      retryReason: "orbit",
      level: "detail",
    });
    expect(orbit.question).toMatch(/trip around the Sun/);
  });
  it("Reset clears scene proof but not the teaching reason", () => {
    const reason = nextRetryReason("orbit", null, 1); // Reset never calls this with a choice
    const afterReset = advance("earth", advance("earth", emptyRun, turn(180)), {
      kind: "reset",
    });
    expect(afterReset).toEqual(emptyRun);
    expect(reason).toBe("orbit");
  });
});

describe("coaching follows the real scene", () => {
  it("never mentions a dark dot or night in the question unless it is Night", () => {
    for (const guess of [null, 0, 1, 2])
      for (const retryReason of [undefined, "sun-off", "orbit"] as const)
        for (const level of ["short", "detail"] as const)
          for (const state of states) {
            const { question, observation } = earthCoaching({
              guess,
              state,
              retryReason,
              level,
            });
            const label = `${guess} ${retryReason} ${level} ${state}`;
            if (state !== "Night") {
              expect(question, label).not.toMatch(/Your dot is dark/);
              expect(question, label).not.toMatch(/it is night there/);
              expect(observation, label).not.toMatch(/it is night there/);
              expect(observation, label).not.toMatch(/dark side, so/);
            }
          }
  });
  it("invites an action with no claim when nothing has happened", () => {
    const { observation } = earthCoaching({
      guess: 2,
      state: undefined,
      level: "short",
    });
    expect(observation).toMatch(/not turned Earth yet/);
    expect(observation).not.toMatch(darkDot);
  });
  it("uses the three guess questions at Night", () => {
    const q = (guess: number) =>
      earthCoaching({ guess, state: "Night", level: "short" }).question;
    expect(q(2)).toBe(
      "Your dot is dark, but look at the Sun. Is it still shining on Earth’s other side?",
    );
    expect(q(1)).toMatch(/direction your place faces/);
    expect(q(0)).toMatch(/explain why/);
    expect(q(0)).not.toMatch(/mastered|correct|well done/i);
  });
  it("describes Day and the edges truthfully", () => {
    const o = (state: EarthState) =>
      earthCoaching({ guess: 0, state, level: "short" }).observation;
    expect(o("Day")).toMatch(/faces the Sun/);
    expect(o("Sunrise")).toMatch(/edge/);
    expect(o("Sunset")).toMatch(/edge/);
    expect(o("Night")).toMatch(/dark side/);
  });
  it("keeps the current-Night gate for the real action rule", () => {
    const atNight = advance("earth", emptyRun, turn(180));
    expect(atNight.progress).toBe(1);
    expect(advance("earth", atNight, turn(0)).latest).toEqual({
      kind: "earth",
      state: "Day",
    });
  });
  it("never invents a night prediction for a missing or unknown guess", () => {
    for (const guess of [null, 7, -1]) {
      const { question } = earthCoaching({
        guess,
        state: "Night",
        level: "short",
      });
      expect(question).not.toMatch(/You guessed/);
      expect(question).toMatch(/Sun/);
    }
    const day = earthCoaching({ guess: null, state: undefined, level: "short" });
    expect(day.question).toMatch(/see what happens to your place/);
    expect(day.question).not.toMatch(/your guess does/);
  });
  it("has a plain reflection prompt for thinking or speaking", () => {
    expect(reflectionPrompt).toBe(
      "Compare your guess with what you saw. How would you explain night to a friend?",
    );
    expect(mysteryReflection).toBe(
      "Imagine a friend at place B. How would you explain why your skies look different?",
    );
  });
});

describe("two-place geometry", () => {
  it("derives B from the opposite angle and keeps A and B opposite", () => {
    expect(oppositeAngle(0)).toBe(180);
    expect(oppositeAngle(270)).toBe(90);
    expect(oppositeAngle(-90)).toBe(90);
    expect(oppositeAngle(540)).toBe(0);
  });
  it("B is Day exactly when A is Night, and the reverse", () => {
    for (let a = 0; a <= 720; a += 1) {
      const { a: sa, b: sb } = twoPlaces(a);
      if (sa === "Night") expect(sb, `${a}`).toBe("Day");
      if (sa === "Day") expect(sb, `${a}`).toBe("Night");
      if (sb === "Night") expect(sa, `${a}`).toBe("Day");
      if (sb === "Day") expect(sa, `${a}`).toBe("Night");
    }
  });
  it("handles boundaries: sunrise and sunset swap", () => {
    expect(twoPlaces(0)).toEqual({ a: "Day", b: "Night" });
    expect(twoPlaces(89)).toEqual({ a: "Day", b: "Night" });
    expect(twoPlaces(90)).toEqual({ a: "Sunset", b: "Sunrise" });
    expect(twoPlaces(91)).toEqual({ a: "Night", b: "Day" });
    expect(twoPlaces(180)).toEqual({ a: "Night", b: "Day" });
    expect(twoPlaces(269)).toEqual({ a: "Night", b: "Day" });
    expect(twoPlaces(270)).toEqual({ a: "Sunrise", b: "Sunset" });
    expect(twoPlaces(271)).toEqual({ a: "Day", b: "Night" });
    expect(twoPlaces(360)).toEqual(twoPlaces(0));
    expect(twoPlaces(-90)).toEqual(twoPlaces(270));
  });
  it("rejects non-finite angles like the other helpers", () => {
    expect(() => twoPlaces(Number.NaN)).toThrow(RangeError);
  });
});

describe("mystery real-event gates", () => {
  const run = (events: Observation[]) =>
    events.reduce(advanceMystery, emptyMystery);
  it("is locked with no action, after Reset, and with no guess", () => {
    expect(mysteryCanCheck(true, emptyMystery)).toBe(false);
    expect(mysteryCanCheck(true, run([turn(180), { kind: "reset" }]))).toBe(
      false,
    );
    expect(mysteryCanCheck(false, run([turn(180)]))).toBe(false);
  });
  it("needs a real Night event, not Day or the edges", () => {
    for (const angle of [0, 45, 90, 270, 315, 360])
      expect(mysteryCanCheck(true, run([turn(angle)])), `${angle}`).toBe(false);
    expect(mysteryCanCheck(true, run([turn(180)]))).toBe(true);
  });
  it("relocks when A leaves Night and reopens on return", () => {
    const away = run([turn(180), turn(0)]);
    expect(away.proven).toBe(true);
    expect(mysteryCanCheck(true, away)).toBe(false);
    expect(mysteryCanCheck(true, run([turn(180), turn(0), turn(200)]))).toBe(
      true,
    );
    for (const angle of [90, 270])
      expect(mysteryCanCheck(true, run([turn(180), turn(angle)]))).toBe(false);
  });
  it("ignores other worlds' observations and clears on a fresh retry", () => {
    expect(
      run([turn(180), { kind: "bee", step: 1 }]),
    ).toEqual(run([turn(180)]));
    expect(run([turn(180), { kind: "reset" }])).toEqual(emptyMystery);
  });
  it("feedback follows the real state", () => {
    expect(mysteryFeedback(emptyMystery)).toMatch(/Turn Earth to start/);
    expect(mysteryFeedback(run([turn(0)]))).toMatch(/A faces the Sun/);
    expect(mysteryFeedback(run([turn(90)]))).toMatch(/sunset/);
    expect(mysteryFeedback(run([turn(180)]))).toMatch(/B faces the Sun/);
  });
});

describe("two-place explanation", () => {
  const text = (angle: number) => {
    const { a, b } = twoPlaces(angle);
    return pairExplanation(a, b);
  };
  it("describes both boundaries at 90 and 270 degrees", () => {
    expect(text(90)).toMatch(/A is at sunset and B is at sunrise/);
    expect(text(270)).toMatch(/A is at sunrise and B is at sunset/);
    for (const angle of [90, 270]) expect(text(angle)).not.toMatch(/has day/);
  });
  it("says day and night for ordinary positions", () => {
    for (const angle of [0, 180, 45, 200]) expect(text(angle)).toMatch(/has day/);
  });
});

describe("mystery content", () => {
  it("has one correct answer and child-friendly hints for the wrong ones", () => {
    expect(mystery.checkOptions[mystery.correct].text).toMatch(/daytime/);
    mystery.checkOptions.forEach((option, i) => {
      if (i === mystery.correct) expect(option.hint).toBe("");
      else expect(option.hint).toMatch(/Sun/);
    });
    const texts = mystery.checkOptions.map((o) => o.text).join(" ");
    expect(texts).toMatch(/B has night too/);
    expect(texts).toMatch(/Sun switches off everywhere/);
  });
  it("labels the diagram as simplified and not to scale, with no em dashes", () => {
    expect(mystery.diagramNote).toMatch(/not to scale/);
    expect(mystery.diagramNote).toMatch(/equator/);
    const all = JSON.stringify([mystery, mysteryReflection, reflectionPrompt]);
    expect(all).not.toMatch(/\u2014/);
    expect(JSON.stringify(missions.earth)).not.toMatch(/\u2014/);
  });
  it("promises no daily content, streaks, or awards", () => {
    const all = JSON.stringify(mystery).toLowerCase();
    for (const word of ["daily", "streak", "reminder", "badge", "score"])
      expect(all).not.toContain(word);
  });
});

describe("no extra persistent progress", () => {
  it("keeps the saved progress shape and ignores mystery IDs", () => {
    const saved = parseProgress(
      JSON.stringify({
        visited: ["earth"],
        completed: ["earth", "mystery", "one-sun-two-places"],
        checkpoints: { space: 2 },
        mystery: true,
        guess: 1,
      }),
    );
    expect(saved).toEqual({
      visited: ["earth"],
      completed: ["earth"],
      checkpoints: { space: 2 },
    });
    expect(Object.keys(saved).sort()).toEqual([
      "checkpoints",
      "completed",
      "visited",
    ]);
  });
  it("cannot complete the mystery as a topic", () => {
    const base = parseProgress(null);
    expect(completeTopic(base, "mystery" as never)).toBe(base);
  });
});
