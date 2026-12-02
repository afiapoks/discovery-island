export type WorldId = "space" | "animals" | "body";
export type TopicId =
  | "earth"
  | "moon"
  | "sun"
  | "butterfly"
  | "frog"
  | "bee"
  | "heart"
  | "lungs"
  | "brain";
export type ActivityId =
  | "day-night"
  | "moon-phases"
  | "butterfly-cycle"
  | "frog-cycle"
  | "pollination"
  | "body-tour";
export type ReadingLevel = "short" | "detail";
export type SourceId =
  | "earth-facts"
  | "day-night"
  | "moon-phases"
  | "sun-facts"
  | "butterflies"
  | "frogs"
  | "pollinators"
  | "heart"
  | "lungs"
  | "brain";

export const worlds: Record<
  WorldId,
  {
    name: string;
    tag: string;
    description: string;
    topicIds: TopicId[];
    activities: ActivityId[];
    color: string;
  }
> = {
  space: {
    name: "Space",
    tag: "The observatory",
    color: "#dce6fa",
    description: "Follow the sunlight. Meet our neighbors. Move the Moon.",
    topicIds: ["earth", "moon", "sun"],
    activities: ["day-night", "moon-phases"],
  },
  animals: {
    name: "Animals",
    tag: "The living meadow",
    color: "#dfead1",
    description:
      "Watch tiny lives change and discover a flower's little helpers.",
    topicIds: ["butterfly", "frog", "bee"],
    activities: ["butterfly-cycle", "frog-cycle", "pollination"],
  },
  body: {
    name: "Human Body",
    tag: "Inside you",
    color: "#f4ded6",
    description: "Meet the parts that help you breathe, move, and wonder.",
    topicIds: ["heart", "lungs", "brain"],
    activities: ["body-tour"],
  },
};

export const activities: Record<ActivityId, { name: string; world: WorldId }> =
  {
    "day-night": { name: "Day & night", world: "space" },
    "moon-phases": { name: "Moon phases", world: "space" },
    "butterfly-cycle": { name: "Butterfly life cycle", world: "animals" },
    "frog-cycle": { name: "Frog life cycle", world: "animals" },
    pollination: { name: "A bee's flower trail", world: "animals" },
    "body-tour": { name: "The body team", world: "body" },
  };

export const sources: Record<
  SourceId,
  { title: string; url: string; checked: string }
> = {
  "earth-facts": {
    title: "NASA: Facts about Earth",
    url: "https://science.nasa.gov/earth/facts/",
    checked: "2026-11-25",
  },
  "day-night": {
    title: "NASA Space Place: Earth’s spin and tilt",
    url: "https://spaceplace.nasa.gov/seasons/en/",
    checked: "2026-11-25",
  },
  "moon-phases": {
    title: "NASA: Moon phases",
    url: "https://science.nasa.gov/moon/moon-phases/",
    checked: "2026-11-25",
  },
  "sun-facts": {
    title: "NASA: Sun facts",
    url: "https://science.nasa.gov/sun/facts/",
    checked: "2026-11-25",
  },
  butterflies: {
    title: "Florida Museum: Butterfly life cycles",
    url: "https://www.floridamuseum.ufl.edu/discover-butterflies/faq/",
    checked: "2026-11-28",
  },
  frogs: {
    title: "Australian Museum: Frog life cycle",
    url: "https://australian.museum/learn/teachers/learning/frog-life-cycle/",
    checked: "2026-11-28",
  },
  pollinators: {
    title: "Illinois DNR: Pollinators",
    url: "https://dnr.illinois.gov/education/pollinatormain.html",
    checked: "2026-11-28",
  },
  heart: {
    title: "NIH: How the heart works",
    url: "https://www.nhlbi.nih.gov/health/heart",
    checked: "2026-11-28",
  },
  lungs: {
    title: "NIH: How the lungs work",
    url: "https://www.nhlbi.nih.gov/health/lungs",
    checked: "2026-11-28",
  },
  brain: {
    title: "NIH: Get to know your brain",
    url: "https://www.nimh.nih.gov/news/media/2023/get-to-know-your-brain",
    checked: "2026-11-28",
  },
};

export const topics: Record<
  TopicId,
  {
    name: string;
    tag: string;
    title: string;
    short: string;
    detail: string;
    question: string;
    source: SourceId;
    activity: ActivityId;
    world: WorldId;
    related: TopicId;
  }
> = {
  earth: {
    world: "space",
    related: "butterfly",
    name: "Earth",
    tag: "Our spinning home",
    title: "Your world is always turning.",
    short:
      "Earth spins. Your part of Earth has daytime when it faces the Sun. As it turns away from the Sun, it becomes nighttime.",
    detail:
      "Earth turns around its axis, an imaginary line through its center. That rotation carries places into and out of sunlight. Earth also travels around the Sun, but that journey takes about a year.",
    question: "Why does nighttime happen?",
    source: "day-night",
    activity: "day-night",
  },
  moon: {
    world: "space",
    related: "earth",
    name: "Moon",
    tag: "A changing view",
    title: "One Moon. So many shapes.",
    short:
      "The Moon reflects sunlight. As it travels around Earth, we see different amounts of its bright half. Those changing views are Moon phases.",
    detail:
      "Sunlight lights half the Moon. From Earth, our view of that bright half changes as the Moon orbits us. Ordinary phases happen because of our viewing angle, not because Earth’s shadow covers the Moon.",
    question: "Why does the Moon change shape?",
    source: "moon-phases",
    activity: "moon-phases",
  },
  sun: {
    world: "space",
    related: "bee",
    name: "Sun",
    tag: "Our nearest star",
    title: "Meet the light behind it all.",
    short:
      "The Sun is a star that gives us light and heat. It lights Earth and the Moon. The Moon reflects that light, like a ball beside a lamp.",
    detail:
      "The Sun sends energy into space. It shines with its own light, while the Moon reflects sunlight. Watching where that light lands helps us understand both day and night and Moon phases.",
    question: "Does the Moon make its own light?",
    source: "sun-facts",
    activity: "moon-phases",
  },
  butterfly: {
    name: "Butterfly",
    world: "animals",
    related: "sun",
    tag: "A life in four chapters",
    title: "A caterpillar's next chapter.",
    short:
      "A butterfly begins as an egg. It hatches into a caterpillar, changes inside a chrysalis, and emerges as an adult butterfly.",
    detail:
      "These four stages are egg, larva, pupa, and adult. The caterpillar is the larva; the chrysalis is the pupa. This big change in body form is called metamorphosis.",
    question: "How does a caterpillar become a butterfly?",
    source: "butterflies",
    activity: "butterfly-cycle",
  },
  frog: {
    name: "Frog",
    world: "animals",
    related: "lungs",
    tag: "From swimming to hopping",
    title: "A tadpole is a beginning.",
    short:
      "Many frogs start as eggs in water. A tadpole hatches, grows legs, and becomes a young frog as its tail is absorbed.",
    detail:
      "In a typical frog life cycle, a tadpole swims with a tail and breathes through gills. As it changes, legs and lungs develop. Adult frogs can exchange gases through lungs and moist skin. Some species skip a free-swimming tadpole stage.",
    question: "How does a tadpole become a frog?",
    source: "frogs",
    activity: "frog-cycle",
  },
  bee: {
    name: "Bee",
    world: "animals",
    related: "butterfly",
    tag: "A flower's little visitor",
    title: "A tiny trip can help a plant.",
    short:
      "When a bee visits flowers for food, pollen can stick to it. Carrying pollen to the right part of another flower can help the plant make seeds.",
    detail:
      "Pollination moves pollen to a flower's receiving part, called the stigma. Bees can carry it while collecting nectar or pollen. For many plants, the receiving flower must be the same species. Pollination comes before fertilization and seed formation.",
    question: "How do bees help flowers?",
    source: "pollinators",
    activity: "pollination",
  },
  heart: {
    name: "Heart",
    world: "body",
    related: "lungs",
    tag: "A busy pump",
    title: "A little pump. A big job.",
    short:
      "Your heart pumps blood around your body. Blood carries oxygen and nutrients to the parts that need them.",
    detail:
      "Your heart works with a network of blood vessels. Blood delivers oxygen and nutrients and carries carbon dioxide back toward the lungs. Valves in the heart help keep blood moving in the right direction.",
    question: "What does the heart do?",
    source: "heart",
    activity: "body-tour",
  },
  lungs: {
    name: "Lungs",
    world: "body",
    related: "frog",
    tag: "Air meets your body",
    title: "Every breath has a journey.",
    short:
      "When you breathe in, air enters your lungs. Oxygen moves from that air into your blood. Carbon dioxide moves the other way, so you can breathe it out.",
    detail:
      "This swap is called gas exchange. Blood carries oxygen from the lungs to cells around your body and returns carbon dioxide to be breathed out. The lungs, breathing muscles, and brain work together to make this possible.",
    question: "What do the lungs do?",
    source: "lungs",
    activity: "body-tour",
  },
  brain: {
    name: "Brain",
    world: "body",
    related: "moon",
    tag: "Lots of parts, working together",
    title: "Behind every little wonder.",
    short:
      "Your brain helps you learn, understand sights and sounds, and coordinate movement. Different parts do different jobs together.",
    detail:
      "Some brain regions help with thinking and problem-solving. Others process vision or sound, or coordinate balance. The brain stem helps control basic functions such as breathing and heart rate.",
    question: "What does the brain do?",
    source: "brain",
    activity: "body-tour",
  },
};

/** The question shown in each world's entrance. Each one has a prepared answer. */
export const introQuestions: Record<WorldId, string> = {
  space: "Why does night happen if the Sun keeps shining?",
  animals: "How does a bee help a flower?",
  body: "How do your heart, lungs, and brain work as a team?",
};

export const passages = [
  {
    id: "earth-rotation",
    world: "space",
    title: "Why we have day and night",
    sourceIds: ["day-night", "earth-facts"],
    activityId: "day-night",
    short: topics.earth.short,
    detail: topics.earth.detail,
  },
  {
    id: "moon-view",
    world: "space",
    title: "Why the Moon seems to change shape",
    sourceIds: ["moon-phases"],
    activityId: "moon-phases",
    short: topics.moon.short,
    detail: topics.moon.detail,
  },
  {
    id: "reflected-light",
    world: "space",
    title: "Where moonlight comes from",
    sourceIds: ["moon-phases", "sun-facts"],
    activityId: "moon-phases",
    short:
      "The Moon does not make its own light. Sunlight hits it and bounces toward us. That reflected light is what we call moonlight.",
    detail:
      "The Sun shines with its own light. The Moon’s surface reflects some sunlight into space, including toward Earth. Its bright part changes in our view as the Moon travels around us.",
  },
  {
    id: "earth-year",
    world: "space",
    title: "A day and a year are different journeys",
    sourceIds: ["earth-facts"],
    activityId: "day-night",
    short:
      "Earth spins to give us day and night. Earth also travels around the Sun. One trip around the Sun takes about one year.",
    detail:
      "Rotation means spinning around an axis. Orbiting means traveling around another object. Earth does both: daily rotation changes our view of sunlight, while an orbit around the Sun takes about 365 days.",
  },
  {
    id: "butterfly-change",
    world: "animals",
    title: topics.butterfly.title,
    sourceIds: ["butterflies"],
    activityId: "butterfly-cycle",
    short: topics.butterfly.short,
    detail: topics.butterfly.detail,
  },
  {
    id: "frog-change",
    world: "animals",
    title: topics.frog.title,
    sourceIds: ["frogs"],
    activityId: "frog-cycle",
    short: topics.frog.short,
    detail: topics.frog.detail,
  },
  {
    id: "pollen-trail",
    world: "animals",
    title: topics.bee.title,
    sourceIds: ["pollinators"],
    activityId: "pollination",
    short: topics.bee.short,
    detail: topics.bee.detail,
  },
  {
    id: "heart-pump",
    world: "body",
    title: topics.heart.title,
    sourceIds: ["heart"],
    activityId: "body-tour",
    short: topics.heart.short,
    detail: topics.heart.detail,
  },
  {
    id: "lung-exchange",
    world: "body",
    title: topics.lungs.title,
    sourceIds: ["lungs"],
    activityId: "body-tour",
    short: topics.lungs.short,
    detail: topics.lungs.detail,
  },
  {
    id: "body-team",
    world: "body",
    title: "How the body team works together",
    sourceIds: ["heart", "lungs", "brain"],
    activityId: "body-tour",
    short:
      "The brain helps control breathing. The lungs move oxygen into blood. The heart pumps that blood around the body.",
    detail:
      "The lungs move oxygen from air into blood, and the heart pumps that blood to cells around your body. The brain stem helps control basic functions such as breathing and heart rate. Each part has its own job, and they work together.",
  },
  {
    id: "brain-team",
    world: "body",
    title: topics.brain.title,
    sourceIds: ["brain"],
    activityId: "body-tour",
    short: topics.brain.short,
    detail: topics.brain.detail,
  },
] as const;

export type PassageId = (typeof passages)[number]["id"];

export const guideQuestions: { passageId: PassageId; question: string }[] = [
  { passageId: "earth-rotation", question: topics.earth.question },
  { passageId: "moon-view", question: topics.moon.question },
  { passageId: "reflected-light", question: "Where does moonlight come from?" },
  { passageId: "earth-year", question: "Why does Earth have a year?" },
  { passageId: "butterfly-change", question: topics.butterfly.question },
  { passageId: "frog-change", question: topics.frog.question },
  { passageId: "pollen-trail", question: topics.bee.question },
  { passageId: "heart-pump", question: topics.heart.question },
  { passageId: "lung-exchange", question: topics.lungs.question },
  { passageId: "brain-team", question: topics.brain.question },
  { passageId: "body-team", question: introQuestions.body },
];

export type QuizQuestion = {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  activity: ActivityId;
};

export const quizQuestions: QuizQuestion[] = [
  {
    question: "What makes your part of Earth change from day to night?",
    options: [
      "Earth turns away from sunlight.",
      "The Sun switches its light off.",
      "Earth completes a whole trip around the Sun.",
    ],
    correct: 0,
    explanation:
      "Earth keeps turning. Your place moves out of sunlight while other places turn into it. A trip around the Sun takes about a year.",
    activity: "day-night",
  },
  {
    question: "Where does moonlight come from?",
    options: [
      "The Moon has a giant lamp inside.",
      "The Moon reflects light from the Sun.",
      "Earth lights the whole Moon with streetlights.",
    ],
    correct: 1,
    explanation:
      "The Moon reflects sunlight. It does not shine with its own light like the Sun does.",
    activity: "moon-phases",
  },
  {
    question: "Why do we usually see different Moon phases?",
    options: [
      "The Moon grows and shrinks.",
      "Earth’s shadow covers it every night.",
      "Our view of the Moon’s bright half changes.",
    ],
    correct: 2,
    explanation:
      "The Moon travels around Earth, so we see different amounts of its sunlit half. Earth’s shadow can cause a lunar eclipse, but it is not the cause of ordinary phases.",
    activity: "moon-phases",
  },
];

export const worldQuizzes: Record<WorldId, QuizQuestion[]> = {
  space: quizQuestions,
  animals: [
    {
      question: "What comes after a caterpillar in a butterfly's life cycle?",
      options: ["A chrysalis", "A tadpole", "Another egg"],
      correct: 0,
      explanation:
        "The caterpillar becomes a pupa, called a chrysalis. The adult butterfly emerges later.",
      activity: "butterfly-cycle",
    },
    {
      question: "What happens to a tadpole's tail as it becomes a frog?",
      options: [
        "It becomes wings.",
        "Its body absorbs the tail.",
        "It grows forever.",
      ],
      correct: 1,
      explanation:
        "The tail is gradually absorbed while the young frog develops legs. This is a typical cycle; frog species vary.",
      activity: "frog-cycle",
    },
    {
      question: "What can a bee carry between flowers to help pollination?",
      options: ["Sunlight", "Tiny seeds", "Pollen"],
      correct: 2,
      explanation:
        "Pollen can travel on a bee to a flower's receiving part. Many plants need pollen from their own species.",
      activity: "pollination",
    },
  ],
  body: [
    {
      question: "What is the heart's main job?",
      options: ["Pump blood", "Fill the lungs with air", "Store every sound"],
      correct: 0,
      explanation:
        "The heart pumps blood. Blood carries oxygen and nutrients to body parts.",
      activity: "body-tour",
    },
    {
      question: "Where does oxygen go after moving out of air in your lungs?",
      options: ["Into your hair", "Into your blood", "Back into a flower"],
      correct: 1,
      explanation:
        "Oxygen moves into blood, which carries it through the body. Carbon dioxide moves toward the lungs to be breathed out.",
      activity: "body-tour",
    },
    {
      question:
        "Which body part helps coordinate balance and process sights and sounds?",
      options: ["Only the heart", "Only the lungs", "The brain"],
      correct: 2,
      explanation:
        "Different regions of the brain work on balance, vision, sound, and other jobs.",
      activity: "body-tour",
    },
  ],
};

/** Search bundled topics locally, without sending a child's search anywhere. */
export function searchTopics(query: string): TopicId[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return (Object.keys(topics) as TopicId[]).filter((id) => {
    const topic = topics[id];
    const words =
      `${topic.name} ${worlds[topic.world].name} ${topic.tag} ${topic.short} ${topic.detail}`.toLowerCase();
    return terms.every((term) => words.includes(term));
  });
}
