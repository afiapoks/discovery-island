import {
  topics,
  sources,
  worlds,
  type TopicId,
  type WorldId,
} from "../content/library";
import { missions } from "../content/missions";
import { isMissionTopic } from "../learning/missions";
import type { LearningProgress } from "../learning/progress";
import TopicArt from "./TopicArt";
import DiscoveryIcon, { ExplorerBuddy } from "./DiscoveryIcon";

export default function DiscoveryCollection({
  progress,
  onTopic,
  onLearn,
}: {
  progress: LearningProgress;
  onTopic: (id: TopicId) => void;
  onLearn: () => void;
}) {
  const finishedMissions = progress.completed;
  const completed = (Object.keys(worlds) as WorldId[]).filter(
    (id) => progress.checkpoints[id] !== undefined,
  );
  return (
    <section
      className="discovery-collection"
      aria-labelledby="collection-title"
    >
      <p className="eyebrow">Your discovery book</p>
      <h1 id="collection-title">Look what you've found!</h1>
      <p>
        Keep useful ideas from the topics you visit. Come back whenever you
        wonder.
      </p>
      <div className="collection-summary">
        <span>
          <strong>{progress.visited.length}</strong> topics visited
        </span>
        <span>
          <strong>{completed.length}</strong> checkpoints finished
        </span>
        <span>
          <strong>{finishedMissions.length}</strong> mission discoveries
          completed
        </span>
      </div>
      {finishedMissions.length > 0 && (
        <div className="checkpoint-badges" aria-label="Completed missions">
          {finishedMissions.map((id) => (
            <div key={id} className="completed-badge">
              <TopicArt topic={id} size={40} />
              <span>
                {topics[id].name} mission complete
                {isMissionTopic(id) && (
                  <small>{missions[id].discovery}</small>
                )}
                <small>
                  Source:{" "}
                  <a
                    className="source-link"
                    href={sources[topics[id].source].url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {sources[topics[id].source].title} ↗
                  </a>
                </small>
              </span>
            </div>
          ))}
        </div>
      )}
      {completed.length > 0 && (
        <div className="checkpoint-badges" aria-label="Finished checkpoints">
          {completed.map((id) => (
            <div key={id}>
              <DiscoveryIcon name="check" />
              <span>
                {worlds[id].name}
                <small>
                  Best score: {progress.checkpoints[id]} of 3 correct
                </small>
              </span>
            </div>
          ))}
        </div>
      )}
      {progress.visited.length === 0 ? (
        <div className="collection-welcome">
          <ExplorerBuddy />
          <div>
            <h2>Your first discovery is waiting.</h2>
            <p>Open any topic on the learning trail to add it to your book.</p>
            <button className="button primary" onClick={onLearn}>
              Let's explore →
            </button>
          </div>
        </div>
      ) : (
        <div className="collection-grid">
          {progress.visited.map((id) => (
            <article className="discovery-keepsake" key={id}>
              <div className="keepsake-heading">
                <TopicArt topic={id} size={72} />
                <div>
                  <p className="eyebrow">
                    {worlds[topics[id].world].name} · Visited
                    {progress.completed.includes(id) && " · Mission complete"}
                  </p>
                  <h2>{topics[id].name}</h2>
                </div>
              </div>
              <p>{topics[id].short}</p>
              <button className="text-button" onClick={() => onTopic(id)}>
                Explore {topics[id].name} again →
              </button>
              <a
                className="source-link"
                href={sources[topics[id].source].url}
                target="_blank"
                rel="noreferrer"
              >
                {sources[topics[id].source].title} ↗
              </a>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
