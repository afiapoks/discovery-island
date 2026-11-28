import type { TopicId } from "../content/library";
import { EarthArt, MoonArt, RocketArt, SunArt } from "./Illustrations";

export default function SpaceScene({
  topicId,
  onTopic,
}: {
  topicId: TopicId;
  onTopic: (id: TopicId) => void;
}) {
  return (
    <div className="space-scene" aria-label="Explore Earth, Moon, and Sun">
      <div className="scene-heading">
        <span className="scene-number">01</span>
        <span>THE SPACE NEIGHBORHOOD</span>
      </div>
      <svg
        className="scene-decoration"
        viewBox="0 0 720 450"
        aria-hidden="true"
      >
        <ellipse
          cx="350"
          cy="230"
          rx="250"
          ry="130"
          transform="rotate(-19 350 230)"
          fill="none"
          stroke="#8c96b7"
          strokeDasharray="4 9"
          opacity=".35"
        />
        {[
          [60, 90],
          [110, 270],
          [205, 58],
          [315, 105],
          [420, 46],
          [502, 303],
          [640, 247],
          [630, 65],
          [360, 350],
          [75, 380],
          [220, 330],
          [600, 390],
          [478, 177],
        ].map(([x, y], i) => (
          <g
            key={i}
            transform={`translate(${x} ${y})`}
            fill="#e8dbc0"
            opacity={i % 2 ? ".4" : ".85"}
          >
            {i % 3 ? (
              <circle r="2" />
            ) : (
              <path d="M0-5l1 4 4 1-4 1-1 4-1-4-4-1 4-1z" />
            )}
          </g>
        ))}
      </svg>
      <button
        className={`planet earth ${topicId === "earth" ? "active" : ""}`}
        aria-pressed={topicId === "earth"}
        onClick={() => onTopic("earth")}
      >
        <EarthArt size={200} />
        <span className="planet-name">
          Earth <span aria-hidden="true">↗</span>
        </span>
      </button>
      <button
        className={`planet moon ${topicId === "moon" ? "active" : ""}`}
        aria-pressed={topicId === "moon"}
        onClick={() => onTopic("moon")}
      >
        <MoonArt size={92} />
        <span className="planet-name">
          Moon <span aria-hidden="true">↗</span>
        </span>
      </button>
      <button
        className={`planet sun ${topicId === "sun" ? "active" : ""}`}
        aria-pressed={topicId === "sun"}
        onClick={() => onTopic("sun")}
      >
        <SunArt size={125} />
        <span className="planet-name">
          Sun <span aria-hidden="true">↗</span>
        </span>
      </button>
      <div className="rocket">
        <RocketArt />
      </div>
      <p className="scene-invitation">
        Go on. Choose something that makes you curious.
      </p>
      <span className="scene-scale">A picture to explore. Not to scale.</span>
    </div>
  );
}
