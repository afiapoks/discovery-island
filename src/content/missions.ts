import { earthMission, type MissionOption } from "./earthMission";
import type { SourceId, WorldId } from "./library";
import type { MissionTopic } from "../learning/missions";

/**
 * Text for the three guided missions. Explanations are not copied here: the
 * mission reads them from `topics[...]`, so each fact has one checked home.
 * The discovery sentence is shown to the learner. It is not saved: only the
 * completed topic ID is stored.
 */
export type MissionContent = {
  topic: MissionTopic;
  world: WorldId;
  /** Short name for buttons and badges. */
  title: string;
  heading: string;
  eyebrow: string;
  predictQuestion: string;
  predictOptions: string[];
  /** What to do in the activity. */
  tryPrompt: string;
  /** Checklist shown while the activity is in progress. */
  actions: string[];
  checkQuestion: string;
  checkOptions: MissionOption[];
  correct: number;
  explanation: string;
  /** One sentence shown after completion. */
  discovery: string;
  sources: SourceId[];
};

export const missions: Record<MissionTopic, MissionContent> = {
  earth: {
    topic: "earth",
    world: "space",
    title: "Turn Earth",
    heading: "Why does night happen?",
    eyebrow: "Space · Earth mission",
    predictQuestion:
      "The Sun keeps shining. If the yellow dot turns away from it, what do you think happens there?",
    predictOptions: ["It becomes night", "It stays daytime", "The Sun switches off"],
    tryPrompt: earthMission.prompt,
    actions: ["Turn Earth until the yellow dot is on the dark side"],
    checkQuestion: earthMission.question,
    checkOptions: earthMission.options,
    correct: earthMission.correct,
    explanation: earthMission.explanation,
    discovery:
      "Earth’s spin turns a place away from the Sun, and that place has night.",
    sources: earthMission.sources,
  },
  bee: {
    topic: "bee",
    world: "animals",
    title: "Follow the Pollen",
    heading: "Where does the pollen go?",
    eyebrow: "Animals · Bee mission",
    predictQuestion: "What might this bee carry from flower one to flower two?",
    predictOptions: ["Pollen", "A whole flower", "Seeds"],
    tryPrompt:
      "Visit flower one and look at the bee. Then visit flower two. Watch what the bee carries.",
    actions: [
      "Visit flower one and look at the pollen on the bee",
      "Visit flower two",
    ],
    checkQuestion: "What did the bee’s trip show?",
    checkOptions: [
      { text: "It moved pollen between these flowers.", hint: "" },
      {
        text: "It carried finished seeds between flowers.",
        hint: "Look at what was on the bee. It was pollen, not seeds. Seeds can form later, after other steps.",
      },
      {
        text: "It instantly turned pollen into seeds.",
        hint: "Pollen arriving is called pollination. It comes first. Fertilization and possible seeds come later, so seeds do not appear instantly.",
      },
    ],
    correct: 0,
    explanation:
      "The bee moved pollen from one flower to another flower of the same species. That is pollination. It comes before fertilization and possible seeds, which happen later.",
    discovery:
      "A bee can carry pollen to another flower. Pollination comes first, and seeds can form later.",
    sources: ["pollinators"],
  },
  lungs: {
    topic: "lungs",
    world: "body",
    title: "Follow a Breath",
    heading: "Where does the oxygen go?",
    eyebrow: "Human Body · Lungs mission",
    predictQuestion:
      "Once oxygen moves into blood in the lungs, which teammate helps move that blood around your body?",
    predictOptions: ["Heart", "Lungs", "Brain"],
    tryPrompt:
      "The body tour starts at the Brain. Choose the Lungs, then choose the Heart. Watch the path.",
    actions: ["Choose the Lungs", "Then choose the Heart"],
    checkQuestion: "Which pair of jobs fits this journey?",
    checkOptions: [
      {
        text: "Lungs move oxygen into blood; heart pumps blood.",
        hint: "",
      },
      {
        text: "Heart moves oxygen from air into blood; lungs pump blood.",
        hint: "Which one is the pump? Look at the Heart again, and check which part meets the air.",
      },
      {
        text: "Lungs make blood; heart makes oxygen.",
        hint: "Which one is the pump? The lungs take in oxygen from air. The heart moves the blood. Neither one makes oxygen.",
      },
    ],
    correct: 0,
    explanation:
      "The lungs move oxygen from air into blood. The heart pumps that blood, which carries oxygen to body parts.",
    discovery:
      "The lungs move oxygen into blood, and the heart pumps that blood around the body.",
    sources: ["lungs", "heart"],
  },
};

export const worldMission: Record<WorldId, MissionTopic> = {
  space: "earth",
  animals: "bee",
  body: "lungs",
};
