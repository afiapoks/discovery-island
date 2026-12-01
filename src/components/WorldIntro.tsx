import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { introQuestions, worlds, type WorldId } from "../content/library";
import { missions, worldMission } from "../content/missions";
import TopicArt from "./TopicArt";

const intros: Record<WorldId, { title: string; caption: string; note: string }> = {
  space: {
    title: "Welcome to Space",
    caption:
      "Watch Earth turn in the sunlight. A place moves between the bright and dark sides as Earth spins.",
    note: "Simplified picture. Sizes and distances are not to scale.",
  },
  animals: {
    title: "Welcome to the meadow",
    caption:
      "A frog rests by the pond. A butterfly and a bee visit the flowers. Little lives are busy all around you.",
    note: "A gentle picture of a habitat. It does not show how fast animals grow.",
  },
  body: {
    title: "Welcome to Body Team HQ",
    caption:
      "Your heart, lungs, and brain work together all day. The brain sends signals so the team knows what to do.",
    note: "Simplified diagram. Real bodies are much more complicated.",
  },
};

/** A nested drawing from TopicArt, placed and animated inside a scene. */
function Piece({
  topic,
  x,
  y,
  size,
  className,
}: {
  topic: "frog" | "butterfly" | "bee" | "heart" | "lungs" | "brain";
  x: number;
  y: number;
  size: number;
  className: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={className}>
        <TopicArt topic={topic} size={size} />
      </g>
    </g>
  );
}

const stars: [number, number, number, number][] = [
  [30, 30, 2.2, 0],
  [78, 76, 1.6, 2],
  [52, 150, 2, 4],
  [24, 236, 1.7, 1],
  [92, 270, 2.2, 3],
  [350, 36, 2.1, 2],
  [318, 92, 1.6, 0],
  [372, 150, 2, 3],
  [340, 232, 1.8, 1],
  [296, 274, 2.1, 4],
  [200, 18, 1.7, 2],
  [150, 286, 1.5, 0],
];

/** One continent shape set, repeated every 200 units so the turn loops cleanly. */
const continents = (
  <>
    <path
      d="M118 96q18-20 40-12q14 8 6 22q-6 12-20 12q-10 20-26 12q-10-14 0-34z"
      fill="#7fb36b"
    />
    <path
      d="M150 150q18-8 28 8q6 24-8 42q-10 14-18-2q-10-24-2-48z"
      fill="#6aa25b"
    />
    <path
      d="M214 108q22-14 44 0q16 14-2 28q-14 8-26 0q-10 12-18 0q-6-16 2-28z"
      fill="#8bbd72"
    />
    <path d="M232 178q18-6 26 10q-2 18-20 16q-12-8-6-26z" fill="#6aa25b" />
  </>
);
const clouds = (
  <>
    <ellipse cx="140" cy="128" rx="22" ry="6" fill="#ffffff" opacity="0.55" />
    <ellipse cx="236" cy="162" rx="26" ry="6" fill="#ffffff" opacity="0.5" />
    <ellipse cx="190" cy="84" rx="18" ry="5" fill="#ffffff" opacity="0.45" />
  </>
);

function SpaceScene() {
  return (
    <svg viewBox="0 0 400 300" className="world-intro-svg">
      <defs>
        <clipPath id="world-intro-globe">
          <circle cx="200" cy="150" r="96" />
        </clipPath>
        <radialGradient id="world-intro-sky" cx="50%" cy="45%" r="75%">
          <stop offset="0" stopColor="#2a3f6e" />
          <stop offset="1" stopColor="#17244b" />
        </radialGradient>
        <linearGradient id="world-intro-night" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0.35" stopColor="#0b1530" stopOpacity="0" />
          <stop offset="0.75" stopColor="#0b1530" stopOpacity="0.55" />
          <stop offset="1" stopColor="#0b1530" stopOpacity="0.7" />
        </linearGradient>
        <radialGradient id="world-intro-limb" cx="45%" cy="45%" r="60%">
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" rx="22" fill="url(#world-intro-sky)" />
      {stars.map(([x, y, r, delay], i) => (
        <circle
          key={i}
          className="wi-star"
          cx={x}
          cy={y}
          r={r}
          fill="#fff6d6"
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
      <g className="wi-sunlight">
        <circle cx="26" cy="150" r="30" fill="#f7c24d" opacity="0.35" />
        <circle cx="26" cy="150" r="18" fill="#f7c24d" />
        <path
          d="M58 130h36M64 150h40M58 170h36"
          stroke="#f7c24d"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="2 9"
        />
      </g>
      <g className="wi-globe-pop">
        <circle cx="200" cy="150" r="104" fill="#8fc4e8" opacity="0.18" />
        <circle cx="200" cy="150" r="96" fill="#3f93c9" />
        <g clipPath="url(#world-intro-globe)">
          <g className="wi-turn-clouds">
            {[0, 200, 400].map((dx) => (
              <g key={dx} transform={`translate(${dx} 0)`}>
                {clouds}
              </g>
            ))}
          </g>
          <g className="wi-turn">
            {[0, 200, 400].map((dx) => (
              <g key={dx} transform={`translate(${dx} 0)`}>
                {continents}
              </g>
            ))}
          </g>
          <rect
            x="104"
            y="54"
            width="192"
            height="192"
            fill="url(#world-intro-night)"
          />
          <rect
            x="104"
            y="54"
            width="192"
            height="192"
            fill="url(#world-intro-limb)"
          />
        </g>
        <circle
          cx="200"
          cy="150"
          r="96"
          fill="none"
          stroke="#cfe8f6"
          strokeWidth="2"
          opacity="0.6"
        />
      </g>
    </svg>
  );
}

function AnimalsScene() {
  const reeds = [
    [286, 214, 0],
    [300, 208, 1],
    [314, 216, 2],
    [92, 220, 1],
    [106, 212, 0],
  ];
  const flowers: [number, number, string][] = [
    [42, 262, "#f08e6a"],
    [78, 276, "#f2c665"],
    [330, 262, "#e8a0b8"],
    [364, 276, "#f2c665"],
    [250, 284, "#f08e6a"],
  ];
  return (
    <svg viewBox="0 0 400 300" className="world-intro-svg">
      <defs>
        <linearGradient id="world-intro-meadow-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#cfe9ee" />
          <stop offset="1" stopColor="#fff3d6" />
        </linearGradient>
      </defs>
      <rect
        width="400"
        height="300"
        rx="22"
        fill="url(#world-intro-meadow-sky)"
      />
      <circle cx="338" cy="52" r="26" fill="#f7d77a" />
      <path d="M0 170q70-46 140-14t140-12t120 24v132H0z" fill="#a8cf8f" />
      <path d="M0 214q100-30 200-6t200-8v100H0z" fill="#8fc07a" />
      <ellipse cx="200" cy="232" rx="104" ry="36" fill="#6fb6bd" />
      <ellipse
        cx="200"
        cy="232"
        rx="104"
        ry="36"
        fill="none"
        stroke="#bfe3e4"
        strokeWidth="3"
      />
      <ellipse
        className="wi-ripple"
        cx="170"
        cy="240"
        rx="26"
        ry="7"
        fill="none"
        stroke="#e8f6f6"
        strokeWidth="2"
      />
      <ellipse
        className="wi-ripple wi-ripple-late"
        cx="240"
        cy="228"
        rx="22"
        ry="6"
        fill="none"
        stroke="#e8f6f6"
        strokeWidth="2"
      />
      <g className="wi-pad">
        <ellipse cx="200" cy="244" rx="42" ry="12" fill="#5b9a55" />
        <path d="M200 244l22-8" stroke="#8fc07a" strokeWidth="3" />
      </g>
      <Piece topic="frog" x={154} y={176} size={92} className="wi-bob" />
      {reeds.map(([x, y, d], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className="wi-sway" style={{ animationDelay: `${d * 0.8}s` }}>
            <path
              d="M0 0q-4-34 2-62"
              stroke="#6b9a55"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
            <ellipse cx="2" cy="-66" rx="4" ry="11" fill="#8b6a4a" />
          </g>
        </g>
      ))}
      {flowers.map(([x, y, color], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className="wi-sway" style={{ animationDelay: `${i * 0.6}s` }}>
            <path
              d="M0 0v-34"
              stroke="#5f8f4e"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse
                key={a}
                cx="0"
                cy="-44"
                rx="5"
                ry="9"
                fill={color}
                transform={`rotate(${a} 0 -36)`}
              />
            ))}
            <circle cx="0" cy="-36" r="5" fill="#fff0b8" />
          </g>
        </g>
      ))}
      <Piece topic="butterfly" x={72} y={74} size={58} className="wi-flutter" />
      <Piece topic="bee" x={280} y={104} size={52} className="wi-buzz" />
    </svg>
  );
}

function BodyScene() {
  const signals: [string, number, number, number][] = [
    ["M200 96L214 176", 14, 80, 0],
    ["M188 96L168 170", -20, 74, 1.2],
  ];
  return (
    <svg viewBox="0 0 400 300" className="world-intro-svg">
      <rect width="400" height="300" rx="22" fill="#e1f1ef" />
      <rect x="18" y="18" width="364" height="34" rx="12" fill="#bc5419" />
      <text
        x="200"
        y="41"
        textAnchor="middle"
        fontSize="16"
        fontWeight="800"
        fill="#fff9ed"
      >
        BODY TEAM HQ
      </text>
      <rect y="258" width="400" height="42" rx="0" fill="#c9e2df" />
      <circle
        cx="56"
        cy="130"
        r="30"
        fill="#fff9ed"
        stroke="#9fcfca"
        strokeWidth="4"
      />
      <circle
        cx="344"
        cy="130"
        r="30"
        fill="#fff9ed"
        stroke="#9fcfca"
        strokeWidth="4"
      />
      <path
        d="M44 130h24M56 118v24"
        stroke="#9fcfca"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M332 132h24"
        stroke="#9fcfca"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <g>
        <circle cx="200" cy="80" r="42" fill="#b9dbe8" />
        <path
          d="M200 126c-52 0-72 28-72 70v62h144v-62c0-42-20-70-72-70z"
          fill="#b9dbe8"
        />
        <path
          d="M128 168l-30 62M272 168l30 62"
          stroke="#b9dbe8"
          strokeWidth="22"
          strokeLinecap="round"
        />
      </g>
      {signals.map(([d], i) => (
        <path
          key={i}
          d={d}
          stroke="#8e789e"
          strokeWidth="3"
          fill="none"
          strokeDasharray="3 7"
          strokeLinecap="round"
        />
      ))}
      {signals.map(([, dx, dy, delay], i) => (
        <circle
          key={i}
          className="wi-signal"
          cx={i === 0 ? 200 : 188}
          cy="96"
          r="5"
          fill="#c6afd0"
          style={
            {
              "--wi-dx": `${dx}px`,
              "--wi-dy": `${dy}px`,
              animationDelay: `${delay}s`,
            } as CSSProperties
          }
        />
      ))}
      <Piece topic="brain" x={168} y={52} size={64} className="wi-think" />
      <Piece topic="lungs" x={140} y={146} size={120} className="wi-breathe" />
      <Piece topic="heart" x={186} y={178} size={56} className="wi-beat" />
    </svg>
  );
}

const scenes: Record<WorldId, () => ReactNode> = {
  space: SpaceScene,
  animals: AnimalsScene,
  body: BodyScene,
};

function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** An illustrated entrance. Viewing or leaving it never changes progress. */
export default function WorldIntro({
  world,
  onEnter,
  onAsk,
  onMission,
}: {
  world: WorldId;
  onEnter: () => void;
  /** Opens the prepared guide with this world's question. */
  onAsk: (question: string) => void;
  /** Starts this world's mission. */
  onMission: () => void;
}) {
  const info = intros[world];
  const Scene = scenes[world];
  const heading = useRef<HTMLHeadingElement>(null);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);
  return (
    <section
      className={`world-intro world-intro-${world}${paused ? " is-paused" : ""}${reduced ? " is-reduced" : ""}`}
      aria-labelledby="world-intro-title"
    >
      <div className="world-intro-head">
        <p className="eyebrow">{worlds[world].name}</p>
        <h1 id="world-intro-title" ref={heading} tabIndex={-1}>
          {info.title}
        </h1>
        <p className="world-intro-caption">{info.caption}</p>
      </div>
      <figure className="world-intro-figure">
        <div aria-hidden="true">
          <Scene />
        </div>
        <figcaption>{info.note}</figcaption>
      </figure>
      <div className="world-intro-panel">
        <p className="world-intro-question">
          <span>Think about it</span>
          <button
            type="button"
            className="world-intro-ask"
            onClick={() => onAsk(introQuestions[world])}
          >
            {introQuestions[world]} <span aria-hidden="true">↗</span>
          </button>
        </p>
        <div className="world-intro-actions">
          <button className="button primary" onClick={onEnter}>
            Enter world
          </button>
          <button className="button secondary" onClick={onEnter}>
            Skip intro
          </button>
          <button className="button secondary" onClick={onMission}>
            Start the {missions[worldMission[world]].title} mission
          </button>
          <button
            className="button secondary world-intro-motion"
            aria-disabled={reduced}
            onClick={() => {
              if (!reduced) setPaused((value) => !value);
            }}
          >
            {reduced
              ? "Motion is off on this device"
              : paused
                ? "Play motion"
                : "Pause motion"}
          </button>
        </div>
      </div>
    </section>
  );
}
