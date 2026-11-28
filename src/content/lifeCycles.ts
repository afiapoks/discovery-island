import type { SourceId, TopicId } from "./library";

export type CycleId = "butterfly-cycle" | "frog-cycle";
export const lifeCycles: Record<
  CycleId,
  {
    topic: TopicId;
    source: SourceId;
    note: string;
    stages: {
      name: string;
      text: string;
      drawing:
        | "egg"
        | "caterpillar"
        | "chrysalis"
        | "butterfly"
        | "tadpole"
        | "froglet"
        | "frog";
    }[];
  }
> = {
  "butterfly-cycle": {
    topic: "butterfly",
    source: "butterflies",
    note: "A life cycle, not a clock. Stage lengths vary by species and conditions.",
    stages: [
      {
        name: "Egg",
        text: "A female butterfly lays eggs. A caterpillar develops inside each egg.",
        drawing: "egg",
      },
      {
        name: "Caterpillar",
        text: "The egg hatches into a larva, called a caterpillar. It feeds and grows.",
        drawing: "caterpillar",
      },
      {
        name: "Chrysalis",
        text: "The caterpillar becomes a pupa. Inside the chrysalis, its body changes into the adult form.",
        drawing: "chrysalis",
      },
      {
        name: "Adult butterfly",
        text: "An adult emerges. After mating, a female can lay eggs for the next generation.",
        drawing: "butterfly",
      },
    ],
  },
  "frog-cycle": {
    topic: "frog",
    source: "frogs",
    note: "A typical frog cycle. Some species develop without a free-swimming tadpole stage.",
    stages: [
      {
        name: "Egg",
        text: "Many female frogs lay eggs in water. The young develop inside them.",
        drawing: "egg",
      },
      {
        name: "Tadpole",
        text: "A tadpole swims with a tail and breathes through gills.",
        drawing: "tadpole",
      },
      {
        name: "Young frog",
        text: "Legs and lungs develop. Its body gradually absorbs the tail.",
        drawing: "froglet",
      },
      {
        name: "Adult frog",
        text: "An adult can exchange gases through lungs and moist skin. Breeding can begin a new generation.",
        drawing: "frog",
      },
    ],
  },
};
