import { topics, type SourceId, type TopicId } from "./library";

/**
 * Content for the guided Earth mission. The explanation itself is not copied
 * here: the mission reads it from `topics.earth`, so there is one checked text.
 * The check question uses only claims already in that text (Earth's spin turns
 * a place toward or away from the Sun, and a trip around the Sun takes a year).
 */
export type MissionOption = {
  text: string;
  /** Shown after this option is chosen. Empty for the correct option. */
  hint: string;
};

export const earthMission: {
  topic: TopicId;
  prompt: string;
  question: string;
  options: MissionOption[];
  correct: number;
  explanation: string;
  sources: SourceId[];
} = {
  topic: "earth",
  prompt:
    "Turn Earth until the yellow dot is on the dark side. What do you notice?",
  question:
    "In the activity, the yellow dot is on the side of Earth facing away from the Sun. What is happening there?",
  options: [
    {
      text: "It is night there, because the Sun switched off.",
      hint: "Look at the picture again. The Sun keeps shining on the other side of Earth while the yellow dot is in the dark.",
    },
    {
      text: "It is night there, because Earth's spin turned that place away from the Sun.",
      hint: "",
    },
    {
      text: "It is night there, because Earth just finished a trip around the Sun.",
      hint: "A trip around the Sun takes about a year. Turn Earth in the activity and notice how your place moves between the bright and dark sides.",
    },
  ],
  correct: 1,
  explanation: `${topics.earth.short} A trip around the Sun takes about a year, so it is not what makes one night.`,
  sources: ["day-night", "earth-facts"],
};
