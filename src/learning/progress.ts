import {
  topics,
  worldQuizzes,
  worlds,
  type TopicId,
  type WorldId,
} from "../content/library";

export type LearningProgress = {
  visited: TopicId[];
  /** Topics whose guided mission check was answered correctly. Not visits. */
  completed: TopicId[];
  checkpoints: Partial<Record<WorldId, number>>;
};

// Only topics that have a guided mission can be completed. Stored IDs outside
// this list are ignored, so edited data cannot show a badge nobody can earn.
export const missionTopics: TopicId[] = ["earth", "bee", "lungs"];

export const isCompleted = (progress: LearningProgress, id: TopicId) =>
  progress.completed.includes(id);

// Returns the SAME object when nothing changes, so a replay cannot award a
// discovery twice and React skips the needless update.
export function completeTopic(
  progress: LearningProgress,
  id: TopicId,
): LearningProgress {
  if (!missionTopics.includes(id) || isCompleted(progress, id)) return progress;
  return { ...progress, completed: [...progress.completed, id] };
}

export const progressKey = "discovery-island-progress-v1";

// Stored progress contains topic IDs and quiz scores only. Treat old or edited
// browser data as unknown so it cannot break a child's next visit.
export function parseProgress(saved: string | null): LearningProgress {
  const empty: LearningProgress = {
    visited: [],
    completed: [],
    checkpoints: {},
  };
  if (!saved) return empty;
  try {
    const value: unknown = JSON.parse(saved);
    if (!value || typeof value !== "object") return empty;
    const data = value as Record<string, unknown>;
    const visited = Array.isArray(data.visited)
      ? [
          ...new Set(
            data.visited.filter(
              (id): id is TopicId =>
                typeof id === "string" && Object.hasOwn(topics, id),
            ),
          ),
        ]
      : [];
    const completed = Array.isArray(data.completed)
      ? [
          ...new Set(
            data.completed.filter(
              (id): id is TopicId =>
                typeof id === "string" &&
                Object.hasOwn(topics, id) &&
                missionTopics.includes(id as TopicId),
            ),
          ),
        ]
      : [];
    const checkpoints: LearningProgress["checkpoints"] = {};
    if (data.checkpoints && typeof data.checkpoints === "object") {
      const scores = data.checkpoints as Record<string, unknown>;
      for (const id of Object.keys(worlds) as WorldId[]) {
        const score = scores[id];
        if (
          typeof score === "number" &&
          Number.isInteger(score) &&
          score >= 0 &&
          score <= worldQuizzes[id].length
        )
          checkpoints[id] = score;
      }
    }
    return { visited, completed, checkpoints };
  } catch {
    return empty;
  }
}

export function readProgress(): LearningProgress {
  try {
    return parseProgress(window.localStorage.getItem(progressKey));
  } catch {
    return parseProgress(null);
  }
}
