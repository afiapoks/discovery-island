import type { ReadingLevel } from "../content/library";

export const avatarIds = ["buddy", "earth", "frog", "butterfly"] as const;
export type AvatarId = (typeof avatarIds)[number];
export type LearnerProfile = {
  nickname: string;
  avatar: AvatarId;
  level: ReadingLevel;
};
export const profileKey = "discovery-island-learner-v1";

export function parseProfile(saved: string | null): LearnerProfile | null {
  if (!saved) return null;
  try {
    const value: unknown = JSON.parse(saved);
    if (!value || typeof value !== "object") return null;
    const data = value as Record<string, unknown>;
    if (
      typeof data.nickname !== "string" ||
      !data.nickname.trim() ||
      data.nickname.length > 24
    )
      return null;
    if (!avatarIds.includes(data.avatar as AvatarId)) return null;
    return {
      nickname: data.nickname.trim(),
      avatar: data.avatar as AvatarId,
      level: data.level === "detail" ? "detail" : "short",
    };
  } catch {
    return null;
  }
}

export function readProfile(): LearnerProfile | null {
  try {
    return parseProfile(window.localStorage.getItem(profileKey));
  } catch {
    return null;
  }
}
