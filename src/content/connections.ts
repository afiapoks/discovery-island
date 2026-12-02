import type { SourceId, TopicId } from "./library";

/**
 * Reasons that connect one topic to the next. They are original summaries of
 * facts already checked in `topics`, so the reason shows before the click.
 */
export type Connection = {
  from: TopicId;
  to: TopicId;
  reason: string;
  sources: SourceId[];
};

export const connections: Connection[] = [
  {
    from: "frog",
    to: "lungs",
    reason:
      "A tadpole uses gills. Lungs develop as a typical frog grows. Frogs can also exchange gases through moist skin, and species differ. Explore what human lungs do.",
    sources: ["frogs", "lungs"],
  },
  {
    from: "lungs",
    to: "heart",
    reason:
      "Oxygen has entered blood. What helps that blood travel around the body? Explore the heart.",
    sources: ["lungs", "heart"],
  },
];
