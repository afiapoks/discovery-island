import { useState } from "react";
import {
  sources,
  topics,
  type ReadingLevel,
  type TopicId,
} from "../content/library";
import type { BodyPart, Observation } from "../learning/missions";
import TopicArt from "./TopicArt";

const team: BodyPart[] = ["brain", "lungs", "heart"];

export default function BodyLab({
  start,
  level,
  onPlay,
  onObserve,
  missionMode = false,
  pathProgress = 0,
}: {
  start: TopicId;
  level: ReadingLevel;
  /** The quiz button. Not shown in a mission, which has its own Continue. */
  onPlay?: () => void;
  /** Called from real button clicks only, never on mount. */
  onObserve?: (observation: Observation) => void;
  /** Mission: show the Lungs then Heart path, and hide the quiz button. */
  missionMode?: boolean;
  /** How far along the mission path the learner is: 0, 1, or 2. */
  pathProgress?: number;
}) {
  const [part, setPart] = useState<TopicId>(
    team.includes(start as BodyPart) ? start : "brain",
  );
  // Every learner selection goes through here, so the mission sees real choices.
  const choose = (next: BodyPart) => {
    onObserve?.({ kind: "organ", part: next, previous: part as BodyPart });
    setPart(next);
  };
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
                onClick={() => choose(id)}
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
          {missionMode && (
            <ol className="body-path" aria-label="Your path through the body">
              {(
                [
                  ["Brain", "where the tour starts", true],
                  ["Lungs", "oxygen moves into blood", pathProgress >= 1],
                  ["Heart", "pumps that blood around", pathProgress >= 2],
                ] as const
              ).map(([name, job, reached]) => (
                <li key={name} className={reached ? "reached" : ""}>
                  <strong>{name}</strong> <span>{job}</span>
                  <span className="path-state">
                    {reached ? "✓ reached" : "next"}
                  </span>
                </li>
              ))}
            </ol>
          )}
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
                choose(team[(team.indexOf(part as BodyPart) + 1) % team.length])
              }
            >
              Meet the next team member →
            </button>
            <button
              className="button secondary"
              onClick={() => {
                setPart("brain");
                onObserve?.({ kind: "reset" });
              }}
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
          {!missionMode && onPlay && (
            <button className="button secondary lab-quiz" onClick={onPlay}>
              Try the Human Body quiz →
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
