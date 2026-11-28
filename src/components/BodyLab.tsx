import { useState } from "react";
import {
  sources,
  topics,
  type ReadingLevel,
  type TopicId,
} from "../content/library";
import TopicArt from "./TopicArt";

const team: TopicId[] = ["brain", "lungs", "heart"];

export default function BodyLab({
  start,
  level,
  onPlay,
}: {
  start: TopicId;
  level: ReadingLevel;
  onPlay: () => void;
}) {
  const [part, setPart] = useState<TopicId>(
    team.includes(start) ? start : "brain",
  );
  const topic = topics[part];
  return (
    <section className="activity-page" aria-labelledby="body-lab-title">
      <div className="section-top">
        <div>
          <p className="eyebrow">Inside you</p>
          <h2 id="body-lab-title">Meet a team that never clocks out.</h2>
        </div>
      </div>
      <div className="experiment-grid body-lab-grid">
        <div className="experiment-board body-board">
          <span className="board-label">Choose a team member</span>
          <div className="body-team">
            {team.map((id) => (
              <button
                key={id}
                aria-pressed={part === id}
                onClick={() => setPart(id)}
              >
                <TopicArt topic={id} size={95} />
                <span>{topics[id].name}</span>
              </button>
            ))}
          </div>
          <div className="body-feature-art">
            <TopicArt topic={part} size={200} />
          </div>
          <p className="small-note">
            Drawings show different jobs, not exact anatomy.
          </p>
        </div>
        <div className="experiment-notes">
          <p className="eyebrow">{topic.tag}</p>
          <div role="status">
            <h3>{topic.title}</h3>
            <p>{topic[level]}</p>
          </div>
          <div className="body-connection">
            <p className="eyebrow">Working together</p>
            <p>
              The brain helps control breathing. The lungs move oxygen into
              blood. The heart pumps that blood around the body.
            </p>
          </div>
          <div className="action-row">
            <button
              className="button primary"
              onClick={() =>
                setPart(team[(team.indexOf(part) + 1) % team.length])
              }
            >
              Meet the next team member →
            </button>
            <button
              className="button secondary"
              onClick={() => setPart("brain")}
            >
              Reset body tour
            </button>
          </div>
          <a
            className="source-link"
            href={sources[topic.source].url}
            target="_blank"
            rel="noreferrer"
          >
            {sources[topic.source].title} ↗
          </a>
          <button className="button secondary lab-quiz" onClick={onPlay}>
            Try the Human Body quiz →
          </button>
        </div>
      </div>
    </section>
  );
}
