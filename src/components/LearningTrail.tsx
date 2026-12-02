import { worlds, topics, type TopicId, type WorldId } from "../content/library";
import { missions, worldMission } from "../content/missions";
import type { LearningProgress } from "../learning/progress";
import TopicArt from "./TopicArt";
import DiscoveryIcon, { ExplorerBuddy } from "./DiscoveryIcon";

const trails: Record<WorldId, { title: string; names: string[] }> = {
  space: {
    title: "Chase the sunlight",
    names: ["Day and night", "Moon mysteries", "Our nearest star"],
  },
  animals: {
    title: "Meet the tiny wonders",
    names: [
      "A tiny transformation",
      "Growing and hopping",
      "The pollen journey",
    ],
  },
  body: {
    title: "Your body's super team",
    names: ["The beat goes on", "Take a breath", "Your control center"],
  },
};

export default function LearningTrail({
  world,
  progress,
  onTopic,
  onQuiz,
  onMission,
  onMystery,
}: {
  world: WorldId;
  progress: LearningProgress;
  onTopic: (id: TopicId) => void;
  onQuiz: () => void;
  onMission: () => void;
  /** Opens the optional Space mystery. Only shown in the Space world. */
  onMystery?: () => void;
}) {
  const ids = worlds[world].topicIds;
  const count = ids.filter((id) => progress.visited.includes(id)).length;
  const next = ids.find((id) => !progress.visited.includes(id));
  const checkpoint = progress.checkpoints[world];
  const mission = missions[worldMission[world]];
  const missionDone = progress.completed.includes(mission.topic);
  return (
    <section className="learning-trail" aria-labelledby="trail-title">
      <div className="trail-column">
        <div className="trail-intro">
          <p className="eyebrow">A little curiosity goes a long way</p>
          <h1 id="trail-title">What will you discover?</h1>
          <p>Pick a stop. Look, wonder, and try it yourself.</p>
        </div>
        <div className={`trail-unit unit-${world}`}>
          <div>
            <p>{worlds[world].name} · Starter trail</p>
            <h2>{trails[world].title}</h2>
          </div>
          <DiscoveryIcon name={world} />
        </div>
        <ol
          className="trail-stops"
          aria-label={`${worlds[world].name} learning trail`}
        >
          {ids.map((id, index) => {
            const visited = progress.visited.includes(id);
            return (
              <li className={`trail-stop stop-${index}`} key={id}>
                {id === next && (
                  <span className="start-marker">
                    {count === 0 ? "START HERE" : "UP NEXT"}
                  </span>
                )}
                <button
                  className={`trail-node ${visited ? "node-visited" : id === next ? "node-next" : ""}`}
                  onClick={() => onTopic(id)}
                  aria-label={`${visited ? "Revisit" : "Explore"} ${topics[id].name}`}
                >
                  <TopicArt topic={id} size={60} />
                  {visited && (
                    <span className="node-check">
                      <DiscoveryIcon name="check" />
                    </span>
                  )}
                </button>
                <span className="stop-name">{trails[world].names[index]}</span>
                <span className="stop-status">
                  {visited ? "Visited · explore again" : topics[id].name}
                  {progress.completed.includes(id) && " · Mission complete"}
                </span>
              </li>
            );
          })}
          <li className="trail-stop stop-checkpoint">
            <button
              className={`trail-node checkpoint-node ${checkpoint !== undefined ? "node-visited" : ""}`}
              onClick={onQuiz}
              aria-label={`${checkpoint !== undefined ? "Replay" : "Start"} ${worlds[world].name} quiz`}
            >
              <DiscoveryIcon
                name={checkpoint !== undefined ? "check" : "flag"}
              />
            </button>
            <span className="stop-name">Curiosity checkpoint</span>
            <span className="stop-status">
              {checkpoint !== undefined
                ? `Finished · best ${checkpoint}/3 correct`
                : "Three questions. Give it a go!"}
            </span>
          </li>
        </ol>
        {world === "space" && onMystery && (
          <div className="mission-card trail-mystery">
            <h2>Mystery: One Sun, two places</h2>
            <p>
              Can places have day and night at the same time? A short, optional
              mystery. It does not change your Collection.
            </p>
            <button className="text-button" onClick={onMystery}>
              Try the mystery →
            </button>
          </div>
        )}
        <p className="trail-footnote">
          <DiscoveryIcon name="explore" /> Follow any path. All discoveries are
          open.
        </p>
      </div>
      <aside className="trail-aside" aria-label="Your world progress">
        <div className="mission-card">
          <h2>Your little mission</h2>
          <p>Meet three neighbors in {worlds[world].name}.</p>
          <div className="mission-stars">
            {ids.map((id) => (
              <span
                key={id}
                className={progress.visited.includes(id) ? "earned" : ""}
              >
                <DiscoveryIcon name="star" />
              </span>
            ))}
          </div>
          <progress
            value={count}
            max={ids.length}
            aria-label="Topics visited in this world"
          />
          <p className="mission-count">
            {count} / {ids.length} topics visited
          </p>
          <button className="text-button" onClick={onQuiz}>
            {checkpoint !== undefined
              ? "Replay the checkpoint"
              : "Try the checkpoint"}{" "}
            →
          </button>
        </div>
        <div className="mission-card world-mission">
          <h2>Mission: {mission.title}</h2>
          <p>
            Guess, try it, and check.{" "}
            {missionDone
              ? "Finished. Your discovery is in the Collection."
              : "Finish it to earn a discovery."}
          </p>
          <button className="text-button" onClick={onMission}>
            {missionDone ? "Replay the mission" : "Start the mission"} →
          </button>
        </div>
        <div className="buddy-note">
          <ExplorerBuddy />
          <h2>Hey, explorer!</h2>
          <p>
            One little “why?”
            <br />
            can open a whole world.
          </p>
        </div>
        <div className="trail-tip">
          <DiscoveryIcon name="activities" />
          <p>
            Reading is just the start.
            <br />
            <strong>Every topic has something to try.</strong>
          </p>
        </div>
      </aside>
    </section>
  );
}
