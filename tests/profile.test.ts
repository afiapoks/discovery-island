import { describe, expect, it } from "vitest";
import { parseProfile } from "../src/learning/profile";

describe("learner profile on this browser", () => {
  it("does not admit missing or invalid profiles", () => {
    for (const saved of [
      null,
      "{",
      "null",
      "2",
      JSON.stringify({ nickname: " ", avatar: "frog" }),
      JSON.stringify({ nickname: "Explorer", avatar: "retired" }),
      JSON.stringify({ nickname: "x".repeat(25), avatar: "earth" }),
    ]) {
      expect(parseProfile(saved)).toBeNull();
    }
  });

  it("restores only the chosen profile fields and defaults an old reading setting safely", () => {
    expect(
      parseProfile(
        JSON.stringify({
          nickname: "  Star Explorer  ",
          avatar: "frog",
          level: "detail",
          email: "not-a-profile-field",
        }),
      ),
    ).toEqual({ nickname: "Star Explorer", avatar: "frog", level: "detail" });
    expect(
      parseProfile(
        JSON.stringify({
          nickname: "Explorer",
          avatar: "buddy",
          level: "retired",
        }),
      )?.level,
    ).toBe("short");
  });
});
