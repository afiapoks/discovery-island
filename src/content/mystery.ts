import type { SourceId } from "./library";
import type { MissionOption } from "./earthMission";

/**
 * "One Sun, two places". No new facts: it reuses the checked day-night and
 * earth-facts claims that a place has daytime when it faces the Sun and night
 * when it faces away. "At the same time" follows from Earth being lit on the
 * side that faces the Sun. Two opposite places on the equator is a simplified
 * model, not a real clock, and not to scale.
 */
export const mystery: {
  title: string;
  heading: string;
  eyebrow: string;
  question: string;
  guessOptions: string[];
  tryPrompt: string;
  action: string;
  checkQuestion: string;
  checkOptions: MissionOption[];
  correct: number;
  explanation: string;
  diagramNote: string;
  sources: SourceId[];
} = {
  title: "One Sun, two places",
  heading: "Can places have day and night at the same time?",
  eyebrow: "Space · Prepared mystery · About five minutes",
  question:
    "There is one Sun. Can one place on Earth have day while another place has night?",
  guessOptions: [
    "Yes, at the same time",
    "No, it is the same everywhere",
    "I am not sure yet",
  ],
  tryPrompt:
    "Place A is the round yellow dot. Place B is the square marker on the opposite side of Earth. Turn Earth until A is in the dark. Then look at B.",
  action: "Turn Earth until A is in the dark and B faces the Sun",
  checkQuestion: "A is at night. What is place B experiencing?",
  checkOptions: [
    {
      text: "B has night too.",
      hint: "Look at where B is. It faces the Sun, and the Sun is still shining on that side of Earth.",
    },
    {
      text: "B has daytime, because it faces the Sun.",
      hint: "",
    },
    {
      text: "The Sun switches off everywhere.",
      hint: "The Sun keeps shining. B faces it right now, so look at B on the bright side.",
    },
  ],
  correct: 1,
  explanation:
    "The Sun lights the side of Earth that faces it. Place B faces the Sun right now, so it has daytime. Place A faces away from the Sun, so it has night. Because Earth is round, one half has day while the other half has night.",
  diagramNote:
    "The picture shows two opposite places on Earth’s equator. It is simplified and not to scale. It is not a real local clock or a model of seasons.",
  sources: ["day-night", "earth-facts"],
};

export const mysteryReflection =
  "Imagine a friend at place B. How would you explain why your skies look different?";
