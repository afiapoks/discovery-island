import { topics, worlds, type TopicId, type WorldId } from "../content/library";
import TopicArt from "./TopicArt";

export default function WorldScene({
  world,
  topicId,
  onTopic,
}: {
  world: WorldId;
  topicId: TopicId;
  onTopic: (id: TopicId) => void;
}) {
  return (
    <div
      className={`new-world-scene scene-${world}`}
      aria-label={`Explore ${worlds[world].name}`}
    >
      <div className="scene-heading">
        <span className="scene-number">
          {world === "animals" ? "02" : "03"}
        </span>
        <span>{worlds[world].tag.toUpperCase()}</span>
      </div>
      <svg className="world-backdrop" viewBox="0 0 720 450" aria-hidden="true">
        {world === "animals" ? (
          <>
            <path d="M0 297q175-57 360 0t360 0v153H0Z" fill="#b4ca96" />
            <ellipse cx="348" cy="348" rx="150" ry="43" fill="#a4c8c4" />
            <g fill="#81a47b">
              <path d="M45 190l-45 107h90zM673 179l-54 126h108z" />
            </g>
            <g fill="#e2b778">
              {[98, 198, 558, 650].map((x) => (
                <g key={x} transform={`translate(${x} 344)`}>
                  <circle r="11" />
                  <path d="M0 11v35" stroke="#728e5f" strokeWidth="4" />
                </g>
              ))}
            </g>
          </>
        ) : (
          <>
            <path d="M0 288q180-27 360 0t360 0v162H0Z" fill="#edd7ce" />
            <path
              d="M46 369h88l18-35 27 70 20-35h79M463 369h66l18-35 27 70 20-35h81"
              stroke="#c79289"
              strokeWidth="4"
              fill="none"
            />
            <circle cx="358" cy="340" r="43" fill="#f8e8d9" />
            <path d="M340 340h36M358 322v36" stroke="#cda395" strokeWidth="6" />
          </>
        )}
      </svg>
      <div className="specimen-grid">
        {worlds[world].topicIds.map((id) => (
          <button
            key={id}
            className={`specimen ${topicId === id ? "active" : ""}`}
            aria-pressed={topicId === id}
            onClick={() => onTopic(id)}
          >
            <TopicArt topic={id} size={130} />
            <span>
              {topics[id].name} <span aria-hidden="true">↗</span>
            </span>
          </button>
        ))}
      </div>
      <p className="scene-invitation">Choose a little life or a big idea.</p>
      <span className="scene-scale">Original illustrations. Not to scale.</span>
    </div>
  );
}
